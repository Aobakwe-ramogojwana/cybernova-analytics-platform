import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
  ActivityIndicator, Animated, Easing, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import OfflineService from '../services/OfflineService';

const SERVICES = [
  { id: 'ai',      label: 'AI Cyber Assistant',           icon: 'hardware-chip', color: '#00d4ff' },
  { id: 'network', label: 'Network Security Audit',        icon: 'wifi',          color: '#00ff9d' },
  { id: 'pen',     label: 'Penetration Testing',           icon: 'bug',           color: '#ff4757' },
  { id: 'consult', label: 'Schedule Consultation',         icon: 'calendar',      color: '#9d7bff' },
  { id: 'webinar', label: 'Cyber Awareness Webinar',       icon: 'people',        color: '#ffa502' },
];

const SECTORS = ['Finance', 'Healthcare', 'Government', 'Education', 'Retail', 'Technology', 'Other'];

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }) + ' at ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// ─── Animated input field ─────────────────────────────────────────────────────
function InputField({ label, icon, value, onChangeText, placeholder, keyboard = 'default', error }) {
  const [focused, setFocused] = useState(false);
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
      error ? 'rgba(255,60,60,0.4)' : 'rgba(255,255,255,0.1)',
      'rgba(0,212,255,0.6)',
    ],
  });

  return (
    <View style={fld.wrap}>
      <Text style={fld.label}>{label}</Text>
      <Animated.View style={[fld.box, { borderColor }]}>
        <Ionicons name={icon} size={15} color={focused ? '#00d4ff' : 'rgba(255,255,255,0.25)'} style={{ marginRight: 10 }} />
        <TextInput
          style={fld.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="rgba(255,255,255,0.2)"
          keyboardType={keyboard}
          autoCapitalize={keyboard === 'email-address' ? 'none' : 'words'}
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </Animated.View>
      {!!error && <Text style={fld.error}>{error}</Text>}
    </View>
  );
}

const fld = StyleSheet.create({
  wrap:  { marginBottom: 12 },
  label: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 7 },
  box:   { flexDirection: 'row', alignItems: 'center', height: 48, borderRadius: 12, borderWidth: 1.5, backgroundColor: 'rgba(255,255,255,0.04)', paddingHorizontal: 13 },
  input: { flex: 1, color: '#ffffff', fontSize: 14 },
  error: { color: '#ff5555', fontSize: 11, marginTop: 4 },
});

