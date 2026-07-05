import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  ActivityIndicator,
  Easing,
  Dimensions,
  Alert,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Line, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// ─────────────────────────────────────────────────────────────────────────────
// Threat data
// ─────────────────────────────────────────────────────────────────────────────

const MOCK = {
  safe: {
    status: 'Safe',
    risk: 4,
    color: '#00c853',
    glowColor: 'rgba(0,200,83,0.06)',
    badgeBg: 'rgba(0,30,15,0.95)',
    badgeBorder: 'rgba(0,200,83,0.35)',
    cardBorder: 'rgba(0,200,83,0.2)',
    scanLine: 'rgba(0,200,83,0.8)',
    ringOuter: 'rgba(0,200,83,0.14)',
    ringInner: 'rgba(0,200,83,0.07)',
    verdict: 'No threats detected. This link appears safe to visit.',
    action: 'Open Link',
    details: [
      { label: 'Domain Age',      value: '4+ years', ok: true  },
      { label: 'Reputation',      value: 'Clean',    ok: true  },
      { label: 'SSL Certificate', value: 'Valid',    ok: true  },
      { label: 'Phishing Score',  value: '4 / 100',  ok: true  },
    ],
  },
  warning: {
    status: 'Suspicious',
    risk: 61,
    color: '#ffa502',
    glowColor: 'rgba(255,165,2,0.06)',
    badgeBg: 'rgba(30,18,0,0.95)',
    badgeBorder: 'rgba(255,165,2,0.35)',
    cardBorder: 'rgba(255,165,2,0.2)',
    scanLine: 'rgba(255,165,2,0.8)',
    ringOuter: 'rgba(255,165,2,0.14)',
    ringInner: 'rgba(255,165,2,0.07)',
    verdict: 'Proceed with caution — suspicious patterns detected.',
    action: 'Block Link',
    details: [
      { label: 'Domain Age',  value: '< 30 days',    ok: false },
      { label: 'URL Pattern', value: 'Phishing-like', ok: false },
      { label: 'Reports',     value: '3 flagged',     ok: false },
      { label: 'Reputation',  value: 'Unknown',       ok: null  },
    ],
  },
  danger: {
    status: 'Dangerous',
    risk: 97,
    color: '#ff4757',
    glowColor: 'rgba(255,71,87,0.07)',
    badgeBg: 'rgba(30,5,8,0.95)',
    badgeBorder: 'rgba(255,71,87,0.4)',
    cardBorder: 'rgba(255,71,87,0.22)',
    scanLine: 'rgba(255,71,87,0.85)',
    ringOuter: 'rgba(255,71,87,0.14)',
    ringInner: 'rgba(255,71,87,0.07)',
    verdict: 'Do NOT open this link. Active malware distribution detected.',
    action: 'Block & Report',
    details: [
      { label: 'Classification', value: 'Malware',    ok: false },
      { label: 'Blacklists',     value: '12 vendors', ok: false },
      { label: 'Payload',        value: 'Ransomware', ok: false },
      { label: 'Last Seen',      value: 'Active now', ok: false },
    ],
  },
};

const HISTORY_DEFAULT = [
  { url: 'secure.banklogin-verify.com', key: 'danger',  time: '10:15 AM' },
  { url: 'www.ptomodiskon.net',         key: 'warning', time: '11:30 AM' },
  { url: 'github.com',                  key: 'safe',    time: '09:42 AM' },
];

const TIPS = [
  'Hover links to preview the real destination before clicking.',
  'Watch for typos in known domains — e.g. paypa1.com.',
  'Verify sender email domains carefully; scammers spoof display names.',
];

// ─────────────────────────────────────────────────────────────────────────────
// SVG Icons
// ─────────────────────────────────────────────────────────────────────────────

