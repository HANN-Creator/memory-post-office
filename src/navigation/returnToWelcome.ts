import { CommonActions, type NavigationAction } from '@react-navigation/native';

export function returnToWelcome(
  navigation: { dispatch: (action: NavigationAction) => void },
) {
  navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Welcome' }] }));
}
