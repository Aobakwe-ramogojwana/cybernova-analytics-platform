import React, { useState, useEffect } from 'react';
import { StatusBar } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NavigationContainer } from '@react-navigation/native';
import SplashScreen from './screens/SplashScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import Forgotpasswordscreen from './screens/Forgotpasswordscreen';
import MainStackNavigator from './navigation/MainStackNavigator';
import AdminLoginScreen from './screens/AdminLoginScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState('splash');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { user, isAdmin, isLoading } = useAuth();
  const { isDark, colors } = useTheme();

  useEffect(() => {
    if (currentScreen === 'splash') {
      const timer = setTimeout(() => {
        if (user && isAdmin) {
          setCurrentScreen('adminDashboard');
        } else if (user) {
          setCurrentScreen('home');
        } else {
          setCurrentScreen('onboarding');
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen, user, isAdmin]);

  useEffect(() => {
    if (!isLoading) {
      if (user && isAdmin) {
        setCurrentScreen('adminDashboard');
      } else if (user && currentScreen !== 'home') {
        setCurrentScreen('home');
      }
    }
  }, [isLoading, user, isAdmin, currentScreen]);

  const navigateTo = (screen) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentScreen(screen);
      setIsTransitioning(false);
    }, 100);
  };

  // Authenticated — show appropriate screen based on role
  if (user && !isLoading) {
    if (isAdmin) {
      return (
        <View style={styles.container}>
          <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.background} />
          <AdminDashboardScreen onNavigate={navigateTo} />
        </View>
      );
    }
    return (
      <View style={styles.container}>
        <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.background} />
        <MainStackNavigator />
      </View>
    );
  }

   // Not authenticated — show auth/onboarding flow
   let screenToRender;
   if (currentScreen === 'splash') screenToRender = <SplashScreen />;
   else if (currentScreen === 'onboarding') screenToRender = <OnboardingScreen onNavigate={navigateTo} />;
   else if (currentScreen === 'register') screenToRender = <RegisterScreen onNavigate={navigateTo} />;
   else if (currentScreen === 'forgotPassword') screenToRender = <Forgotpasswordscreen onNavigate={navigateTo} />;
   else if (currentScreen === 'adminLogin') screenToRender = <AdminLoginScreen onNavigate={navigateTo} />;
   else if (currentScreen === 'adminDashboard') screenToRender = <AdminDashboardScreen onNavigate={navigateTo} />;
   else screenToRender = <LoginScreen onNavigate={navigateTo} />;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.background} />
      {screenToRender}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider>
          <NavigationContainer>
            <AppContent />
          </NavigationContainer>
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
