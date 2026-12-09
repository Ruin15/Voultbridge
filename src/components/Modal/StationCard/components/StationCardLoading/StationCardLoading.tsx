import { View } from 'react-native';
import StationSkeleton from '../../../../Station/shared/components/StationSkeleton';

type StationCardLoadingProps = {
  cardWidth: number;
  unit: (value: number) => number;
};

export default function StationCardLoading({
  cardWidth,
  unit,
}: StationCardLoadingProps) {
  return (
    <View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        alignItems: 'center',
      }}
    >
      <View style={{ width: cardWidth }}>
        <StationSkeleton variant="card" unit={unit} />
      </View>
    </View>
  );
}
