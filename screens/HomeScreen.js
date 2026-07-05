import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
  StatusBar,
  PanResponder,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Polyline, Circle, Rect, Line, Path, Polygon } from 'react-native-svg';
import { useAuth } from '../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height: screenHeight } = Dimensions.get('window');

// ─── Data ────────────────────────────────────────────────────────────────────

const THREAT_STATS = [
  {
    label: 'Critical',
    count: '89',
    badge: '+15%',
    trend: 'up',
    color: '#ff4545',
    bgColor: 'rgba(255,40,40,0.08)',
    iconColor: 'rgba(255,40,40,0.12)',
    sparkPoints: '0,16 10,12 20,15 30,8 40,11 50,5 60,9',
    IconComponent: ({ color }) => (
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
        <Polygon points="12 2 22 20 2 20" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <Line x1="12" y1="9" x2="12" y2="14" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <Circle cx="12" cy="17.5" r="0.8" fill={color} />
      </Svg>
    ),
  },
  {
    label: 'High',
    count: '95',
    badge: '+10%',
    trend: 'up',
    color: '#ffaa00',
    bgColor: 'rgba(255,160,0,0.08)',
    iconColor: 'rgba(255,160,0,0.12)',
    sparkPoints: '0,10 10,14 20,8 30,13 40,6 50,10 60,7',
    IconComponent: ({ color }) => (
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <Line x1="12" y1="8" x2="12" y2="12" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <Circle cx="12" cy="16" r="0.8" fill={color} />
      </Svg>
    ),
  },
  {
    label: 'Medium',
    count: '150',
    badge: '-5%',
    trend: 'down',
    color: '#00b4ff',
    bgColor: 'rgba(0,180,255,0.08)',
    iconColor: 'rgba(0,180,255,0.12)',
    sparkPoints: '0,14 10,10 20,16 30,9 40,13 50,8 60,11',
    IconComponent: ({ color }) => (
      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <Line x1="12" y1="16" x2="12" y2="12" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        <Circle cx="12" cy="8" r="0.8" fill={color} />
      </Svg>
    ),
  },
];

const QUICK_ACTIONS = [
  {
    label: 'Assessment',
    desc: 'Security audit',
    screen: 'ServiceRequest',
    color: '#00b4ff',
    bgColor: 'rgba(0,180,255,0.1)',
    topLine: ['transparent', '#00b4ff', 'transparent'],
    IconComponent: () => (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#00b4ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Polyline points="9 12 11 14 15 10" stroke="#00b4ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
  {
    label: 'AI Chat',
    desc: 'Ask anything',
    screen: 'Chat',
    color: '#00e676',
    bgColor: 'rgba(0,230,118,0.1)',
    topLine: ['transparent', '#00e676', 'transparent'],
    IconComponent: () => (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="#00e676" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Circle cx="9" cy="10" r="0.8" fill="#00e676" />
        <Circle cx="12" cy="10" r="0.8" fill="#00e676" />
        <Circle cx="15" cy="10" r="0.8" fill="#00e676" />
      </Svg>
    ),
  },
  {
    label: 'Webinars',
    desc: 'Live sessions',
    screen: 'Webinar',
    color: '#b44fff',
    bgColor: 'rgba(180,80,255,0.1)',
    topLine: ['transparent', '#b44fff', 'transparent'],
    IconComponent: () => (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M15 10l4.553-2.069A1 1 0 0 1 21 8.82v6.361a1 1 0 0 1-1.447.894L15 14" stroke="#b44fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Rect x="1" y="6" width="14" height="12" rx="2" stroke="#b44fff" strokeWidth="2" />
      </Svg>
    ),
  },
  {
    label: 'Scan Link',
    desc: 'Check URL',
    screen: 'Scan',
    color: '#ffaa00',
    bgColor: 'rgba(255,170,0,0.1)',
    topLine: ['transparent', '#ffaa00', 'transparent'],
    IconComponent: () => (
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="#ffaa00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="#ffaa00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    ),
  },
];

const SCAN_SUMMARY = [
  { period: 'Daily',   count: '550',   color: '#00b4ff', pct: 62 },
  { period: 'Weekly',  count: '1,570', color: '#00e676', pct: 78 },
  { period: 'Monthly', count: '6,102', color: '#b44fff', pct: 91 },
];

const LIVE_ITEMS = [
  { type: 'Phishing',   domain: 'acme-login.xyz',    color: '#ff4545' },
  { type: 'Suspicious', domain: 'paypal-secure.net', color: '#ffaa00' },
  { type: 'Safe',       domain: 'github.com',        color: '#00e676' },
  { type: 'Malware',    domain: 'cdn.track4.io',     color: '#ff4545' },
  { type: 'Redirect',   domain: 'bit.ly/3xTm9',      color: '#ffaa00' },
];

// ─── Particle / Star ─────────────────────────────────────────────────────────

function StarParticle({ x, y, size, delay, duration }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: duration / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: duration / 2, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x, top: y,
        width: size, height: size,
        borderRadius: size / 2,
        backgroundColor: '#fff',
        opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.7] }),
        zIndex: 1,
      }}
    />
  );
}

