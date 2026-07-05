import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Animated, Easing, Alert, StatusBar, Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const INITIAL_HISTORY = [
  { id: '1', url: 'www.ptomodiskon.net',          result: 'warning', time: '11:30 AM', date: 'Today',     details: 'Domain registered < 30 days. Phishing-like URL pattern detected. Multiple reports received.' },
  { id: '2', url: 'secure.banklogin-verify.com',  result: 'danger',  time: '10:15 AM', date: 'Today',     details: 'Known malicious domain. Active malware distribution confirmed by 12 security vendors.' },
  { id: '3', url: 'github.com',                   result: 'safe',    time: '09:42 AM', date: 'Today',     details: 'Clean domain with strong global reputation. No threats detected. SSL valid.' },
  { id: '4', url: 'free-iphone15.win',            result: 'danger',  time: '08:20 AM', date: 'Today',     details: 'Blacklisted scam domain targeting mobile users. Do not interact.' },
  { id: '5', url: 'zoom.us',                      result: 'safe',    time: '04:12 PM', date: 'Yesterday', details: 'Legitimate video conferencing service from Zoom Video Communications. Verified clean.' },
  { id: '6', url: 'dropbox-invoice.xyz',          result: 'warning', time: '02:45 PM', date: 'Yesterday', details: 'Suspicious domain impersonating Dropbox. Multiple user reports of phishing attempts.' },
  { id: '7', url: 'anthropic.com',                result: 'safe',    time: '11:00 AM', date: 'Yesterday', details: 'Trusted AI research company domain. Clean record. Verified ownership.' },
  { id: '8', url: 'paypa1-secure-login.com',      result: 'danger',  time: '09:30 AM', date: 'Yesterday', details: 'Typosquatting PayPal domain. Active phishing campaign stealing credentials.' },
];

const STATUS = {
  safe:    { color: '#00c853', label: 'Safe',    icon: 'shield-checkmark' },
  warning: { color: '#ffa502', label: 'Warning', icon: 'warning'          },
  danger:  { color: '#ff4757', label: 'Danger',  icon: 'skull'            },
};

const FILTERS = ['All', 'Safe', 'Warning', 'Danger'];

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
      style={{ position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: 'rgba(0,212,255,0.08)', transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, 900] }) }] }}
    />
  );
}

