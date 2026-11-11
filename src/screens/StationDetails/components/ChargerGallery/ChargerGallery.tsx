import { useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';

type ChargerGalleryProps = {
  unit: (value: number) => number;
  imageUrls?: string[];
};

const STATIC_STATION_PHOTOS: ImageSourcePropType[] = [
  require('../../../../../assets/voltbridge/station-photo-1.png'),
  require('../../../../../assets/voltbridge/station-photo-2.png'),
  require('../../../../../assets/voltbridge/station-photo-2.png'),
  require('../../../../../assets/voltbridge/station-photo-2.png'),
];

export default function ChargerGallery({ unit, imageUrls }: ChargerGalleryProps) {
  const [galleryWidth, setGalleryWidth] = useState(0);
  const [activePhoto, setActivePhoto] = useState(0);
  const photos =
    imageUrls && imageUrls.length > 0
      ? imageUrls.map((uri) => ({ uri }))
      : STATIC_STATION_PHOTOS;
  const currentPhoto = Math.min(activePhoto, photos.length - 1);
  const imageWidths = photos.map((_, index) =>
    Math.min(
      galleryWidth *
        (index === 0
          ? STATION_DETAILS_LAYOUT.galleryFirstWidthRatio
          : STATION_DETAILS_LAYOUT.galleryNextWidthRatio),
      unit(STATION_DETAILS_LAYOUT.galleryMaxWidth),
    ),
  );

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          gap: unit(STATION_DETAILS_LAYOUT.galleryGap),
        }}
        onLayout={(event) => setGalleryWidth(event.nativeEvent.layout.width)}
        onMomentumScrollEnd={(event) => {
          setActivePhoto(
            getNearestPhotoIndex(
              event.nativeEvent.contentOffset.x,
              imageWidths,
              unit(STATION_DETAILS_LAYOUT.galleryGap),
              galleryWidth,
            ),
          );
        }}
        style={{ height: unit(STATION_DETAILS_LAYOUT.galleryHeight) }}
      >
        {photos.map((source, index) => (
          <Image
            key={`station-photo-${index}`}
            accessible
            accessibilityLabel={`Station photo ${index + 1}`}
            resizeMode="cover"
            source={source}
            style={{
              width: imageWidths[index],
              height: unit(STATION_DETAILS_LAYOUT.galleryHeight),
              borderRadius: unit(STATION_DETAILS_LAYOUT.photoRadius),
            }}
          />
        ))}
      </ScrollView>
      <View
        accessible
        accessibilityLabel={`Photo ${currentPhoto + 1} of ${photos.length}`}
        style={{
          minHeight: unit(STATION_DETAILS_LAYOUT.galleryPageIndicatorMinHeight),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: unit(STATION_DETAILS_LAYOUT.galleryPageIndicatorGap),
        }}
      >
        {photos.map((source, index) => (
          <View
            key={`station-photo-indicator-${index}`}
            style={{
              width: unit(STATION_DETAILS_LAYOUT.galleryPageIndicatorSize),
              height: unit(STATION_DETAILS_LAYOUT.galleryPageIndicatorSize),
              borderRadius: unit(STATION_DETAILS_LAYOUT.galleryPageIndicatorSize),
              backgroundColor:
                index === currentPhoto
                  ? STATION_DETAILS_LAYOUT.galleryActiveDotColor
                  : STATION_DETAILS_COLORS.border,
            }}
          />
        ))}
      </View>
    </>
  );
}

function getNearestPhotoIndex(
  offset: number,
  photoWidths: number[],
  gap: number,
  viewportWidth: number,
) {
  const contentWidth =
    photoWidths.reduce((total, width) => total + width, 0) +
    Math.max(photoWidths.length - 1, 0) * gap;
  if (offset + viewportWidth >= contentWidth) return photoWidths.length - 1;

  let nearestIndex = 0;
  let nearestDistance = Math.abs(offset);
  let imageStart = 0;

  photoWidths.forEach((width, index) => {
    const distance = Math.abs(offset - imageStart);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearestIndex = index;
    }
    imageStart += width + gap;
  });

  return nearestIndex;
}
