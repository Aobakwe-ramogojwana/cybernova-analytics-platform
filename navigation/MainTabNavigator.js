import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Path, Circle, Line, Polyline, Rect,
} from 'react-native-svg';

import HomeScreen    from '../screens/HomeScreen';
import ScanLinkScreen from '../screens/ScanLinkScreen';
import ChatScreen    from '../screens/ChatScreen';
import HistoryScreen from '../screens/HistoryScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

// ─── Custom SVG Icons ─────────────────────────────────────────────────────────

function IconHome({ color, filled }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V10.5z"
        fill={filled ? 'rgba(0,212,255,0.15)' : 'transparent'}
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Rect
        x={9} y={14} width={6} height={7} rx={1}
        fill={filled ? 'rgba(0,212,255,0.22)' : 'transparent'}
        stroke={color}
        strokeWidth={1.5}
      />
    </Svg>
  );
}

function IconScan({ color, filled }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      {/* Corner brackets */}
      <Path d="M3 8V5a1 1 0 0 1 1-1h3"   stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M21 8V5a1 1 0 0 0-1-1h-3" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M3 16v3a1 1 0 0 0 1 1h3"  stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M21 16v3a1 1 0 0 1-1 1h-3" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      {/* Crosshair */}
      <Circle
        cx={12} cy={12} r={2.6}
        fill={filled ? 'rgba(0,212,255,0.18)' : 'transparent'}
        stroke={color}
        strokeWidth={1.5}
      />
      <Line x1={12} y1={8}    x2={12} y2={9.4}  stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={12} y1={14.6} x2={12} y2={16}   stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={8}  y1={12}   x2={9.4}  y2={12} stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      <Line x1={14.6} y1={12} x2={16}   y2={12} stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

function IconChat({ color, filled }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 14a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9z"
        fill={filled ? 'rgba(0,212,255,0.14)' : 'transparent'}
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Circle cx={8.5}  cy={10} r={1} fill={color} />
      <Circle cx={12}   cy={10} r={1} fill={color} />
      <Circle cx={15.5} cy={10} r={1} fill={color} />
    </Svg>
  );
}

function IconHistory({ color, filled }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle
        cx={12} cy={12} r={9}
        fill={filled ? 'rgba(0,212,255,0.08)' : 'transparent'}
        stroke={color}
        strokeWidth={1.6}
      />
      <Polyline
        points="12 7 12 12 15.5 14.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={12} cy={12} r={1} fill={color} />
    </Svg>
  );
}

function IconSettings({ color }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      {/* Three horizontal lines */}
      <Line x1={4} y1={6}  x2={20} y2={6}  stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={4} y1={12} x2={20} y2={12} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      <Line x1={4} y1={18} x2={20} y2={18} stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      {/* Slider knobs */}
      <Circle cx={8}  cy={6}  r={2.3} fill="rgba(3,10,25,1)" stroke={color} strokeWidth={1.5} />
      <Circle cx={16} cy={12} r={2.3} fill="rgba(3,10,25,1)" stroke={color} strokeWidth={1.5} />
      <Circle cx={10} cy={18} r={2.3} fill="rgba(3,10,25,1)" stroke={color} strokeWidth={1.5} />
    </Svg>
  );
}

// ─── Icon map ─────────────────────────────────────────────────────────────────

const ICON_MAP = {
  Home:     (props) => <IconHome     {...props} />,
  Scan:     (props) => <IconScan     {...props} />,
  Chat:     (props) => <IconChat     {...props} />,
  History:  (props) => <IconHistory  {...props} />,
  Settings: (props) => <IconSettings {...props} />,
};

// ─── Tab bar background ───────────────────────────────────────────────────────

function TabBarBg() {
  return (
    <BlurView intensity={24} tint="dark" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={['rgba(3,10,22,0.88)', 'rgba(4,14,32,0.97)']}
        style={StyleSheet.absoluteFill}
      />
      {/* Cyan top accent line */}
      <LinearGradient
        colors={['transparent', 'rgba(0,212,255,0.38)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.topAccent}
      />
    </BlurView>
  );
}

// ─── Tab icon wrapper ─────────────────────────────────────────────────────────

function TabIcon({ routeName, focused, color }) {
  const IconComp = ICON_MAP[routeName];
  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      {focused && <View style={styles.pillGlow} />}
      {IconComp && <IconComp color={color} filled={focused} />}
    </View>
  );
}

// ─── Navigator ────────────────────────────────────────────────────────────────

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: '#00d4ff',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.22)',
        tabBarLabelStyle: styles.label,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => <TabBarBg />,
        tabBarIcon: ({ focused, color }) => (
          <TabIcon routeName={route.name} focused={focused} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home"     component={HomeScreen} />
      <Tab.Screen name="Scan"     component={ScanLinkScreen} />
      <Tab.Screen name="Chat"     component={ChatScreen} />
      <Tab.Screen name="History"  component={HistoryScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    height: 100,
    paddingBottom: 14,
    paddingTop: 8,
    elevation: 0,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 2,
    textTransform: 'uppercase',
    fontFamily: 'monospace',
  },
  topAccent: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 1,
  },
  pill: {
    width: 48,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pillActive: {
    backgroundColor: 'rgba(0,212,255,0.1)',
  },
  pillGlow: {
    position: 'absolute',
    inset: 0,
    borderRadius: 12,
    backgroundColor: 'rgba(0,212,255,0.07)',
    // Soft radial glow via shadow
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
});