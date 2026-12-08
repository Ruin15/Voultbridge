import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import type { ImageSource } from 'expo-image';

type StationGalleryProps = {
  stationId?: string;
  imageUrls?: string[];
  unit: (value: number) => number;
  isActive?: boolean;
  expanded?: boolean;
};

const STATIC_PHOTOS: ImageSource[] = [
  require('../../../../../../assets/voltbridge/station-photo-1.png'),
  require('../../../../../../assets/voltbridge/station-photo-2.png'),
  require('../../../../../../assets/voltbridge/station-photo-2.png'),
  require('../../../../../../assets/voltbridge/station-photo-2.png'),
];
const AUTO_SLIDE_MS = 3000;

export default function StationGallery({
  stationId,
  imageUrls,
  unit,
  isActive = true,
  expanded = true,
}: StationGalleryProps) {
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(0);
  const photos = imageUrls?.length
    ? imageUrls.map((uri) => ({ uri }))
    : STATIC_PHOTOS;

  useEffect(() => {
    setActive(0);
  }, [stationId, imageUrls]);

  useEffect(() => {
    if (!isActive || !expanded || dragging || photos.length < 2) return;
    const timer = setInterval(() => {
      setActive((current) => {
        const next = (current + 1) % photos.length;
        return next;
      });
    }, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
  }, [isActive, dragging, expanded, photos.length, unit]);

  if (!photos.length) {
    return <View style={{ height: unit(132), backgroundColor: '#eef1f2', borderRadius: unit(8) }} />;
  }

  if (photos.length === 1) {
    return (
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ height: unit(132), alignItems: 'center' }}>
        <Image accessibilityLabel="Station photo 1" source={photos[0]} contentFit="cover" style={{ width: Math.min(width, unit(248)), height: unit(129), borderRadius: unit(8) }} />
      </View>
    );
  }

  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        onTouchStart={() => setDragging(true)}
        onTouchEnd={() => setDragging(false)}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / unit(256));
          setActive(Math.min(index, photos.length - 1));
          setDragging(false);
        }}
        contentContainerStyle={{ gap: unit(8), paddingHorizontal: unit(4) }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height: unit(132) }}
      >
        {photos.map((source, index) => {
          const distance = Math.abs(index - active);
          const sideImage = distance > 0;
          return (
            <View key={`${stationId ?? 'station'}-${index}`} style={{ width: unit(sideImage ? 229 : 248), height: unit(129) }}>
              <Image
                accessibilityLabel={`Station photo ${index + 1}`}
                source={source}
                blurRadius={sideImage ? 8 : 0}
                contentFit="cover"
                style={{ width: '100%', height: '100%', borderRadius: unit(8) }}
              />
              {sideImage ? (
                <LinearGradient colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.02)']} style={{ position: 'absolute', inset: 0, borderRadius: unit(8) }} />
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      <View accessible accessibilityLabel={`Photo ${active + 1} of ${photos.length}`} style={{ height: unit(22), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: unit(5) }}>
        {photos.map((_, index) => (
          <View key={index} style={{ width: unit(5), height: unit(5), borderRadius: unit(3), backgroundColor: index === active ? '#45b9e3' : '#c8cacc' }} />
        ))}
      </View>
    </View>
  );
}
