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

const STEPS = ['Account', 'Company', 'Services'];

const SERVICE_TYPES = [
  { id: 'ai',      label: 'AI Cyber Assistant',           icon: 'hardware-chip-outline',  color: '#00d4ff' },
  { id: 'audit',   label: 'Network Security Audit',       icon: 'wifi-outline',           color: '#00ff9d' },
  { id: 'pen',     label: 'Penetration Testing',          icon: 'bug-outline',            color: '#ff4757' },
  { id: 'consult', label: 'Schedule Consultation',        icon: 'calendar-outline',       color: '#9d7bff' },
];

const COUNTRIES = ['Botswana', 'South Africa', 'Zimbabwe', 'Zambia', 'Namibia', 'Other'];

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
          size={15}
          color={focused ? '#00d4ff' : 'rgba(255,255,255,0.3)'}
          style={{ marginRight: 10 }}
        />
        <TextInput
          style={inp.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor="rgba(255,255,255,0.25)"
          keyboardType={keyboard}
          autoCapitalize={keyboard === 'email-address' ? 'none' : 'words'}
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
              size={15}
              color="rgba(255,255,255,0.3)"
            />
          </TouchableOpacity>
        )}
      </Animated.View>
      {!!error && <Text style={inp.error}>{error}</Text>}
    </View>
  );
}

const inp = StyleSheet.create({
  wrap: { marginBottom: 12 },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 11,
    borderWidth: 1.5,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 13,
  },
  input: { flex: 1, color: '#e0f4ff', fontSize: 13 },
  error: { color: '#ff5555', fontSize: 11, marginTop: 4, marginLeft: 4 },
});

