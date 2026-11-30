import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, type IconName } from '../components/AppIcon';
import { HomeNavigator } from './HomeNavigator';
import { ActivityNavigator } from './ActivityNavigator';
import { HistoryScreen } from '../screens/HistoryScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { colors, fonts } from '../theme';
import { NAV_RAIL_WIDTH, useAppLayout, useResponsiveTextStyles } from '../layout';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const tabContent: Record<keyof MainTabParamList, { label: string; icon: IconName }> = {
  Home: { label: '홈', icon: 'home' },
  History: { label: '내 기록', icon: 'book' },
  Activity: { label: '활동', icon: 'activity' },
  Profile: { label: '내 정보', icon: 'profile' },
};

function MainTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { rail, tablet } = useAppLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const focusedRoute = state.routes[state.index];
  const focusedScreen = getFocusedRouteNameFromRoute(focusedRoute);
  if (focusedScreen === 'ActivityComplete' || focusedScreen === 'DanceComplete') return null;

  return (
    <View accessibilityRole="tablist" style={[styles.bar, rail ? [styles.railBar, { paddingTop: Math.max(24, insets.top + 16), paddingBottom: Math.max(24, insets.bottom + 16) }] : { paddingBottom: Math.max(20, insets.bottom) }]}>
      <View style={[styles.tabs, rail && styles.railTabs]}>
        {state.routes.map((route, index) => {
          const selected = state.index === index;
          const { label, icon } = tabContent[route.name as keyof MainTabParamList];
          function press() {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!selected && !event.defaultPrevented) navigation.navigate(route.name, route.params);
          }
          return (
            <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={label}
              accessibilityState={{ selected }} aria-selected={selected} onPress={press}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
              style={({ pressed }) => [styles.tab, rail && styles.railTab, pressed && styles.pressed]}>
              <View style={[styles.tabContent, rail && styles.railTabContent, selected && styles.selected]}>
                <AppIcon name={icon} size={tablet ? 29 : 24} color={selected ? '#286335' : '#66715F'} />
                <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function MainNavigator() {
  const { rail } = useAppLayout();
  return (
    <Tab.Navigator initialRouteName="Home" backBehavior="initialRoute" tabBar={(props) => <MainTabBar {...props} />} screenOptions={{ headerShown: false, tabBarPosition: rail ? 'left' : 'bottom' }}>
      <Tab.Screen name="Home" component={HomeNavigator} options={{ title: '홈', popToTopOnBlur: true }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: '내 기록' }} />
      <Tab.Screen name="Activity" component={ActivityNavigator} options={{ title: '활동' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: '내 정보' }} />
    </Tab.Navigator>
  );
}

const baseStyles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 8, backgroundColor: colors.white, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#EBE9DE' },
  tabs: { width: '100%', maxWidth: 620, alignSelf: 'center', flexDirection: 'row' },
  railBar: { width: NAV_RAIL_WIDTH, flexDirection: 'column', borderTopWidth: 0, borderRightWidth: StyleSheet.hairlineWidth, borderRightColor: '#EBE9DE' },
  railTabs: { flexDirection: 'column', maxWidth: '100%', gap: 12 },
  tab: { flex: 1, alignItems: 'center', minHeight: 64, paddingHorizontal: 3 },
  railTab: { flex: 0, minHeight: 76, paddingHorizontal: 8 },
  tabContent: { width: 90, maxWidth: '100%', minHeight: 64, paddingVertical: 4, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', borderRadius: 17, gap: 1 },
  railTabContent: { width: '100%', minHeight: 76, paddingHorizontal: 4, gap: 3 },
  selected: { backgroundColor: '#E8F5E9' },
  label: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: '#717865', textAlign: 'center', includeFontPadding: false },
  selectedLabel: { fontFamily: fonts.bold, color: '#286335' },
  pressed: { opacity: 0.7 },
});

const tabletStyles = {
  tabs: { maxWidth: 900 },
  tab: { minHeight: 76 },
  tabContent: { width: 116, minHeight: 76 },
  railTab: { minHeight: 88 },
  railTabContent: { minHeight: 88 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
