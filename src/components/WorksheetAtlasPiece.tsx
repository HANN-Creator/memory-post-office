import { Image, View } from 'react-native';
import type { WorksheetAtlas } from '../data/worksheetAtlases';

export function WorksheetAtlasPiece({ atlas, index, label, size = 160, cropBorder = false }: { atlas: WorksheetAtlas; index: number; label: string; size?: number; cropBorder?: boolean }) {
  const column = index % atlas.columns;
  const row = Math.floor(index / atlas.columns);
  const aspect = atlas.cellAspectRatio ?? 1;
  const width = Math.min(size, size * aspect);
  const height = Math.min(size, size / aspect);
  const inset = cropBorder ? 0.065 : 0;
  const cellWidth = width / (1 - inset * 2);
  const cellHeight = height / (1 - inset * 2);
  return <View accessible accessibilityLabel={label} style={{ width, height, overflow: 'hidden', alignSelf: 'center', borderRadius: 14, marginBottom: 10 }}>
    <Image source={atlas.source} accessible={false} resizeMode="stretch" style={{ position: 'absolute',
      left: -(column + inset) * cellWidth, top: -(row + inset) * cellHeight,
      width: atlas.columns * cellWidth, height: atlas.rows * cellHeight }} />
  </View>;
}
