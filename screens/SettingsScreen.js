import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Alert, Animated, Easing, StatusBar, TextInput,
  Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { db, auth } from '../config/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';

// ─── Edit Profile Modal ───────────────────────────────────────────────────────
function EditProfileModal({ visible, user, onClose, onSave }) {
  const [name,    setName]    = useState('');
  const [phone,   setPhone]   = useState('');
  const [company, setCompany] = useState('');
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    if (visible) {
      setName(user?.name    || '');
      setPhone(user?.phone  || '');
      setCompany(user?.company || '');
    }
  }, [visible, user]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Full name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      if (user?.uid) {
        await updateDoc(doc(db, 'users', user.uid), {
          name:    name.trim(),
          phone:   phone.trim(),
          company: company.trim(),
        });
      }
      onSave({ name: name.trim(), phone: phone.trim(), company: company.trim() });
      onClose();
    } catch {
      Alert.alert('Error', 'Could not update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const FIELDS = [
    { label: 'Full Name', value: name,    set: setName,    icon: 'person-outline',   autoCapitalize: 'words' },
    { label: 'Phone',     value: phone,   set: setPhone,   icon: 'call-outline',     keyboard: 'phone-pad', autoCapitalize: 'none' },
    { label: 'Company',   value: company, set: setCompany, icon: 'business-outline', autoCapitalize: 'words' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={modal.overlay}>
          <TouchableOpacity style={{ flex: 1 }} onPress={onClose} activeOpacity={1} />
          <BlurView intensity={20} tint="dark" style={modal.sheet}>
            <LinearGradient
              colors={['rgba(5,14,28,0.99)', 'rgba(3,9,18,0.99)']}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={['transparent', '#00d4ff', 'transparent']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={modal.topLine}
            />
            <View style={modal.handle} />
            <Text style={modal.title}>Edit Profile</Text>
            <Text style={modal.sub}>Changes are saved to your account</Text>

            {FIELDS.map(f => (
              <View key={f.label} style={modal.field}>
                <Text style={modal.fieldLabel}>{f.label}</Text>
                <View style={modal.inputRow}>
                  <Ionicons name={f.icon} size={15} color="rgba(0,212,255,0.5)" style={{ marginRight: 10 }} />
                  <TextInput
                    style={modal.input}
                    value={f.value}
                    onChangeText={f.set}
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    keyboardType={f.keyboard || 'default'}
                    autoCapitalize={f.autoCapitalize || 'none'}
                    autoCorrect={false}
                  />
                </View>
              </View>
            ))}

            <View style={modal.btns}>
              <TouchableOpacity style={modal.cancelBtn} onPress={onClose}>
                <Text style={modal.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={modal.saveBtn}
                onPress={handleSave}
                disabled={saving}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#00ccee', '#007aaa']}
                  style={StyleSheet.absoluteFill}
                  borderRadius={12}
                />
                <Text style={modal.saveText}>{saving ? 'Saving…' : 'Save Changes'}</Text>
              </TouchableOpacity>
            </View>
          </BlurView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const modal = StyleSheet.create({
  overlay:    { flex: 1, justifyContent: 'flex-end' },
  sheet:      { borderTopLeftRadius: 26, borderTopRightRadius: 26, overflow: 'hidden', paddingHorizontal: 24, paddingBottom: 44, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  topLine:    { height: 1.5, marginBottom: 14 },
  handle:     { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'center', marginBottom: 20 },
  title:      { color: '#fff', fontSize: 19, fontWeight: '900', marginBottom: 4 },
  sub:        { color: 'rgba(255,255,255,0.3)', fontSize: 12, marginBottom: 24 },
  field:      { marginBottom: 14 },
  fieldLabel: { color: 'rgba(255,255,255,0.35)', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 7 },
  inputRow:   { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.2)', borderRadius: 12, paddingHorizontal: 14, height: 48 },
  input:      { flex: 1, color: '#fff', fontSize: 14 },
  btns:       { flexDirection: 'row', gap: 12, marginTop: 24 },
  cancelBtn:  { flex: 1, height: 48, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: 'rgba(255,255,255,0.5)', fontSize: 14, fontWeight: '600' },
  saveBtn:    { flex: 2, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  saveText:   { color: '#fff', fontSize: 14, fontWeight: '700' },
});

// ─── Section Card ─────────────────────────────────────────────────────────────
// opacity starts at 1 — no blank-card flash on mount
function SectionCard({ section, toggles, onFlip, onPress, index }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1,
      duration: 380,
      delay: index * 60,       // gentle stagger, not long enough to look blank
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.sectionWrap,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        },
      ]}
    >
      {/* Section label row */}
      <View style={styles.sectionHeader}>
        <View style={[styles.sectionIconBadge, { backgroundColor: section.iconColor + '22' }]}>
          <Ionicons name={section.icon} size={12} color={section.iconColor} />
        </View>
        <Text style={styles.sectionTitle}>{section.title}</Text>
      </View>

      {/* Card */}
      <View style={styles.sectionCard}>
        <LinearGradient
          colors={['transparent', section.iconColor + '40', 'transparent']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.sectionTopLine}
        />
        {section.items.map((item, idx) => (
          <View key={item.id}>
            <TouchableOpacity
              style={styles.settingRow}
              onPress={() => onPress(item)}
              activeOpacity={item.toggle ? 1 : 0.7}
            >
              <View style={[styles.settingIcon, { backgroundColor: item.color + '18' }]}>
                <Ionicons name={item.icon} size={16} color={item.color} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>{item.label}</Text>
                {!!item.sub && <Text style={styles.settingSub}>{item.sub}</Text>}
              </View>
              {item.toggle ? (
                <Switch
                  value={!!toggles[item.id]}
                  onValueChange={() => onFlip(item.id)}
                  trackColor={{ false: 'rgba(255,255,255,0.08)', true: item.color + '55' }}
                  thumbColor={toggles[item.id] ? item.color : 'rgba(255,255,255,0.3)'}
                  ios_backgroundColor="rgba(255,255,255,0.08)"
                />
              ) : (
                <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.2)" />
              )}
            </TouchableOpacity>
            {idx < section.items.length - 1 && <View style={styles.rowDivider} />}
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

// ─── Settings Screen ──────────────────────────────────────────────────────────
export default function SettingsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, logout, updateUser } = useAuth();

  const [toggles, setToggles] = useState({
    notifications: true,
    autoblock:     false,
    history:       true,
    analytics:     false,
  });
  const [editProfileVisible, setEditProfileVisible] = useState(false);

  const headerFade = useRef(new Animated.Value(0)).current;
  const headerY    = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(headerY,    { toValue: 0, duration: 400, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const flip = (id) => setToggles(t => ({ ...t, [id]: !t[id] }));

  const handlePress = async (item) => {
    if (item.toggle) return;
    switch (item.id) {
      case 'profile':
        setEditProfileVisible(true);
        break;
      case 'password':
        Alert.alert(
          'Change Password',
          `We'll send a reset link to:\n${user?.email || 'your email'}`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Send Reset Link',
              onPress: async () => {
                try {
                  await sendPasswordResetEmail(auth, user?.email);
                  Alert.alert('Email Sent', 'Check your inbox for the password reset link. It expires in 1 hour.');
                } catch {
                  Alert.alert('Error', 'Could not send reset email. Try again later.');
                }
              },
            },
          ]
        );
        break;
      case 'plan':
        Alert.alert(
          'Subscription',
          'CyberNova Pro\nStatus: Active\nRenewal: 30 days\n\nContact support@cybernova.co.bw to manage your plan.'
        );
        break;
      case 'faq':
        Alert.alert('Help Center', 'Visit docs.cybernova.co.bw or reach out to our team for assistance.');
        break;
      case 'contact':
        Alert.alert('Contact Support', 'Email: support@cybernova.co.bw\nPhone: +267 71 234 567\nHours: Mon–Fri, 8AM–6PM CAT');
        break;
      case 'about':
        Alert.alert('About CyberNova', 'CyberNova Analytics Ltd\nVersion 1.0.0 · Build 42\n\nAI-Powered Cybersecurity for Southern Africa\n© 2026 CyberNova Analytics');
        break;
      default:
        break;
    }
  };

  const handleLogout = () =>
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);

  // Derive initials safely — waits for user to load
  const displayName = user?.name || '';
  const initials = displayName
    ? displayName.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
    : '?';

  // ── Sections config (protection removed, biometric & dark mode removed) ────
  const SECTIONS = [
    {
      id: 'privacy', title: 'Privacy', icon: 'lock-closed', iconColor: '#9d7bff',
      items: [
        { id: 'notifications', label: 'Threat Notifications',      sub: 'Instant alerts on detected threats',  icon: 'notifications',    color: '#00d4ff', toggle: true  },
        { id: 'autoblock',     label: 'Auto-Block Dangerous Links', sub: 'Block without asking first',          icon: 'ban',              color: '#ff4757', toggle: true  },
        { id: 'history',       label: 'Save Scan History',          sub: 'Store results locally on device',     icon: 'time',             color: '#9d7bff', toggle: true  },
        { id: 'analytics',     label: 'Anonymous Analytics',        sub: 'Help us improve threat detection',    icon: 'analytics',        color: '#ffa502', toggle: true  },
      ],
    },
    {
      id: 'account', title: 'Account', icon: 'person', iconColor: '#00d4ff',
      items: [
        { id: 'profile',  label: 'Edit Profile',    sub: displayName || 'Update your info',   icon: 'person-outline',      color: '#00d4ff', toggle: false },
        { id: 'password', label: 'Change Password', sub: 'Send a reset link to your email',   icon: 'lock-closed-outline', color: '#9d7bff', toggle: false },
        { id: 'plan',     label: 'Subscription',    sub: 'CyberNova Pro · Active',             icon: 'star',                color: '#ffa502', toggle: false },
      ],
    },
    {
      id: 'support', title: 'Support', icon: 'help-circle', iconColor: '#00d4ff',
      items: [
        { id: 'faq',     label: 'Help Center',      sub: 'Browse FAQs and guides',       icon: 'help-circle-outline',        color: '#00d4ff',              toggle: false },
        { id: 'contact', label: 'Contact Support',  sub: 'Reach our security team',      icon: 'chatbubbles-outline',        color: '#00c853',              toggle: false },
        { id: 'about',   label: 'About CyberNova',  sub: 'Version 1.0.0 · Build 42',     icon: 'information-circle-outline', color: 'rgba(255,255,255,0.3)', toggle: false },
      ],
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={['#030b16', '#051426', '#040f1e']} style={StyleSheet.absoluteFill} />
      <View style={styles.glowTR} />
      <View style={styles.glowBL} />

      <EditProfileModal
        visible={editProfileVisible}
        user={user}
        onClose={() => setEditProfileVisible(false)}
        onSave={(updated) => {
          updateUser?.(updated);
        }}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 48 }}
      >
        {/* ── Header ── */}
        <Animated.View
          style={[styles.header, { opacity: headerFade, transform: [{ translateY: headerY }] }]}
        >
          <Text style={styles.headerTitle}>Settings</Text>
        </Animated.View>

        {/* ── User card ── */}
        <Animated.View style={{ opacity: headerFade, marginHorizontal: 16, marginBottom: 20 }}>
          <View style={styles.userCard}>
            {/* Top accent line */}
            <LinearGradient
              colors={['transparent', '#00d4ff', '#00ff99', 'transparent']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.userCardTopLine}
            />
            <View style={styles.userCardBody}>
              {/* Avatar */}
              <LinearGradient colors={['#00ccee', '#006688']} style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{initials}</Text>
              </LinearGradient>

              {/* Info */}
              <View style={styles.userInfo}>
                <Text style={styles.userName} numberOfLines={1}>
                  {displayName || (user ? 'No name set' : 'Loading…')}
                </Text>
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user?.email || ''}
                </Text>
                {!!user?.company && (
                  <Text style={styles.userCompany} numberOfLines={1}>
                    {user.company}{user?.country ? ` · ${user.country}` : ''}
                  </Text>
                )}
                <View style={styles.proBadge}>
                  <Ionicons name="star" size={9} color="#ffa502" />
                  <Text style={styles.proText}>Pro Plan · Active</Text>
                </View>
              </View>

              {/* Edit button */}
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => setEditProfileVisible(true)}
              >
                <Ionicons name="pencil" size={14} color="#00d4ff" />
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        {/* ── Sections ── */}
        {SECTIONS.map((section, i) => (
          <SectionCard
            key={section.id}
            section={section}
            toggles={toggles}
            onFlip={flip}
            onPress={handlePress}
            index={i}
          />
        ))}

        {/* ── Sign out ── */}
        <View style={styles.signOutWrap}>
          <TouchableOpacity onPress={handleLogout} style={styles.signOutBtn} activeOpacity={0.8}>
            <Ionicons name="log-out-outline" size={18} color="#ff4757" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.version}>CyberNova Analytics · v1.0.0 · © 2026</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowTR: { position: 'absolute', top: -80, right: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(0,120,255,0.08)' },
  glowBL: { position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(0,200,130,0.05)' },

  // Header
  header:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  headerTitle: { color: '#ffffff', fontSize: 22, fontWeight: '900' },

  // User card — plain View so it never flashes blank like BlurView can
  userCard:        { borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', backgroundColor: 'rgba(255,255,255,0.04)' },
  userCardTopLine: { height: 1.5 },
  userCardBody:    { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 16 },
  userAvatar:      { width: 52, height: 52, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  userAvatarText:  { color: '#fff', fontSize: 18, fontWeight: '900' },
  userInfo:        { flex: 1 },
  userName:        { color: '#ffffff', fontSize: 15, fontWeight: '700', marginBottom: 2 },
  userEmail:       { color: 'rgba(255,255,255,0.3)', fontSize: 12, marginBottom: 3 },
  userCompany:     { color: 'rgba(255,255,255,0.22)', fontSize: 11, marginBottom: 6 },
  proBadge:        { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: 'rgba(255,165,2,0.12)', borderWidth: 1, borderColor: 'rgba(255,165,2,0.25)', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  proText:         { color: '#ffa502', fontSize: 10, fontWeight: '700' },
  editBtn:         { width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(0,212,255,0.1)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.2)', alignItems: 'center', justifyContent: 'center' },

  // Sections
  sectionWrap:      { paddingHorizontal: 16, marginBottom: 16 },
  sectionHeader:    { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 },
  sectionIconBadge: { width: 20, height: 20, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  sectionTitle:     { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  sectionCard:      { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', backgroundColor: 'rgba(255,255,255,0.03)' },
  sectionTopLine:   { height: 1.5 },

  settingRow:   { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 14 },
  settingIcon:  { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingInfo:  { flex: 1 },
  settingLabel: { color: 'rgba(255,255,255,0.82)', fontSize: 13, fontWeight: '600', marginBottom: 2 },
  settingSub:   { color: 'rgba(255,255,255,0.25)', fontSize: 11 },
  rowDivider:   { height: 1, backgroundColor: 'rgba(255,255,255,0.05)', marginLeft: 63 },

  // Sign out
  signOutWrap: { paddingHorizontal: 16, marginBottom: 16 },
  signOutBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 52, borderRadius: 14, backgroundColor: 'rgba(255,71,87,0.08)', borderWidth: 1, borderColor: 'rgba(255,71,87,0.25)' },
  signOutText: { color: '#ff4757', fontSize: 15, fontWeight: '700' },
  version:     { color: 'rgba(255,255,255,0.12)', fontSize: 11, textAlign: 'center', marginBottom: 8 },
});