// ─── Step progress indicator ──────────────────────────────────────────────────
function StepProgress({ step }) {
  return (
    <View style={sp.row}>
      {STEPS.map((label, i) => {
        const done    = i < step;
        const active  = i === step;
        return (
          <React.Fragment key={i}>
            <View style={sp.item}>
              <View style={[sp.circle, done && sp.circleDone, active && sp.circleActive]}>
                {done
                  ? <Ionicons name="checkmark" size={13} color="#fff" />
                  : <Text style={[sp.num, active && sp.numActive]}>{i + 1}</Text>
                }
              </View>
              <Text style={[sp.label, active && sp.labelActive, done && sp.labelDone]}>
                {label}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View style={sp.lineWrap}>
                <Animated.View style={[sp.lineFill, done && sp.lineFillDone]} />
              </View>
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}

const sp = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  item:         { alignItems: 'center', width: 56 },
  circle: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 5,
  },
  circleActive: { borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.12)' },
  circleDone:   { borderColor: '#00cc88', backgroundColor: 'rgba(0,204,136,0.15)' },
  num:          { color: 'rgba(255,255,255,0.3)', fontSize: 12, fontWeight: '700' },
  numActive:    { color: '#00d4ff' },
  label:        { color: 'rgba(255,255,255,0.25)', fontSize: 10, fontWeight: '600', textAlign: 'center' },
  labelActive:  { color: '#00d4ff' },
  labelDone:    { color: '#00cc88' },
  lineWrap: {
    flex: 1,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginTop: 15,
    borderRadius: 1,
    overflow: 'hidden',
  },
  lineFill:     { height: '100%', width: '0%', backgroundColor: 'rgba(255,255,255,0.08)' },
  lineFillDone: { width: '100%', backgroundColor: '#00cc88' },
});

// ─── Register Screen ──────────────────────────────────────────────────────────
export default function RegisterScreen({ onNavigate }) {
  const { register, isLoading } = useAuth();

  const [step, setStep] = useState(0);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  // Form state
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [phone,    setPhone]    = useState('');
  const [company,  setCompany]  = useState('');
  const [country,  setCountry]  = useState('');
  const [service,  setService]  = useState('');
  const [privacy,  setPrivacy]  = useState(false);
  const [errors,   setErrors]   = useState({});
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 460,
      useNativeDriver: true,
    }).start();
  }, []);

  const animateSlide = (dir) => {
    slideAnim.setValue(dir * 60);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  };

  const validate = () => {
    const e = {};
    if (step === 0) {
      if (!name.trim())                        e.name     = 'Required';
      if (!email || !email.includes('@'))      e.email    = 'Valid email required';
      if (!password || password.length < 6)   e.password = 'Min 6 characters';
    }
    if (step === 1) {
      if (!phone.trim())   e.phone   = 'Required';
      if (!company.trim()) e.company = 'Required';
      if (!country)        e.country = 'Please select a country';
    }
    if (step === 2) {
      if (!service)  e.service = 'Please select a service';
      if (!privacy)  e.privacy = 'You must accept the terms';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (!validate()) return;
    animateSlide(1);
    setErrors({});
    setStep(s => s + 1);
  };

  const prevStep = () => {
    animateSlide(-1);
    setErrors({});
    setStep(s => s - 1);
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setAuthError('');
    const ok = await register({
      name, email, password, phone, company, country,
      serviceType: SERVICE_TYPES.find(s => s.id === service)?.label,
    });
    if (!ok) setAuthError('Registration failed. Email may already be in use.');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Background */}
      <LinearGradient
        colors={['#030b16', '#051426', '#040f1e', '#040d18']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glowTopRight} />
      <View style={styles.glowBottomLeft} />

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                onPress={step === 0 ? () => onNavigate?.('login') : prevStep}
                style={styles.backBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="arrow-back" size={18} color="#00d4ff" />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Create Account</Text>
                <Text style={styles.headerSub}>Step {step + 1} of {STEPS.length}</Text>
              </View>
              {/* Shield icon */}
              <View style={styles.shieldBadge}>
                <Ionicons name="shield-checkmark-outline" size={22} color="rgba(0,212,255,0.5)" />
              </View>
            </View>

            {/* Glass card */}
            <BlurView intensity={16} tint="dark" style={styles.card}>
              <View style={styles.cardInner}>

                {/* Top accent line */}
                <LinearGradient
                  colors={['transparent', '#00d4ff', '#00ff88', '#00d4ff', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.topAccentLine}
                />

                <StepProgress step={step} />

                <Animated.View style={{ transform: [{ translateX: slideAnim }] }}>

                  {/* ── Step 0: Account ── */}
                  {step === 0 && (
                    <View>
                      <Text style={styles.stepTitle}>Account Details</Text>
                      <Text style={styles.stepSub}>Set up your secure login credentials</Text>
                      <View style={{ marginTop: 16 }}>
                        <InputField label="Full Name"      icon="person-outline"      value={name}     onChangeText={setName}     error={errors.name} />
                        <InputField label="Email Address"  icon="mail-outline"        value={email}    onChangeText={setEmail}    keyboard="email-address" error={errors.email} />
                        <InputField label="Password"       icon="lock-closed-outline" value={password} onChangeText={setPassword} secure error={errors.password} />
                      </View>
                    </View>
                  )}

                  {/* ── Step 1: Company ── */}
                  {step === 1 && (
                    <View>
                      <Text style={styles.stepTitle}>Company Info</Text>
                      <Text style={styles.stepSub}>Tell us about your organization</Text>
                      <View style={{ marginTop: 16 }}>
                        <InputField label="Phone Number"       icon="call-outline"     value={phone}   onChangeText={setPhone}   keyboard="phone-pad" error={errors.phone} />
                        <InputField label="Company / Org Name" icon="business-outline" value={company} onChangeText={setCompany} error={errors.company} />

                        <Text style={styles.fieldLabel}>Country</Text>
                        <View style={styles.chipsWrap}>
                          {COUNTRIES.map(c => (
                            <TouchableOpacity
                              key={c}
                              onPress={() => setCountry(c)}
                              style={[styles.chip, country === c && styles.chipActive]}
                            >
                              <Text style={[styles.chipText, country === c && styles.chipTextActive]}>
                                {c}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                        {errors.country && <Text style={inp.error}>{errors.country}</Text>}
                      </View>
                    </View>
                  )}

                  {/* ── Step 2: Services ── */}
                  {step === 2 && (
                    <View>
                      <Text style={styles.stepTitle}>Services & Terms</Text>
                      <Text style={styles.stepSub}>Choose your primary interest</Text>
                      <View style={{ marginTop: 14 }}>
                        {SERVICE_TYPES.map(s => (
                          <TouchableOpacity
                            key={s.id}
                            onPress={() => setService(s.id)}
                            activeOpacity={0.75}
                            style={[
                              styles.serviceRow,
                              service === s.id && {
                                borderColor: s.color + '55',
                                backgroundColor: s.color + '10',
                              },
                            ]}
                          >
                            <View style={[styles.serviceIconWrap, { backgroundColor: s.color + '18' }]}>
                              <Ionicons name={s.icon} size={16} color={service === s.id ? s.color : 'rgba(255,255,255,0.25)'} />
                            </View>
                            <Text style={[
                              styles.serviceText,
                              service === s.id && { color: '#e0f4ff', fontWeight: '700' },
                            ]}>
                              {s.label}
                            </Text>
                            {service === s.id && (
                              <Ionicons name="checkmark-circle" size={16} color={s.color} />
                            )}
                          </TouchableOpacity>
                        ))}

                        {errors.service && <Text style={inp.error}>{errors.service}</Text>}

                        {/* Privacy toggle */}
                        <TouchableOpacity
                          onPress={() => setPrivacy(p => !p)}
                          style={styles.privacyRow}
                          activeOpacity={0.7}
                        >
                          <View style={[styles.checkbox, privacy && styles.checkboxOn]}>
                            {privacy && <Ionicons name="checkmark" size={11} color="#00d4ff" />}
                          </View>
                          <Text style={styles.privacyText}>
                            I agree to the{' '}
                            <Text style={styles.privacyLink}>Terms of Service</Text>
                            {' '}and{' '}
                            <Text style={styles.privacyLink}>Privacy Policy</Text>
                          </Text>
                        </TouchableOpacity>

                        {errors.privacy  && <Text style={inp.error}>{errors.privacy}</Text>}
                        {!!authError     && <Text style={[inp.error, { marginTop: 8 }]}>{authError}</Text>}
                      </View>
                    </View>
                  )}

                </Animated.View>

                {/* CTA button */}
                <TouchableOpacity
                  onPress={step < STEPS.length - 1 ? nextStep : handleRegister}
                  disabled={isLoading}
                  activeOpacity={0.85}
                  style={{ marginTop: 26 }}
                >
                  <LinearGradient
                    colors={isLoading ? ['#0a1e2e', '#0a1e2e'] : ['#3ddc6e', '#25a84e']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.ctaBtn}
                  >
                    {isLoading ? (
                      <ActivityIndicator color="#fff" />
                    ) : step < STEPS.length - 1 ? (
                      <>
                        <Text style={styles.ctaBtnText}>Continue</Text>
                        <Ionicons name="arrow-forward" size={16} color="#fff" />
                      </>
                    ) : (
                      <>
                        <Ionicons name="shield-checkmark" size={16} color="#fff" />
                        <Text style={styles.ctaBtnText}>Create Secure Account</Text>
                      </>
                    )}
                  </LinearGradient>
                </TouchableOpacity>

              </View>
            </BlurView>

            {/* Footer */}
            <TouchableOpacity
              onPress={() => onNavigate?.('login')}
              style={styles.loginRow}
            >
              <Text style={styles.loginText}>
                Already have an account?{'  '}
                <Text style={styles.loginLink}>Sign In →</Text>
              </Text>
            </TouchableOpacity>

            <Text style={styles.createdBy}>
              Created by <Text style={styles.createdByBrand}>cybernova</Text>
            </Text>

          </ScrollView>
        </KeyboardAvoidingView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingTop: 60,
    paddingBottom: 40,
  },

  glowTopRight: {
    position: 'absolute',
    top: -80, right: -80,
    width: 280, height: 280, borderRadius: 140,
    backgroundColor: 'rgba(0,120,255,0.09)',
  },
  glowBottomLeft: {
    position: 'absolute',
    bottom: -60, left: -60,
    width: 240, height: 240, borderRadius: 120,
    backgroundColor: 'rgba(0,200,130,0.06)',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 22,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(0,140,255,0.1)',
    borderWidth: 1, borderColor: 'rgba(0,140,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { color: '#e4f0f6', fontSize: 22, fontWeight: '900' },
  headerSub:   { color: 'rgba(255,255,255,0.25)', fontSize: 12, marginTop: 1 },
  shieldBadge: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(0,212,255,0.07)',
    borderWidth: 1, borderColor: 'rgba(0,212,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },

  card: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 18,
  },
  cardInner: {
    paddingHorizontal: 22,
    paddingBottom: 22,
    paddingTop: 0,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  topAccentLine: { height: 1.5, marginBottom: 22 },

  stepTitle: { color: '#e4f0f6', fontSize: 17, fontWeight: '800', marginBottom: 3 },
  stepSub:   { color: 'rgba(255,255,255,0.28)', fontSize: 12 },

  fieldLabel: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 4,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 13, paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
  },
  chipActive: {
    backgroundColor: 'rgba(0,140,255,0.15)',
    borderColor: 'rgba(0,212,255,0.5)',
  },
  chipText:       { color: 'rgba(255,255,255,0.35)', fontSize: 12 },
  chipTextActive: { color: '#00d4ff', fontWeight: '700' },

  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  serviceIconWrap: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  serviceText: { flex: 1, color: 'rgba(255,255,255,0.35)', fontSize: 13 },

  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  checkbox: {
    width: 18, height: 18, borderRadius: 5,
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxOn: { borderColor: '#00d4ff', backgroundColor: 'rgba(0,212,255,0.1)' },
  privacyText: { color: 'rgba(255,255,255,0.4)', fontSize: 12, lineHeight: 18, flex: 1 },
  privacyLink: { color: '#00d4ff', textDecorationLine: 'underline' },

  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52, borderRadius: 14,
    gap: 10,
  },
  ctaBtnText: { color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 0.2 },

  loginRow:  { alignItems: 'center', marginBottom: 12 },
  loginText: { color: 'rgba(255,255,255,0.3)', fontSize: 13 },
  loginLink: { color: '#00d4ff', fontWeight: '700' },

  createdBy:      { textAlign: 'center', color: 'rgba(255,255,255,0.15)', fontSize: 11 },
  createdByBrand: { color: 'rgba(0,212,255,0.4)', fontStyle: 'italic' },
});