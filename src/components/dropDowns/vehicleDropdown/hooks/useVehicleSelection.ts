import { useCallback, useMemo, useRef, useState } from 'react';
import { sortVehicles } from '../helpers/sortVehicles';
import type { Vehicle } from '../types/selectVehicle.types';

export default function useVehicleSelection(vehicles: Vehicle[]) {
  const [selectedVehicleId, setSelectedVehicleId] = useState('tesla-model-3');
  const [pendingVehicleId, setPendingVehicleId] = useState<string | null>(null);
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [activationGeneration, setActivationGeneration] = useState(0);
  const activationGenerationRef = useRef(0);

  const handleMenuExitComplete = useCallback(() => {
    if (pendingVehicleId !== null) {
      setSelectedVehicleId(pendingVehicleId);
    }

    setPendingVehicleId(null);
    setActivatingId(null);
  }, [pendingVehicleId]);

  const orderedVehicles = useMemo(
    () => sortVehicles(vehicles, selectedVehicleId),
    [selectedVehicleId, vehicles]
  );
  const selectedVehicle =
    vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? vehicles[0];

  const handleSelect = useCallback((vehicleId: string) => {
    const nextGeneration = activationGenerationRef.current + 1;
    activationGenerationRef.current = nextGeneration;
    setPendingVehicleId(vehicleId);
    setActivatingId(vehicleId);
    setActivationGeneration(nextGeneration);
  }, []);

  const pendingVehicle =
    vehicles.find((vehicle) => vehicle.id === pendingVehicleId) ?? null;
  const effectiveVehicle = pendingVehicle ?? selectedVehicle;

  const handleCheckFinish = useCallback((generation: number) => {
    if (generation !== activationGenerationRef.current) return;
    setActivatingId(null);
  }, []);

  return {
    selectedVehicleId,
    pendingVehicleId,
    activatingId,
    activationGeneration,
    selectedVehicle,
    orderedVehicles,
    handleMenuExitComplete,
    handleSelect,
    effectiveVehicle,
    handleCheckFinish,
  };
}
