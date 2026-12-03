import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { type ReactNode } from 'react';
import { FONT_FAMILIES } from '../../constants/fonts';
import { FontsContext } from './fonts';

export default function FontsProvider({ children }: { children: ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    [FONT_FAMILIES.primaryDisplay]: require('../../../assets/fonts/BraveEightyoneRegular.ttf'),
    [FONT_FAMILIES.secondaryRegular]: Poppins_400Regular,
    [FONT_FAMILIES.secondaryMedium]: Poppins_500Medium,
    [FONT_FAMILIES.secondarySemibold]: Poppins_600SemiBold,
    [FONT_FAMILIES.secondaryBold]: Poppins_700Bold,
  });

  if (fontError) {
    throw fontError;
  }

  return (
    <FontsContext.Provider value={{ fontsLoaded }}>
      {children}
    </FontsContext.Provider>
  );
}
