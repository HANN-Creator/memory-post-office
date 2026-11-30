import { Image, View } from 'react-native';
import type { WorksheetAtlas } from '../data/worksheetAtlases';

export function WorksheetAtlasPiece({ atlas, index, label, size = 160 }: { atlas: WorksheetAtlas; index: number; label: string; size?: number }) {
  const column = index % atlas.columns;
  const row = Math.floor(index / atlas.columns);
  return <View accessible accessibilityLabel={label} style={{ width: size, height: size, overflow: 'hidden', alignSelf: 'center', borderRadius: 14, marginBottom: 10 }}>
    <Image source={atlas.source} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: -column * size, top: -row * size, width: atlas.columns * size, height: atlas.rows * size }} />
  </View>;
}
