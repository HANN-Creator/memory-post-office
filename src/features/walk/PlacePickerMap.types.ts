import type { MapPosition } from './mapLocation';
import type { PlaceCoordinate, WalkPlaceKind } from './places';

export type PlacePickerMapProps = {
  kind: WalkPlaceKind;
  detailed: boolean;
  position: MapPosition | null;
  coordinate: PlaceCoordinate | null;
  recenterVersion: number;
  onSelect: (coordinate: PlaceCoordinate) => void;
};
