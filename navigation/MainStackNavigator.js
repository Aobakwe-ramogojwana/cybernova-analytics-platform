import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import MainTabNavigator from './MainTabNavigator';
import ProfileScreen from '../screens/ProfileScreen';
import ServiceRequestScreen from '../screens/ServiceRequestScreen';
import ChatScreen from '../screens/ChatScreen';
import WebinarScreen from '../screens/WebinarScreen';

const Stack = createStackNavigator();

export default function MainStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="ServiceRequest" component={ServiceRequestScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="Webinar" component={WebinarScreen} />
    </Stack.Navigator>
  );
}