export default function ServiceRequestScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.name || '', email: user?.email || '',
    phone: user?.phone || '', organization: user?.company || '',
    country: user?.country || '', demoDate: null,
  });
  const [selectedSector,  setSelectedSector]  = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [submitted,       setSubmitted]       = useState(false);
  const [errors,          setErrors]          = useState({});
  const [isSubmitting,    setIsSubmitting]    = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 460, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));

  const validate = () => {
    const e = {};
    if (!form.fullName)                      e.fullName     = 'Required';
    if (!form.email || !form.email.includes('@')) e.email   = 'Valid email required';
    if (!form.phone)                         e.phone        = 'Required';
    if (!form.organization)                  e.organization = 'Required';
    if (!form.country)                       e.country      = 'Required';
    if (!selectedSector)                     e.sector       = 'Please select a sector';
    if (!selectedService)                    e.service      = 'Please select a service';
    if (selectedService === 'consult' && !form.demoDate) e.demoDate = 'Please select a date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

   const handleSubmit = async () => {
     if (!validate()) return;
     setIsSubmitting(true);
     
     // Check if we're online
     const isOnline = OfflineService.isOnline();
     
     try {
       if (isOnline) {
         // Online - save to Firestore directly
         await addDoc(collection(db, 'service_requests'), {
           ...form,
           userId: user?.uid,
           sector: selectedSector,
           serviceId: selectedService,
           serviceName: SERVICES.find(s => s.id === selectedService)?.label,
           status: 'new',
           createdAt: serverTimestamp(),
           updatedAt: serverTimestamp(),
         });
         setSubmitted(true);
       } else {
         // Offline - save locally for later sync
         const success = await OfflineService.saveRequestLocally({
           ...form,
           userId: user?.uid,
           sector: selectedSector,
           serviceId: selectedService,
           serviceName: SERVICES.find(s => s.id === selectedService)?.label,
           status: 'new',
           createdAt: new Date().toISOString(),
           updatedAt: new Date().toISOString(),
         });
         
         if (success) {
           Alert.alert('Saved Offline', 'Your request has been saved locally and will be submitted when you\'re back online.');
           setSubmitted(true);
         } else {
           throw new Error('Failed to save request locally');
         }
       }
     } catch (error) {
       console.error('Submit error:', error);
       Alert.alert('Error', 'Failed to submit request. Please try again.');
     } finally {
       setIsSubmitting(false);
     }
   };

  const scheduleDemo = () => {
    const d = new Date(Date.now() + 3 * 86400000);
    d.setHours(10, 0, 0, 0);
    update('demoDate', d);
  };

  // ── Success screen ─────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient colors={['#030b16', '#051426', '#040f1e']} style={StyleSheet.absoluteFill} />
        <View style={styles.glowTR} />
        <View style={styles.glowBL} />

        <View style={styles.successContainer}>
          {/* Pulsing success icon */}
          <View style={styles.successIconWrap}>
            <View style={styles.successRing} />
            <LinearGradient colors={['#00cc70', '#00a058']} style={styles.successIcon}>
              <Ionicons name="shield-checkmark" size={44} color="#fff" />
            </LinearGradient>
          </View>

          <Text style={styles.successTitle}>Request Submitted!</Text>
          <Text style={styles.successBody}>
            {selectedService === 'consult'
              ? 'Your consultation has been scheduled. Our team will contact you to confirm the details.'
              : 'Your cyber risk assessment request has been received. Our team will contact you within 24 hours.'}
          </Text>

          {form.demoDate && (
            <BlurView intensity={12} tint="dark" style={styles.dateCard}>
              <Ionicons name="calendar" size={16} color="#00c853" />
              <View>
                <Text style={styles.dateCardLabel}>Scheduled For</Text>
                <Text style={styles.dateCardValue}>{formatDate(form.demoDate)}</Text>
              </View>
            </BlurView>
          )}

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.85}
            style={styles.doneWrap}
          >
            <LinearGradient
              colors={['#00ccee', '#0077aa']}
              style={styles.doneBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Ionicons name="home-outline" size={18} color="#fff" />
              <Text style={styles.doneBtnText}>Return to Dashboard</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={['#030b16', '#051426', '#040f1e']} style={StyleSheet.absoluteFill} />
      <View style={styles.glowTR} />
      <View style={styles.glowBL} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
                <Ionicons name="arrow-back" size={18} color="#00d4ff" />
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Request Assessment</Text>
                <Text style={styles.headerSub}>Fill in the form to get started</Text>
              </View>
              <View style={styles.shieldBadge}>
                <Ionicons name="shield-checkmark-outline" size={20} color="rgba(0,212,255,0.5)" />
              </View>
            </View>

            <View style={styles.form}>

              {/* Contact info card */}
              <BlurView intensity={10} tint="dark" style={styles.card}>
                <LinearGradient
                  colors={['transparent', '#00d4ff', 'transparent']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.cardLine}
                />
                <Text style={styles.cardTitle}>Contact Information</Text>
                <InputField label="Full Name"         icon="person-outline"   value={form.fullName}     onChangeText={v => update('fullName', v)}     placeholder="John Doe"           error={errors.fullName} />
                <InputField label="Email Address"     icon="mail-outline"     value={form.email}        onChangeText={v => update('email', v)}        placeholder="john@company.com"   keyboard="email-address" error={errors.email} />
                <InputField label="Phone Number"      icon="call-outline"     value={form.phone}        onChangeText={v => update('phone', v)}        placeholder="+267 74 000 000"    keyboard="phone-pad" error={errors.phone} />
                <InputField label="Organization"      icon="business-outline" value={form.organization} onChangeText={v => update('organization', v)} placeholder="Your Organization"  error={errors.organization} />
                <InputField label="Country"           icon="globe-outline"    value={form.country}      onChangeText={v => update('country', v)}      placeholder="e.g. Botswana"      error={errors.country} />
              </BlurView>

              {/* Industry sector */}
              <BlurView intensity={10} tint="dark" style={styles.card}>
                <LinearGradient
                  colors={['transparent', '#00ff9d', 'transparent']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.cardLine}
                />
                <Text style={styles.cardTitle}>Industry Sector</Text>
                <View style={styles.chipsWrap}>
                  {SECTORS.map(s => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => setSelectedSector(s)}
                      style={[styles.chip, selectedSector === s && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, selectedSector === s && styles.chipTextActive]}>{s}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {errors.sector && <Text style={styles.errMsg}>{errors.sector}</Text>}
              </BlurView>

              {/* Service type */}
              <BlurView intensity={10} tint="dark" style={styles.card}>
                <LinearGradient
                  colors={['transparent', '#9d7bff', 'transparent']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.cardLine}
                />
                <Text style={styles.cardTitle}>Service Required</Text>
                {SERVICES.map(s => (
                  <TouchableOpacity
                    key={s.id}
                    onPress={() => {
                      setSelectedService(s.id);
                      if (s.id === 'consult') scheduleDemo();
                    }}
                    style={[
                      styles.serviceRow,
                      selectedService === s.id && { borderColor: s.color + '45', backgroundColor: s.color + '0c' },
                    ]}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.serviceIconWrap, { backgroundColor: s.color + '18' }]}>
                      <Ionicons name={s.icon} size={17} color={selectedService === s.id ? s.color : 'rgba(255,255,255,0.25)'} />
                    </View>
                    <Text style={[styles.serviceLabel, selectedService === s.id && { color: '#e0f4ff', fontWeight: '700' }]}>
                      {s.label}
                    </Text>
                    {selectedService === s.id && (
                      <Ionicons name="checkmark-circle" size={16} color={s.color} />
                    )}
                  </TouchableOpacity>
                ))}
                {errors.service && <Text style={styles.errMsg}>{errors.service}</Text>}
              </BlurView>

              {/* Demo date (only when consult selected) */}
              {selectedService === 'consult' && form.demoDate && (
                <BlurView intensity={10} tint="dark" style={styles.card}>
                  <LinearGradient
                    colors={['transparent', '#00c853', 'transparent']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={styles.cardLine}
                  />
                  <Text style={styles.cardTitle}>Scheduled Demo</Text>
                  <View style={styles.dateDisplay}>
                    <Ionicons name="calendar" size={16} color="#00c853" />
                    <Text style={styles.dateText}>{formatDate(form.demoDate)}</Text>
                  </View>
                  <TouchableOpacity onPress={() => update('demoDate', null)} style={styles.changeDateBtn}>
                    <Text style={styles.changeDateText}>Change Date</Text>
                  </TouchableOpacity>
                </BlurView>
              )}

              {/* Submit */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isSubmitting}
                activeOpacity={0.85}
                style={styles.submitWrap}
              >
                <LinearGradient
                  colors={isSubmitting ? ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.05)'] : ['#3ddc6e', '#25a84e']}
                  style={styles.submitBtn}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                  {isSubmitting ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <>
                      <Ionicons name="shield-checkmark" size={18} color="#fff" />
                      <Text style={styles.submitText}>Submit Risk Assessment Request</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

            </View>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowTR: { position: 'absolute', top: -80, right: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(0,120,255,0.08)' },
  glowBL: { position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(0,200,130,0.05)' },

  header: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 18 },
  iconBtn: { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(0,140,255,0.08)', borderWidth: 1, borderColor: 'rgba(0,140,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#ffffff', fontSize: 19, fontWeight: '900' },
  headerSub:   { color: 'rgba(255,255,255,0.28)', fontSize: 12, marginTop: 1 },
  shieldBadge: { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(0,212,255,0.07)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.15)', alignItems: 'center', justifyContent: 'center' },

  form: { paddingHorizontal: 16, gap: 12 },

  card: { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', paddingBottom: 18 },
  cardLine: { height: 1.5, marginBottom: 18 },
  cardTitle: { color: '#ffffff', fontSize: 14, fontWeight: '800', paddingHorizontal: 18, marginBottom: 14 },

  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 18 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  chipActive: { backgroundColor: 'rgba(0,212,255,0.12)', borderColor: 'rgba(0,212,255,0.4)' },
  chipText: { color: 'rgba(255,255,255,0.35)', fontSize: 12 },
  chipTextActive: { color: '#00d4ff', fontWeight: '700' },

  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginHorizontal: 18, marginBottom: 7, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  serviceIconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  serviceLabel: { flex: 1, color: 'rgba(255,255,255,0.35)', fontSize: 13 },

  dateDisplay: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 13, marginHorizontal: 18, borderRadius: 11, backgroundColor: 'rgba(0,200,83,0.08)', borderWidth: 1, borderColor: 'rgba(0,200,83,0.2)' },
  dateText: { color: '#00c853', fontSize: 13, fontWeight: '600', flex: 1 },
  changeDateBtn: { alignItems: 'center', marginTop: 10, marginHorizontal: 18 },
  changeDateText: { color: '#00d4ff', fontSize: 13, fontWeight: '600' },

  errMsg: { color: '#ff5555', fontSize: 11, marginTop: 8, paddingHorizontal: 18 },

  submitWrap: { borderRadius: 15, overflow: 'hidden', marginTop: 4 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 54, borderRadius: 15, gap: 10 },
  submitText: { color: '#fff', fontSize: 14, fontWeight: '800' },

  // Success
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  successIconWrap: { position: 'relative', alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  successRing: { position: 'absolute', width: 110, height: 110, borderRadius: 55, borderWidth: 1.5, borderColor: 'rgba(0,200,83,0.3)' },
  successIcon: { width: 86, height: 86, borderRadius: 24, alignItems: 'center', justifyContent: 'center', shadowColor: '#00c853', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 10 },
  successTitle: { color: '#ffffff', fontSize: 26, fontWeight: '900', marginBottom: 12, textAlign: 'center' },
  successBody: { color: 'rgba(255,255,255,0.4)', fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  dateCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0,200,83,0.2)', padding: 15, marginBottom: 28, width: '100%' },
  dateCardLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 11, marginBottom: 3 },
  dateCardValue: { color: '#00c853', fontSize: 13, fontWeight: '700' },
  doneWrap: { borderRadius: 14, overflow: 'hidden', width: '100%' },
  doneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 52, gap: 10 },
  doneBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
});