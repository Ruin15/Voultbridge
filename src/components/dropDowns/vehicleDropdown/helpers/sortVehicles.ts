// Examples: [A, B, C, D] with selected C -> [C, A, B, D];
// selected A -> [A, B, C, D]; selected 'x' (missing) -> [A, B, C, D].
export function sortVehicles<T extends { id: string }>(
  vehicles: readonly T[],
  selectedId: string
): T[] {
  const selectedIndex = vehicles.findIndex(
    (vehicle) => vehicle.id === selectedId
  );

  if (selectedIndex === -1) {
    return [...vehicles];
  }

  return [
    vehicles[selectedIndex],
    ...vehicles.slice(0, selectedIndex),
    ...vehicles.slice(selectedIndex + 1),
  ];
}
