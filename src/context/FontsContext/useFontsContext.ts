import { useContext } from 'react';
import { FontsContext } from './fonts';

export default function useFontsContext() {
  const fonts = useContext(FontsContext);
  if (!fonts) {
    throw new Error('useFontsContext must be used within FontsProvider');
  }
  return fonts;
}
