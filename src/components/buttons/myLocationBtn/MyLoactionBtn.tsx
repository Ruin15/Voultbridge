import { Locate } from 'lucide-react-native';
import {Pressable, Text} from 'react-native';

type MyLocationBtnProps = {
    unit: (value: number) => number;
};


export default function MyLocationBtn({unit} : MyLocationBtnProps) {
    return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Center map on your location"
            style={{
              right: unit(16),
              bottom: unit(132),
              width: unit(36),
              height: unit(36),
              position: 'absolute',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: unit(100),
              borderWidth: 1,
              borderColor: 'rgba(50,58,63,0.12)',
              backgroundColor: 'rgba(255,255,255,0.12)',
            }}
          >
            <Locate size={unit(15)} />
          </Pressable>
    );}