import type { ReactNode } from 'react';
import { View } from 'react-native';

type TabScreenProps = {
    children: ReactNode;
};

export default function TabScreen({ children }: TabScreenProps) {
    return (
        <View style={{ flex: 1, overflow: 'hidden', backgroundColor: '#f5f5f5' }}>
            {children}
        </View>
    );
}