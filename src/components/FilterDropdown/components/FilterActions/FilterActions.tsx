import { FONT_FAMILIES } from '@/constants/fonts';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type FilterActionsProps = {
  fontsLoaded: boolean;
  unit: (value: number) => number;
  onClear: () => void;
  onApply: () => void;
};

export default function FilterActions({
  fontsLoaded,
  unit,
  onClear,
  onApply,
}: FilterActionsProps) {
  return (
    <View
      style={[
        styles.footer,
        { padding: unit(16), paddingBottom: unit(16)},
      ]}
    >
      <BlurView intensity={24} tint="light" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(255,255,255,0.4)', 'rgba(255,255,255,0.1)']}
        end={{ x: 1, y: 0.25 }}
        start={{ x: 0, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        accessibilityRole="button"
        onPress={onClear}
        style={[styles.actionButton, styles.clearButton]}
      >
        <Text
          style={[
            styles.actionText,
            styles.clearText,
            { fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined, fontSize: unit(14) },
          ]}
        >
          Clear all
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onApply}
        style={[styles.actionButton, styles.applyButton]}
      >
        <LinearGradient
          colors={['#0178cf', '#012d4d']}
          style={StyleSheet.absoluteFill}
        />
        <Text
          style={[
            styles.actionText,
            styles.applyText,
            { fontFamily: fontsLoaded ? FONT_FAMILIES.primaryDisplay : undefined, fontSize: unit(14) },
          ]}
        >
          Apply
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderTopColor: 'rgba(50,58,63,0.12)',
  },
  actionButton: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 100,
  },
  clearButton: {
    borderWidth: 1,
    borderColor: 'rgba(50,58,63,0.12)',
    backgroundColor: '#ffffff',
  },
  applyButton: {
    backgroundColor: '#0178cf',
  },
  actionText: {
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  clearText: {
    color: 'rgba(50,58,63,0.7)',
  },
  applyText: {
    color: '#ffffff',
  },
});
