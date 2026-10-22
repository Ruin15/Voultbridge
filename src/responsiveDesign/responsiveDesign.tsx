import { useWindowDimensions } from "react-native";

const DESIGN_WIDTH = 401.481;
const DESIGN_HEIGHT = 873.75;

export function useResponsiveUnit() {
  const { width, height } = useWindowDimensions();

  const scale = Math.min(
    width / DESIGN_WIDTH,
    height / DESIGN_HEIGHT
  );

  const unit = (value: number) =>
    value * Math.max(0.85, Math.min(scale, 1.1));

  return { scale, unit };
}