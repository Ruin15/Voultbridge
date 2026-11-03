import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../../global.css';
import NavigationShell from '../components/navigation/NavigationShell';


export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GluestackUIProvider>
        <NavigationShell>
          <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
        </NavigationShell>
      </GluestackUIProvider>
    </GestureHandlerRootView>
  );
}
