import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  Dimensions,
  ActivityIndicator,
  ScrollView,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

// ─── Toast Component ─────────────────────────────────────────────────────
function Toast({ message, type = 'success', onHide }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: -20, duration: 300, useNativeDriver: true }),
      ]).start(onHide);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const bgColor = type === 'success' ? '#3ddc6e' : '#ff5555';
  const iconName = type === 'success' ? 'checkmark-circle' : 'alert-circle';

  return (
    <Animated.View style={[toastStyles.container, { opacity, transform: [{ translateY }] }]}>
      <LinearGradient colors={[bgColor, type === 'success' ? '#25a84e' : '#cc3333']} style={toastStyles.gradient}>
        <Ionicons name={iconName} size={18} color="#fff" style={{ marginRight: 8 }} />
        <Text style={toastStyles.text}>{message}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

const toastStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 24,
    right: 24,
    zIndex: 999,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  text: { color: '#fff', fontSize: 14, fontWeight: '500' },
});

// ─── Floating particle dot ────────────────────────────────────────────────────
function Particle({ delay, x, color }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(anim, {
          toValue: 1,
          duration: 4000 + Math.random() * 3000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          left: x,
          backgroundColor: color,
          opacity: anim.interpolate({ inputRange: [0, 0.1, 0.9, 1], outputRange: [0, 1, 0.6, 0] }),
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [height * 0.85, height * 0.1],
              }),
            },
          ],
        },
      ]}
    />
  );
}

// ─── Circuit node decorations ─────────────────────────────────────────────────
function CircuitDecor() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* top-right cluster */}
      <View style={[deco.hLine, { top: 80, right: 40, width: 80 }]} />
      <View style={[deco.vLine, { top: 40, right: 120, height: 80 }]} />
      <View style={[deco.node, { top: 80, right: 120 }]} />
      <View style={[deco.nodeHollow, { top: 40, right: 120 }]} />

      {/* bottom-left cluster */}
      <View style={[deco.hLine, { bottom: 120, left: 20, width: 100 }]} />
      <View style={[deco.vLine, { bottom: 80, left: 120, height: 80 }]} />
      <View style={[deco.node, { bottom: 120, left: 120 }]} />
      <View style={[deco.nodeHollow, { bottom: 80, left: 40 }]} />

      {/* mid traces */}
      <View style={[deco.hLine, { top: height * 0.4, left: 0, width: 30 }]} />
      <View style={[deco.hLine, { top: height * 0.6, right: 0, width: 30 }]} />
    </View>
  );
}