function HistoryItem({ item, index, expandedId, setExpandedId, onDelete, onShare, onRescan }) {
  const cfg = STATUS[item.result];
  const expanded = expandedId === item.id;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 350, delay: index * 55, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 380, delay: index * 55, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity
        onPress={() => setExpandedId(expanded ? null : item.id)}
        style={[styles.histItem, expanded && { borderColor: cfg.color + '35' }]}
        activeOpacity={0.8}
      >
        <View style={[styles.histStrip, { backgroundColor: cfg.color }]} />
        <View style={styles.histMain}>
          <View style={[styles.histIcon, { backgroundColor: cfg.color + '15' }]}>
            <Ionicons name={cfg.icon} size={17} color={cfg.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.histUrl} numberOfLines={1}>{item.url}</Text>
            <Text style={styles.histTime}>{item.time} · {item.date}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 5 }}>
            <View style={[styles.badge, { backgroundColor: cfg.color + '15', borderColor: cfg.color + '35' }]}>
              <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
            <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={13} color="rgba(255,255,255,0.2)" />
          </View>
        </View>

        {expanded && (
          <View style={[styles.expanded, { borderTopColor: 'rgba(255,255,255,0.06)' }]}>
            <View style={[styles.expandedInner, { borderLeftColor: cfg.color }]}>
              <Text style={styles.expandedText}>{item.details}</Text>
            </View>
            <View style={styles.expandedActions}>
              <TouchableOpacity style={[styles.actionBtn, { borderColor: 'rgba(0,212,255,0.2)' }]} onPress={() => onRescan(item)}>
                <Ionicons name="scan-outline" size={13} color="#00d4ff" />
                <Text style={[styles.actionText, { color: '#00d4ff' }]}>Rescan</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, { borderColor: 'rgba(255,255,255,0.08)' }]} onPress={() => onShare(item)}>
                <Ionicons name="share-outline" size={13} color="rgba(255,255,255,0.5)" />
                <Text style={[styles.actionText, { color: 'rgba(255,255,255,0.5)' }]}>Share</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, { borderColor: 'rgba(255,71,87,0.2)' }]} onPress={() => onDelete(item.id)}>
                <Ionicons name="trash-outline" size={13} color="#ff4757" />
                <Text style={[styles.actionText, { color: '#ff4757' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [history,    setHistory]    = useState(INITIAL_HISTORY);
  const [search,     setSearch]     = useState('');
  const [filter,     setFilter]     = useState('All');
  const [expandedId, setExpandedId] = useState(null);

  const headerFade = useRef(new Animated.Value(0)).current;
  const headerY    = useRef(new Animated.Value(-12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerFade, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.timing(headerY,    { toValue: 0, duration: 400, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const handleDelete = (id) => {
    Alert.alert(
      'Delete Scan',
      'Remove this scan from your history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setHistory(prev => prev.filter(i => i.id !== id));
            setExpandedId(null);
          },
        },
      ]
    );
  };

  const handleShare = async (item) => {
    const cfg = STATUS[item.result];
    try {
      await Share.share({
        title: `CyberNova Scan Report — ${item.url}`,
        message: `🔒 CyberNova Scan Report\n\nURL: ${item.url}\nResult: ${cfg.label}\nScanned: ${item.time}, ${item.date}\n\nDetails: ${item.details}\n\n— Scanned via CyberNova Analytics`,
      });
    } catch (e) {
      console.log('Share error:', e);
    }
  };

  const handleRescan = (item) => {
    Alert.alert('Rescan', `Rescanning ${item.url}...`, [{ text: 'OK' }]);
  };

  const handleExport = async () => {
    const lines = history.map(i =>
      `${i.date} ${i.time} | ${STATUS[i.result].label.toUpperCase()} | ${i.url} | ${i.details}`
    ).join('\n');

    try {
      await Share.share({
        title: 'CyberNova — Scan History Export',
        message: `CyberNova Scan History Export\nGenerated: ${new Date().toLocaleString()}\nTotal Scans: ${history.length}\n\n${'─'.repeat(60)}\n${lines}`,
      });
    } catch {}
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All History',
      'This will permanently delete all scan records.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: () => { setHistory([]); setExpandedId(null); } },
      ]
    );
  };

  const filtered = history.filter(item => {
    const matchSearch = item.url.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || item.result === filter.toLowerCase();
    return matchSearch && matchFilter;
  });

  const grouped = filtered.reduce((acc, item) => {
    if (!acc[item.date]) acc[item.date] = [];
    acc[item.date].push(item);
    return acc;
  }, {});

  const stats = {
    total:   history.length,
    safe:    history.filter(i => i.result === 'safe').length,
    warning: history.filter(i => i.result === 'warning').length,
    danger:  history.filter(i => i.result === 'danger').length,
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={['#030b16', '#051426', '#040f1e']} style={StyleSheet.absoluteFill} />
      <View style={styles.glowTR} />
      <View style={styles.glowBL} />
      <ScanLine />

      {/* Header */}
      <Animated.View style={[styles.header, { opacity: headerFade, transform: [{ translateY: headerY }] }]}>
        <Text style={styles.headerTitle}>Scan History</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={14} color="rgba(255,71,87,0.7)" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleExport} style={styles.exportBtn}>
            <Ionicons name="share-outline" size={15} color="#00d4ff" />
            <Text style={styles.exportText}>Export</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Total',   num: stats.total,   color: 'rgba(255,255,255,0.8)', border: 'rgba(255,255,255,0.1)' },
            { label: 'Safe',    num: stats.safe,    color: '#00c853',               border: 'rgba(0,200,83,0.2)'    },
            { label: 'Warning', num: stats.warning, color: '#ffa502',               border: 'rgba(255,165,2,0.2)'   },
            { label: 'Danger',  num: stats.danger,  color: '#ff4757',               border: 'rgba(255,71,87,0.2)'   },
          ].map(st => (
            <BlurView key={st.label} intensity={10} tint="dark" style={[styles.statBox, { borderColor: st.border }]}>
              <Text style={[styles.statNum, { color: st.color }]}>{st.num}</Text>
              <Text style={styles.statLbl}>{st.label}</Text>
            </BlurView>
          ))}
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={15} color="rgba(255,255,255,0.25)" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search URLs..."
            placeholderTextColor="rgba(255,255,255,0.2)"
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={15} color="rgba(255,255,255,0.25)" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filters */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
          {FILTERS.map(f => (
            <TouchableOpacity key={f} onPress={() => setFilter(f)} style={[styles.chip, filter === f && styles.chipActive]}>
              {f !== 'All' && <View style={[styles.chipDot, { backgroundColor: STATUS[f.toLowerCase()]?.color }]} />}
              <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Results */}
        {Object.keys(grouped).length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name={history.length === 0 ? 'time-outline' : 'search'} size={32} color="rgba(0,212,255,0.3)" />
            </View>
            <Text style={styles.emptyText}>{history.length === 0 ? 'No scan history yet' : 'No results found'}</Text>
            <Text style={styles.emptySubText}>{history.length === 0 ? 'Scanned URLs will appear here' : 'Try adjusting your search or filter'}</Text>
          </View>
        ) : (
          Object.entries(grouped).map(([date, items]) => (
            <View key={date} style={styles.group}>
              <View style={styles.dateLabelRow}>
                <Text style={styles.dateLabel}>{date}</Text>
                <View style={styles.dateLine} />
              </View>
              {items.map((item, i) => (
                <HistoryItem
                  key={item.id}
                  item={item}
                  index={i}
                  expandedId={expandedId}
                  setExpandedId={setExpandedId}
                  onDelete={handleDelete}
                  onShare={handleShare}
                  onRescan={handleRescan}
                />
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glowTR:    { position: 'absolute', top: -80, right: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(0,120,255,0.08)' },
  glowBL:    { position: 'absolute', bottom: -60, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(0,200,130,0.05)' },

  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  headerTitle:   { color: '#ffffff', fontSize: 20, fontWeight: '900' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  clearBtn:      { width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(255,71,87,0.07)', borderWidth: 1, borderColor: 'rgba(255,71,87,0.18)', alignItems: 'center', justifyContent: 'center' },
  exportBtn:     { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: 'rgba(0,212,255,0.08)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.2)' },
  exportText:    { color: '#00d4ff', fontSize: 12, fontWeight: '700' },

  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  statBox:  { flex: 1, borderWidth: 1, borderRadius: 13, padding: 10, alignItems: 'center', overflow: 'hidden' },
  statNum:  { fontSize: 20, fontWeight: '900' },
  statLbl:  { color: 'rgba(255,255,255,0.3)', fontSize: 10, marginTop: 2 },

  searchWrap:  { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', borderRadius: 12, paddingHorizontal: 14, height: 46, marginHorizontal: 16, marginBottom: 14, backgroundColor: 'rgba(255,255,255,0.04)' },
  searchInput: { flex: 1, color: '#ffffff', fontSize: 14 },

  filtersRow:     { paddingHorizontal: 16, gap: 8, paddingBottom: 16 },
  chip:           { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  chipActive:     { backgroundColor: 'rgba(0,212,255,0.1)', borderColor: 'rgba(0,212,255,0.4)' },
  chipDot:        { width: 6, height: 6, borderRadius: 3 },
  chipText:       { color: 'rgba(255,255,255,0.35)', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#00d4ff' },

  empty:        { alignItems: 'center', paddingTop: 60, gap: 10 },
  emptyIcon:    { width: 72, height: 72, borderRadius: 20, backgroundColor: 'rgba(0,212,255,0.06)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyText:    { color: 'rgba(255,255,255,0.5)', fontSize: 15, fontWeight: '700' },
  emptySubText: { color: 'rgba(255,255,255,0.2)', fontSize: 13 },

  group:        { paddingHorizontal: 16, marginBottom: 8 },
  dateLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  dateLabel:    { color: 'rgba(255,255,255,0.25)', fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
  dateLine:     { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.05)' },

  histItem:  { borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', marginBottom: 8, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.03)' },
  histStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 2.5 },
  histMain:  { flexDirection: 'row', alignItems: 'center', padding: 13, paddingLeft: 16, gap: 11 },
  histIcon:  { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  histUrl:   { color: 'rgba(255,255,255,0.82)', fontSize: 13, fontWeight: '600', marginBottom: 3 },
  histTime:  { color: 'rgba(255,255,255,0.25)', fontSize: 11 },
  badge:     { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 7, borderWidth: 1 },
  badgeText: { fontSize: 10, fontWeight: '800' },

  expanded:        { borderTopWidth: 1, padding: 13, paddingLeft: 16 },
  expandedInner:   { borderLeftWidth: 2.5, paddingLeft: 12, marginBottom: 12 },
  expandedText:    { color: 'rgba(255,255,255,0.42)', fontSize: 12, lineHeight: 19 },
  expandedActions: { flexDirection: 'row', gap: 8 },
  actionBtn:  { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  actionText: { fontSize: 11, fontWeight: '600' },
});