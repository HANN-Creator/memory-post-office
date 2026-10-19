import { Image } from 'react-native';
import { Marker, type MapMarkerProps } from 'react-native-maps';

type Props = Pick<MapMarkerProps, 'coordinate' | 'title' | 'description' | 'draggable' | 'onDragEnd' | 'onPress'> & { kind: 'current' | 'visit' | 'avoid' };
const images = {
  current: require('../../../assets/images/map/current.png'),
  visit: require('../../../assets/images/map/visit.png'),
  avoid: require('../../../assets/images/map/avoid.png'),
};

export function MapPin({ kind, ...props }: Props) {
  const current = kind === 'current';
  // Use React Native's Image so pins also render in bridgeless iOS builds.
  return <Marker {...props} anchor={{ x: 0.5, y: current ? 0.5 : 0.9 }}
    centerOffset={{ x: 0, y: current ? 0 : -24 }} zIndex={current ? 1 : 2}>
    <Image source={images[kind]} style={{ width: current ? 40 : 48, height: current ? 40 : 60 }} />
  </Marker>;
}
