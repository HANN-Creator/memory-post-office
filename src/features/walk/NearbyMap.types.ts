import type { MapPosition } from './mapLocation';
import type { PlaceCoordinate, WalkPlace } from './places';

export type NearbyMapProps = {
  position: MapPosition | null; places: WalkPlace[]; avoidPlaces: WalkPlace[];
  detailed: boolean; topInset: number; recenterVersion: number;
  routeCoordinates?: PlaceCoordinate[];
};
