import { useEffect, useState } from 'react';

type Options = {
  stationId: string;
  active: boolean;
  closeRequestKey: number;
  expanded: boolean;
};

export default function useSelectedCharger({
  stationId,
  active,
  closeRequestKey,
  expanded,
}: Options) {
  const [selectedChargerId, setSelectedChargerId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedChargerId(null);
  }, [stationId]);

  useEffect(() => {
    if (closeRequestKey > 0 || !active || !expanded) {
      setSelectedChargerId(null);
    }
  }, [active, closeRequestKey, expanded]);

  return { selectedChargerId, setSelectedChargerId };
}