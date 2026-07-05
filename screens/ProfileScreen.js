import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Alert, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const STATS = [
  { label: 'Scans',    value: '365', icon: 'scan',     color: '#00d4ff' },
  { label: 'Threats',  value: '12',  icon: 'skull',    color: '#ff4757' },
  { label: 'Safe',     value: '353', icon: 'shield-checkmark', color: '#00c853' },
  { label: 'Chats',    value: '28',  icon: 'chatbubbles', color: '#9d7bff' },
];

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { colors, gradients, isDark, toggleTheme, setThemeMode, isSystemDefault } = useTheme();
  const insets = useSafeAreaInsets();
  const s = makeStyles(colors);

  const [toggles, setToggles] = useState({
    realtime: true,
    notifications: true,
    autoblock: false,
    history: true,
    analytics: false,
    biometric: true,
  });

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const avatarSc  = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(avatarSc, { toValue: 1, tension: 55, friction: 7, useNativeDriver: true }),
    ]).start();
  }, []);

  const flip = (key) => setToggles((t) => ({ ...t, [key]: !t[key] }));

  const handleLogout = () =>
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => { logout(); } },
    ]);

  const handleThemeChange = (mode) => {
    if (mode === 'system') setThemeMode('system');
    else setThemeMode(mode);
  };

  const handleExport = () =>
    Alert.alert('Export Data', 'Your scan history and profile data will be sent to your registered email within 24 hours.', [{ text: 'OK' }]);

  const initials = (user?.name || 'CN').split(' ').map((n) => n[0]).join('').toUpperCase();

  const SECTIONS = [
    {
      title: 'Protection',
      icon: 'shield',
      iconColor: '#00c853',
      items: [
        { id: 'realtime',      label: 'Real-time Protection',       sub: 'Scan all links automatically',      icon: 'shield-checkmark', color: '#00c853',  toggle: true },
        { id: 'notifications', label: 'Threat Notifications',       sub: 'Instant alerts on detected threats', icon: 'notifications',    color: '#00d4ff',  toggle: true },
        { id: 'autoblock',     label: 'Auto-Block Dangerous Links',  sub: 'Block without asking first',         icon: 'ban',              color: '#ff4757',  toggle: true },
      ],
    },
    {
      title: 'Privacy',
      icon: 'lock-closed',
      iconColor: '#9d7bff',
      items: [
        { id: 'history',   label: 'Save Scan History',   sub: 'Store results locally on device',    icon: 'time',        color: '#9d7bff', toggle: true },
        { id: 'analytics', label: 'Anonymous Analytics', sub: 'Help us improve threat detection',   icon: 'analytics',   color: '#ffa502', toggle: true },
        { id: 'biometric', label: 'Biometric Login',     sub: 'Use fingerprint or Face ID',          icon: 'finger-print', color: '#00d4ff', toggle: true },
      ],
    },
    {
      title: 'Account',
      icon: 'person',
      iconColor: '#00d4ff',
      items: [
        { id: 'password', label: 'Change Password',   sub: 'Update your login credentials',         icon: 'lock-closed-outline', color: '#9d7bff', toggle: false },
        { id: 'export',   label: 'Export My Data',    sub: 'Download your scan history',            icon: 'download-outline',    color: '#00c853', toggle: false },
        { id: 'plan',     label: 'Subscription',      sub: 'CyberNova Pro · Active',                icon: 'star',                color: '#ffa502', toggle: false },
      ],
    },
  ];

  const protOn = toggles.realtime && toggles.notifications;

  return (
    <LinearGradient colors={gradients.background} style={[s.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[s.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="arrow-back" size={18} color={colors.accent} />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { color: colors.text }]}>Profile</Text>
          <TouchableOpacity onPress={handleExport} style={[s.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="share-outline" size={18} color={colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Avatar card */}
        <Animated.View style={[s.avatarCard, { backgroundColor: colors.surface, borderColor: colors.border, opacity: fadeAnim }]}>
          <Animated.View style={{ transform: [{ scale: avatarSc }], alignItems: 'center' }}>
            <LinearGradient colors={['#00ccee', '#006688']} style={s.avatar}>
              <Text style={s.avatarText}>{initials}</Text>
              <View style={[s.onlineDot, { borderColor: colors.surface }]} />
            </LinearGradient>
          </Animated.View>
          <Text style={[s.userName, { color: colors.text }]}>{user?.name || 'User'}</Text>
          <Text style={[s.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
          {user?.company && <Text style={[s.userCompany, { color: colors.textTertiary }]}>{user.company} · {user.country || 'Botswana'}</Text>}
          <View style={[s.proBadge, { backgroundColor: '#ffa50218', borderColor: '#ffa50240' }]}>
            <Ionicons name="star" size={11} color="#ffa502" />
            <Text style={s.proText}>CyberNova Pro · Active</Text>
          </View>
        </Animated.View>

        {/* Stats */}
        <View style={s.statsRow}>
          {STATS.map((st) => (
            <View key={st.label} style={[s.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[s.statIcon, { backgroundColor: st.color + '15' }]}>
                <Ionicons name={st.icon} size={16} color={st.color} />
              </View>
              <Text style={[s.statNum, { color: colors.text }]}>{st.value}</Text>
              <Text style={[s.statLabel, { color: colors.textMuted }]}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* Protection status */}
        <View style={[s.protCard, { backgroundColor: colors.surface, borderColor: protOn ? '#00c85330' : '#ff475730' }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            <View style={[s.protPulse, { borderColor: (protOn ? '#00c853' : '#ff4757') + '40' }]}>
              <View style={[s.protDot, { backgroundColor: protOn ? '#00c853' : '#ff4757' }]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.protTitle, { color: protOn ? '#00c853' : '#ff4757' }]}>
                {protOn ? 'Protection Active' : 'Protection Reduced'}
              </Text>
              <Text style={[s.protSub, { color: colors.textMuted }]}>
                {protOn ? 'All CyberGuard systems operational' : 'Enable notifications for full protection'}
              </Text>
            </View>
          </View>
          <View style={[s.protIcon, { backgroundColor: (protOn ? '#00c853' : '#ff4757') + '15' }]}>
            <Ionicons name="shield-checkmark" size={19} color={protOn ? '#00c853' : '#ff4757'} />
          </View>
        </View>

        {/* ── Theme Mode ── */}
        <View style={s.sectionWrap}>
          <View style={s.sectionHeader}>
            <View style={[s.sectionIconBadge, { backgroundColor: '#ffa50218' }]}>
              <Ionicons name="contrast" size={13} color="#ffa502" />
            </View>
            <Text style={[s.sectionTitle, { color: colors.textMuted }]}>Appearance</Text>
          </View>
          <View style={[s.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {[
              { mode: 'dark',   label: 'Dark Mode',   icon: 'moon',   sub: 'Dark backgrounds, easy on the eyes' },
              { mode: 'light',  label: 'Light Mode',  icon: 'sunny',  sub: 'Light backgrounds for bright environments' },
              { mode: 'system', label: 'System',      icon: 'phone-portrait', sub: 'Follow your device preference' },
            ].map((item, idx, arr) => {
              const isActive = isSystemDefault ? item.mode === 'system' : (isDark ? item.mode === 'dark' : item.mode === 'light');
              return (
                <TouchableOpacity
                  key={item.mode}
                  onPress={() => handleThemeChange(item.mode)}
                  style={[s.settingRow, idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                >
                  <View style={[s.settingIcon, { backgroundColor: '#ffa50218' }]}>
                    <Ionicons name={item.icon} size={17} color="#ffa502" />
                  </View>
                  <View style={s.settingInfo}>
                    <Text style={[s.settingLabel, { color: colors.text }]}>{item.label}</Text>
                    <Text style={[s.settingSub, { color: colors.textMuted }]}>{item.sub}</Text>
                  </View>
                  <View style={[s.radioOuter, { borderColor: isActive ? colors.accent : colors.border }]}>
                    {isActive && <View style={[s.radioInner, { backgroundColor: colors.accent }]} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Settings sections */}
        {SECTIONS.map((section) => (
          <View key={section.id} style={s.sectionWrap}>
            <View style={s.sectionHeader}>
              <View style={[s.sectionIconBadge, { backgroundColor: section.iconColor + '18' }]}>
                <Ionicons name={section.icon} size={13} color={section.iconColor} />
              </View>
              <Text style={[s.sectionTitle, { color: colors.textMuted }]}>{section.title}</Text>
            </View>
            <View style={[s.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {section.items.map((item, idx) => (
                <View key={item.id}>
                  <TouchableOpacity
                    style={s.settingRow}
                    onPress={() => {
                      if (item.id === 'export') handleExport();
                      else if (item.id === 'password') Alert.alert('Change Password', 'A password reset link will be sent to your email.');
                      else if (item.id === 'plan') Alert.alert('Subscription', 'CyberNova Pro\nStatus: Active\nRenewal: 30 days');
                      else if (!item.toggle) Alert.alert(item.label, item.sub);
                    }}
                    activeOpacity={item.toggle ? 1 : 0.75}
                  >
                    <View style={[s.settingIcon, { backgroundColor: item.color + '18' }]}>
                      <Ionicons name={item.icon} size={17} color={item.color} />
                    </View>
                    <View style={s.settingInfo}>
                      <Text style={[s.settingLabel, { color: colors.text }]}>{item.label}</Text>
                      <Text style={[s.settingSub, { color: colors.textMuted }]}>{item.sub}</Text>
                    </View>
                    {item.toggle ? (
                      <Switch
                        value={toggles[item.id]}
                        onValueChange={() => flip(item.id)}
                        trackColor={{ false: colors.border, true: item.color + '60' }}
                        thumbColor={toggles[item.id] ? item.color : colors.textMuted}
                        ios_backgroundColor={colors.border}
                      />
                    ) : (
                      <Ionicons name="chevron-forward" size={15} color={colors.textMuted} />
                    )}
                  </TouchableOpacity>
                  {idx < section.items.length - 1 && <View style={[s.rowDivider, { backgroundColor: colors.border }]} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Sign out */}
        <View style={{ paddingHorizontal: 20, marginBottom: 14 }}>
          <TouchableOpacity onPress={handleLogout} style={[s.signOutBtn, { backgroundColor: '#ff475712', borderColor: '#ff475730' }]}>
            <Ionicons name="log-out-outline" size={19} color="#ff4757" />
            <Text style={s.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={[s.version, { color: colors.textMuted }]}>CyberNova Analytics · v1.0.0 · © 2026</Text>

      </ScrollView>
    </LinearGradient>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 },
    iconBtn: { width: 38, height: 38, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '900' },

    avatarCard: { alignItems: 'center', marginHorizontal: 20, marginBottom: 16, borderRadius: 20, borderWidth: 1, padding: 24, gap: 6 },
    avatar: { width: 80, height: 80, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
    avatarText: { color: '#fff', fontSize: 28, fontWeight: '900' },
    onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: '#00c853', borderWidth: 2 },
    userName: { fontSize: 20, fontWeight: '900' },
    userEmail: { fontSize: 13 },
    userCompany: { fontSize: 12 },
    proBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, marginTop: 4 },
    proText: { color: '#ffa502', fontSize: 11, fontWeight: '700' },

    statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 8, marginBottom: 16 },
    statCard: { flex: 1, borderRadius: 14, borderWidth: 1, padding: 10, alignItems: 'center', gap: 4 },
    statIcon: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
    statNum: { fontSize: 18, fontWeight: '900' },
    statLabel: { fontSize: 10 },

    protCard: { marginHorizontal: 20, marginBottom: 20, borderRadius: 14, padding: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    protPulse: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    protDot: { width: 10, height: 10, borderRadius: 5 },
    protTitle: { fontSize: 13, fontWeight: '700', marginBottom: 1 },
    protSub: { fontSize: 10, maxWidth: 200 },
    protIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

    sectionWrap: { paddingHorizontal: 20, marginBottom: 18 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
    sectionIconBadge: { width: 22, height: 22, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
    sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
    sectionCard: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },

    settingRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 15 },
    settingIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    settingInfo: { flex: 1 },
    settingLabel: { fontSize: 14, fontWeight: '600', marginBottom: 1 },
    settingSub: { fontSize: 11 },
    rowDivider: { height: 1, marginLeft: 67 },

    radioOuter: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
    radioInner: { width: 11, height: 11, borderRadius: 5.5 },

    signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 54, borderRadius: 14, borderWidth: 1 },
    signOutText: { color: '#ff4757', fontSize: 15, fontWeight: '700' },
    version: { fontSize: 11, textAlign: 'center', marginBottom: 8 },
  });
}