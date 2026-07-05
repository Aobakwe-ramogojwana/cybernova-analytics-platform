import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, Animated, Easing, StatusBar, Modal, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const UPCOMING = [
  {
    id: '1',
    title: 'Phishing Defense Masterclass',
    host: 'Dr. Tsholo Mokoena',
    hostRole: 'Head of Threat Intelligence',
    date: 'Apr 28, 2026',
    time: '14:00 CAT',
    duration: '90 min',
    spots: 42,
    totalSpots: 200,
    tag: 'Live',
    tagColor: '#ff4757',
    color: '#00d4ff',
    description: 'A deep-dive into modern phishing techniques targeting Southern African businesses. Learn to identify spear phishing, business email compromise, and smishing attacks. Interactive simulations included.',
    topics: ['Email header analysis', 'Spear phishing tactics', 'BEC detection', 'Staff training frameworks'],
  },
  {
    id: '2',
    title: 'Zero Trust Architecture 101',
    host: 'Kagiso Sithole',
    hostRole: 'Senior Security Architect',
    date: 'May 3, 2026',
    time: '10:00 CAT',
    duration: '60 min',
    spots: 120,
    totalSpots: 300,
    tag: 'Upcoming',
    tagColor: '#9d7bff',
    color: '#9d7bff',
    description: 'Understand the Zero Trust model and how to implement "never trust, always verify" across your organization. Covers identity, devices, networks, and applications.',
    topics: ['Zero Trust principles', 'Identity verification', 'Micro-segmentation', 'Implementation roadmap'],
  },
  {
    id: '3',
    title: 'AI in Cybersecurity: 2026',
    host: 'Naledi Dlamini',
    hostRole: 'AI Security Researcher',
    date: 'May 10, 2026',
    time: '15:00 CAT',
    duration: '75 min',
    spots: 88,
    totalSpots: 250,
    tag: 'Upcoming',
    tagColor: '#9d7bff',
    color: '#00c853',
    description: 'Explore how AI is transforming cybersecurity — from automated threat detection to AI-powered attacks. Understand both the opportunities and new risks introduced by AI systems.',
    topics: ['AI threat detection', 'Adversarial ML', 'AI governance', 'Practical use cases'],
  },
];

const PAST = [
  {
    id: '4',
    title: 'Ransomware Response Playbook',
    host: 'Sipho Nkosi',
    hostRole: 'Incident Response Lead',
    date: 'Apr 15, 2026',
    duration: '60 min',
    views: '1.2k',
    description: 'A step-by-step incident response playbook for ransomware attacks. Covers containment, eradication, recovery, and post-incident reporting. Real case studies from Southern African companies.',
    topics: ['Incident containment', 'Backup recovery', 'Ransom negotiation', 'Post-incident review'],
    color: '#ff4757',
  },
  {
    id: '5',
    title: 'Securing Remote Work Environments',
    host: 'Amara Osei',
    hostRole: 'Endpoint Security Specialist',
    date: 'Apr 8, 2026',
    duration: '90 min',
    views: '874',
    description: 'Best practices for securing distributed workforces. VPN configuration, endpoint management, secure collaboration tools, and policy enforcement for remote employees.',
    topics: ['VPN best practices', 'Endpoint hardening', 'Secure collaboration', 'BYOD policy'],
    color: '#00d4ff',
  },
];

const TABS = ['Upcoming', 'On Demand'];