const deco = StyleSheet.create({
  hLine:       { position: 'absolute', height: 1, backgroundColor: 'rgba(0,212,255,0.18)' },
  vLine:       { position: 'absolute', width: 1, backgroundColor: 'rgba(0,212,255,0.18)' },
  node:        { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(0,212,255,0.5)', marginLeft: -2.5, marginTop: -2.5 },
  nodeHollow:  { position: 'absolute', width: 6, height: 6, borderRadius: 3, borderWidth: 1, borderColor: 'rgba(0,212,255,0.4)', marginLeft: -3, marginTop: -3 },
});

// ─── Animated input field ─────────────────────────────────────────────────────
function InputField({ label, icon, value, onChangeText, secure, keyboard = 'default', error }) {
  const [focused, setFocused] = useState(false);
  const [showText, setShowText] = useState(false);
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(glowAnim, {
      toValue: focused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [focused]);

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [
      error ? 'rgba(255,60,60,0.4)' : 'rgba(255,255,255,0.12)',
      'rgba(0,212,255,0.7)',
    ],
  });

  return (
    <View style={inp.wrap}>
      <Animated.View style={[inp.box, { borderColor }]}>
        <Ionicons
          name={icon}
          size={16}
          color={focused ? '#00d4ff' : 'rgba(255,255,255,0.35)'}
          style={{ marginRight: 10 }}
        />
        <TextInput
          style={inp.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor="rgba(255,255,255,0.3)"
          keyboardType={keyboard}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry={secure && !showText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {secure && (
          <TouchableOpacity
            onPress={() => setShowText(s => !s)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons
              name={showText ? 'eye-outline' : 'eye-off-outline'}
              size={16}
              color="rgba(255,255,255,0.35)"
            />
          </TouchableOpacity>
        )}
      </Animated.View>
      {!!error && <Text style={inp.error}>{error}</Text>}
    </View>
  );
}

const inp = StyleSheet.create({
  wrap:  { marginBottom: 14 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 12,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 14,
  },
  input: { flex: 1, color: '#ffffff', fontSize: 14, fontWeight: '400' },
  error: { color: '#ff5555', fontSize: 11, marginTop: 4, marginLeft: 4 },
});

// ─── Login Screen ─────────────────────────────────────────────────────────────
export default function LoginScreen({ onNavigate }) {
  const { login, isLoading } = useAuth();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors,   setErrors]   = useState({});
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  // Particles config
  const particles = useRef(
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      x: Math.random() * (width - 6),
      delay: i * 600,
      color: i % 3 === 0 ? '#00ff99' : i % 3 === 1 ? '#00d4ff' : '#7b61ff',
    }))
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 560, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const validate = () => {
    const e = {};
    if (!email.trim())              e.email    = 'Email is required';
    else if (!email.includes('@'))  e.email    = 'Enter a valid email';
    if (!password)                  e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    const ok = await login(email, password);
    if (ok) {
      setShowSuccessToast(true);
    } else {
      setShowErrorToast(true);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Deep dark cyber gradient background */}
      <LinearGradient
        colors={['#030b16', '#051426', '#040f1e', '#040d18']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* Ambient glow blobs */}
      <View style={styles.glowTopRight} />
      <View style={styles.glowBottomLeft} />
      <View style={styles.glowMid} />

      {/* Circuit decorations */}
      <CircuitDecor />

      {/* Floating particles */}
      {particles.map(p => (
        <Particle key={p.id} x={p.x} delay={p.delay} color={p.color} />
      ))}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Toast notifications */}
        {showSuccessToast && (
          <Toast message="Login successful!" type="success" onHide={() => setShowSuccessToast(false)} />
        )}
        {showErrorToast && (
          <Toast message="Incorrect email or password." type="error" onHide={() => setShowErrorToast(false)} />
        )}
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}
          >
            {/* Shield logo */}
            <View style={styles.logoWrap}>
              <LinearGradient
                colors={['rgba(0,140,255,0.18)', 'rgba(0,80,180,0.08)']}
                style={styles.logoBg}
              >
                <Ionicons name="shield-checkmark" size={32} color="#00d4ff" />
              </LinearGradient>
            </View>

            {/* Glass card */}
            <BlurView intensity={18} tint="dark" style={styles.card}>
              <View style={styles.cardInner}>

                {/* Top accent line */}
                <LinearGradient
                  colors={['transparent', '#00d4ff', '#00ff99', '#00d4ff', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.topAccentLine}
                />

                {/* Admin portal shortcut */}
                <View style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}>
                  <TouchableOpacity
                    onPress={() => onNavigate('adminLogin')}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                      backgroundColor: '#ff950015',
                      borderWidth: 1,
                      borderColor: '#ff950035',
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 10,
                    }}
                  >
                    <Ionicons name="shield" size={13} color="#ff9500" />
                    <Text style={{ color: '#ff9500', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>Admin</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.title}>Login</Text>
                <Text style={styles.subtitle}>
                  Welcome back, please login to your account
                </Text>

                <InputField
                  label="User Name"
                  icon="person-outline"
                  value={email}
                  onChangeText={setEmail}
                  keyboard="email-address"
                  error={errors.email}
                />

                <InputField
                  label="Password"
                  icon="lock-closed-outline"
                  value={password}
                  onChangeText={setPassword}
                  secure
                  error={errors.password}
                />

                {/* Remember me */}
                <TouchableOpacity
                  style={styles.rememberRow}
                  onPress={() => setRemember(r => !r)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.checkbox, remember && styles.checkboxOn]}>
                    {remember && (
                      <Ionicons name="checkmark" size={11} color="#00d4ff" />
                    )}
                  </View>
                  <Text style={styles.rememberText}>Remember me</Text>
                </TouchableOpacity>

                {/* Forgot password */}
                <TouchableOpacity
                  onPress={() => onNavigate?.('forgotPassword')}
                  style={styles.forgotRow}
                >
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>

                {/* Login button */}
                <TouchableOpacity
                  onPress={handleLogin}
                  disabled={isLoading}
                  activeOpacity={0.85}
                  style={styles.btnWrap}
                >
                  <LinearGradient
                    colors={['#3ddc6e', '#25a84e']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.btn}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.btnText}>Login</Text>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

                {/* Signup link */}
                <Text style={styles.signupRow}>
                  Don't have an account?{'  '}
                  <Text
                    style={styles.signupLink}
                    onPress={() => onNavigate?.('register')}
                  >
                    Signup
                  </Text>
                </Text>

                {/* Created by */}
                <Text style={styles.createdBy}>
                  Created by{' '}
                  <Text style={styles.createdByBrand}>cybernova</Text>
                </Text>

              </View>
            </BlurView>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 60,
  },

  // Glow blobs
  glowTopRight: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(0,120,255,0.10)',
  },
  glowBottomLeft: {
    position: 'absolute',
    bottom: -60,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(0,200,130,0.07)',
  },
  glowMid: {
    position: 'absolute',
    top: '40%',
    left: '20%',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(120,80,255,0.05)',
  },

  // Particle
  particle: {
    position: 'absolute',
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },

  // Logo
  logoWrap: { alignItems: 'center', marginBottom: 24 },
  logoBg: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,180,255,0.3)',
  },

  // Glass card
  card: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
  },
  cardInner: {
    padding: 28,
    paddingTop: 0,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  topAccentLine: {
    height: 1.5,
    marginBottom: 26,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
    lineHeight: 19,
    marginBottom: 26,
  },

  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 8,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: {
    borderColor: '#00d4ff',
    backgroundColor: 'rgba(0,212,255,0.12)',
  },
  rememberText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },

  forgotRow:  { alignItems: 'flex-end', marginBottom: 22, marginTop: 4 },
  forgotText: { color: 'rgba(0,212,255,0.7)', fontSize: 13, fontWeight: '500' },

  btnWrap: { borderRadius: 14, overflow: 'hidden', marginBottom: 22 },
  btn: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  signupRow:  { textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: 13, marginBottom: 16 },
  signupLink: { color: '#ffffff', fontWeight: '700' },

  createdBy:      { textAlign: 'center', color: 'rgba(255,255,255,0.2)', fontSize: 11 },
  createdByBrand: { color: 'rgba(0,212,255,0.5)', fontStyle: 'italic' },
});