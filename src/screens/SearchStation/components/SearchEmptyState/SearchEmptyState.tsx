import { FONT_FAMILIES } from '@/constants/fonts';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SEARCH_STATION_COLORS } from '../../constants/searchStation.constants';

type SearchEmptyStateProps = {
  error: Error | null;
  isLoading: boolean;
  query: string;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onRetry: () => void;
};

export default function SearchEmptyState({
  error,
  isLoading,
  query,
  fontsLoaded,
  unit,
  onRetry,
}: SearchEmptyStateProps) {
  const message = error
    ? 'Could not load stations.'
    : query
      ? 'No stations match your search.'
      : 'No stations found.';

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: unit(12),
        paddingVertical: unit(32),
      }}
    >
      {isLoading ? (
        <ActivityIndicator color={SEARCH_STATION_COLORS.accent} />
      ) : (
        <Text
          style={{
            color: SEARCH_STATION_COLORS.mutedText,
            fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryRegular : undefined,
            fontSize: unit(14),
            textAlign: 'center',
          }}
        >
          {message}
        </Text>
      )}
      {error && !isLoading ? (
        <Pressable accessibilityRole="button" onPress={onRetry}>
          <Text
            style={{
              color: SEARCH_STATION_COLORS.accent,
              fontFamily: fontsLoaded ? FONT_FAMILIES.secondarySemibold : undefined,
              fontSize: unit(14),
            }}
          >
            Try again
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}
