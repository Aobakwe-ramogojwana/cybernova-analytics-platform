import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// ─── Hex Grid ─────────────────────────────────────────────────────────────────
// Sparse hexagon outlines scattered in the background for a cyber-grid feel
function HexGrid() {
  const hexes = useRef(
    Array.from({ length: 18 }, (_, i) => ({
      x: (i % 5) * (width / 4) - width * 0.1 + Math.random() * 40,
      y: Math.floor(i / 5) * (height / 4) - height * 0.05 + Math.random() * 60,
      size: 28 + Math.random() * 44,
      opacity: new Animated.Value(0),
      delay: i * 180,
    }))
  ).current;

  useEffect(() => {
    hexes.forEach((h) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(h.delay),
          Animated.timing(h.opacity, {
            toValue: 0.06 + Math.random() * 0.08,
            duration: 2000 + Math.random() * 2000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.sin),
          }),
          Animated.timing(h.opacity, {
            toValue: 0,
            duration: 2000 + Math.random() * 2000,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.sin),
          }),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {hexes.map((h, i) => {
        // Hexagon via rotated squares trick
        const s = h.size;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: h.x,
              top: h.y,
              opacity: h.opacity,
              alignItems: 'center',
              justifyContent: 'center',
              width: s,
              height: s,
            }}
          >
            <View style={{
              width: s,
              height: s,
              borderWidth: 1,
              borderColor: '#00d4ff',
              transform: [{ rotate: '30deg' }],
              borderRadius: 4,
            }} />
            <View style={{
              position: 'absolute',
              width: s,
              height: s,
              borderWidth: 1,
              borderColor: '#00d4ff',
              transform: [{ rotate: '90deg' }],
              borderRadius: 4,
            }} />
          </Animated.View>
        );
      })}
    </View>
  );
}