function ScanLine() {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(0,212,255,0.07)', transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 900] }) }] }}
    />
  );
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────
function WebinarDetailModal({ item, visible, onClose, onRegister, registered }) {
  if (!item) return null;
  const isPast = !!item.views;
  const isLive = item.tag === 'Live';

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={dm.overlay}>
        <TouchableOpacity style={{ flex: 0.35 }} onPress={onClose} activeOpacity={1} />
        <BlurView intensity={20} tint="dark" style={dm.sheet}>
          <LinearGradient colors={['rgba(5,14,28,0.99)', 'rgba(3,9,18,0.99)']} style={StyleSheet.absoluteFill} />
          <LinearGradient
            colors={['transparent', (item.color || '#00d4ff') + '60', 'transparent']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={dm.topLine}
          />

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={dm.handle} />

            {/* Tag */}
            <View style={[dm.tag, { backgroundColor: (item.tagColor || item.color || '#9d7bff') + '18', borderColor: (item.tagColor || item.color || '#9d7bff') + '35' }]}>
              {isLive && <View style={[dm.liveDot, { backgroundColor: item.tagColor }]} />}
              <Text style={[dm.tagText, { color: item.tagColor || item.color }]}>{isPast ? 'On Demand' : item.tag}</Text>
            </View>

            <Text style={dm.title}>{item.title}</Text>

            {/* Host */}
            <View style={dm.hostRow}>
              <View style={[dm.hostAvatar, { backgroundColor: (item.color || '#00d4ff') + '20' }]}>
                <Ionicons name="person" size={16} color={item.color || '#00d4ff'} />
              </View>
              <View>
                <Text style={dm.hostName}>{item.host}</Text>
                <Text style={dm.hostRole}>{item.hostRole}</Text>
              </View>
            </View>

            {/* Meta */}
            <View style={dm.metaGrid}>
              {[
                { icon: 'calendar-outline', value: item.date },
                { icon: 'time-outline', value: isPast ? item.duration : `${item.time} · ${item.duration}` },
                isPast
                  ? { icon: 'eye-outline', value: `${item.views} views` }
                  : { icon: 'people-outline', value: `${item.spots} spots left of ${item.totalSpots}` },
              ].map((m, i) => (
                <View key={i} style={dm.metaItem}>
                  <Ionicons name={m.icon} size={13} color="rgba(255,255,255,0.35)" />
                  <Text style={dm.metaText}>{m.value}</Text>
                </View>
              ))}
            </View>

            {/* Description */}
            <Text style={dm.sectionLabel}>About this session</Text>
            <Text style={dm.description}>{item.description}</Text>

            {/* Topics */}
            <Text style={dm.sectionLabel}>What you'll learn</Text>
            <View style={dm.topicsWrap}>
              {item.topics.map((t, i) => (
                <View key={i} style={dm.topicRow}>
                  <View style={[dm.topicDot, { backgroundColor: item.color || '#00d4ff' }]} />
                  <Text style={dm.topicText}>{t}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* CTA */}
          <View style={dm.cta}>
            {isPast ? (
              <TouchableOpacity
                style={dm.watchBtn}
                onPress={() => { onClose(); Alert.alert('On Demand', 'This recording will open in your browser. Full replay available to registered users.'); }}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#00ccee', '#007aaa']} style={StyleSheet.absoluteFill} borderRadius={14} />
                <Ionicons name="play-circle" size={18} color="#fff" />
                <Text style={dm.ctaBtnText}>Watch Recording</Text>
              </TouchableOpacity>
            ) : isLive ? (
              <TouchableOpacity
                style={dm.watchBtn}
                onPress={() => { onClose(); Alert.alert('Join Live', 'Opening live session link...'); }}
                activeOpacity={0.85}
              >
                <LinearGradient colors={['#ff4757', '#cc0020']} style={StyleSheet.absoluteFill} borderRadius={14} />
                <Ionicons name="videocam" size={18} color="#fff" />
                <Text style={dm.ctaBtnText}>Join Now — Live</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[dm.watchBtn, registered && dm.regDoneBtn]}
                onPress={() => { onRegister(item.id); onClose(); }}
                activeOpacity={0.85}
              >
                {!registered && <LinearGradient colors={['#00ccee', '#007aaa']} style={StyleSheet.absoluteFill} borderRadius={14} />}
                <Ionicons name={registered ? 'checkmark-circle' : 'add-circle-outline'} size={18} color={registered ? '#00c853' : '#fff'} />
                <Text style={[dm.ctaBtnText, registered && { color: '#00c853' }]}>{registered ? 'Registered ✓' : 'Register Free'}</Text>
              </TouchableOpacity>
            )}
          </View>
        </BlurView>
      </View>
    </Modal>
  );
}

const dm = StyleSheet.create({
  overlay:     { flex: 1, justifyContent: 'flex-end' },
  sheet:       { borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', paddingHorizontal: 22, paddingBottom: 20, maxHeight: '82%' },
  topLine:     { height: 1.5 },
  handle:      { width: 36, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.15)', alignSelf: 'center', marginVertical: 14 },
  tag:         { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, marginBottom: 12 },
  liveDot:     { width: 6, height: 6, borderRadius: 3 },
  tagText:     { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  title:       { color: '#fff', fontSize: 20, fontWeight: '900', lineHeight: 27, marginBottom: 14 },
  hostRow:     { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  hostAvatar:  { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hostName:    { color: 'rgba(255,255,255,0.82)', fontSize: 13, fontWeight: '700' },
  hostRole:    { color: 'rgba(255,255,255,0.3)', fontSize: 11 },
  metaGrid:    { gap: 8, marginBottom: 20 },
  metaItem:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText:    { color: 'rgba(255,255,255,0.4)', fontSize: 12 },
  sectionLabel:{ color: 'rgba(255,255,255,0.35)', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 9 },
  description: { color: 'rgba(255,255,255,0.55)', fontSize: 13, lineHeight: 21, marginBottom: 20 },
  topicsWrap:  { gap: 8, marginBottom: 24 },
  topicRow:    { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topicDot:    { width: 6, height: 6, borderRadius: 3 },
  topicText:   { color: 'rgba(255,255,255,0.65)', fontSize: 13 },
  cta:         { paddingTop: 12 },
  watchBtn:    { height: 52, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, overflow: 'hidden', backgroundColor: 'rgba(0,212,255,0.1)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.25)' },
  regDoneBtn:  { backgroundColor: 'rgba(0,200,83,0.08)', borderColor: 'rgba(0,200,83,0.25)' },
  ctaBtnText:  { color: '#fff', fontSize: 15, fontWeight: '700' },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function WebinarScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [tab,        setTab]        = useState(0);
  const [registered, setRegistered] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 420, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 460, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const openDetail = (item) => {
    setSelectedItem(item);
    setModalVisible(true);
  };

  const register = (id) => {
    setRegistered(r => {
      const isNowRegistered = !r[id];
      if (isNowRegistered) {
        setTimeout(() => Alert.alert('Registered!', 'You\'ll receive a confirmation email with the joining link shortly.'), 300);
      }
      return { ...r, [id]: isNowRegistered };
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={['#030b16', '#051426', '#040f1e']} style={StyleSheet.absoluteFill} />
      <View style={styles.glowTR} />
      <View style={styles.glowBL} />
      <ScanLine />

      <WebinarDetailModal
        item={selectedItem}
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onRegister={register}
        registered={selectedItem ? !!registered[selectedItem.id] : false}
      />

      <Animated.View style={{ flex: 1, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={18} color="#00d4ff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Webinars</Text>
            <View style={{ width: 38 }} />
          </View>

          {/* Hero — live webinar */}
          <TouchableOpacity style={styles.heroBannerWrap} onPress={() => openDetail(UPCOMING[0])} activeOpacity={0.88}>
            <BlurView intensity={12} tint="dark" style={styles.heroBanner}>
              <LinearGradient
                colors={['transparent', '#ff4757', 'transparent']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.bannerTopLine}
              />
              <View style={styles.bannerLeft}>
                <View style={styles.liveChip}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE NOW</Text>
                </View>
                <Text style={styles.bannerTitle}>Phishing Defense{'\n'}Masterclass</Text>
                <Text style={styles.bannerHost}>Dr. Tsholo Mokoena · 42 attending</Text>
                <TouchableOpacity
                  style={styles.joinBtnWrap}
                  activeOpacity={0.85}
                  onPress={() => Alert.alert('Join Live', 'Opening live session...')}
                >
                  <LinearGradient colors={['#ff4757', '#cc0020']} style={styles.joinBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    <Ionicons name="videocam" size={14} color="#fff" />
                    <Text style={styles.joinBtnText}>Join Now</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              <View style={styles.bannerRight}>
                <Ionicons name="shield-checkmark" size={60} color="#00d4ff" style={{ opacity: 0.1 }} />
              </View>
            </BlurView>
          </TouchableOpacity>

          {/* Tabs */}
          <BlurView intensity={10} tint="dark" style={styles.tabRow}>
            {TABS.map((t, i) => (
              <TouchableOpacity key={t} onPress={() => setTab(i)} style={[styles.tabBtn, tab === i && styles.tabBtnActive]}>
                {tab === i && <LinearGradient colors={['rgba(0,212,255,0.15)', 'rgba(0,212,255,0.05)']} style={StyleSheet.absoluteFill} />}
                <Text style={[styles.tabText, tab === i && styles.tabTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </BlurView>

          {/* Content */}
          <View style={styles.content}>
            {tab === 0 ? (
              UPCOMING.map((w) => (
                <TouchableOpacity key={w.id} onPress={() => openDetail(w)} activeOpacity={0.85}>
                  <BlurView intensity={10} tint="dark" style={[styles.webinarCard, { borderColor: w.color + '20' }]}>
                    <View style={[styles.cardStrip, { backgroundColor: w.color }]} />
                    <View style={[styles.cardIcon, { backgroundColor: w.color + '15' }]}>
                      <Ionicons name="videocam" size={20} color={w.color} />
                    </View>
                    <View style={styles.cardInfo}>
                      <View style={styles.cardTopRow}>
                        <View style={[styles.tagBadge, { backgroundColor: w.tagColor + '18', borderColor: w.tagColor + '35' }]}>
                          {w.tag === 'Live' && <View style={[styles.tagDot, { backgroundColor: w.tagColor }]} />}
                          <Text style={[styles.tagText, { color: w.tagColor }]}>{w.tag}</Text>
                        </View>
                        <Text style={styles.duration}>{w.duration}</Text>
                      </View>
                      <Text style={styles.webinarTitle}>{w.title}</Text>
                      <Text style={styles.webinarHost}>{w.host}</Text>
                      <View style={styles.metaRow}>
                        <Ionicons name="calendar-outline" size={10} color="rgba(255,255,255,0.25)" />
                        <Text style={styles.metaText}>{w.date} · {w.time}</Text>
                        <View style={styles.metaDot} />
                        <Ionicons name="people-outline" size={10} color="rgba(255,255,255,0.25)" />
                        <Text style={styles.metaText}>{w.spots} spots left</Text>
                      </View>
                      <TouchableOpacity
                        onPress={(e) => { e.stopPropagation?.(); register(w.id); }}
                        style={[styles.regBtn, registered[w.id] && styles.regBtnDone]}
                      >
                        <Ionicons name={registered[w.id] ? 'checkmark-circle' : 'add-circle-outline'} size={13} color={registered[w.id] ? '#00c853' : '#00d4ff'} />
                        <Text style={[styles.regBtnText, registered[w.id] && { color: '#00c853' }]}>
                          {registered[w.id] ? 'Registered' : 'Register Free'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </BlurView>
                </TouchableOpacity>
              ))
            ) : (
              PAST.map(w => (
                <TouchableOpacity key={w.id} style={styles.pastCard} onPress={() => openDetail(w)} activeOpacity={0.78}>
                  <View style={[styles.pastPlay, { backgroundColor: (w.color || '#00d4ff') + '15' }]}>
                    <Ionicons name="play-circle" size={26} color={w.color || '#00d4ff'} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pastTitle}>{w.title}</Text>
                    <Text style={styles.pastMeta}>{w.host} · {w.date}</Text>
                    <View style={styles.pastStats}>
                      <Ionicons name="eye-outline" size={10} color="rgba(255,255,255,0.25)" />
                      <Text style={styles.pastStatText}>{w.views} views</Text>
                      <View style={styles.metaDot} />
                      <Ionicons name="time-outline" size={10} color="rgba(255,255,255,0.25)" />
                      <Text style={styles.pastStatText}>{w.duration}</Text>
                    </View>
                  </View>
                  <View style={styles.watchTag}>
                    <Ionicons name="play" size={10} color="#00d4ff" />
                    <Text style={styles.watchTagText}>Watch</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>

        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowTR: { position: 'absolute', top: -80, right: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(0,120,255,0.08)' },
  glowBL: { position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(0,200,130,0.05)' },

  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  iconBtn:     { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(0,140,255,0.08)', borderWidth: 1, borderColor: 'rgba(0,140,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: '#ffffff', fontSize: 18, fontWeight: '800' },

  heroBannerWrap: { paddingHorizontal: 16, marginBottom: 14 },
  heroBanner:     { borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,71,87,0.2)', flexDirection: 'row', alignItems: 'center', minHeight: 150, paddingBottom: 18 },
  bannerTopLine:  { position: 'absolute', top: 0, left: 0, right: 0, height: 1.5 },
  bannerLeft:     { flex: 1, paddingHorizontal: 18, paddingTop: 20 },
  liveChip:       { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,71,87,0.15)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 10 },
  liveDot:        { width: 6, height: 6, borderRadius: 3, backgroundColor: '#ff4757' },
  liveText:       { color: '#ff4757', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  bannerTitle:    { color: '#ffffff', fontSize: 17, fontWeight: '900', lineHeight: 23, marginBottom: 5 },
  bannerHost:     { color: 'rgba(255,255,255,0.3)', fontSize: 11, marginBottom: 13 },
  joinBtnWrap:    { borderRadius: 10, overflow: 'hidden', alignSelf: 'flex-start' },
  joinBtn:        { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9 },
  joinBtnText:    { color: '#fff', fontSize: 13, fontWeight: '700' },
  bannerRight:    { paddingRight: 18 },

  tabRow:       { flexDirection: 'row', marginHorizontal: 16, marginBottom: 14, borderRadius: 13, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', padding: 4, gap: 3 },
  tabBtn:       { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center', overflow: 'hidden' },
  tabBtnActive: {},
  tabText:      { color: 'rgba(255,255,255,0.28)', fontSize: 13, fontWeight: '700' },
  tabTextActive:{ color: '#00d4ff' },

  content: { paddingHorizontal: 16 },

  webinarCard:  { flexDirection: 'row', gap: 13, borderRadius: 16, borderWidth: 1, padding: 13, marginBottom: 10, overflow: 'hidden', paddingLeft: 16 },
  cardStrip:    { position: 'absolute', left: 0, top: 0, bottom: 0, width: 2.5 },
  cardIcon:     { width: 50, height: 50, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo:     { flex: 1 },
  cardTopRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  tagBadge:     { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  tagDot:       { width: 5, height: 5, borderRadius: 2.5 },
  tagText:      { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  duration:     { color: 'rgba(255,255,255,0.25)', fontSize: 11 },
  webinarTitle: { color: 'rgba(255,255,255,0.88)', fontSize: 13, fontWeight: '700', marginBottom: 3 },
  webinarHost:  { color: 'rgba(255,255,255,0.28)', fontSize: 11, marginBottom: 7 },
  metaRow:      { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  metaText:     { color: 'rgba(255,255,255,0.25)', fontSize: 10 },
  metaDot:      { width: 2.5, height: 2.5, borderRadius: 1.5, backgroundColor: 'rgba(255,255,255,0.15)' },
  regBtn:       { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(0,212,255,0.1)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.25)' },
  regBtnDone:   { backgroundColor: 'rgba(0,200,83,0.1)', borderColor: 'rgba(0,200,83,0.25)' },
  regBtnText:   { color: '#00d4ff', fontSize: 11, fontWeight: '700' },

  pastCard:     { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', padding: 13, marginBottom: 8 },
  pastPlay:     { width: 48, height: 48, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  pastTitle:    { color: 'rgba(255,255,255,0.82)', fontSize: 13, fontWeight: '700', marginBottom: 3 },
  pastMeta:     { color: 'rgba(255,255,255,0.28)', fontSize: 11, marginBottom: 6 },
  pastStats:    { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pastStatText: { color: 'rgba(255,255,255,0.25)', fontSize: 11 },
  watchTag:     { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,212,255,0.1)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.2)', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4 },
  watchTagText: { color: '#00d4ff', fontSize: 10, fontWeight: '700' },
});0