// ─── Satellite signal bars ────────────────────────────────────────────────────

function SatBars() {
  const heights = [6, 10, 15, 10, 6];
  return (
    <View style={styles.satBars}>
      {heights.map((h, i) => {
        const anim = useRef(new Animated.Value(0.25)).current;
        useEffect(() => {
          Animated.loop(
            Animated.sequence([
              Animated.delay(i * 200),
              Animated.timing(anim, { toValue: 1, duration: 600, useNativeDriver: true }),
              Animated.timing(anim, { toValue: 0.25, duration: 600, useNativeDriver: true }),
            ])
          ).start();
        }, []);
        return (
          <Animated.View
            key={i}
            style={[styles.satBar, { height: h, opacity: anim }]}
          />
        );
      })}
    </View>
  );
}

// ─── Connected dot with rings ─────────────────────────────────────────────────

function ConnectedDot() {
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animate = (anim, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, { toValue: 1, duration: 2200, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();
    animate(ring1, 0);
    animate(ring2, 700);
  }, []);
  const ringStyle = (anim, size) => ({
    position: 'absolute',
    width: size, height: size,
    borderRadius: size / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(0,230,118,0.5)',
    alignSelf: 'center',
    top: -(size - 10) / 2,
    left: -(size - 10) / 2,
    opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.4] }) }],
  });
  return (
    <View style={{ width: 10, height: 10, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={ringStyle(ring1, 10)} />
      <Animated.View style={ringStyle(ring2, 10)} />
      <View style={styles.connCore} />
    </View>
  );
}

// ─── Threat card with sparkline ───────────────────────────────────────────────

function ThreatCard({ stat, index }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1, delay: index * 120 + 300,
      duration: 500, easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, []);
  return (
    <Animated.View style={[styles.threatCard, { backgroundColor: stat.bgColor, opacity: fadeAnim }]}>
      <View style={[styles.tcGlow, { shadowColor: stat.color }]} />
      <View style={[styles.tcIconWrap, { backgroundColor: stat.iconColor }]}>
        <stat.IconComponent color={stat.color} />
      </View>
      <Text style={[styles.tcNum, { color: stat.color }]}>{stat.count}</Text>
      <Svg width="100%" height={20} viewBox="0 0 60 20" preserveAspectRatio="none">
        <Polyline
          points={stat.sparkPoints}
          fill="none"
          stroke={stat.color}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.5}
        />
      </Svg>
      <View style={styles.tcMeta}>
        <Text style={styles.tcLabel}>{stat.label}</Text>
        <Text style={[styles.tcTrend, { color: stat.trend === 'up' ? stat.color : '#00e676' }]}>
          {stat.trend === 'up' ? '↑' : '↓'}{stat.badge.replace(/[+-]/, '')}
        </Text>
      </View>
    </Animated.View>
  );
}

// ─── Live Feed ────────────────────────────────────────────────────────────────

