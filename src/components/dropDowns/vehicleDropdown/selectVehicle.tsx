import { BlurView } from "expo-blur";
import { ChevronDown, CarFront } from "lucide-react-native";
import { Pressable, View, Text} from "react-native";


type SelectVehicleProps = {
    unit: (value: number) => number;
    mapBlurTarget: (value: View | null) => void;
    fontsLoaded: boolean;
};



export default function SelectVehicle({unit, mapBlurTarget, fontsLoaded} : SelectVehicleProps) {


    return (
            <Pressable
                accessibilityRole="button"
                accessibilityLabel="Select vehicle"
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
                <CarFront size={unit(20)}/>
                <Text
                  numberOfLines={1}
                  style={{ fontSize: unit(14), lineHeight: unit(20) }}
                  className={`flex-1 font-semibold text-[#323a3f] ${
                    fontsLoaded ? 'font-[Poppins_600SemiBold]' : ''
                  }`}
                >
                  Tesla Model 3
                </Text>
                <ChevronDown size={unit(20)}/>
                  </BlurView>
            </Pressable>

    );
}