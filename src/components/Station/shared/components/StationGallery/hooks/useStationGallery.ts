import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, type LayoutChangeEvent } from 'react-native';
import type { ComponentRef } from 'react';
import {
  GALLERY_AUTO_SLIDE_MS,
  GALLERY_COPY_COUNT,
  GALLERY_ITEM_GAP,
  GALLERY_ITEM_WIDTH,
  GALLERY_RESUME_DELAY_MS,
} from '../constants/stationGallery.constants';

export default function useStationGallery(
  stationId: string | undefined,
  photoCount: number,
  unit: (value: number) => number,
  isActive: boolean,
  expanded: boolean,
) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const initialIndex = photoCount > 1 ? photoCount : 0;
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [viewportWidth, setViewportWidth] = useState(0);
  const [paused, setPaused] = useState(false);
  const activeIndexRef = useRef(initialIndex);
  const positionedRef = useRef(false);
  const userDraggingRef = useRef(false);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slotWidth = unit(GALLERY_ITEM_WIDTH + GALLERY_ITEM_GAP);

  const goToIndex = useCallback(
    (index: number, animated: boolean) => {
      const maxIndex = photoCount * GALLERY_COPY_COUNT - 1;
      const nextIndex = Math.max(0, Math.min(maxIndex, index));
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      scrollRef.current?.scrollTo({
        x: nextIndex * slotWidth,
        animated,
      });
    },
    [photoCount, slotWidth],
  );

  const settleAtOffset = useCallback(
    (offset: number) => {
      const lastIndex = photoCount * GALLERY_COPY_COUNT - 1;
      const currentIndex = Math.max(
        0,
        Math.min(lastIndex, Math.round(offset / slotWidth)),
      );
      const photoIndex = currentIndex % photoCount;
      const isOuterCopy =
        currentIndex < photoCount || currentIndex >= photoCount * 2;
      const nextIndex = isOuterCopy ? photoCount + photoIndex : currentIndex;
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
      if (nextIndex !== currentIndex) {
        scrollRef.current?.scrollTo({
          x: nextIndex * slotWidth,
          animated: false,
        });
      }
    },
    [photoCount, slotWidth],
  );

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      resumeTimerRef.current = null;
      userDraggingRef.current = false;
      if (isActive && expanded && photoCount > 1) {
        goToIndex(activeIndexRef.current + 1, true);
      }
      setPaused(false);
    }, GALLERY_RESUME_DELAY_MS);
  }, [expanded, goToIndex, isActive, photoCount]);

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      setViewportWidth(event.nativeEvent.layout.width);
      if (positionedRef.current || photoCount < 2) return;
      positionedRef.current = true;
      goToIndex(photoCount, false);
    },
    [goToIndex, photoCount],
  );

  const onScrollBeginDrag = useCallback(() => {
    userDraggingRef.current = true;
    setPaused(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = null;
  }, []);

  const onScrollEndDrag = useCallback(
    (offset: number) => {
      settleAtOffset(offset);
      scheduleResume();
    },
    [scheduleResume, settleAtOffset],
  );

  const onMomentumScrollBegin = useCallback(() => {
    if (userDraggingRef.current && resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const onMomentumScrollEnd = useCallback(
    (offset: number) => {
      settleAtOffset(offset);
      if (userDraggingRef.current) scheduleResume();
    },
    [scheduleResume, settleAtOffset],
  );

  useEffect(() => {
    if (!isActive || !expanded || paused || photoCount < 2) return;
    const timer = setTimeout(
      () => goToIndex(activeIndexRef.current + 1, true),
      GALLERY_AUTO_SLIDE_MS,
    );
    return () => clearTimeout(timer);
  }, [activeIndex, expanded, goToIndex, isActive, paused, photoCount, stationId]);

  useEffect(() => {
    if (isActive && expanded) return;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = null;
    userDraggingRef.current = false;
    setPaused(false);
  }, [expanded, isActive]);

  useEffect(() => () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  }, []);

  return {
    scrollRef,
    activePhotoIndex: photoCount > 0 ? activeIndex % photoCount : 0,
    viewportWidth,
    onLayout,
    onScrollBeginDrag,
    onScrollEndDrag,
    onMomentumScrollBegin,
    onMomentumScrollEnd,
  };
}
