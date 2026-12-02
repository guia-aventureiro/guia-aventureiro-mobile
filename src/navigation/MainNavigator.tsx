// mobile/src/navigation/MainNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { DashboardScreen } from '../screens/DashboardScreen';
import { GenerateScreen } from '../screens/GenerateScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ItineraryDetailScreen } from '../screens/ItineraryDetailScreen';
import { EditPreferencesScreen } from '../screens/EditPreferencesScreen';
import { AchievementsScreen } from '../screens/AchievementsScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { useColors } from '../hooks/useColors';
import { Platform, Text, StyleSheet, useWindowDimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { EditItineraryScreen } from '../screens/EditItineraryScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { RecommendationsScreen } from '../screens/RecommendationsScreen';
import { BudgetScreen } from '../screens/BudgetScreen';
import { MapScreen } from '../platform/MapScreen';
import { NotificationSettingsScreen } from '../screens/NotificationSettingsScreen';
import { PricingScreen } from '../screens/PricingScreen';
import { UsageScreen } from '../screens/UsageScreen';
import UpgradeWebviewScreen from '../platform/UpgradeCheckout';
import { useNotifications } from '../hooks/useNotifications';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack do Dashboard (adicionar EditItinerary)
const DashboardStack = () => {
  return (
    <Stack.Navigator
      id="DashboardStack"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="DashboardMain" component={DashboardScreen} />
      <Stack.Screen name="ItineraryDetail" component={ItineraryDetailScreen} />
      <Stack.Screen name="EditItinerary" component={EditItineraryScreen} />
      <Stack.Screen name="Budget" component={BudgetScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Usage" component={UsageScreen} />
      <Stack.Screen name="UpgradeWebview" component={UpgradeWebviewScreen} />
    </Stack.Navigator>
  );
};

// Stack de Geração (pode adicionar mais telas depois)
const GenerateStack = () => {
  return (
    <Stack.Navigator
      id="GenerateStack"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="GenerateMain" component={GenerateScreen} />
      <Stack.Screen name="ItineraryDetail" component={ItineraryDetailScreen} />
      <Stack.Screen name="EditItinerary" component={EditItineraryScreen} />
      <Stack.Screen name="Budget" component={BudgetScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Usage" component={UsageScreen} />
      <Stack.Screen name="UpgradeWebview" component={UpgradeWebviewScreen} />
    </Stack.Navigator>
  );
};

// Stack de Perfil
const ProfileStack = () => {
  return (
    <Stack.Navigator
      id="ProfileStack"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen name="UpgradeWebview" component={UpgradeWebviewScreen} />
      <Stack.Screen name="EditPreferences" component={EditPreferencesScreen} />
      <Stack.Screen name="Achievements" component={AchievementsScreen} />
      <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Usage" component={UsageScreen} />
    </Stack.Navigator>
  );
};

// Stack de Explorar
const ExploreStack = () => {
  return (
    <Stack.Navigator
      id="ExploreStack"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="ExploreMain" component={ExploreScreen} />
      <Stack.Screen name="RecommendationsMain" component={RecommendationsScreen} />
      <Stack.Screen name="ItineraryDetail" component={ItineraryDetailScreen} />
      <Stack.Screen name="EditItinerary" component={EditItineraryScreen} />
      <Stack.Screen name="Budget" component={BudgetScreen} />
      <Stack.Screen name="Map" component={MapScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Usage" component={UsageScreen} />
      <Stack.Screen name="UpgradeWebview" component={UpgradeWebviewScreen} />
    </Stack.Navigator>
  );
};

// Stack de Notificações
const NotificationsStack = () => {
  return (
    <Stack.Navigator
      id="NotificationsStack"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="NotificationsMain" component={NotificationsScreen} />
      <Stack.Screen name="ItineraryDetail" component={ItineraryDetailScreen} />
      <Stack.Screen name="EditItinerary" component={EditItineraryScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Usage" component={UsageScreen} />
      <Stack.Screen name="UpgradeWebview" component={UpgradeWebviewScreen} />
    </Stack.Navigator>
  );
};

// Ícones customizados (simples, usando emoji)
const TabIcon = ({ icon, focused }: { icon: string; focused: boolean }) => (
  <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>{icon}</Text>
);

export const MainNavigator = () => {
  const colors = useColors();
  const { unreadCount } = useNotifications();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 900;

  return (
    <Tab.Navigator
      id="MainTabs"
      screenOptions={{
        headerShown: false,
        sceneStyle:
          Platform.OS === 'web'
            ? { width: '100%', maxWidth: 1200, alignSelf: 'center' }
            : undefined,
        tabBarPosition: isDesktopWeb ? 'left' : 'bottom',
        tabBarLabelPosition: isDesktopWeb ? 'beside-icon' : 'below-icon',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: isDesktopWeb
          ? {
              width: 220,
              paddingTop: 24,
              paddingHorizontal: 12,
              borderRightWidth: 1,
              borderRightColor: colors.border,
              backgroundColor: colors.card,
            }
          : {
              paddingBottom: insets.bottom + 4,
              paddingTop: 8,
              height: 60 + insets.bottom,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              backgroundColor: colors.card,
            },
        tabBarLabelStyle: {
          fontSize: isDesktopWeb ? 14 : 12,
          fontWeight: '600',
          marginBottom: isDesktopWeb ? 0 : 5,
        },
        tabBarItemStyle: isDesktopWeb
          ? { height: 48, borderRadius: 6, marginBottom: 4 }
          : undefined,
        tabBarActiveBackgroundColor: isDesktopWeb ? '#E8F2F4' : undefined,
        tabBarAccessibilityLabel: 'main-tabs',
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardStack}
        options={{
          tabBarLabel: 'Roteiros',
          tabBarIcon: ({ focused, color }) =>
            Platform.OS === 'web' ? (
              <MaterialCommunityIcons name="map-outline" size={22} color={color} />
            ) : (
              <TabIcon icon="🗺️" focused={focused} />
            ),
          tabBarAccessibilityLabel: 'tab-dashboard',
          tabBarButtonTestID: 'tab-dashboard',
        }}
      />
      <Tab.Screen
        name="Explore"
        component={ExploreStack}
        options={{
          tabBarLabel: 'Explorar',
          tabBarIcon: ({ focused, color }) =>
            Platform.OS === 'web' ? (
              <MaterialCommunityIcons name="compass-outline" size={22} color={color} />
            ) : (
              <TabIcon icon="🌍" focused={focused} />
            ),
          tabBarAccessibilityLabel: 'tab-explore',
          tabBarButtonTestID: 'tab-explore',
        }}
      />
      <Tab.Screen
        name="Generate"
        component={GenerateStack}
        options={{
          tabBarLabel: 'Criar',
          tabBarIcon: ({ focused, color }) =>
            Platform.OS === 'web' ? (
              <MaterialCommunityIcons name="plus-circle-outline" size={22} color={color} />
            ) : (
              <TabIcon icon="➕" focused={focused} />
            ),
          tabBarAccessibilityLabel: 'tab-generate',
          tabBarButtonTestID: 'tab-generate',
        }}
      />
      <Tab.Screen
        name="Notifications"
        component={NotificationsStack}
        options={{
          tabBarLabel: 'Alertas',
          tabBarIcon: ({ focused, color }) =>
            Platform.OS === 'web' ? (
              <MaterialCommunityIcons name="bell-outline" size={22} color={color} />
            ) : (
              <TabIcon icon="🔔" focused={focused} />
            ),
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarAccessibilityLabel: 'tab-notifications',
          tabBarButtonTestID: 'tab-notifications',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ focused, color }) =>
            Platform.OS === 'web' ? (
              <MaterialCommunityIcons name="account-circle-outline" size={22} color={color} />
            ) : (
              <TabIcon icon="👤" focused={focused} />
            ),
          tabBarAccessibilityLabel: 'tab-profile',
          tabBarButtonTestID: 'tab-profile',
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    fontSize: 24,
    opacity: 0.5,
  },
  tabIconFocused: {
    opacity: 1,
    transform: [{ scale: 1.1 }],
  },
});
