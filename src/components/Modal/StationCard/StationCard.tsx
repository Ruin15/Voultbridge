import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, X } from 'lucide-react-native';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import ChargersDropdown from './ChargersDropdown';
import { Divider } from '@/components/ui/divider';

type StationCardProps = {
  unit: (value: number) => number;
  fontsLoaded: boolean;
  onClose: () => void;
  onStartCharging?: () => void;
  onDirections?: () => void;
};

const noop = () => undefined;

export default function StationCard({
  unit,
  fontsLoaded,
  onClose,
  onStartCharging = noop,
  onDirections = noop,
}: StationCardProps) {
  const { height } = useWindowDimensions();
  const regularFont = fontsLoaded ? 'Poppins_400Regular' : undefined;
  const semiboldFont = fontsLoaded ? 'Poppins_600SemiBold' : undefined;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: unit(12),
        right: unit(12),
        bottom: unit(190),
        alignItems: 'center',
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: unit(377),
          minHeight: unit(205),
          maxHeight: height - unit(215),
          padding: unit(12),
          borderRadius: unit(16),
          borderWidth: 1,
          borderColor: 'rgba(50,58,63,0.08)',
          backgroundColor: '#ffffff',
          shadowColor: '#172b3a',
          shadowOffset: { width: 0, height: unit(5) },
          shadowOpacity: 0.16,
          shadowRadius: unit(12),
          elevation: 8,
          gap: unit(8),
        }}
      >

         <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: unit(6),
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: unit(6),
              flex: 1,
              minWidth: 0,
            }}
          >
            <View
              style={{
                minHeight: unit(22),
                paddingHorizontal: unit(8),
                borderRadius: unit(5),
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#c9ebd0',
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: '#323a3f',
                  fontFamily: regularFont,
                  fontSize: unit(10),
                  lineHeight: unit(13),
                }}
              >
                3/6 available
              </Text>
            </View>
            <View
              style={{
                minHeight: unit(22),
                paddingHorizontal: unit(8),
                borderRadius: unit(5),
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#c7e8f2',
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: '#323a3f',
                  fontFamily: regularFont,
                  fontSize: unit(10),
                  lineHeight: unit(13),
                }}
              >
                22 kW AC
              </Text>
            </View>
            <View
              style={{
                minHeight: unit(22),
                paddingHorizontal: unit(8),
                borderRadius: unit(5),
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#c7e8f2',
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: '#323a3f',
                  fontFamily: regularFont,
                  fontSize: unit(10),
                  lineHeight: unit(13),
                }}
              >
                22 kW DC
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close station details"
            onPress={onClose}
            hitSlop={unit(6)}
            style={{
              width: unit(28),
              height: unit(28),
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.16)',
              borderRadius: unit(14),
            }}
          >
            <X size={unit(14)} color="#8f9294" strokeWidth={1.5} />
          </Pressable>
        </View>

        <Text
          numberOfLines={1}
          style={{
            marginTop: unit(5),
            color: '#323a3f',
            fontFamily: semiboldFont,
            fontSize: unit(16),
            lineHeight: unit(21),
          }}
        >
          ChargePod – Harbour Rd
        </Text>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            alignItems: 'center',
            columnGap: unit(12),
            rowGap: unit(3),
            marginTop: unit(4),
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(3) }}>
            <MapPin size={unit(12)} color="#003870" strokeWidth={2} />
            <Text
              style={{
                color: '#003870',
                fontFamily: semiboldFont,
                fontSize: unit(10),
                lineHeight: unit(14),
              }}
            >
              2.4 km away
            </Text>
          </View>
          <Text
            style={{
              color: '#5f6366',
              fontFamily: regularFont,
              fontSize: unit(10),
              lineHeight: unit(14),
            }}
          >
            ₱10.80/kWh
          </Text>
          <Text
            style={{
              color: '#5f6366',
              fontFamily: regularFont,
              fontSize: unit(10),
              lineHeight: unit(14),
            }}
          >
            ₱87.50 idle fee per 5min.
          </Text>
        </View>

        <Divider className='bg-gray-300 ' />

        <ChargersDropdown unit={unit} fontsLoaded={fontsLoaded} />

        <View
          style={{
            flexDirection: 'row',
            gap: unit(8),
            marginTop: unit(4),
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Start charging"
            accessibilityState={{ disabled: false }}
            disabled={false}
            onPress={onStartCharging}
            style={{ flex: 1 }}
          >
            <LinearGradient
              colors={['#0178cf', '#003870']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{
                height: unit(46),
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: unit(24),
              }}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={{
                  color: '#ffffff',
                  fontFamily: semiboldFont,
                  fontSize: unit(14),
                  letterSpacing: unit(1),
                  includeFontPadding: false,
                }}
              >
                START CHARGING
              </Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Directions"
            accessibilityState={{ disabled: false }}
            disabled={false}
            onPress={onDirections}
            style={{
              flex: 1,
              height: unit(46),
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.22)',
              borderRadius: unit(24),
            }}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                color: '#0076b8',
                fontFamily: semiboldFont,
                fontSize: unit(14),
                letterSpacing: unit(1),
                includeFontPadding: false,
              }}
            >
              DIRECTIONS
            </Text>
          </Pressable>
        </View>

      </View>
    </View>
  );
}