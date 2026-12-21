import 'react-native-gesture-handler';

import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PreferencesProvider } from './state/PreferencesProvider';
import { HomeScreen } from './screens/HomeScreen';
import { runSelfTests } from './lib/selfTests';
import { BusinessesScreen } from './screens/BusinessesScreen';
import { EventsScreen } from './screens/EventsScreen';
import { FriendsScreen } from './screens/FriendsScreen';
import { MapScreen } from './screens/MapScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { colors, spacing } from './theme/tokens';

export type RootTabParamList = {
  Home: undefined;
  Friends: undefined;
  Businesses: undefined;
  Events: undefined;
  Map: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const tabIcons = {
  Home: { inactive: 'home-outline', active: 'home' },
  Friends: { inactive: 'people-outline', active: 'people' },
  Businesses: { inactive: 'business-outline', active: 'business' },
  Events: { inactive: 'calendar-outline', active: 'calendar' },
  Map: { inactive: 'map-outline', active: 'map' },
  Profile: { inactive: 'person-outline', active: 'person' },
} as const;

if (__DEV__) {
  runSelfTests();
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bg} />
      <NavigationContainer
        theme={{
          dark: false,
          colors: {
            primary: colors.primary,
            background: colors.bg,
            card: colors.card,
            text: colors.text,
            border: colors.border,
            notification: colors.accent,
          },
        }}
      >
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.subtext,
            tabBarLabelStyle: styles.tabLabel,
            tabBarStyle: styles.tabBar,
            tabBarItemStyle: styles.tabItem,
            tabBarIcon: ({ color, focused, size }) => {
              const icon = focused ? tabIcons[route.name].active : tabIcons[route.name].inactive;
              return <Ionicons name={icon} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Friends" component={FriendsScreen} options={{tabBarLabel:"Circles"}} />
          <Tab.Screen name="Businesses" component={BusinessesScreen} options={{tabBarLabel:"Places"}} />
          <Tab.Screen name="Events" component={EventsScreen} />
          <Tab.Screen name="Map" component={MapScreen} />
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </PreferencesProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    minHeight: 68,
    paddingTop: spacing(2),
    paddingBottom: spacing(3),
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  tabItem: {
    paddingVertical: spacing(1),
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '800',
  },
});
