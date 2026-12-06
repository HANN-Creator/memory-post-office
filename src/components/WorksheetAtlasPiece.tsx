import { Image, View } from 'react-native';
import type { WorksheetAtlas } from '../data/worksheetAtlases';

export function WorksheetAtlasPiece({ atlas, index, label, size = 160 }: { atlas: WorksheetAtlas; index: number; label: string; size?: number }) {
  const column = index % atlas.columns;
  const row = Math.floor(index / atlas.columns);
  const aspect = atlas.cellAspectRatio ?? 1;
  const width = Math.min(size, size * aspect);
  const height = Math.min(size, size / aspect);
  return <View accessible accessibilityLabel={label} style={{ width, height, overflow: 'hidden', alignSelf: 'center', borderRadius: 14, marginBottom: 10 }}>
    <Image source={atlas.source} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: -column * width, top: -row * height, width: atlas.columns * width, height: atlas.rows * height }} />
  </View>;
}
