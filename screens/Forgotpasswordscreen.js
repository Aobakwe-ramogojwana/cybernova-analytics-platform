import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Animated, Easing,
  ActivityIndicator, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { sendPasswordResetEmail } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

export default function ForgotPasswordScreen({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | sent | error | notfound
  const [errorMsg, setErrorMsg] = useState('');
  const [focused, setFocused] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const cardY    = useRef(new Animated.Value(40)).current;
  const shake    = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const borderC  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(cardY, { toValue: 0, duration: 500, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.timing(borderC, { toValue: focused ? 1 : 0, duration: 180, useNativeDriver: false }).start();
  }, [focused]);

  useEffect(() => {
    if (status === 'sent') {
      Animated.spring(successScale, { toValue: 1, tension: 50, friction: 6, useNativeDriver: true }).start();
    }
  }, [status]);

  const doShake = () => Animated.sequence([
    Animated.timing(shake, { toValue: 10, duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: -10, duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: 7, duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: -4, duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: 0, duration: 55, useNativeDriver: true }),
  ]).start();

  const handleReset = async () => {
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      setStatus('error');
      doShake();
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    try {
      // Check Firestore if email is registered
      const q = query(collection(db, 'users'), where('email', '==', email.trim().toLowerCase()));
      const snap = await getDocs(q);

      if (snap.empty) {
        setStatus('notfound');
        setErrorMsg('No account found with this email address. Please check and try again.');
        doShake();
        return;
      }

      // Email exists — send the reset
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      setStatus('sent');
    } catch (err) {
      console.error('Reset error:', err);
      setErrorMsg('Something went wrong. Please try again later.');
      setStatus('error');
      doShake();
    }
  };

  const bc = borderC.interpolate({ inputRange: [0, 1], outputRange: ['#0e2230', '#00d4ff'] });

  return (
    <LinearGradient colors={['#020912', '#050f1e', '#030c18']} style={styles.container}>
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Back button */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <TouchableOpacity onPress={() => onNavigate('login')} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#00d4ff" />
              <Text style={styles.backText}>Back to Sign In</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Card */}
          <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: cardY }, { translateX: shake }] }]}>
            <LinearGradient colors={['transparent', '#00d4ff', '#9d7bff', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.cardTopLine} />

            {/* Icon */}
            <View style={styles.iconWrap}>
              <LinearGradient colors={['#001a30', '#000e1c']} style={styles.iconBg}>
                <Ionicons name="lock-open-outline" size={32} color="#00d4ff" />
              </LinearGradient>
            </View>

            {status === 'sent' ? (
              /* ── Success state ── */
              <Animated.View style={[styles.successArea, { transform: [{ scale: successScale }] }]}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark-circle" size={64} color="#00c853" />
                </View>
                <Text style={styles.successTitle}>Reset Email Sent!</Text>
                <Text style={styles.successBody}>
                  We sent a password reset link to{'\n'}
                  <Text style={styles.successEmail}>{email}</Text>
                  {'\n\n'}Check your inbox and follow the link to create a new password. The link expires in 1 hour.
                </Text>
                <View style={styles.tipBox}>
                  <Ionicons name="information-circle-outline" size={16} color="#00d4ff" />
                  <Text style={styles.tipText}>Don't see it? Check your spam or junk folder.</Text>
                </View>
                <TouchableOpacity onPress={() => { setStatus('idle'); setEmail(''); }} style={styles.resendBtn}>
                  <Text style={styles.resendText}>Send to a different email</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => onNavigate('login')}>
                  <LinearGradient colors={['#00ccee', '#007aaa']} style={styles.ctaBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    <Ionicons name="arrow-back" size={18} color="#fff" />
                    <Text style={styles.ctaBtnText}>Back to Sign In</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            ) : (
              /* ── Input state ── */
              <View>
                <Text style={styles.title}>Forgot Password?</Text>
                <Text style={styles.subtitle}>
                  No worries — enter the email address linked to your CyberNova account and we'll send you a reset link.
                </Text>

                <View style={{ marginTop: 24 }}>
                  <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
                  <Animated.View style={[styles.fieldWrap, { borderColor: bc }]}>
                    <Ionicons name="mail-outline" size={17} color={focused ? '#00d4ff' : '#1e3a50'} style={{ marginRight: 10 }} />
                    <TextInput
                      style={styles.fieldInput}
                      value={email}
                      onChangeText={(v) => { setEmail(v); setStatus('idle'); setErrorMsg(''); }}
                      placeholder="you@company.com"
                      placeholderTextColor="#1a3040"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      onFocus={() => setFocused(true)}
                      onBlur={() => setFocused(false)}
                    />
                    {email.length > 0 && (
                      <TouchableOpacity onPress={() => setEmail('')}>
                        <Ionicons name="close-circle" size={16} color="#1e3a50" />
                      </TouchableOpacity>
                    )}
                  </Animated.View>

                  {/* Error messages */}
                  {(status === 'error' || status === 'notfound') && (
                    <View style={styles.errorBox}>
                      <Ionicons name={status === 'notfound' ? 'person-remove-outline' : 'alert-circle'} size={16} color="#ff4757" />
                      <Text style={styles.errorText}>{errorMsg}</Text>
                    </View>
                  )}

                  {/* What happens next info */}
                  <View style={styles.infoCard}>
                    {[
                      { icon: 'mail-outline', text: 'We\'ll send a secure link to this email' },
                      { icon: 'time-outline', text: 'Link expires after 1 hour for security' },
                      { icon: 'lock-closed-outline', text: 'Your old password remains active until changed' },
                    ].map((item, i) => (
                      <View key={i} style={[styles.infoRow, i < 2 && styles.infoRowBorder]}>
                        <View style={styles.infoIcon}>
                          <Ionicons name={item.icon} size={15} color="#00d4ff" />
                        </View>
                        <Text style={styles.infoText}>{item.text}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <TouchableOpacity onPress={handleReset} disabled={status === 'loading'} activeOpacity={0.87} style={{ marginTop: 8 }}>
                  <LinearGradient
                    colors={status === 'loading' ? ['#0a1e2e', '#0a1e2e'] : ['#00ccee', '#007aaa']}
                    style={styles.ctaBtn}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  >
                    {status === 'loading'
                      ? <ActivityIndicator color="#00d4ff" />
                      : <><Ionicons name="send-outline" size={18} color="#fff" /><Text style={styles.ctaBtnText}>Send Reset Link</Text></>
                    }
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 44 },
  glow1: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: '#00d4ff', opacity: 0.04, top: -80, right: -60 },
  glow2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#9d7bff', opacity: 0.03, bottom: 80, left: -50 },

  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 28, alignSelf: 'flex-start' },
  backText: { color: '#00d4ff', fontSize: 14, fontWeight: '600' },

  card: { backgroundColor: '#060f1c', borderRadius: 24, borderWidth: 1, borderColor: '#0c2030', padding: 24, paddingTop: 0, overflow: 'hidden' },
  cardTopLine: { height: 1.5, marginBottom: 28 },

  iconWrap: { alignSelf: 'center', marginBottom: 20 },
  iconBg: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#00d4ff20' },

  title: { color: '#e4f0f6', fontSize: 24, fontWeight: '900', marginBottom: 10, textAlign: 'center' },
  subtitle: { color: '#2e4a5e', fontSize: 14, lineHeight: 22, textAlign: 'center' },

  fieldLabel: { color: '#1e4060', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 7 },
  fieldWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#050d18', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, height: 52 },
  fieldInput: { flex: 1, color: '#c8e4f0', fontSize: 15 },

  errorBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#ff475712', borderWidth: 1, borderColor: '#ff475728', borderRadius: 12, padding: 12, marginTop: 12 },
  errorText: { color: '#ff4757', fontSize: 13, flex: 1, lineHeight: 19 },

  infoCard: { backgroundColor: '#071018', borderRadius: 14, borderWidth: 1, borderColor: '#0e2230', marginTop: 20, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: '#0e2230' },
  infoIcon: { width: 32, height: 32, borderRadius: 9, backgroundColor: '#00d4ff12', alignItems: 'center', justifyContent: 'center' },
  infoText: { color: '#3a5a70', fontSize: 13, flex: 1 },

  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 54, borderRadius: 15, gap: 10 },
  ctaBtnText: { color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },

  // Success
  successArea: { alignItems: 'center', paddingVertical: 8 },
  successIcon: { marginBottom: 16 },
  successTitle: { color: '#e4f0f6', fontSize: 22, fontWeight: '900', marginBottom: 12, textAlign: 'center' },
  successBody: { color: '#3a5a70', fontSize: 14, lineHeight: 22, textAlign: 'center', marginBottom: 20 },
  successEmail: { color: '#00d4ff', fontWeight: '700' },
  tipBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#00d4ff10', borderRadius: 10, padding: 12, marginBottom: 20, borderWidth: 1, borderColor: '#00d4ff20' },
  tipText: { color: '#3a5a70', fontSize: 13, flex: 1 },
  resendBtn: { marginBottom: 16 },
  resendText: { color: '#00d4ff', fontSize: 13, fontWeight: '600', textDecorationLine: 'underline' },
});