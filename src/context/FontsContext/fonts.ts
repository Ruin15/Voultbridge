import { createContext } from 'react';

export type FontsContextValue = {
  fontsLoaded: boolean;
};

export const FontsContext = createContext<FontsContextValue | null>(null);
