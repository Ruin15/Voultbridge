import { useCallback, useEffect, useRef } from 'react';

type UseTriggerPressParams = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  measureTrigger: (onMeasured?: () => void) => boolean;
  isMeasured: () => boolean;
};

export default function useTriggerPress({
  isOpen,
  open,
  close,
  measureTrigger,
  isMeasured,
}: UseTriggerPressParams) {
  const openingRef = useRef(false);
  const pressInHandledRef = useRef(false);
  const pressInResetFrameRef = useRef<number | null>(null);

  const handleTriggerActivation = useCallback(() => {
    if (isOpen) {
      close();
      return;
    }

    if (openingRef.current) return;

    if (isMeasured()) {
      open();
      return;
    }

    openingRef.current = true;
    const measurementStarted = measureTrigger(() => {
      openingRef.current = false;
      open();
    });
    if (!measurementStarted) openingRef.current = false;
  }, [close, isMeasured, isOpen, measureTrigger, open]);

  const handleTriggerPressIn = useCallback(() => {
    if (pressInResetFrameRef.current !== null) {
      cancelAnimationFrame(pressInResetFrameRef.current);
      pressInResetFrameRef.current = null;
    }
    pressInHandledRef.current = true;
    handleTriggerActivation();
  }, [handleTriggerActivation]);

  const handleTriggerPress = useCallback(() => {
    if (pressInHandledRef.current) {
      pressInHandledRef.current = false;
      if (pressInResetFrameRef.current !== null) {
        cancelAnimationFrame(pressInResetFrameRef.current);
        pressInResetFrameRef.current = null;
      }
      return;
    }

    handleTriggerActivation();
  }, [handleTriggerActivation]);

  const handleTriggerPressOut = useCallback(() => {
    pressInResetFrameRef.current = requestAnimationFrame(() => {
      pressInHandledRef.current = false;
      pressInResetFrameRef.current = null;
    });
  }, []);

  useEffect(
    () => () => {
      if (pressInResetFrameRef.current !== null) {
        cancelAnimationFrame(pressInResetFrameRef.current);
      }
    },
    []
  );

  return {
    handleTriggerPressIn,
    handleTriggerPressOut,
    handleTriggerPress,
  };
}