const IcoBack = ({ color = 'rgba(0,212,255,0.85)' }) => (
  <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
    <Path d="M10 3L5 8L10 13" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const IcoClock = ({ color = 'rgba(255,255,255,0.4)' }) => (
  <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
    <Circle cx="8" cy="8" r="6.5" stroke={color} strokeWidth="1" />
    <Path d="M8 5V8.5L10 10" stroke={color} strokeWidth="1" strokeLinecap="round" />
  </Svg>
);

const IcoLink = ({ color = 'rgba(255,255,255,0.3)' }) => (
  <Svg width={15} height={15} viewBox="0 0 15 15" fill="none">
    <Path d="M8.5 6.5a3 3 0 0 1 4.25.25l.5-.5a3.5 3.5 0 0 0-4.95-.95" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
    <Path d="M6.5 8.5a3 3 0 0 1-4.25-.25l-.5.5a3.5 3.5 0 0 0 4.95.95" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
    <Path d="M5.5 9.5L9.5 5.5" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
  </Svg>
);

const IcoScan = ({ color = '#fff' }) => (
  <Svg width={16} height={16} viewBox="0 0 16 16" fill="none">
    <Rect x="1" y="1" width="5.5" height="5.5" rx="1.2" stroke={color} strokeWidth="1.2" />
    <Rect x="9.5" y="1" width="5.5" height="5.5" rx="1.2" stroke={color} strokeWidth="1.2" />
    <Rect x="1" y="9.5" width="5.5" height="5.5" rx="1.2" stroke={color} strokeWidth="1.2" />
    <Rect x="9.5" y="9.5" width="5.5" height="5.5" rx="1.2" stroke={color} strokeWidth="0.7" opacity="0.45" />
  </Svg>
);

const IcoClose = ({ color = 'rgba(255,255,255,0.28)' }) => (
  <Svg width={15} height={15} viewBox="0 0 15 15" fill="none">
    <Circle cx="7.5" cy="7.5" r="6.5" stroke={color} strokeWidth="1" />
    <Path d="M5 5L10 10M10 5L5 10" stroke={color} strokeWidth="1" strokeLinecap="round" />
  </Svg>
);

// Shield icon — morphs per state
const IcoShield = ({ color, state = 'idle', size = 40 }) => {
  const fill = `${color}14`;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <Path
        d="M20 3.5L33 9.5V20C33 28 27 33.5 20 36C13 33.5 7 28 7 20V9.5Z"
        stroke={color}
        strokeWidth="1.4"
        fill={fill}
      />
      {state === 'idle' && (
        <>
          <Circle cx="20" cy="20" r="5.5" stroke={color} strokeWidth="1" fill={`${color}18`} />
          <Circle cx="20" cy="20" r="2.2" fill={color} />
          <Line x1="20" y1="11" x2="20" y2="14.5" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <Line x1="20" y1="25.5" x2="20" y2="29" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <Line x1="11" y1="20" x2="14.5" y2="20" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
          <Line x1="25.5" y1="20" x2="29" y2="20" stroke={color} strokeWidth="1" strokeLinecap="round" opacity="0.5" />
        </>
      )}
      {state === 'safe' && (
        <Path d="M14 20.5L18 24.5L26 16" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {state === 'warning' && (
        <>
          <Line x1="20" y1="14" x2="20" y2="23" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Circle cx="20" cy="27" r="1.3" fill={color} />
        </>
      )}
      {state === 'danger' && (
        <>
          <Line x1="14" y1="14" x2="26" y2="26" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <Line x1="26" y1="14" x2="14" y2="26" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
};

// History row icon — small
const IcoShieldSm = ({ color, state }) => {
  if (state === 'safe')    return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path d="M7 1L12 3.5V7C12 10 9.5 12.5 7 13.5C4.5 12.5 2 10 2 7V3.5Z" stroke={color} strokeWidth="1" fill={`${color}15`}/>
      <Path d="M5 7L6.5 8.5L9.5 5.5" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
  if (state === 'warning') return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path d="M7 1L12 3.5V7C12 10 9.5 12.5 7 13.5C4.5 12.5 2 10 2 7V3.5Z" stroke={color} strokeWidth="1" fill={`${color}15`}/>
      <Line x1="7" y1="5" x2="7" y2="8.5" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
      <Circle cx="7" cy="10" r="0.7" fill={color}/>
    </Svg>
  );
  return (
    <Svg width={14} height={14} viewBox="0 0 14 14" fill="none">
      <Path d="M7 1L12 3.5V7C12 10 9.5 12.5 7 13.5C4.5 12.5 2 10 2 7V3.5Z" stroke={color} strokeWidth="1" fill={`${color}15`}/>
      <Line x1="5" y1="5" x2="9" y2="9" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
      <Line x1="9" y1="5" x2="5" y2="9" stroke={color} strokeWidth="1.1" strokeLinecap="round"/>
    </Svg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Floating particles — same as LoginScreen
// ─────────────────────────────────────────────────────────────────────────────

function Particle({ x, delay, color }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, { toValue: 1, duration: 4000 + Math.random() * 3000, easing: Easing.linear, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x,
        width: 2.5,
        height: 2.5,
        borderRadius: 1.5,
        backgroundColor: color,
        opacity: anim.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 0.7, 0.4, 0] }),
        transform: [{
          translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [height * 0.9, height * 0.05] }),
        }],
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Animated scan beam inside badge
// ─────────────────────────────────────────────────────────────────────────────

function ScanBeam({ active, color }) {
  const y  = useRef(new Animated.Value(0)).current;
  const op = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      op.setValue(1);
      Animated.loop(
        Animated.sequence([
          Animated.timing(y, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
          Animated.timing(y, { toValue: 0, duration: 850, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
        ])
      ).start();
    } else {
      y.stopAnimation();
      Animated.timing(op, { toValue: 0, duration: 280, useNativeDriver: false }).start();
    }
  }, [active]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0, right: 0, height: 1.5, borderRadius: 1,
        backgroundColor: color,
        opacity: op,
        top: y.interpolate({ inputRange: [0, 1], outputRange: [0, 80] }),
      }}
    />
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Risk meter
// ─────────────────────────────────────────────────────────────────────────────

function RiskMeter({ score, color }) {
  const bar = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(bar, {
      toValue: score / 100,
      duration: 1100,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [score]);

  return (
    <View style={s.riskWrap}>
      <View style={s.riskTopRow}>
        <Text style={s.riskLabel}>Risk Score</Text>
        <Text style={[s.riskNum, { color }]}>
          {score}<Text style={s.riskDenom}> / 100</Text>
        </Text>
      </View>
      <View style={s.riskTrack}>
        <Animated.View
          style={[
            s.riskFill,
            {
              backgroundColor: color,
              width: bar.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            },
          ]}
        />
        {/* tick marks */}
        <View style={[s.riskTick, { left: '35%' }]} />
        <View style={[s.riskTick, { left: '70%' }]} />
      </View>
      <View style={s.riskTickRow}>
        {['Low', 'Medium', 'High'].map((l) => (
          <Text key={l} style={s.riskTickLabel}>{l}</Text>
        ))}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Circuit line decoration (top-right corner)
// ─────────────────────────────────────────────────────────────────────────────

function CircuitDecor() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[cd.h, { top: 90, right: 40, width: 70 }]} />
      <View style={[cd.v, { top: 50, right: 110, height: 70 }]} />
      <View style={[cd.node, { top: 90, right: 110 }]} />
      <View style={[cd.nodeH, { top: 50, right: 110 }]} />
      <View style={[cd.h, { bottom: 140, left: 20, width: 80 }]} />
      <View style={[cd.v, { bottom: 100, left: 100, height: 70 }]} />
      <View style={[cd.node, { bottom: 140, left: 100 }]} />
    </View>
  );
}

const cd = StyleSheet.create({
  h:     { position: 'absolute', height: 1,   backgroundColor: 'rgba(0,212,255,0.12)' },
  v:     { position: 'absolute', width: 1,    backgroundColor: 'rgba(0,212,255,0.12)' },
  node:  { position: 'absolute', width: 4,    height: 4,   borderRadius: 2,  backgroundColor: 'rgba(0,212,255,0.4)', marginLeft: -2, marginTop: -2 },
  nodeH: { position: 'absolute', width: 5,    height: 5,   borderRadius: 2.5, borderWidth: 1, borderColor: 'rgba(0,212,255,0.35)', marginLeft: -2.5, marginTop: -2.5 },
});

// ─────────────────────────────────────────────────────────────────────────────
// Main Screen
// ─────────────────────────────────────────────────────────────────────────────

export default function ScanLinkScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const [url,      setUrl]      = useState('');
  const [scanning, setScanning] = useState(false);
  const [result,   setResult]   = useState(null);
  const [history,  setHistory]  = useState(HISTORY_DEFAULT);

  const screenFade = useRef(new Animated.Value(0)).current;
  const resultOp   = useRef(new Animated.Value(0)).current;
  const resultY    = useRef(new Animated.Value(20)).current;
  const ring1Scale = useRef(new Animated.Value(1)).current;
  const ring2Scale = useRef(new Animated.Value(1)).current;
  const ring1Op    = useRef(new Animated.Value(0.14)).current;
  const ring2Op    = useRef(new Animated.Value(0.08)).current;

  const particles = useRef(
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * (width - 4),
      delay: i * 700,
      color: i % 3 === 0 ? '#00ff99' : i % 3 === 1 ? '#00d4ff' : '#7b61ff',
    }))
  ).current;

  // Pulse ring loop
  const startRingPulse = () => {
    const pulse = (scale, op, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scale, { toValue: 1.32, duration: 2200, easing: Easing.out(Easing.ease), useNativeDriver: true }),
            Animated.timing(op,    { toValue: 0,    duration: 2200, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: true }),
            Animated.timing(op,    { toValue: 0.14, duration: 0, useNativeDriver: true }),
          ]),
        ])
      ).start();
    pulse(ring1Scale, ring1Op, 0);
    pulse(ring2Scale, ring2Op, 800);
  };

  useEffect(() => {
    Animated.timing(screenFade, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    startRingPulse();
  }, []);

  const resolveKey = (u) => {
    const l = u.toLowerCase();
    if (l.includes('malware') || l.includes('phish') || l.includes('bank-update') || l.includes('free-prize') || l.includes('verify') || l.includes('banklogin')) return 'danger';
    if (l.includes('login') || l.includes('secure') || l.includes('update') || l.includes('ptomod')) return 'warning';
    return 'safe';
  };

  const handleScan = async () => {
    if (!url.trim()) return;
    setScanning(true);
    setResult(null);
    resultOp.setValue(0);
    resultY.setValue(20);

    await new Promise((r) => setTimeout(r, 2000));

    const key = resolveKey(url.trim());
    const res = { ...MOCK[key], url: url.trim() };

    setResult(res);
    setHistory((h) => [
      {
        url: url.trim(),
        key,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
      ...h.slice(0, 8),
    ]);
    setScanning(false);

    Animated.parallel([
      Animated.timing(resultOp, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(resultY,  { toValue: 0, duration: 420, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  };

  const handleClear = () => {
    setUrl('');
    setResult(null);
  };

  // dynamic colors based on result
  const accent       = result ? result.color      : '#00d4ff';
  const ringOColor   = result ? result.ringOuter   : 'rgba(0,212,255,0.12)';
  const ringIColor   = result ? result.ringInner   : 'rgba(0,212,255,0.06)';
  const badgeBg      = result ? result.badgeBg     : 'rgba(0,35,55,0.95)';
  const badgeBorder  = result ? result.badgeBorder : 'rgba(0,212,255,0.3)';
  const shieldState  = result ? resolveKey(result.url) : 'idle';
  const eyebrowText  = scanning ? 'Analyzing...' : result ? 'Scan Complete' : 'Threat Detection';
  const heroTitleTxt = scanning ? 'Scanning...'  : result ? result.status   : 'Scan a Link';
  const heroSubTxt   = scanning
    ? 'Checking against live threat databases...'
    : result
      ? result.verdict
      : 'Paste any URL below to check for threats';

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* ── Background ──────────────────────────────────────────── */}
      <LinearGradient
        colors={['#020912', '#050f1e', '#030c18']}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient glow — shifts color with threat state */}
      <View style={[s.glowTR, { backgroundColor: accent, opacity: result ? 0.055 : 0.04 }]} />
      <View style={s.glowBL} />
      <View style={s.glowMid} />

      {/* Circuit decor */}
      <CircuitDecor />

      {/* Particles */}
      {particles.map((p) => <Particle key={p.id} x={p.x} delay={p.delay} color={p.color} />)}

      {/* ── Scrollable content ─────────────────────────────────── */}
      <Animated.View style={{ flex: 1, opacity: screenFade }}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[s.scroll, { paddingBottom: insets.bottom + 36 }]}
          keyboardShouldPersistTaps="handled"
        >

          {/* Header */}
          <View style={s.header}>
            <TouchableOpacity style={s.iconBtn} onPress={() => navigation?.goBack?.()} activeOpacity={0.7}>
              <IcoBack />
            </TouchableOpacity>
            <Text style={s.headerTitle}>Link Scanner</Text>
            <TouchableOpacity style={s.iconBtn} onPress={() => navigation?.navigate?.('History')} activeOpacity={0.7}>
              <IcoClock />
            </TouchableOpacity>
          </View>

          {/* ── Hero zone ──────────────────────────────────────── */}
          <View style={s.heroZone}>
            {/* Pulse rings */}
            <Animated.View style={[s.ringBase, s.ringOuter, { borderColor: ringOColor, opacity: ring1Op, transform: [{ scale: ring1Scale }] }]} />
            <Animated.View style={[s.ringBase, s.ringInner, { borderColor: ringIColor, opacity: ring2Op, transform: [{ scale: ring2Scale }] }]} />

            {/* Badge */}
            <View style={[s.badge, { backgroundColor: badgeBg, borderColor: badgeBorder }]}>
              {/* Always-on slow scan line */}
              <ScanBeam active color={result ? result.scanLine : 'rgba(0,212,255,0.65)'} />
              <IcoShield color={accent} state={shieldState} size={40} />
            </View>

            {/* Text */}
            <Text style={[s.eyebrow, { color: `${accent}90` }]}>{eyebrowText}</Text>
            <Text style={[s.heroTitle, result && { color: result.color }]}>{heroTitleTxt}</Text>
            <Text style={s.heroSub}>{heroSubTxt}</Text>
          </View>

          {/* ── Input card ─────────────────────────────────────── */}
          <View style={s.inputCard}>
            <LinearGradient
              colors={['transparent', accent, 'transparent']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={s.cardTopLine}
            />
            <View style={[s.inputRow, result && { borderColor: `${result.color}35` }]}>
              <IcoLink color={result ? `${result.color}80` : 'rgba(255,255,255,0.28)'} />
              <TextInput
                style={s.urlInput}
                value={url}
                onChangeText={(v) => { setUrl(v); if (result) setResult(null); }}
                placeholder="https://example.com"
                placeholderTextColor="rgba(255,255,255,0.2)"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="url"
                selectionColor="#00d4ff"
              />
              {!!url && (
                <TouchableOpacity onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <IcoClose />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity onPress={handleScan} disabled={scanning || !url.trim()} activeOpacity={0.85}>
              <LinearGradient
                colors={scanning || !url.trim() ? ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.05)'] : ['#00ccee', '#007aaa']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={s.scanBtn}
              >
                {scanning ? (
                  <>
                    <ActivityIndicator color="#00d4ff" size="small" />
                    <Text style={[s.scanBtnText, { color: '#00d4ff' }]}>Scanning...</Text>
                  </>
                ) : (
                  <>
                    <IcoScan color={!url.trim() ? 'rgba(255,255,255,0.22)' : '#fff'} />
                    <Text style={[s.scanBtnText, { color: !url.trim() ? 'rgba(255,255,255,0.22)' : '#fff' }]}>
                      Scan Link
                    </Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* ── Result card ────────────────────────────────────── */}
          {result && (
            <Animated.View
              style={[
                s.resultCard,
                { borderColor: result.cardBorder, opacity: resultOp, transform: [{ translateY: resultY }] },
              ]}
            >
              {/* Colored accent top line */}
              <LinearGradient
                colors={['transparent', result.color, 'transparent']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={s.cardTopLine}
              />

              <View style={s.resultBody}>
                {/* Risk meter */}
                <RiskMeter score={result.risk} color={result.color} />

                {/* Divider */}
                <View style={s.divider} />

                {/* Detail rows */}
                <View style={s.detailGrid}>
                  {result.details.map((d, i) => (
                    <View key={i} style={[s.detailRow, i < result.details.length - 1 && s.detailBorder]}>
                      <Text style={s.detailLabel}>{d.label}</Text>
                      <View style={s.detailRight}>
                        <View style={[
                          s.detailDot,
                          {
                            backgroundColor:
                              d.ok === true  ? '#00c853' :
                              d.ok === false ? result.color :
                              'rgba(255,255,255,0.25)',
                          },
                        ]} />
                        <Text style={[
                          s.detailVal,
                          {
                            color:
                              d.ok === true  ? '#00c853' :
                              d.ok === false ? result.color :
                              'rgba(255,255,255,0.5)',
                          },
                        ]}>
                          {d.value}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Action CTA */}
                <TouchableOpacity
                  style={[s.actionBtn, { borderColor: `${result.color}40`, backgroundColor: `${result.color}0d` }]}
                  onPress={() => Alert.alert(result.action, `Action taken on:\n${result.url}`)}
                  activeOpacity={0.8}
                >
                  <Text style={[s.actionBtnText, { color: result.color }]}>{result.action}</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          )}

          {/* ── Security tips (only when idle) ─────────────────── */}
          {!result && !scanning && (
            <View style={s.section}>
              <Text style={s.sectionTitle}>Security Tips</Text>
              {TIPS.map((t, i) => (
                <View key={i} style={s.tipRow}>
                  <View style={s.tipDot} />
                  <Text style={s.tipText}>{t}</Text>
                </View>
              ))}
            </View>
          )}

          {/* ── Recent scans ───────────────────────────────────── */}
          <View style={s.section}>
            <View style={s.sectionHead}>
              <Text style={s.sectionTitle}>Recent Scans</Text>
              <TouchableOpacity onPress={() => navigation?.navigate?.('History')} activeOpacity={0.7}>
                <Text style={s.viewAll}>View all →</Text>
              </TouchableOpacity>
            </View>

            {history.map((item, i) => {
              const r = MOCK[item.key];
              return (
                <TouchableOpacity
                  key={i}
                  style={s.histItem}
                  onPress={() => { setUrl(item.url); setResult(null); }}
                  activeOpacity={0.75}
                >
                  <View style={[s.histIcon, { backgroundColor: `${r.color}18`, borderColor: `${r.color}30` }]}>
                    <IcoShieldSm color={r.color} state={item.key} />
                  </View>
                  <View style={s.histText}>
                    <Text style={s.histUrl} numberOfLines={1}>{item.url}</Text>
                    <Text style={s.histMeta}>
                      {item.time}
                      {'   ·   '}
                      <Text style={{ color: r.color }}>{r.status}</Text>
                    </Text>
                  </View>
                  <Text style={s.histChevron}>›</Text>
                </TouchableOpacity>
              );
            })}
          </View>

        </ScrollView>
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#020912' },
  scroll: { paddingHorizontal: 22 },

  // Glow blobs — match login screen
  glowTR: {
    position: 'absolute', top: -80, right: -70,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: '#00d4ff', opacity: 0.04,
  },
  glowBL: {
    position: 'absolute', bottom: -60, left: -60,
    width: 230, height: 230, borderRadius: 115,
    backgroundColor: '#00ff88', opacity: 0.025,
  },
  glowMid: {
    position: 'absolute', top: '42%', left: '18%',
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: '#7b61ff', opacity: 0.03,
  },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 14, paddingBottom: 4,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    color: '#e4f0f6', fontSize: 16,
    fontWeight: '800', letterSpacing: 0.1,
  },

  // Hero
  heroZone: {
    alignItems: 'center',
    paddingTop: 28, paddingBottom: 22,
    position: 'relative',
  },
  ringBase: {
    position: 'absolute', borderRadius: 1000, borderWidth: 1,
  },
  ringOuter: { width: 168, height: 168, top: 14, alignSelf: 'center' },
  ringInner: { width: 124, height: 124, top: 36, alignSelf: 'center' },
  badge: {
    width: 84, height: 84, borderRadius: 24,
    borderWidth: 1, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 18, zIndex: 2,
  },
  eyebrow: {
    fontSize: 9, fontWeight: '700',
    letterSpacing: 2.5, textTransform: 'uppercase',
    marginBottom: 7,
  },
  heroTitle: {
    fontSize: 24, fontWeight: '900',
    color: '#f0f8ff', letterSpacing: -0.4,
    marginBottom: 8, textAlign: 'center',
  },
  heroSub: {
    fontSize: 12.5, color: 'rgba(255,255,255,0.32)',
    textAlign: 'center', lineHeight: 19,
    paddingHorizontal: 18,
  },

  // Input card
  inputCard: {
    backgroundColor: '#060f1c',
    borderRadius: 22, borderWidth: 1,
    borderColor: '#0c2030',
    overflow: 'hidden', marginBottom: 14,
  },
  cardTopLine: { height: 1.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14, paddingHorizontal: 14,
    height: 52, margin: 16, marginBottom: 10,
  },
  urlInput: { flex: 1, color: '#cce0ec', fontSize: 14 },
  scanBtn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', height: 52,
    borderRadius: 14, gap: 10,
    margin: 16, marginTop: 0,
  },
  scanBtnText: {
    color: '#fff', fontSize: 15,
    fontWeight: '800', letterSpacing: 0.2,
  },

  // Result card
  resultCard: {
    backgroundColor: '#060f1c',
    borderRadius: 22, borderWidth: 1,
    overflow: 'hidden', marginBottom: 16,
  },
  resultBody: { padding: 20 },

  // Risk meter
  riskWrap:     { marginBottom: 4 },
  riskTopRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  riskLabel:    { color: 'rgba(255,255,255,0.38)', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  riskNum:      { fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  riskDenom:    { fontSize: 13, fontWeight: '400', color: 'rgba(255,255,255,0.28)' },
  riskTrack:    { height: 7, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden', position: 'relative', marginBottom: 6 },
  riskFill:     { height: '100%', borderRadius: 4 },
  riskTick:     { position: 'absolute', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(6,15,28,0.9)' },
  riskTickRow:  { flexDirection: 'row', justifyContent: 'space-between' },
  riskTickLabel:{ color: 'rgba(255,255,255,0.18)', fontSize: 10 },

  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.06)', marginVertical: 16 },

  // Detail grid
  detailGrid: {
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14, overflow: 'hidden', marginBottom: 14,
  },
  detailRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 11 },
  detailBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  detailLabel:  { color: 'rgba(255,255,255,0.4)', fontSize: 12.5 },
  detailRight:  { flexDirection: 'row', alignItems: 'center', gap: 7 },
  detailDot:    { width: 6, height: 6, borderRadius: 3 },
  detailVal:    { fontSize: 12.5, fontWeight: '600' },

  // Action button
  actionBtn: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', height: 50,
    borderRadius: 14, borderWidth: 1,
  },
  actionBtnText: { fontSize: 14, fontWeight: '800', letterSpacing: 0.2 },

  // Sections
  section:     { marginBottom: 20 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle:{ color: 'rgba(255,255,255,0.45)', fontSize: 10, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: 12 },
  viewAll:     { color: '#00a0c0', fontSize: 10, fontWeight: '600', letterSpacing: 0.5 },

  // Tips
  tipRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 13, padding: 13, marginBottom: 7,
  },
  tipDot:  { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(0,212,255,0.45)', marginTop: 4.5, flexShrink: 0 },
  tipText: { color: 'rgba(255,255,255,0.38)', fontSize: 12.5, lineHeight: 18.5, flex: 1 },

  // History
  histItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 14, padding: 13, marginBottom: 8,
  },
  histIcon:    { width: 36, height: 36, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  histText:    { flex: 1, minWidth: 0 },
  histUrl:     { color: 'rgba(255,255,255,0.78)', fontSize: 12.5, fontWeight: '600', marginBottom: 3 },
  histMeta:    { color: 'rgba(255,255,255,0.28)', fontSize: 10.5 },
  histChevron: { color: 'rgba(255,255,255,0.18)', fontSize: 18 },
});