function LiveFeed() {
  const scrollX = useRef(new Animated.Value(0)).current;
  const dotAnim = useRef(new Animated.Value(0)).current;
  const ITEM_WIDTH = 140;
  const TOTAL_WIDTH = LIVE_ITEMS.length * ITEM_WIDTH;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.timing(scrollX, {
        toValue: -TOTAL_WIDTH,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const dotScale = dotAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });

  return (
    <View style={styles.liveFeed}>
      <View style={styles.liveLeft}>
        <View style={styles.liveLabelWrap}>
          <Animated.View style={[styles.liveOrb, { transform: [{ scale: dotScale }] }]} />
          <Text style={styles.liveWord}>LIVE</Text>
        </View>
        <Text style={styles.liveRate}>247/hr</Text>
      </View>
      <View style={styles.liveScrollArea}>
        <Animated.View style={[styles.liveTrack, { transform: [{ translateX: scrollX }] }]}>
          {[...LIVE_ITEMS, ...LIVE_ITEMS].map((item, i) => (
            <View key={i} style={styles.liveItem}>
              <View style={[styles.liDot, { backgroundColor: item.color, shadowColor: item.color }]} />
              <Text style={styles.liType}>{item.type} · </Text>
              <Text style={styles.liDomain}>{item.domain}</Text>
            </View>
          ))}
        </Animated.View>
      </View>
    </View>
  );
}

// ─── Animated progress bar ────────────────────────────────────────────────────

function ProgressBar({ pct, color, delay }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.timing(anim, {
        toValue: pct / 100,
        duration: 1000,
        easing: Easing.out(Easing.exp),
        useNativeDriver: false,
      }).start();
    }, delay);
  }, []);
  return (
    <View style={styles.progTrack}>
      <Animated.View
        style={[
          styles.progFill,
          {
            width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            backgroundColor: color,
            shadowColor: color,
          },
        ]}
      />
    </View>
  );
}

// ─── Scan sweep line ──────────────────────────────────────────────────────────

function ScanSweep() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.scanSweep,
        { transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-2, screenHeight] }) }] },
      ]}
    />
  );
}

// ─── Hero pulse dot ───────────────────────────────────────────────────────────

function HeroPulseDot() {
  const anim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 0.2, duration: 700, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.hbDot, { opacity: anim }]} />;
}

