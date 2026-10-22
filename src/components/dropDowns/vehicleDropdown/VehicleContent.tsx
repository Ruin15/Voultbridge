import { LinearGradient } from 'expo-linear-gradient';
import { Car, Check } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import VehicleConnector from '@/components/Vehicle/VehicleConnector';
import AddVehicle from './AddVehicle';

type VehicleOption = {
  id: string;
  name: string;
  plateNumber: string;
  connector: string;
};

type VehicleContentProps = {
  unit: (value: number) => number;
  vehicles: VehicleOption[];
  selectedVehicleId: string;
  fontsLoaded: boolean;
  onSelect: (vehicleId: string) => void;
  onAddVehicle?: () => void;
};

// Vehicle dropdown contents and selection actions.
export default function VehicleContent({
  unit,
  vehicles,
  selectedVehicleId,
  fontsLoaded,
  onSelect,
  onAddVehicle,
}: VehicleContentProps) {
  const regularFont = fontsLoaded ? 'Poppins_400Regular' : undefined;
  const semiboldFont = fontsLoaded ? 'Poppins_600SemiBold' : undefined;

  // Vehicle dropdown panel container.
  return (
    <View
      style={{
        position: 'absolute',
        left: unit(-58),
        top: unit(58),
        width: unit(367),
        zIndex: 30,
      }}
    >
      {/* Vehicle options card. */}
      <View
        style={{
          overflow: 'hidden',
          borderRadius: unit(16),
          borderWidth: 1,
          borderColor: '#e3e6e8',
          backgroundColor: '#ffffff',
          shadowColor: '#172b3a',
          shadowOffset: { width: 0, height: unit(5) },
          shadowOpacity: 0.14,
          shadowRadius: unit(10),
          elevation: 7,
        }}
      >
        {/* Scrollable vehicle options, sized to show the 4 rows. */}
        <ScrollView
          style={{ maxHeight: unit(260) }}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {vehicles.map((vehicle) => {
            const isSelected = vehicle.id === selectedVehicleId;

            return (
              // Vehicle option row.
              <Pressable
                key={vehicle.id}
                accessibilityRole="button"
                accessibilityLabel={`Select ${vehicle.name}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => onSelect(vehicle.id)}
                style={{
                  minHeight: unit(65),
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: unit(12),
                  paddingHorizontal: unit(12),
                  borderBottomWidth: 1,
                  borderBottomColor: '#e7e9eb',
                  backgroundColor: '#ffffff',
                }}
              >
                <LinearGradient
                  colors={['#0178cf', '#003870']}
                  start={{ x: 0, y: 0.15 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    width: unit(40),
                    height: unit(40),
                    borderRadius: unit(20),
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Car size={unit(16)} color="#ffffff" strokeWidth={1.8} />
                </LinearGradient>

                <View style={{ flex: 1, minWidth: 0, justifyContent: 'center' }}>
                  
                  <Text
                    numberOfLines={1}
                    style={{
                      color: '#323a3f',
                      fontFamily: semiboldFont,
                      fontSize: unit(14),
                      lineHeight: unit(18),
                    }}
                  >
                    {vehicle.name}
                  </Text>

                  <View style={{ flexDirection: 'row', gap: unit(8), marginTop: unit(2) }}>  
                      <Text
                        numberOfLines={1}
                        style={{
                          marginTop: unit(2),
                          color: '#92979b',
                          fontFamily: regularFont,
                          fontSize: unit(11),
                          lineHeight: unit(14),
                        }}
                      >
                        {vehicle.plateNumber}
                      </Text>
                  
                    <VehicleConnector
                      connector={vehicle.connector}
                      unit={unit}
                      fontsLoaded={fontsLoaded}
                    />
                    
                  </View>
                    


                </View>

                {isSelected ? (
                  <Check size={unit(20)} color="#003870" strokeWidth={1.8} />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Add-vehicle action row. */}
        <AddVehicle
          unit={unit}
          fontsLoaded={fontsLoaded}
          onPress={onAddVehicle}
        />
      </View>
    </View>
  );
}
