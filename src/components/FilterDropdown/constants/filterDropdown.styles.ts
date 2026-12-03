import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    overflow: 'hidden',
  },
  backdropTint: {
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  sheet: {
    overflow: 'hidden',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderTopColor: '#ffffff',
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  solidSheet: {
    backgroundColor: '#ffffff',
  },
});

export default styles;