// ─── Main HomeScreen ──────────────────────────────────────────────────────────

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef();

  const heroAnim = useRef(new Animated.Value(0)).current;

  const stars = useRef(
    Array.from({ length: 55 }, (_, i) => ({
      id: i,
      x: Math.random() * (width - 3),
      y: Math.random() * (width * 0.62),
      size: Math.random() * 1.6 + 0.3,
      delay: Math.random() * 4000,
      duration: 2000 + Math.random() * 3000,
    }))
  ).current;

  useEffect(() => {
    Animated.timing(heroAnim, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, []);

  const nav = (screen) => {
    if (!screen || screen === 'home') return;
    navigation.navigate(screen);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Fixed Background Elements */}
      <LinearGradient
        colors={['#000000', '#04091e', '#0c2860', '#04091e', '#000000']}
        locations={[0, 0.2, 0.6, 0.85, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.earthCurve}>
        <LinearGradient
          colors={['rgba(12,45,180,0.65)', 'rgba(5,20,90,0.35)', 'transparent']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 1 }}
          end={{ x: 0.5, y: 0 }}
        />
        <View style={styles.cityGlow1} />
        <View style={styles.cityGlow2} />
      </View>
      <View style={styles.atmoGlow} />

      {stars.map(s => <StarParticle key={s.id} {...s} />)}
      <ScanSweep />

      {/* Scrollable Content */}
      <ScrollView
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 20 }
        ]}
        scrollEventThrottle={16}
      >
        <View style={styles.satZone}>
          <SatBars />
          <ConnectedDot />
        </View>

        <Animated.View
          style={[
            styles.heroFloat,
            {
              opacity: heroAnim,
              transform: [{ translateY: heroAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
            },
          ]}
        >
          <Text style={styles.heroEyebrow}>Links scanned today</Text>
          <Text style={styles.heroNum}>365</Text>
          <Text style={styles.heroUnit}>THREATS · MONITORED · LIVE</Text>
          <View style={styles.heroBadge}>
            <HeroPulseDot />
            <Text style={styles.hbText}>↑ 12% vs yesterday</Text>
            <Text style={styles.hbSep}>|</Text>
            <Text style={styles.hbSub}>All systems nominal</Text>
          </View>
        </Animated.View>

        <View style={styles.threatRow}>
          {THREAT_STATS.map((s, i) => (
            <ThreatCard key={s.label} stat={s} index={i} />
          ))}
        </View>

        {/* Glass Panel - Now part of scrollable content */}
        <View style={styles.glassPanel}>
          <View style={styles.panelHandle} />

          <LiveFeed />

          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.actScroll}
            contentContainerStyle={styles.actScrollContent}
          >
            {QUICK_ACTIONS.map((a) => (
              <TouchableOpacity
                key={a.label}
                style={styles.actCard}
                onPress={() => nav(a.screen)}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={a.topLine}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.actTopLine}
                />
                <View style={[styles.actIcoWrap, { backgroundColor: a.bgColor }]}>
                  <a.IconComponent />
                </View>
                <Text style={styles.actName}>{a.label}</Text>
                <Text style={styles.actDesc}>{a.desc}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.summaryHeader}>
            <Text style={styles.sectionTitle}>Scan Summary</Text>
            <TouchableOpacity onPress={() => nav('History')} activeOpacity={0.7}>
              <Text style={styles.viewAll}>VIEW ALL →</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.sumRow}>
            {SCAN_SUMMARY.map((s, i) => (
              <View key={s.period} style={styles.sumItem}>
                <Text style={styles.siPeriod}>{s.period}</Text>
                <Text style={[styles.siNum, { color: s.color }]}>{s.count}</Text>
                <ProgressBar pct={s.pct} color={s.color} delay={i * 150 + 500} />
                <Text style={styles.siPct}>{s.pct}%</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },

  earthCurve: {
    position: 'absolute',
    bottom: -10,
    left: '50%',
    marginLeft: -475,
    width: 950,
    height: 440,
    borderRadius: 9999,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: 'rgba(50,130,255,0.25)',
    zIndex: 0,
  },

  cityGlow1: {
    position: 'absolute',
    bottom: 0,
    left: '20%',
    width: '35%',
    height: '55%',
    borderRadius: 9999,
    backgroundColor: 'rgba(255,155,20,0.22)',
  },

  cityGlow2: {
    position: 'absolute',
    bottom: 0,
    left: '55%',
    width: '25%',
    height: '40%',
    borderRadius: 9999,
    backgroundColor: 'rgba(255,130,15,0.14)',
  },

  atmoGlow: {
    position: 'absolute',
    bottom: 330,
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: 'transparent',
    zIndex: 0,
  },

  scanSweep: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(0,210,255,0.08)',
    zIndex: 2,
  },

  satZone: {
    alignItems: 'center',
    gap: -62,
    paddingTop: 14,
    zIndex: 15,
    position: 'relative',
  },

  satBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 20,
  },

  satBar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },

  connCore: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00e676',
    shadowColor: '#00e676',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },

  heroFloat: {
    alignItems: 'center',
    paddingTop: 16,
    zIndex: 12,
    position: 'relative',
    marginBottom: 8,
  },

  heroEyebrow: {
    fontFamily: 'monospace',
    fontSize: 8.5,
    letterSpacing: 3.5,
    color: 'rgba(255,255,255,0.32)',
    textTransform: 'uppercase',
    marginBottom: 2,
  },

  heroNum: {
    fontSize: 94,
    fontWeight: '800',
    color: '#fff',
    lineHeight: 94,
    letterSpacing: -5,
    textShadowColor: 'rgba(0,180,255,0.35)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 40,
  },

  heroUnit: {
    fontFamily: 'monospace',
    fontSize: 8,
    letterSpacing: 4,
    color: 'rgba(255,255,255,0.28)',
    marginTop: 2,
  },

  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 10,
    backgroundColor: 'rgba(0,230,118,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0,230,118,0.18)',
    borderRadius: 30,
    paddingVertical: 5,
    paddingHorizontal: 14,
  },

  hbDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#00e676',
    shadowColor: '#00e676',
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },

  hbText: {
    fontFamily: 'monospace',
    fontSize: 9.5,
    color: '#00e676',
    letterSpacing: 0.5,
  },

  hbSep: {
    color: 'rgba(255,255,255,0.12)',
    fontSize: 10,
  },

  hbSub: {
    fontFamily: 'monospace',
    fontSize: 9,
    color: 'rgba(255,255,255,0.28)',
  },

  threatRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 12,
    zIndex: 11,
    position: 'relative',
    marginBottom: 10,
  },

  threatCard: {
    flex: 1,
    borderRadius: 16,
    padding: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
  },

  tcGlow: {
    position: 'absolute',
    bottom: 0,
    left: '20%',
    right: '20%',
    height: 1,
    shadowOpacity: 0.8,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },

  tcIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tcNum: {
    fontFamily: 'monospace',
    fontSize: 26,
    fontWeight: '500',
    lineHeight: 28,
  },

  tcMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  tcLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  tcTrend: {
    fontFamily: 'monospace',
    fontSize: 9,
    fontWeight: '500',
  },

  glassPanel: {
    marginTop: 10,
    marginHorizontal: 16,
    backgroundColor: 'rgba(3,10,25,0.92)',
    backdropFilter: 'blur(10px)',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    zIndex: 30,
    padding: 14,
    paddingBottom: 20,
    overflow: 'visible',
  },

  panelHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },

  liveFeed: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 13,
    overflow: 'hidden',
    height: 45,
    marginBottom: 13,
  },

  liveLeft: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 2,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'rgba(255,30,30,0.06)',
  },

  liveLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  liveOrb: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ff3a3a',
    shadowColor: '#ff3a3a',
    shadowOpacity: 1,
    shadowRadius: 8,
  },

  liveWord: {
    fontFamily: 'monospace',
    fontSize: 8,
    color: '#ff5555',
    letterSpacing: 2,
    fontWeight: '500',
  },

  liveRate: {
    fontFamily: 'monospace',
    fontSize: 8.5,
    color: 'rgba(255,80,80,0.5)',
    letterSpacing: 0.5,
  },

  liveScrollArea: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  liveTrack: {
    flexDirection: 'row',
    gap: 24,
  },

  liveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },

  liDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    shadowOpacity: 0.9,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },

  liType: {
    fontFamily: 'monospace',
    fontSize: 9,
    color: 'rgba(255,255,255,0.38)',
  },

  liDomain: {
    fontFamily: 'monospace',
    fontSize: 9,
    color: 'rgba(255,255,255,0.58)',
    fontWeight: '500',
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginTop: 2,
  },

  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 4,
  },

  viewAll: {
    fontFamily: 'monospace',
    fontSize: 8,
    color: '#00b4ff',
    letterSpacing: 1,
  },

  actScroll: {
    marginBottom: 10,
  },

  actScrollContent: {
    gap: 8,
    paddingRight: 2,
  },

  actCard: {
    width: 86,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 16,
    padding: 12,
    paddingHorizontal: 10,
    gap: 9,
    position: 'relative',
    overflow: 'hidden',
  },

  actTopLine: {
    position: 'absolute',
    top: 0,
    left: '10%',
    right: '10%',
    height: 1.5,
    borderRadius: 2,
  },

  actIcoWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actName: {
    fontSize: 10.5,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 14,
  },

  actDesc: {
    fontSize: 8.5,
    color: 'rgba(255,255,255,0.25)',
    lineHeight: 12,
  },

  sumRow: {
    flexDirection: 'row',
    gap: 7,
  },

  sumItem: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.025)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    padding: 9,
    paddingHorizontal: 8,
  },

  siPeriod: {
    fontFamily: 'monospace',
    fontSize: 7.5,
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.3)',
    textTransform: 'uppercase',
    marginBottom: 4,
  },

  siNum: {
    fontFamily: 'monospace',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
    marginBottom: 6,
  },

  progTrack: {
    height: 2.5,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },

  progFill: {
    height: '100%',
    borderRadius: 2,
    shadowOpacity: 0.7,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
  },

  siPct: {
    fontFamily: 'monospace',
    fontSize: 7.5,
    color: 'rgba(255,255,255,0.2)',
  },
});