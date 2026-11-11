import * as Linking from 'expo-linking';
import { Alert } from 'react-native';
import { useRef, useState } from 'react';
import type { StationCoordinate } from '../../../../types/station';
import { getGoogleMapsDirectionsUrl } from '../../../../utils/station';

export default function useDirectionConfirmation(
  coordinate: StationCoordinate,
) {
  const [visible, setVisible] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const directionPressRef = useRef(false);
  const confirmPressRef = useRef(false);

  const close = () => {
    directionPressRef.current = false;
    if (!confirming) confirmPressRef.current = false;
    setVisible(false);
  };

  const open = () => {
    if (directionPressRef.current || confirmPressRef.current) return;
    directionPressRef.current = true;
    setVisible(true);
  };

  const confirm = async () => {
    if (confirmPressRef.current) return;
    confirmPressRef.current = true;
    setConfirming(true);

    try {
      const mapsUrl = getGoogleMapsDirectionsUrl(coordinate);
      await Linking.openURL(mapsUrl);
      confirmPressRef.current = false;
      setConfirming(false);
      setVisible(false);
      directionPressRef.current = false;
    } catch (error) {
      confirmPressRef.current = false;
      directionPressRef.current = false;
      setConfirming(false);
      setVisible(false);
      Alert.alert(
        'Could not open Google Maps',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  return { visible, confirming, open, close, confirm };
}
