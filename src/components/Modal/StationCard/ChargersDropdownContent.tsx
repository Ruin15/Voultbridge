import { LinearGradient } from 'expo-linear-gradient';
import { CarFront, PlugZap, Zap } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

type ChargersDropdownContentProps = {
  unit: (value: number) => number;
  fontsLoaded: boolean;
};

const chargers = [
  {
    id: 'point-2',
    status: 'AVAILABLE',
    statusColor: '#79bd83',
    point: 'POINT 2',
    output: '22 kW',
    price: '₱19.80',
    slots: '2/2',
    connector: 'Type 2',
  },
  {
    id: 'point-1',
    status: 'ONE AVAILABLE',
    statusColor: '#e7cf42',
    point: 'POINT 1',
    output: '22 kW',
    price: '₱20.80',
    slots: '1/2',
    connector: 'CCS2',
  },
  {
    id: 'point-3',
    status: 'OCCUPIED',
    statusColor: '#e35f78',
    point: 'POINT 3',
    output: '22 kW',
    price: '₱20.80',
    slots: '0/2',
    connector: 'CCS2',
  },
];

// Expanded charger list, photo carousel, and charging point details.
export default function ChargersDropdownContent({
  unit,
  fontsLoaded,
}: ChargersDropdownContentProps) {
  const regularFont = fontsLoaded ? 'Poppins_400Regular' : undefined;
  const semiboldFont = fontsLoaded ? 'Poppins_600SemiBold' : undefined;
  const [activePhoto, setActivePhoto] = useState(0);

  return (
    <ScrollView 
    showsVerticalScrollIndicator={false}
    style={{ 
      paddingBottom: unit(2),
      minHeight: unit(150),
      maxHeight: unit(360),
      gap: unit(8),
    }}
    >
      {/* Horizontal station photo carousel; illustrations keep the UI self-contained. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: unit(8) }}
        onMomentumScrollEnd={(event) => {
          const photoIndex = Math.round(event.nativeEvent.contentOffset.x / unit(256));
          setActivePhoto(Math.min(photoIndex, 3));
        }}
        style={{
          height: unit(132),
          marginTop: unit(2),
        }}
      >
        <StationIllustration unit={unit} variant="vehicle" />
        <StationIllustration unit={unit} variant="charger" />
        <StationIllustration unit={unit} variant="vehicle" />
        <StationIllustration unit={unit} variant="charger" />
      </ScrollView>

      {/* Carousel page indicator. */}
      <View
        accessibilityLabel={`Photo ${activePhoto + 1} of 4`}
        style={{
          height: unit(22),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: unit(5),
        }}
      >
        {[0, 1, 2, 3].map((dot) => (
          <View
            key={dot}
            style={{
              width: unit(5),
              height: unit(5),
              borderRadius: unit(3),
              backgroundColor: dot === activePhoto ? '#45b9e3' : '#c8cacc',
            }}
          />
        ))}
      </View>

      {/* Charger status and specification cards. */}
      <View style={{ gap: unit(8) }}>
        {chargers.map((charger) => (
          <View
            key={charger.id}
            style={{
              minHeight: unit(108),
              paddingHorizontal: unit(12),
              paddingVertical: unit(9),
              borderRadius: unit(10),
              borderWidth: 1,
              borderColor: '#e1e5e8',
              backgroundColor: '#ffffff',
              shadowColor: '#17384d',
              shadowOffset: { width: 0, height: unit(1) },
              shadowOpacity: 0.06,
              shadowRadius: unit(3),
              elevation: 1,
            }}
          >
            {/* Charger availability label and point name. */}
            <View
              style={{
                minHeight: unit(34),
                paddingBottom: unit(5),
                borderBottomWidth: 1,
                borderBottomColor: '#eceeef',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(5) }}>
                <View
                  style={{
                    width: unit(7),
                    height: unit(7),
                    borderRadius: unit(4),
                    backgroundColor: charger.statusColor,
                  }}
                />
                <Text
                  style={{
                    color: '#62696d',
                    fontFamily: regularFont,
                    fontSize: unit(8),
                    lineHeight: unit(11),
                  }}
                >
                  {charger.status}
                </Text>
              </View>
              <Text
                style={{
                  marginTop: unit(1),
                  color: '#07517b',
                  fontFamily: semiboldFont,
                  fontSize: unit(12),
                  lineHeight: unit(16),
                }}
              >
                {charger.point}
              </Text>
            </View>

            {/* Four-column charger specifications. */}
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                paddingTop: unit(7),
              }}
            >
              <SpecColumn label="OUTPUT" value={charger.output} unit={unit} font={semiboldFont} />
              <SpecColumn label="PRICE/KWH" value={charger.price} unit={unit} font={semiboldFont} />
              <SpecColumn label="SLOTS" value={charger.slots} unit={unit} font={semiboldFont} />
              <View style={{ flex: 1.35, minWidth: 0 }}>
                <Text
                  numberOfLines={1}
                  style={{
                    color: '#42494d',
                    fontFamily: regularFont,
                    fontSize: unit(8),
                    lineHeight: unit(11),
                  }}
                >
                  CONNECTOR
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: unit(3),
                    marginTop: unit(3),
                  }}
                >
                  <PlugZap size={unit(11)} color="#323a3f" />
                  <Text
                    numberOfLines={1}
                    style={{
                      flexShrink: 1,
                      color: '#164e73',
                      fontFamily: semiboldFont,
                      fontSize: unit(10),
                      lineHeight: unit(14),
                    }}
                  >
                    {charger.connector}
                  </Text>
                  <Zap size={unit(10)} color="#323a3f" />
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

// Consistently formats a label/value pair in the charger specification row.
function SpecColumn({
  label,
  value,
  unit,
  font,
}: {
  label: string;
  value: string;
  unit: (value: number) => number;
  font: string | undefined;
}) {
  return (
    <View style={{ flex: 1, minWidth: 0 }}>
      <Text
        numberOfLines={1}
        style={{
          color: '#42494d',
          fontSize: unit(8),
          lineHeight: unit(11),
        }}
      >
        {label}
      </Text>
      <Text
        numberOfLines={1}
        style={{
          marginTop: unit(3),
          color: '#164e73',
          fontFamily: font,
          fontSize: unit(13),
          lineHeight: unit(17),
        }}
      >
        {value}
      </Text>
    </View>
  );
}

// Self-contained decorative station imagery used in the Figma carousel layout.
function StationIllustration({
  unit,
  variant,
}: {
  unit: (value: number) => number;
  variant: 'vehicle' | 'charger';
}) {
  const isVehicle = variant === 'vehicle';

  return (
    <LinearGradient
      colors={isVehicle ? ['#d8d6cd', '#aeb9b4', '#687b78'] : ['#a7c4a0', '#677f69', '#354b45']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: unit(248),
        height: unit(124),
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: unit(18),
          height: unit(1),
          backgroundColor: 'rgba(255,255,255,0.55)',
          transform: [{ rotate: '-4deg' }],
        }}
      />
      {isVehicle ? (
        <View
          style={{
            width: unit(115),
            height: unit(34),
            marginTop: unit(26),
            borderRadius: unit(18),
            backgroundColor: '#f2f3f1',
            borderWidth: 1,
            borderColor: 'rgba(30,55,65,0.25)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CarFront size={unit(54)} color="#3f6370" strokeWidth={1.25} />
          <View
            style={{
              position: 'absolute',
              left: unit(18),
              bottom: unit(-5),
              width: unit(12),
              height: unit(12),
              borderRadius: unit(6),
              backgroundColor: '#26383b',
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: unit(18),
              bottom: unit(-5),
              width: unit(12),
              height: unit(12),
              borderRadius: unit(6),
              backgroundColor: '#26383b',
            }}
          />
        </View>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: unit(20) }}>
          <View
            style={{
              width: unit(38),
              height: unit(76),
              borderRadius: unit(5),
              borderWidth: 2,
              borderColor: '#f4f4ee',
              backgroundColor: '#e8eee5',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Zap size={unit(20)} color="#1681ba" fill="#1681ba" />
          </View>
          <CarFront size={unit(70)} color="#e8ece6" strokeWidth={1.2} />
        </View>
      )}
    </LinearGradient>
  );
}