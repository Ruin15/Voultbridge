import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import '../../global.css';
import IntroOverlay from '../components/IntroOverlay';
import NavigationShell from '../components/navigation/NavigationShell';
import { FontsProvider } from '../context/FontsContext';
import { introState } from '../lib/introState';

SplashScreen.preventAutoHideAsync(); // hipuson ang native splash hasta handa ang overlay
SystemUI.setBackgroundColorAsync('#f5f5f5');

const BG = '#f5f5f5';

export default function RootLayout() {
  const [introDone, setIntroDone] = useState(introState.shown);

  const handleDone = useCallback(() => {
    introState.shown = true;
    setIntroDone(true);
  }, []);

  return (
    <FontsProvider>
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: BG }}>
        <GluestackUIProvider>
          <NavigationShell>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'none',
                contentStyle: { backgroundColor: BG },
              }}
            />
          </NavigationShell>
        </GluestackUIProvider>

        {!introDone && <IntroOverlay onDone={handleDone} />}
      </GestureHandlerRootView>
    </FontsProvider>
  );
}