// ─── Scan Line ────────────────────────────────────────────────────────────────
function ScanLine() {
  const y = useRef(new Animated.Value(-4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(y, {
        toValue: height,
        duration: 3200,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        height: 2,
        transform: [{ translateY: y }],
        zIndex: 2,
      }}
    >
      <LinearGradient
        colors={['transparent', 'rgba(0,212,255,0.18)', 'rgba(0,212,255,0.05)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ flex: 1 }}
      />
    </Animated.View>
  );
}

// ─── Data Stream Column ───────────────────────────────────────────────────────
function DataStream({ x, delay }) {
  const chars = '01アイウエオカキクケコABCDEF9876#@!';
  const col = useRef(
    Array.from({ length: 8 }, (_, i) => ({
      char: chars[Math.floor(Math.random() * chars.length)],
      opacity: new Animated.Value(0),
      delay: delay + i * 120,
    }))
  ).current;

  useEffect(() => {
    col.forEach((c) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(c.delay),
          Animated.timing(c.opacity, { toValue: 1, duration: 80, useNativeDriver: true }),
          Animated.timing(c.opacity, { toValue: 0.15, duration: 400, useNativeDriver: true }),
          Animated.timing(c.opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
          Animated.delay(2000 + Math.random() * 3000),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={{ position: 'absolute', left: x, top: 0, alignItems: 'center' }}>
      {col.map((c, i) => (
        <Animated.Text
          key={i}
          style={{
            color: i === 0 ? '#00ffcc' : '#00d4ff',
            fontSize: 10,
            fontWeight: '700',
            opacity: c.opacity,
            height: 16,
            letterSpacing: 0,
            fontVariant: ['tabular-nums'],
          }}
        >
          {c.char}
        </Animated.Text>
      ))}
    </View>
  );
}

// ─── Radar Ring ───────────────────────────────────────────────────────────────
function RadarRings() {
  const rings = useRef(
    Array.from({ length: 3 }, (_, i) => ({
      scale: new Animated.Value(0.3),
      opacity: new Animated.Value(0),
      delay: i * 900,
    }))
  ).current;

  useEffect(() => {
    rings.forEach((r) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(r.delay),
          Animated.parallel([
            Animated.timing(r.scale, { toValue: 1.4, duration: 2800, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
            Animated.sequence([
              Animated.timing(r.opacity, { toValue: 0.35, duration: 300, useNativeDriver: true }),
              Animated.timing(r.opacity, { toValue: 0, duration: 2500, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
            ]),
          ]),
          Animated.parallel([
            Animated.timing(r.scale, { toValue: 0.3, duration: 0, useNativeDriver: true }),
            Animated.timing(r.opacity, { toValue: 0, duration: 0, useNativeDriver: true }),
          ]),
        ])
      ).start();
    });
  }, []);

  const RING_SIZE = 220;

  return (
    <View style={styles.radarWrap} pointerEvents="none">
      {rings.map((r, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            width: RING_SIZE,
            height: RING_SIZE,
            borderRadius: RING_SIZE / 2,
            borderWidth: 1,
            borderColor: '#00d4ff',
            opacity: r.opacity,
            transform: [{ scale: r.scale }],
          }}
        />
      ))}
      {/* Static inner ring */}
      <View style={styles.radarInner} />
      {/* Cross-hair lines */}
      <View style={styles.crossH} />
      <View style={styles.crossV} />
      {/* Center dot */}
      <View style={styles.radarDot} />
    </View>
  );
}

// ─── Shield Icon (pure views, no asset needed) ────────────────────────────────
function ShieldIcon({ pulse }) {
  return (
    <Animated.View style={[styles.shieldWrap, { transform: [{ scale: pulse }] }]}>
      <LinearGradient
        colors={['rgba(0,212,255,0.18)', 'rgba(0,100,160,0.08)', 'transparent']}
        style={styles.shieldGrad}
      >
        {/* Shield outline via border */}
        <View style={styles.shieldBody}>
          <LinearGradient
            colors={['rgba(0,212,255,0.12)', 'rgba(0,212,255,0.04)']}
            style={StyleSheet.absoluteFill}
            borderRadius={16}
          />
          {/* Check mark lines */}
          <View style={styles.checkLeft} />
          <View style={styles.checkRight} />
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

// ─── Main Splash ──────────────────────────────────────────────────────────────
export default function SplashScreen() {
  // Animation values
  const bgOp       = useRef(new Animated.Value(0)).current;
  const logoOp     = useRef(new Animated.Value(0)).current;
  const logoY      = useRef(new Animated.Value(20)).current;
  const tagOp      = useRef(new Animated.Value(0)).current;
  const tagY       = useRef(new Animated.Value(12)).current;
  const headOp     = useRef(new Animated.Value(0)).current;
  const headY      = useRef(new Animated.Value(16)).current;
  const subOp      = useRef(new Animated.Value(0)).current;
  const barOp      = useRef(new Animated.Value(0)).current;
  const barW       = useRef(new Animated.Value(0)).current;
  const dotPulse   = useRef(new Animated.Value(1)).current;
  const shieldPulse = useRef(new Animated.Value(1)).current;
  const lineW      = useRef(new Animated.Value(0)).current;

  // Data stream columns
  const streams = useRef(
    Array.from({ length: 6 }, (_, i) => ({
      x: 16 + i * Math.floor(width / 6),
      delay: i * 500,
    }))
  ).current;

  useEffect(() => {
    Animated.sequence([
      // 1. BG fades
      Animated.timing(bgOp, { toValue: 1, duration: 500, useNativeDriver: true }),

      // 2. Logo rises in
      Animated.parallel([
        Animated.timing(logoOp, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(logoY,  { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),

      // 3. Accent line draws
      Animated.timing(lineW, { toValue: 1, duration: 400, easing: Easing.out(Easing.cubic), useNativeDriver: false }),

      // 4. Tag + headline
      Animated.stagger(80, [
        Animated.parallel([
          Animated.timing(tagOp, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(tagY,  { toValue: 0, duration: 360, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(headOp, { toValue: 1, duration: 360, useNativeDriver: true }),
          Animated.timing(headY,  { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]),
        Animated.timing(subOp, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),

      // 5. Progress bar
      Animated.parallel([
        Animated.timing(barOp, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.timing(barW,  { toValue: 1, duration: 2600, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      ]),
    ]).start();

    // Loops
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotPulse, { toValue: 1.6, duration: 800, useNativeDriver: true }),
        Animated.timing(dotPulse, { toValue: 1,   duration: 800, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shieldPulse, { toValue: 1.06, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(shieldPulse, { toValue: 1,    duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const barWidthInterp = barW.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  const lineWidthInterp = lineW.interpolate({ inputRange: [0, 1], outputRange: [0, 80] });

  return (
    <View style={styles.root}>
      {/* ── Deep gradient background ── */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: bgOp }]}>
        <LinearGradient
          colors={['#020810', '#030d1a', '#040f1e', '#020810']}
          locations={[0, 0.3, 0.7, 1]}
          style={StyleSheet.absoluteFill}
        />
        {/* Radial ambient glows */}
        <View style={styles.glowTopRight} />
        <View style={styles.glowBottomLeft} />
        <View style={styles.glowCenter} />
      </Animated.View>

      {/* ── Hex grid background ── */}
      <HexGrid />

      {/* ── Scan line ── */}
      <ScanLine />

      {/* ── Data streams (left & right columns) ── */}
      <View style={[StyleSheet.absoluteFill, { opacity: 0.5 }]} pointerEvents="none">
        {streams.map((s, i) => (
          <DataStream key={i} x={s.x} delay={s.delay} />
        ))}
      </View>

      {/* ── App name top left ── */}
      <Animated.View style={[styles.appNameRow, { opacity: bgOp }]}>
        <View style={styles.appNameDot} />
        <Text style={styles.appName}>CYBERNOVA</Text>
      </Animated.View>

      {/* ── Top right status indicator ── */}
      <Animated.View style={[styles.statusChip, { opacity: subOp }]}>
        <View style={styles.statusDotSmall} />
        <Text style={styles.statusChipText}>SYSTEM ONLINE</Text>
      </Animated.View>

      {/* ── Radar / Hero center element ── */}
      <Animated.View style={[styles.centerZone, { opacity: logoOp, transform: [{ translateY: logoY }] }]}>
        <RadarRings />
        <ShieldIcon pulse={shieldPulse} />
      </Animated.View>

      {/* ── Bottom content block ── */}
      <View style={styles.bottomBlock}>

        {/* Accent line that draws in */}
        <Animated.View style={[styles.accentLine, { width: lineWidthInterp }]} />

        {/* Tag */}
        <Animated.Text
          style={[styles.tagLine, { opacity: tagOp, transform: [{ translateY: tagY }] }]}
        >
          AI-POWERED THREAT INTELLIGENCE
        </Animated.Text>

        {/* Headline */}
        <Animated.Text
          style={[styles.headline, { opacity: headOp, transform: [{ translateY: headY }] }]}
        >
          {'Protect\nEverything.'}
        </Animated.Text>

        {/* Sub */}
        <Animated.Text style={[styles.subLine, { opacity: subOp }]}>
          Real-time defence for Southern Africa's digital frontier.
        </Animated.Text>

        {/* Progress bar */}
        <Animated.View style={[styles.loaderWrap, { opacity: barOp }]}>
          <View style={styles.loaderTrack}>
            <Animated.View style={[styles.loaderFill, { width: barWidthInterp }]}>
              <LinearGradient
                colors={['#006699', '#00d4ff', '#00ffcc']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              {/* Shimmer tip */}
              <View style={styles.loaderTip} />
            </Animated.View>
          </View>

          <View style={styles.loaderMeta}>
            <Animated.View style={[styles.pulseDot, { transform: [{ scale: dotPulse }] }]} />
            <Text style={styles.loaderText}>Initializing secure environment</Text>
          </View>
        </Animated.View>

        {/* Bottom safe-area spacer text */}
        <Animated.Text style={[styles.versionText, { opacity: subOp }]}>
          v1.0.0 · CyberNova Analytics Ltd
        </Animated.Text>
      </View>
    </View>
  );
}

const RADAR_SIZE = 220;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#020810' },

  // Ambient glows
  glowTopRight: {
    position: 'absolute', top: -100, right: -80,
    width: 340, height: 340, borderRadius: 170,
    backgroundColor: 'rgba(0,150,255,0.09)',
  },
  glowBottomLeft: {
    position: 'absolute', bottom: -80, left: -80,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: 'rgba(0,212,180,0.06)',
  },
  glowCenter: {
    position: 'absolute',
    top: height * 0.25,
    left: width / 2 - 160,
    width: 320, height: 320, borderRadius: 160,
    backgroundColor: 'rgba(0,100,200,0.07)',
  },

  // App name
  appNameRow: {
    position: 'absolute', top: 58, left: 24,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  appNameDot: {
    width: 5, height: 5, borderRadius: 2.5,
    backgroundColor: '#00d4ff',
    shadowColor: '#00d4ff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 6,
  },
  appName: {
    color: 'rgba(0,212,255,0.7)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3.5,
  },

  // Status chip
  statusChip: {
    position: 'absolute', top: 56, right: 24,
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(0,200,83,0.08)',
    borderWidth: 1, borderColor: 'rgba(0,200,83,0.2)',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20,
  },
  statusDotSmall: {
    width: 5, height: 5, borderRadius: 2.5,
    backgroundColor: '#00c853',
    shadowColor: '#00c853', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 4,
  },
  statusChipText: {
    color: '#00c853', fontSize: 9, fontWeight: '800', letterSpacing: 1.8,
  },

  // Center radar zone
  centerZone: {
    position: 'absolute',
    top: height * 0.18,
    left: 0, right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    height: RADAR_SIZE + 40,
  },

  // Radar
  radarWrap: {
    width: RADAR_SIZE, height: RADAR_SIZE, borderRadius: RADAR_SIZE / 2,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(0,212,255,0.12)',
  },
  radarInner: {
    width: RADAR_SIZE * 0.55, height: RADAR_SIZE * 0.55,
    borderRadius: RADAR_SIZE * 0.28,
    borderWidth: 1, borderColor: 'rgba(0,212,255,0.18)',
  },
  crossH: {
    position: 'absolute', left: 0, right: 0, height: 1,
    backgroundColor: 'rgba(0,212,255,0.1)',
  },
  crossV: {
    position: 'absolute', top: 0, bottom: 0, width: 1,
    backgroundColor: 'rgba(0,212,255,0.1)',
  },
  radarDot: {
    position: 'absolute', width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#00d4ff',
    shadowColor: '#00d4ff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 8,
  },

  // Shield icon
  shieldWrap: {
    position: 'absolute',
    alignItems: 'center', justifyContent: 'center',
  },
  shieldGrad: {
    width: 100, height: 100,
    borderRadius: 50,
    alignItems: 'center', justifyContent: 'center',
  },
  shieldBody: {
    width: 52, height: 60,
    borderWidth: 2.5,
    borderColor: 'rgba(0,212,255,0.7)',
    borderRadius: 16,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  checkLeft: {
    position: 'absolute',
    width: 2, height: 14,
    backgroundColor: '#00d4ff',
    borderRadius: 1,
    transform: [{ rotate: '-45deg' }, { translateX: -6 }, { translateY: 3 }],
    shadowColor: '#00d4ff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 4,
  },
  checkRight: {
    position: 'absolute',
    width: 2, height: 22,
    backgroundColor: '#00d4ff',
    borderRadius: 1,
    transform: [{ rotate: '45deg' }, { translateX: 6 }, { translateY: -1 }],
    shadowColor: '#00d4ff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 4,
  },

  // Bottom block
  bottomBlock: {
    position: 'absolute', bottom: 44, left: 26, right: 26,
  },
  accentLine: {
    height: 2,
    backgroundColor: '#00d4ff',
    borderRadius: 1,
    marginBottom: 20,
    shadowColor: '#00d4ff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
  },
  tagLine: {
    color: 'rgba(0,212,255,0.5)',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 12,
  },
  headline: {
    color: '#ffffff',
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -1.5,
    lineHeight: 52,
    marginBottom: 14,
  },
  subLine: {
    color: 'rgba(255,255,255,0.28)',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 32,
    letterSpacing: 0.2,
  },

  // Loader
  loaderWrap: { width: '100%', marginBottom: 20 },
  loaderTrack: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  loaderFill: { height: '100%', borderRadius: 1, overflow: 'hidden' },
  loaderTip: {
    position: 'absolute', right: 0, top: -2,
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#00ffcc',
    shadowColor: '#00ffcc', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 6,
  },
  loaderMeta: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  pulseDot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#00c853',
    shadowColor: '#00c853', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 1, shadowRadius: 6,
  },
  loaderText: { color: 'rgba(255,255,255,0.28)', fontSize: 11, letterSpacing: 0.5 },

  versionText: {
    color: 'rgba(255,255,255,0.12)',
    fontSize: 10,
    letterSpacing: 0.5,
    textAlign: 'left',
    marginTop: 4,
  },
});