import { useState } from 'react';
import { Image, ScrollView, View } from 'react-native';

type StationPhotosProps = {
  stationId: string;
  unit: (value: number) => number;
};

const stationPhotos = [
  {
    source: require('../../../../../../assets/voltbridge/station-photo-1.png'),
    width: 248,
  },
  {
    source: require('../../../../../../assets/voltbridge/station-photo-2.png'),
    width: 229,
  },
  {
    source: require('../../../../../../assets/voltbridge/station-photo-2.png'),
    width: 229,
  },
  {
    source: require('../../../../../../assets/voltbridge/station-photo-2.png'),
    width: 229,
  },
];

export default function StationPhotos({ stationId, unit }: StationPhotosProps) {
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: unit(8) }}
        onMomentumScrollEnd={(event) => {
          const photoIndex = Math.round(
            event.nativeEvent.contentOffset.x / unit(256),
          );
          setActivePhoto(Math.min(photoIndex, stationPhotos.length - 1));
        }}
        style={{
          height: unit(132),
          marginTop: unit(2),
        }}
      >
        {stationPhotos.map((photo, index) => (
          <Image
            key={`${stationId}-station-photo-${index}`}
            accessible
            accessibilityLabel={`Station photo ${index + 1}`}
            source={photo.source}
            resizeMode="cover"
            style={{
              width: unit(photo.width),
              height: unit(129),
              borderRadius: unit(8),
            }}
          />
        ))}
      </ScrollView>

      <View
        accessible
        accessibilityLabel={`Photo ${activePhoto + 1} of ${stationPhotos.length}`}
        style={{
          height: unit(22),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: unit(5),
        }}
      >
        {stationPhotos.map((_, index) => (
          <View
            key={index}
            style={{
              width: unit(5),
              height: unit(5),
              borderRadius: unit(3),
              backgroundColor: index === activePhoto ? '#45b9e3' : '#c8cacc',
            }}
          />
        ))}
      </View>
    </>
  );
}
