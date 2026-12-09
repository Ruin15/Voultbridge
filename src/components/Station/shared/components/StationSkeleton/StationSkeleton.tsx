import { Skeleton } from '@/components/ui/skeleton';
import { View } from 'react-native';
import type { StationVariant } from '../../types/stationShared.types';

type StationSkeletonProps = {
  variant: StationVariant;
  unit: (value: number) => number;
};

export default function StationSkeleton({
  variant,
  unit,
}: StationSkeletonProps) {
  const card = variant === 'card';

  return (
    <View
      accessible
      accessibilityLabel="Loading station"
      style={{
        gap: unit(card ? 8 : 12),
        width: '100%',
        maxWidth: card ? undefined : unit(720),
        alignSelf: 'center',
      }}
    >
      <Skeleton
        style={{
          height: unit(card ? 34 : 44),
          width: '55%',
          borderRadius: unit(6),
        }}
      />
      <Skeleton
        style={{
          height: unit(card ? 129 : 152),
          width: '100%',
          borderRadius: unit(card ? 8 : 12),
        }}
      />
      <View style={{ gap: unit(8) }}>
        {[0, 1, 2].map((line) => (
          <Skeleton
            key={line}
            style={{
              height: unit(card ? 108 : 96),
              width: '100%',
              borderRadius: unit(10),
            }}
          />
        ))}
      </View>
    </View>
  );
}
