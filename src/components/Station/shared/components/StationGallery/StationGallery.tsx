import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, View } from 'react-native';
import type { ImageSource } from 'expo-image';
import useStationGallery from './hooks/useStationGallery';
import {
  GALLERY_BACKGROUND_COLOR,
  GALLERY_COPY_COUNT,
  GALLERY_ITEM_GAP,
  GALLERY_ITEM_HEIGHT,
  GALLERY_ITEM_WIDTH,
  GALLERY_SIDE_GRADIENT,
  GALLERY_SIDE_IMAGE_WIDTH,
  GALLERY_VIEWPORT_HEIGHT,
} from './constants/stationGallery.constants';

type StationGalleryProps = {
  stationId?: string;
  imageUrls?: string[];
  unit: (value: number) => number;
  isActive?: boolean;
  expanded?: boolean;
};

export default function StationGallery({
  stationId,
  imageUrls,
  unit,
  isActive = true,
  expanded = true,
}: StationGalleryProps) {
  const photos: ImageSource[] = imageUrls?.map((uri) => ({ uri })) ?? [];
  const gallery = useStationGallery(
    stationId,
    photos.length,
    unit,
    isActive,
    expanded,
  );

  if (photos.length === 0) return null;

  if (photos.length === 1) {
    return (
      <View
        style={{
          height: unit(GALLERY_VIEWPORT_HEIGHT),
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: GALLERY_BACKGROUND_COLOR,
          borderRadius: unit(8),
        }}
      >
        <Image
          accessibilityLabel="Station photo 1"
          source={photos[0]}
          contentFit="cover"
          style={{
            width: unit(GALLERY_ITEM_WIDTH),
            height: unit(GALLERY_ITEM_HEIGHT),
            borderRadius: unit(8),
          }}
        />
      </View>
    );
  }

  const repeatedPhotos = Array.from(
    { length: GALLERY_COPY_COUNT },
    () => photos,
  ).flat();
  const activePhotoIndex = gallery.activePhotoIndex;

  return (
    <View
      style={{
        height: unit(GALLERY_VIEWPORT_HEIGHT),
        backgroundColor: GALLERY_BACKGROUND_COLOR,
        borderRadius: unit(8),
      }}
    >
      <ScrollView
        ref={gallery.scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={gallery.onLayout}
        onScrollBeginDrag={gallery.onScrollBeginDrag}
        onScrollEndDrag={(event) =>
          gallery.onScrollEndDrag(event.nativeEvent.contentOffset.x)
        }
        onMomentumScrollBegin={gallery.onMomentumScrollBegin}
        onMomentumScrollEnd={(event) =>
          gallery.onMomentumScrollEnd(event.nativeEvent.contentOffset.x)
        }
        contentContainerStyle={{
          gap: unit(GALLERY_ITEM_GAP),
          paddingHorizontal: Math.max(
            0,
            (gallery.viewportWidth - unit(GALLERY_ITEM_WIDTH)) / 2,
          ),
        }}
        style={{ height: unit(GALLERY_VIEWPORT_HEIGHT) }}
      >
        {repeatedPhotos.map((source, index) => {
          const isActive = index % photos.length === activePhotoIndex;
          const imageWidth = isActive
            ? GALLERY_ITEM_WIDTH
            : GALLERY_SIDE_IMAGE_WIDTH;
          return (
            <View
              key={`${stationId ?? 'station'}-${index}`}
              style={{
                width: unit(GALLERY_ITEM_WIDTH),
                height: unit(GALLERY_ITEM_HEIGHT),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                accessibilityLabel={`Station photo ${index % photos.length + 1}`}
                source={source}
                blurRadius={isActive ? 0 : 8}
                contentFit="cover"
                style={{
                  width: unit(imageWidth),
                  height: unit(GALLERY_ITEM_HEIGHT),
                  borderRadius: unit(8),
                }}
              />
              {!isActive ? (
                <LinearGradient
                  colors={GALLERY_SIDE_GRADIENT}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: unit(8),
                  }}
                />
              ) : null}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}
