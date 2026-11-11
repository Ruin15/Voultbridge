import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
} from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StationNotFoundError } from '../../services/stationService';
import { useResponsiveUnit } from '../../responsiveDesign/responsiveDesign';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
  STATION_DETAILS_TEXT,
} from './constants/stationDetails.constants';
import StationDetailsState from './components/StationDetailsState';
import StationDetailsContent from './components/StationDetailsContent';
import StationDetailsHeader from './components/StationDetailsHeader';
import useStationDetails from './hooks/useStationDetails';

export default function StationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const stationId = typeof id === 'string' ? id : '';
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { unit } = useResponsiveUnit();
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });
  const { data, isLoading, error, refetch } = useStationDetails(stationId);
  const isNotFound = error instanceof StationNotFoundError;
  const headerTitle =
    data?.name ??
    (isNotFound
      ? STATION_DETAILS_TEXT.stationNotFound
      : 'Station details');

  const handleStartCharging = (stationId: string): void => {
    void stationId;
  };

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
        backgroundColor: STATION_DETAILS_COLORS.background,
      }}
    >
      <View
        style={{
          paddingHorizontal: unit(STATION_DETAILS_LAYOUT.pageInset),
          paddingTop: unit(STATION_DETAILS_LAYOUT.pageInset),
        }}
      >
        <StationDetailsHeader
          title={headerTitle}
          fontsLoaded={fontsLoaded}
          unit={unit}
          onBack={() => router.back()}
        />
      </View>

      {isLoading ? (
        <View
          accessible
          accessibilityLabel="Loading station details"
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <ActivityIndicator color={STATION_DETAILS_COLORS.accent} />
        </View>
      ) : data ? (
        <StationDetailsContent
          station={data}
          fontsLoaded={fontsLoaded}
          unit={unit}
          bottomInset={insets.bottom}
          onStartCharging={handleStartCharging}
        />
      ) : (
        <StationDetailsState
          isNotFound={isNotFound}
          error={error}
          fontsLoaded={fontsLoaded}
          unit={unit}
          bottomInset={insets.bottom}
          onRetry={() => void refetch()}
        />
      )}
    </View>
  );
}
