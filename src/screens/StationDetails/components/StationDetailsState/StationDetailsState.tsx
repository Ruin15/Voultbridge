import { FONT_FAMILIES } from '@/constants/fonts';
import { Pressable, Text, View } from 'react-native';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
  STATION_DETAILS_TEXT,
} from '../../constants/stationDetails.constants';

type StationDetailsStateProps = {
  isNotFound: boolean;
  error: Error | null;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  bottomInset: number;
  onRetry: () => void;
};

export default function StationDetailsState({
  isNotFound,
  error,
  fontsLoaded,
  unit,
  bottomInset,
  onRetry,
}: StationDetailsStateProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: unit(STATION_DETAILS_LAYOUT.cardGap),
        paddingHorizontal: unit(STATION_DETAILS_LAYOUT.pageInset),
        paddingBottom: bottomInset,
      }}
    >
      <Text
        style={{
          color: STATION_DETAILS_COLORS.text,
          fontFamily: fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined,
          fontSize: unit(STATION_DETAILS_LAYOUT.titleFontSize),
          textAlign: 'center',
        }}
      >
        {isNotFound
          ? STATION_DETAILS_TEXT.stationNotFound
          : STATION_DETAILS_TEXT.loadFailureTitle}
      </Text>
      {!isNotFound && (
        <>
          <Text
            style={{
              color: STATION_DETAILS_COLORS.mutedText,
              fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined,
              fontSize: unit(STATION_DETAILS_LAYOUT.bodyFontSize),
              textAlign: 'center',
            }}
          >
            {error?.message ?? STATION_DETAILS_TEXT.retryFallbackMessage}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={{
              paddingHorizontal: unit(STATION_DETAILS_LAYOUT.cardPadding),
              paddingVertical: unit(STATION_DETAILS_LAYOUT.cardGap),
            }}
          >
            <Text
              style={{
                color: STATION_DETAILS_COLORS.accent,
                fontFamily: fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined,
                fontSize: unit(STATION_DETAILS_LAYOUT.bodyFontSize),
              }}
            >
              {STATION_DETAILS_TEXT.retryAction}
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
