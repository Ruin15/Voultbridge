import { BlurView } from "expo-blur";
import { ChevronDown, CarFront } from "lucide-react-native";
import { useState } from 'react';
import type { RefObject } from 'react';
import { Pressable, View, Text} from "react-native";
import VehicleContent from './VehicleContent';


type SelectVehicleProps = {
    unit: (value: number) => number;
    mapBlurTarget: RefObject<View | null>;
    fontsLoaded: boolean;
};

const vehicles = [
  { id: 'tesla-model-3', name: 'Tesla Model 3', plateNumber: 'MID 3211', connector: 'Type 2' },
  { id: 'tesla-model-y', name: 'Tesla Model Y', plateNumber: 'LWD 2670', connector: 'CCS2' },
  { id: 'kia-ev6', name: 'Kia EV6', plateNumber: 'RGE 1234', connector: 'CCS2' },
  { id: 'bmw-i4', name: 'BMW i4', plateNumber: 'EFDS193HA', connector: 'CCS2' },
];

export default function SelectVehicle({unit, mapBlurTarget, fontsLoaded} : SelectVehicleProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedVehicleId, setSelectedVehicleId] = useState('tesla-model-3');

    const selectedVehicle =
      vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0];

    return (
      <View style={{ position: 'relative', flex: 1, minWidth: 0, zIndex: 20 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Select vehicle"
          onPress={() => setIsOpen((current) => !current)}
          className="border border-[rgba(50,58,63,0.08)] bg-[rgba(255,255,255,0.3)]"
          style={{
            flex: 1,
            minWidth: 0,
            flexDirection: 'row',
            alignItems: 'center',
            height: unit(50),
            borderRadius: unit(100),
            overflow: 'hidden',
          }}
        >
          <BlurView
            blurTarget={mapBlurTarget}
            intensity={30}
            tint="light"
            blurMethod="dimezisBlurViewSdk31Plus"
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: 'row',
              alignItems: 'center',
              height: unit(50),
              paddingHorizontal: unit(12),
              gap: unit(8),
              borderRadius: unit(100),
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.08)',
              backgroundColor: 'rgba(255,255,255,0.3)',
            }}
          >
            <CarFront size={unit(20)} color="#323a3f" />
            <Text
              numberOfLines={1}
              style={{ fontSize: unit(14), lineHeight: unit(20) }}
              className={`flex-1 font-semibold text-[#323a3f] ${
                fontsLoaded ? 'font-[Poppins_600SemiBold]' : ''
              }`}
            >
              {selectedVehicle.name}
            </Text>
            <ChevronDown
              size={unit(20)}
              color="#323a3f"
              style={{ transform: [{ rotate: isOpen ? '180deg' : '0deg' }] }}
            />
          </BlurView>
        </Pressable>

        {isOpen ? (
          <VehicleContent
            unit={unit}
            vehicles={vehicles}
            selectedVehicleId={selectedVehicleId}
            fontsLoaded={fontsLoaded}
            onSelect={(vehicleId) => {
              setSelectedVehicleId(vehicleId);
              setIsOpen(false);
            }}
            onAddVehicle={() => setIsOpen(false)}
          />
        ) : null}
      </View>
    );
}