import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Animated, Easing,
  ActivityIndicator, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginScreen({ onNavigate }) {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('admin@cybernova.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [focusedField, setFocusedField] = useState(null);

  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const cardY       = useRef(new Animated.Value(40)).current;
  const shake       = useRef(new Animated.Value(0)).current;
  const userBorder  = useRef(new Animated.Value(0)).current;
  const passBorder  = useRef(new Animated.Value(0)).current;
  const shieldPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(cardY, { toValue: 0, duration: 500, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(shieldPulse, { toValue: 1.12, duration: 1400, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(shieldPulse, { toValue: 1,    duration: 1400, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    Animated.timing(userBorder, { toValue: focusedField === 'user' ? 1 : 0, duration: 180, useNativeDriver: false }).start();
  }, [focusedField]);

  useEffect(() => {
    Animated.timing(passBorder, { toValue: focusedField === 'pass' ? 1 : 0, duration: 180, useNativeDriver: false }).start();
  }, [focusedField]);

  const doShake = () => Animated.sequence([
    Animated.timing(shake, { toValue: 10,  duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: -10, duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: 7,   duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: -4,  duration: 55, useNativeDriver: true }),
    Animated.timing(shake, { toValue: 0,   duration: 55, useNativeDriver: true }),
  ]).start();

   const handleLogin = async () => {
     if (!email.trim() || !password.trim()) {
       setErrorMsg('Please enter both email and password.');
       setStatus('error');
       doShake();
       return;
     }
     setStatus('loading');
     setErrorMsg('');
     const ok = await login(email, password);
     if (ok) {
       onNavigate('adminDashboard');
     } else {
       setErrorMsg('Invalid admin credentials. Access denied.');
       setStatus('error');
       doShake();
     }
   };

  const userBc = userBorder.interpolate({ inputRange: [0, 1], outputRange: ['#0e2230', '#ff9500'] });
  const passBc = passBorder.interpolate({ inputRange: [0, 1], outputRange: ['#0e2230', '#ff9500'] });

  return (
    <LinearGradient colors={['#020912', '#060a04', '#030c18']} style={styles.container}>
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          <Animated.View style={{ opacity: fadeAnim }}>
            <TouchableOpacity onPress={() => onNavigate('login')} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#ff9500" />
              <Text style={styles.backText}>Back to Login</Text>
            </TouchableOpacity>
          </Animated.View>

          <Animated.View style={[styles.adminBadgeRow, { opacity: fadeAnim }]}>
            <LinearGradient colors={['#ff950018', '#ff650008']} style={styles.adminBadge}>
              <Ionicons name="warning-outline" size={13} color="#ff9500" />
              <Text style={styles.adminBadgeText}>RESTRICTED ACCESS — ADMIN ONLY</Text>
            </LinearGradient>
          </Animated.View>

          <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: cardY }, { translateX: shake }] }]}>
            <LinearGradient colors={['transparent', '#ff9500', '#ff6500', 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.cardTopLine} />

            <View style={styles.iconWrap}>
              <LinearGradient colors={['#1a0d00', '#0d0800']} style={styles.iconBg}>
                <Animated.View style={{ transform: [{ scale: shieldPulse }] }}>
                  <Ionicons name="shield" size={34} color="#ff9500" />
                </Animated.View>
              </LinearGradient>
              <View style={styles.iconGlow} />
            </View>

            <Text style={styles.title}>Admin Portal</Text>
            <Text style={styles.subtitle}>CyberNova internal access only.{'\n'}All activity is monitored and logged.</Text>

             <View style={{ marginTop: 24 }}>
               <Text style={styles.fieldLabel}>EMAIL</Text>
               <Animated.View style={[styles.fieldWrap, { borderColor: userBc }]}>
                 <Ionicons name="mail-outline" size={17} color={focusedField === 'user' ? '#ff9500' : '#2a3018'} style={{ marginRight: 10 }} />
                 <TextInput
                   style={styles.fieldInput}
                   value={email}
                   onChangeText={v => { setEmail(v); setStatus('idle'); setErrorMsg(''); }}
                   placeholder="admin@cybernova.com"
                   placeholderTextColor="#1a2018"
                   autoCapitalize="none"
                   autoCorrect={false}
                   keyboardType="email-address"
                   onFocus={() => setFocusedField('user')}
                   onBlur={() => setFocusedField(null)}
                 />
                 {email.length > 0 && (
                   <TouchableOpacity onPress={() => setEmail('')}>
                     <Ionicons name="close-circle" size={16} color="#2a3018" />
                   </TouchableOpacity>
                 )}
               </Animated.View>
             </View>

             <View style={{ marginTop: 16 }}>
               <Text style={styles.fieldLabel}>PASSWORD</Text>
               <Animated.View style={[styles.fieldWrap, { borderColor: passBc }]}>
                 <Ionicons name="lock-closed-outline" size={17} color={focusedField === 'pass' ? '#ff9500' : '#2a3018'} style={{ marginRight: 10 }} />
                 <TextInput
                   style={styles.fieldInput}
                   value={password}
                   onChangeText={v => { setPassword(v); setStatus('idle'); setErrorMsg(''); }}
                   placeholder="••••••••"
                   placeholderTextColor="#1a2018"
                   secureTextEntry={!showPassword}
                   autoCapitalize="none"
                   onFocus={() => setFocusedField('pass')}
                   onBlur={() => setFocusedField(null)}
                 />
                 <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                   <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={17} color="#2a3018" />
                 </TouchableOpacity>
               </Animated.View>
             </View>

            {status === 'error' && (
              <View style={styles.errorBox}>
                <Ionicons name="shield-outline" size={16} color="#ff4757" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <View style={styles.infoCard}>
              {[
                { icon: 'eye-outline',          text: 'All login attempts are recorded' },
                { icon: 'lock-closed-outline',  text: 'Session expires after 30 min of inactivity' },
                { icon: 'alert-circle-outline', text: 'Unauthorized access violates company policy' },
              ].map((item, i) => (
                <View key={i} style={[styles.infoRow, i < 2 && styles.infoRowBorder]}>
                  <View style={styles.infoIcon}>
                    <Ionicons name={item.icon} size={14} color="#ff9500" />
                  </View>
                  <Text style={styles.infoText}>{item.text}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity onPress={handleLogin} disabled={status === 'loading'} activeOpacity={0.87}>
              <LinearGradient
                colors={status === 'loading' ? ['#1a0d00', '#1a0d00'] : ['#ff9500', '#cc6a00']}
                style={styles.ctaBtn}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                {status === 'loading'
                  ? <ActivityIndicator color="#ff9500" />
                  : <><Ionicons name="shield-checkmark-outline" size={18} color="#fff" /><Text style={styles.ctaBtnText}>Access Admin Panel</Text></>
                }
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingTop: 60, paddingBottom: 44 },
  glow1: { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: '#ff9500', opacity: 0.04, top: -80, right: -60 },
  glow2: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: '#ff6500', opacity: 0.03, bottom: 80, left: -50 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, alignSelf: 'flex-start' },
  backText: { color: '#ff9500', fontSize: 14, fontWeight: '600' },
  adminBadgeRow: { alignItems: 'center', marginBottom: 20 },
  adminBadge: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#ff950030' },
  adminBadgeText: { color: '#ff9500', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  card: { backgroundColor: '#060a04', borderRadius: 24, borderWidth: 1, borderColor: '#1a1000', padding: 24, paddingTop: 0, overflow: 'hidden' },
  cardTopLine: { height: 1.5, marginBottom: 28 },
  iconWrap: { alignSelf: 'center', marginBottom: 20, alignItems: 'center', justifyContent: 'center' },
  iconBg: { width: 80, height: 80, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#ff950030' },
  iconGlow: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: '#ff9500', opacity: 0.06 },
  title: { color: '#fff0d4', fontSize: 24, fontWeight: '900', marginBottom: 8, textAlign: 'center' },
  subtitle: { color: '#3a2810', fontSize: 13, lineHeight: 20, textAlign: 'center', marginBottom: 4 },
  fieldLabel: { color: '#3a2810', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 7 },
  fieldWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#040804', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, height: 52 },
  fieldInput: { flex: 1, color: '#e8d4a0', fontSize: 15 },
  errorBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, backgroundColor: '#ff475712', borderWidth: 1, borderColor: '#ff475728', borderRadius: 12, padding: 12, marginTop: 12 },
  errorText: { color: '#ff4757', fontSize: 13, flex: 1, lineHeight: 19 },
  infoCard: { backgroundColor: '#040804', borderRadius: 14, borderWidth: 1, borderColor: '#1a1000', marginTop: 20, overflow: 'hidden', marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: '#1a1000' },
  infoIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: '#ff950012', alignItems: 'center', justifyContent: 'center' },
  infoText: { color: '#3a2810', fontSize: 12, flex: 1 },
  ctaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 54, borderRadius: 15, gap: 10 },
  ctaBtnText: { color: '#fff', fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },
});