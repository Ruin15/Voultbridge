import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { BAR_BORDER_WIDTH } from '../../constants/navBar.constants';
import { getBarBorderPath } from '../../helpers/navBarMath';

type BarBorderProps = {
  width: number;
  height: number;
  cx: number;
  cy: number;
  gapR: number;
  color: string;
};

export default function BarBorder({
  width,
  height,
  cx,
  cy,
  gapR,
  color,
}: BarBorderProps) {
  if (width === 0) return null;

  return (
    <Svg
      pointerEvents="none"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={[
        StyleSheet.absoluteFill,
        {
          top: 0,
          bottom: undefined,
          height,
        },
      ]}
    >
      <Path
        d={getBarBorderPath(width, height, cx, cy, gapR)}
        stroke={color}
        strokeWidth={BAR_BORDER_WIDTH}
        fill="none"
      />
    </Svg>
  );
}
