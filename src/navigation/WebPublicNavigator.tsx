// mobile/src/navigation/WebPublicNavigator.tsx
// Public web funnel. Mobile keeps its existing onboarding and auth navigator.
import React from 'react';
import { Platform } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { WebLandingScreen } from '../screens/WebLandingScreen';
import { WebGuestItineraryScreen } from '../screens/WebGuestItineraryScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';

const Stack = createStackNavigator();

const getInitialRouteName = () => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 'Landing';

  const authRoute = new URLSearchParams(window.location.search).get('auth');
  const journey = new URLSearchParams(window.location.search).get('journey');
  if (journey === 'create') return 'GuestItinerary';
  if (authRoute === 'login') return 'Login';
  if (authRoute === 'signup') return 'Signup';
  return 'Landing';
};

export const WebPublicNavigator = () => (
  <Stack.Navigator
    id="WebPublicStack"
    initialRouteName={getInitialRouteName()}
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Landing" component={WebLandingScreen} />
    <Stack.Screen name="GuestItinerary" component={WebGuestItineraryScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Signup" component={SignupScreen} />
  </Stack.Navigator>
);
