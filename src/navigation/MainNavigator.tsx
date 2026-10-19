import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, type IconName } from '../components/AppIcon';
import { HomeNavigator } from './HomeNavigator';
import { AlbumScreen } from '../screens/AlbumScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { colors, fonts } from '../theme';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const tabContent: Record<string, { label: string; icon: IconName }> = {
  Home: { label: '홈', icon: 'home' },
  Album: { label: '추억앨범', icon: 'album' },
  Profile: { label: '내 정보', icon: 'profile' },
};

function MainTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(20, insets.bottom) }]}>
      {state.routes.map((route, index) => {
        const selected = state.index === index;
        const { label, icon } = tabContent[route.name];
        function press() {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!selected && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        }
        return (
          <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={label}
            accessibilityState={{ selected }} aria-selected={selected} onPress={press}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            style={({ pressed }) => [styles.tab, pressed && styles.pressed]}>
            <View style={[styles.tabContent, selected && styles.selected]}>
              <AppIcon name={icon} color={selected ? '#876B2E' : '#7A826D'} />
              <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MainNavigator() {
  return (
    <Tab.Navigator initialRouteName="Home" backBehavior="initialRoute" tabBar={(props) => <MainTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeNavigator} options={{ title: '홈', popToTopOnBlur: true }} />
      <Tab.Screen name="Album" component={AlbumScreen} options={{ title: '추억앨범' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: '내 정보' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 8, backgroundColor: colors.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#EBE9DE' },
  tab: { flex: 1, alignItems: 'center', minHeight: 58, paddingHorizontal: 4 },
  tabContent: { minWidth: 80, maxWidth: '100%', minHeight: 58, paddingVertical: 4, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 17, gap: 1 },
  selected: { backgroundColor: '#FFF3CB' },
  label: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#717865', textAlign: 'center', includeFontPadding: false },
  selectedLabel: { fontFamily: fonts.bold, color: '#725824' },
  pressed: { opacity: 0.7 },
});
