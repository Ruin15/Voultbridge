import StyleSheet from 'react-native';



export const PrimaryFont = 'font-face';

StyleSheet.create({
  '@font-face': {
    fontFamily: PrimaryFont,
    src: "url('./assets/fonts/BraveEightyone-Regular.ttf') format('truetype')",
    fontWeight: 'normal',
    fontStyle: 'normal',
    fontDisplay: 'swap',
  },
  '@font-face-2': {
    fontFamily: 'poppins-bold',
    fontWeight: 'bold',
    fontStyle: 'normal',
    fontDisplay: 'swap',
  },
   '@font-face-3': {
    fontFamily: 'poppins-regular',
    fontWeight: 'regular',
    fontStyle: 'regular',
    fontDisplay: 'swap',
  } 
});

