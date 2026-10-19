import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import type { WeatherScene, WeatherSceneKind } from './scene';

const artwork: Record<WeatherSceneKind, ImageSourcePropType> = {
  sun: require('../../../assets/images/home-background.png'),
  cloud: require('../../../assets/images/weather/cloud.png'),
  rain: require('../../../assets/images/weather/rain.png'),
  snow: require('../../../assets/images/weather/snow.png'),
  fog: require('../../../assets/images/weather/fog.png'),
  storm: require('../../../assets/images/weather/storm.png'),
  moon: require('../../../assets/images/weather/moon.png'),
  neutral: require('../../../assets/images/weather/neutral.png'),
};

export function WeatherBackground({ scene, top, height }: { scene: WeatherScene; top: number; height: number }) {
  return <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    aria-hidden style={[styles.artwork, { top, height }]}>
    <Image source={artwork[scene.kind]} accessible={false} resizeMode="stretch" fadeDuration={0} style={styles.image} />
    {scene.shadeOpacity > 0 && <View style={[StyleSheet.absoluteFill, { backgroundColor: scene.shade, opacity: scene.shadeOpacity }]} />}
  </View>;
}

const styles = StyleSheet.create({
  artwork: { position: 'absolute', left: 0, width: '100%' },
  image: { width: '100%', height: '100%' },
});
