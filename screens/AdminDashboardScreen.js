import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Easing, RefreshControl, Modal, FlatList,
  TextInput, KeyboardAvoidingView, Platform, Vibration,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import {
  collection, getDocs, query, orderBy, where, updateDoc, doc,
  deleteDoc, onSnapshot, addDoc, serverTimestamp,
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../config/firebase';

// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const fmtTime = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const fmtDate = (ts) => {
  if (!ts) return 'Recent';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

// â”€â”€ Stat Card â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StatCard({ icon, label, value, color, delay, pulse }) {
  const anim      = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: 1, duration: 500, delay,
      easing: Easing.out(Easing.exp), useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (!pulse) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [pulse]);

  return (
    <Animated.View style={[
      styles.statCard,
      { opacity: anim, transform: [
        { translateY: anim.interpolate({ inputRange: [0,1], outputRange: [20,0] }) },
        { scale: pulseAnim },
      ]},
    ]}>
      <LinearGradient colors={['#060f0c','#040a07']} style={styles.statInner}>
        <View style={[styles.statIconBg, { backgroundColor: color+'18' }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text style={[styles.statValue, { color }]}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </LinearGradient>
    </Animated.View>
  );
}

// â”€â”€ Section Header â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SectionHeader({ icon, title, color='#ff9500', badge, onRefresh }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderLeft}>
        <View style={[styles.sectionIcon, { backgroundColor: color+'18' }]}>
          <Ionicons name={icon} size={16} color={color} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
        {badge != null && badge > 0 ? (
          <View style={[styles.sectionBadge, { backgroundColor: color }]}>
            <Text style={styles.sectionBadgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      {onRefresh ? (
        <TouchableOpacity onPress={onRefresh}>
          <Ionicons name="refresh-outline" size={18} color={color} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// â”€â”€ Status Badge â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StatusBadge({ status }) {
  const map = {
    pending:    { color:'#ffcc00', bg:'#ffcc0018', label:'Pending'     },
    open:       { color:'#ffcc00', bg:'#ffcc0018', label:'Open'        },
    inprogress: { color:'#00d4ff', bg:'#00d4ff18', label:'In Progress' },
    resolved:   { color:'#00c853', bg:'#00c85318', label:'Resolved'    },
    closed:     { color:'#888',    bg:'#88888818', label:'Closed'      },
    active:     { color:'#00c853', bg:'#00c85318', label:'Active'      },
    upcoming:   { color:'#9d7bff', bg:'#9d7bff18', label:'Upcoming'   },
    completed:  { color:'#00c853', bg:'#00c85318', label:'Completed'  },
    cancelled:  { color:'#ff4757', bg:'#ff475718', label:'Cancelled'  },
  };
  const s = map[status?.toLowerCase()] || { color:'#888', bg:'#88888818', label: status || 'Unknown' };
  return (
    <View style={[styles.badge, { backgroundColor: s.bg, borderColor: s.color+'40' }]}>
      <Text style={[styles.badgeText, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

// â”€â”€ Chat Bubble â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ChatBubble({ msg }) {
  const isAdminMsg = msg.sender === 'admin';
  const text = msg.content || msg.aiReply || msg.userMessage || msg.message || '';
  if (!text) return null;

  return (
    <View style={[chatSt.row, isAdminMsg && chatSt.rowRight]}>
      {!isAdminMsg && (
        <View style={chatSt.userDot}>
          <Ionicons name="person" size={12} color="#00d4ff" />
        </View>
      )}
      <View style={[chatSt.bubble, isAdminMsg ? chatSt.bubbleAdmin : chatSt.bubbleUser]}>
        <Text style={chatSt.senderLabel}>{isAdminMsg ? 'Admin' : 'User'}</Text>
        <Text style={chatSt.bubbleText}>{text}</Text>
        <Text style={chatSt.bubbleTime}>{fmtTime(msg.timestamp)}</Text>
      </View>
      {isAdminMsg && (
        <View style={[chatSt.userDot, { backgroundColor:'#ff950018' }]}>
          <Ionicons name="shield" size={12} color="#ff9500" />
        </View>
      )}
    </View>
  );
}

const chatSt = StyleSheet.create({
  row:         { flexDirection:'row', alignItems:'flex-end', gap:8, marginBottom:10, paddingHorizontal:16 },
  rowRight:    { flexDirection:'row-reverse' },
  userDot:     { width:28, height:28, borderRadius:9, backgroundColor:'#00d4ff18', alignItems:'center', justifyContent:'center', flexShrink:0 },
  bubble:      { maxWidth:'72%', borderRadius:16, padding:10, paddingBottom:6 },
  bubbleUser:  { backgroundColor:'rgba(0,212,255,0.08)', borderWidth:1, borderColor:'rgba(0,212,255,0.15)', borderBottomLeftRadius:4 },
  bubbleAdmin: { backgroundColor:'#ff950015', borderWidth:1, borderColor:'#ff950030', borderBottomRightRadius:4 },
  senderLabel: { color:'rgba(255,255,255,0.3)', fontSize:9, fontWeight:'700', letterSpacing:0.8, marginBottom:3, textTransform:'uppercase' },
  bubbleText:  { color:'rgba(255,255,255,0.85)', fontSize:13, lineHeight:20 },
  bubbleTime:  { color:'rgba(255,255,255,0.25)', fontSize:9, marginTop:4, textAlign:'right' },
});

// â”€â”€ Escalation Chat Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function EscalationChatModal({ escalation, visible, onClose }) {
  const [messages,  setMessages]  = useState([]);
  const [inputText, setInputText] = useState('');
  const [sending,   setSending]   = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!visible || !escalation?.uid) return;

    // âœ… Scoped to this user's uid â€” avoids permission-denied on other users' docs
    const q = query(
      collection(db, 'conversations'),
      where('uid', '==', escalation.uid),
      orderBy('timestamp', 'asc'),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        setMessages(all);
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
      },
      (err) => {
        // Non-fatal â€” rules may not be deployed yet
        console.warn('Chat listener error:', err.code);
      },
    );

    return unsub;
  }, [visible, escalation?.uid]);

  const sendReply = async () => {
    const text = inputText.trim();
    if (!text || sending || !escalation) return;
    setSending(true);
    setInputText('');
    try {
      // âœ… Writes a conversation doc the ChatScreen listener will pick up
      await addDoc(collection(db, 'conversations'), {
        uid:         escalation.uid,  // must match user's uid for their listener
        sender:      'admin',
        content:     text,
        aiReply:     text,            // ChatScreen reads aiReply
        userMessage: '',
        timestamp:   serverTimestamp(),
      });
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    } catch (e) {
      console.error('Reply error:', e);
    } finally {
      setSending(false);
    }
  };

  if (!escalation) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={chatModal.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1, justifyContent: 'flex-end' }}
        >
          <View style={chatModal.sheet}>
            <LinearGradient colors={['rgba(4,10,22,0.99)','rgba(6,14,28,0.99)']} style={StyleSheet.absoluteFill} />
            <LinearGradient
              colors={['transparent','#ff4757','#ff4757','transparent']}
              start={{ x:0, y:0 }} end={{ x:1, y:0 }}
              style={{ height:1.5 }}
            />

            {/* Header */}
            <View style={chatModal.header}>
              <View style={chatModal.headerLeft}>
                <View style={chatModal.avatar}>
                  <Text style={chatModal.avatarText}>
                    {(escalation.name || '?')[0].toUpperCase()}
                  </Text>
                </View>
                <View>
                  <Text style={chatModal.name}>{escalation.name || 'User'}</Text>
                  <Text style={chatModal.sub}>
                    {[escalation.email, escalation.company].filter(Boolean).join(' Â· ')}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={chatModal.closeBtn}>
                <Ionicons name="close" size={20} color="#3a5a70" />
              </TouchableOpacity>
            </View>

            {/* Escalation trigger pill */}
            {escalation.lastMessage ? (
              <View style={chatModal.contextPill}>
                <Ionicons name="alert-circle" size={13} color="#ff4757" />
                <Text style={chatModal.contextText} numberOfLines={2}>
                  {`Escalation trigger: "${escalation.lastMessage}"`}
                </Text>
              </View>
            ) : null}

            {/* Messages */}
            <ScrollView
              ref={scrollRef}
              style={{ flex:1 }}
              contentContainerStyle={{ paddingTop:12, paddingBottom:8 }}
              showsVerticalScrollIndicator={false}
            >
              {messages.length === 0 ? (
                <View style={chatModal.emptyChat}>
                  <Ionicons name="chatbubbles-outline" size={36} color="#1a2a30" />
                  <Text style={chatModal.emptyChatText}>No messages yet</Text>
                  <Text style={chatModal.emptyChatSub}>
                    Send a reply to start the conversation
                  </Text>
                </View>
              ) : (
                messages.map(msg => <ChatBubble key={msg.id} msg={msg} />)
              )}
            </ScrollView>

            {/* Input bar */}
            <View style={chatModal.inputBar}>
              <View style={chatModal.inputWrap}>
                <TextInput
                  style={chatModal.input}
                  value={inputText}
                  onChangeText={setInputText}
                  placeholder="Reply to user..."
                  placeholderTextColor="rgba(255,255,255,0.2)"
                  multiline
                  maxLength={600}
                  returnKeyType="default"
                />
              </View>
              <TouchableOpacity
                onPress={sendReply}
                disabled={!inputText.trim() || sending}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={inputText.trim() && !sending
                    ? ['#ff9500','#cc6a00']
                    : ['rgba(255,255,255,0.05)','rgba(255,255,255,0.05)']}
                  style={chatModal.sendBtn}
                >
                  <Ionicons
                    name="send"
                    size={16}
                    color={inputText.trim() && !sending ? '#fff' : 'rgba(255,255,255,0.2)'}
                  />
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const chatModal = StyleSheet.create({
  overlay:      { flex:1, backgroundColor:'rgba(0,0,0,0.7)', justifyContent:'flex-end' },
  sheet:        { height:'85%', borderTopLeftRadius:26, borderTopRightRadius:26, overflow:'hidden', borderTopWidth:1, borderTopColor:'#0d1a10' },
  header:       { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:20, paddingVertical:14, borderBottomWidth:1, borderBottomColor:'#0d1a10' },
  headerLeft:   { flexDirection:'row', alignItems:'center', gap:12 },
  avatar:       { width:42, height:42, borderRadius:13, backgroundColor:'#ff475718', alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'#ff475730' },
  avatarText:   { color:'#ff4757', fontSize:18, fontWeight:'900' },
  name:         { color:'#c8e4c0', fontSize:15, fontWeight:'800' },
  sub:          { color:'#2a4030', fontSize:11, marginTop:1 },
  closeBtn:     { padding:4 },
  contextPill:  { flexDirection:'row', alignItems:'center', gap:8, marginHorizontal:16, marginBottom:8, backgroundColor:'#ff475710', borderWidth:1, borderColor:'#ff475725', borderRadius:10, padding:10 },
  contextText:  { color:'rgba(255,100,100,0.8)', fontSize:12, flex:1, lineHeight:17 },
  emptyChat:    { alignItems:'center', paddingTop:60, gap:10 },
  emptyChatText:{ color:'#1a2a18', fontSize:14, fontWeight:'700' },
  emptyChatSub: { color:'#0d1810', fontSize:12 },
  inputBar:     { flexDirection:'row', alignItems:'flex-end', gap:10, paddingHorizontal:16, paddingVertical:12, paddingBottom:Platform.OS==='ios' ? 28 : 16, borderTopWidth:1, borderTopColor:'#0d1a10' },
  inputWrap:    { flex:1, backgroundColor:'rgba(255,255,255,0.04)', borderWidth:1, borderColor:'rgba(255,255,255,0.08)', borderRadius:16, paddingHorizontal:14, paddingVertical:10, maxHeight:110 },
  input:        { fontSize:14, color:'rgba(255,255,255,0.85)', lineHeight:20 },
  sendBtn:      { width:44, height:44, borderRadius:12, alignItems:'center', justifyContent:'center' },
});

// â”€â”€ Notification Toast â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function EscalationToast({ toast, onPress }) {
  const fadeY = useRef(new Animated.Value(-80)).current;
  const fade  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,  { toValue:1, duration:300, useNativeDriver:true }),
      Animated.timing(fadeY, { toValue:0, duration:350, easing:Easing.out(Easing.exp), useNativeDriver:true }),
    ]).start();

    const t = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fade,  { toValue:0, duration:280, useNativeDriver:true }),
        Animated.timing(fadeY, { toValue:-80, duration:280, useNativeDriver:true }),
      ]).start();
    }, 4500);

    return () => clearTimeout(t);
  }, []);

  return (
    <Animated.View style={[toastSt.wrap, { opacity:fade, transform:[{ translateY:fadeY }] }]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
        <LinearGradient colors={['#1a0505','#0d0303']} style={toastSt.inner}>
          <LinearGradient
            colors={['transparent','#ff4757','transparent']}
            start={{ x:0, y:0 }} end={{ x:1, y:0 }}
            style={{ height:1.5 }}
          />
          <View style={toastSt.body}>
            <View style={toastSt.iconWrap}>
              <Ionicons name="alert-circle" size={20} color="#ff4757" />
            </View>
            <View style={{ flex:1 }}>
              <Text style={toastSt.title}>{'ðŸ”´ New Escalation'}</Text>
              <Text style={toastSt.sub} numberOfLines={1}>
                {`${toast.name || 'User'} â€” "${toast.lastMessage || ''}"`}
              </Text>
            </View>
            <Text style={toastSt.tap}>Tap to open</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const toastSt = StyleSheet.create({
  wrap:    { position:'absolute', top:60, left:16, right:16, zIndex:9999, borderRadius:16, overflow:'hidden', shadowColor:'#ff4757', shadowOpacity:0.3, shadowRadius:10, shadowOffset:{width:0,height:4}, elevation:10 },
  inner:   { borderRadius:16, overflow:'hidden', borderWidth:1, borderColor:'#ff475730' },
  body:    { flexDirection:'row', alignItems:'center', gap:12, paddingHorizontal:16, paddingVertical:12 },
  iconWrap:{ width:36, height:36, borderRadius:10, backgroundColor:'#ff475718', alignItems:'center', justifyContent:'center' },
  title:   { color:'#ff4757', fontSize:13, fontWeight:'800', marginBottom:2 },
  sub:     { color:'rgba(255,150,150,0.7)', fontSize:11 },
  tap:     { color:'rgba(255,71,87,0.5)', fontSize:10, fontWeight:'700' },
});

// â”€â”€ Main Admin Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function AdminDashboardScreen({ onNavigate }) {
  const [activeTab,      setActiveTab]      = useState('overview');
  const [users,          setUsers]          = useState([]);
  const [requests,       setRequests]       = useState([]);
  const [webinars,       setWebinars]       = useState([]);
  const [escalations,    setEscalations]    = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [refreshing,     setRefreshing]     = useState(false);
  const [selectedUser,   setSelectedUser]   = useState(null);
  const [userModalOpen,  setUserModalOpen]  = useState(false);
  const [chatEscalation, setChatEscalation] = useState(null);
  const [chatModalOpen,  setChatModalOpen]  = useState(false);
  const [toast,          setToast]          = useState(null);

  const prevEscCount = useRef(0);
  const headerAnim   = useRef(new Animated.Value(0)).current;

  // â”€â”€ Static data fetch â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const fetchStatic = useCallback(async () => {
    try {
      const [uSnap, rSnap, wSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(query(collection(db, 'service_requests'), orderBy('createdAt','desc'))),
        getDocs(query(collection(db, 'webinars'), orderBy('date','desc'))),
      ]);
      setUsers(uSnap.docs.map(d => ({ id:d.id, ...d.data() })));
      setRequests(rSnap.docs.map(d => ({ id:d.id, ...d.data() })));
      setWebinars(wSnap.docs.map(d => ({ id:d.id, ...d.data() })));
    } catch (e) {
      console.error('Admin fetch error:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // â”€â”€ Live escalation listener â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue:1, duration:600,
      easing:Easing.out(Easing.exp), useNativeDriver:true,
    }).start();
    fetchStatic();

    const q = query(collection(db, 'humanEscalations'), orderBy('requestedAt','desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map(d => ({ id:d.id, ...d.data() }));
        setEscalations(list);

        // Fire toast + vibrate when a new one arrives after initial load
        if (prevEscCount.current > 0 && list.length > prevEscCount.current) {
          const newest = list[0];
          setToast(newest);
          Vibration.vibrate([0, 200, 100, 200]);
          setTimeout(() => setToast(null), 5500);
        }
        prevEscCount.current = list.length;
      },
      (err) => console.error('Escalation listener error:', err),
    );

    return () => unsub();
  }, []);

  const onRefresh = () => { setRefreshing(true); fetchStatic(); };

  // â”€â”€ Properly sign out admin so AuthContext doesn't re-route them â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Logout error:', e);
    }
    onNavigate('login');
  };

  const updateRequestStatus = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, 'service_requests', id), { status: newStatus });
      setRequests(prev => prev.map(r => r.id===id ? {...r, status:newStatus} : r));
    } catch (e) { console.error(e); }
  };

  const deleteUser = async (id) => {
    try {
      await deleteDoc(doc(db, 'users', id));
      setUsers(prev => prev.filter(u => u.id!==id));
      setUserModalOpen(false);
    } catch (e) { console.error(e); }
  };

  const deleteEscalation = async (id) => {
    try {
      await deleteDoc(doc(db, 'humanEscalations', id));
      setEscalations(prev => prev.filter(e => e.id !== id));
      if (chatEscalation?.id === id) {
        setChatModalOpen(false);
        setChatEscalation(null);
      }
    } catch (e) { console.error(e); }
  };

  const openEscalationChat = (esc) => {
    setChatEscalation(esc);
    setChatModalOpen(true);
  };

  // Stats
  const pendingReqs    = requests.filter(r => ['pending','open'].includes(r.status?.toLowerCase())).length;
  const activeWebinars = webinars.filter(w => ['active','upcoming'].includes(w.status?.toLowerCase())).length;

  const TABS = [
    { id:'overview',    icon:'grid-outline',        label:'Overview'    },
    { id:'users',       icon:'people-outline',       label:'Users'       },
    { id:'requests',    icon:'construct-outline',    label:'Requests'    },
    { id:'webinars',    icon:'videocam-outline',     label:'Webinars'    },
    { id:'escalations', icon:'alert-circle-outline', label:'Escalations', badge: escalations.length },
  ];

  return (
    <LinearGradient colors={['#020912','#030c10','#020a08']} style={styles.container}>
      <View style={styles.bgGlow1} />
      <View style={styles.bgGlow2} />

      {/* Escalation toast */}
      {toast ? (
        <EscalationToast
          toast={toast}
          onPress={() => {
            setToast(null);
            setActiveTab('escalations');
            openEscalationChat(toast);
          }}
        />
      ) : null}

      {/* Escalation Chat Modal */}
      <EscalationChatModal
        escalation={chatEscalation}
        visible={chatModalOpen}
        onClose={() => setChatModalOpen(false)}
      />

      {/* Header */}
      <Animated.View style={[styles.header, {
        opacity: headerAnim,
        transform:[{ translateY: headerAnim.interpolate({ inputRange:[0,1], outputRange:[-20,0] }) }],
      }]}>
        <LinearGradient colors={['#060f0c','#040a07']} style={styles.headerInner}>
          <LinearGradient
            colors={['transparent','#ff9500','#ff6500','transparent']}
            start={{x:0,y:0}} end={{x:1,y:0}}
            style={styles.headerTopLine}
          />
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconWrap}>
                <Ionicons name="shield" size={22} color="#ff9500" />
              </View>
              <View>
                <Text style={styles.headerTitle}>Admin Dashboard</Text>
                <Text style={styles.headerSub}>CyberNova Control Panel</Text>
              </View>
            </View>
            {/* âœ… Signs out properly instead of just navigating away */}
            <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={18} color="#ff4757" />
              <Text style={styles.logoutText}>Exit</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Tab Bar */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
        contentContainerStyle={styles.tabBarContent}
      >
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            style={[styles.tab, activeTab===tab.id && styles.tabActive]}
          >
            <Ionicons name={tab.icon} size={16} color={activeTab===tab.id ? '#ff9500' : '#2a3020'} />
            <Text style={[styles.tabLabel, activeTab===tab.id && styles.tabLabelActive]}>
              {tab.label}
            </Text>
            {tab.badge > 0 ? (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{tab.badge}</Text>
              </View>
            ) : null}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView
        style={{ flex:1 }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#ff9500" />}
      >

        {/* â”€â”€ OVERVIEW â”€â”€ */}
        {activeTab==='overview' && (
          <>
            <View style={styles.statsGrid}>
              <StatCard icon="people"       label="Total Users"   value={users.length}       color="#00d4ff" delay={0}   />
              <StatCard icon="construct"    label="Open Requests" value={pendingReqs}         color="#ff9500" delay={80}  />
              <StatCard icon="videocam"     label="Webinars"      value={activeWebinars}      color="#9d7bff" delay={160} />
              <StatCard icon="alert-circle" label="Escalations"   value={escalations.length}  color="#ff4757" delay={240} pulse={escalations.length>0} />
            </View>

            <SectionHeader icon="alert-circle-outline" title="Active Escalations" color="#ff4757" badge={escalations.length||null} />
            {escalations.length===0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={36} color="#1a2a18" />
                <Text style={styles.emptyText}>No escalations pending</Text>
              </View>
            ) : (
              escalations.slice(0,3).map(e => (
                <TouchableOpacity
                  key={e.id}
                  style={styles.escalationCard}
                  onPress={() => openEscalationChat(e)}
                  activeOpacity={0.8}
                >
                  <View style={styles.escCardLeft}>
                    <View style={styles.escAvatar}>
                      <Text style={styles.escAvatarText}>{(e.name||'?')[0].toUpperCase()}</Text>
                    </View>
                    <View style={{ flex:1 }}>
                      <Text style={styles.escName}>{e.name || 'Anonymous'}</Text>
                      <Text style={styles.escEmail}>{e.email || 'No email'}</Text>
                      {e.lastMessage ? (
                        <Text style={styles.escMsg} numberOfLines={1}>{`"${e.lastMessage}"`}</Text>
                      ) : null}
                    </View>
                  </View>
                  <View style={styles.escRight}>
                    <Text style={styles.escTime}>{fmtDate(e.requestedAt)}</Text>
                    <View style={styles.escActions}>
                      <TouchableOpacity onPress={() => openEscalationChat(e)} style={styles.escOpenBtn}>
                        <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />
                        <Text style={styles.escOpenText}>Open Chat</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteEscalation(e.id)} style={styles.escDeleteBtn}>
                        <Ionicons name="trash-outline" size={14} color="#ff4757" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}

            <SectionHeader icon="construct-outline" title="Recent Requests" onRefresh={onRefresh} />
            {requests.slice(0,4).map(r => (
              <View key={r.id} style={styles.listCard}>
                <View style={styles.listCardRow}>
                  <View style={styles.listCardLeft}>
                    <Text style={styles.listCardTitle} numberOfLines={1}>
                      {r.subject || r.title || 'Untitled'}
                    </Text>
                    <Text style={styles.listCardSub}>{r.userName || r.email || 'Unknown'}</Text>
                  </View>
                  <StatusBadge status={r.status} />
                </View>
              </View>
            ))}
          </>
        )}

        {/* â”€â”€ USERS â”€â”€ */}
        {activeTab==='users' && (
          <>
            <SectionHeader icon="people-outline" title={`All Users (${users.length})`} color="#00d4ff" onRefresh={onRefresh} />
            {users.length===0 && !loading ? (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={40} color="#1a2a30" />
                <Text style={styles.emptyText}>No users found</Text>
              </View>
            ) : null}
            {users.map(u => (
              <TouchableOpacity
                key={u.id}
                style={styles.listCard}
                onPress={() => { setSelectedUser(u); setUserModalOpen(true); }}
              >
                <View style={styles.listCardRow}>
                  <View style={[styles.userAvatar, { backgroundColor:'#00d4ff18' }]}>
                    <Text style={styles.userAvatarText}>
                      {(u.name || u.email || '?')[0].toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex:1, marginLeft:12 }}>
                    <Text style={styles.listCardTitle}>{u.name || 'No Name'}</Text>
                    <Text style={styles.listCardSub}>{u.email}</Text>
                    {u.company ? (
                      <Text style={styles.listCardMeta}>{`${u.company}${u.country ? ` Â· ${u.country}` : ''}`}</Text>
                    ) : null}
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#1e3040" />
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* â”€â”€ REQUESTS â”€â”€ */}
        {activeTab==='requests' && (
          <>
            <SectionHeader icon="construct-outline" title={`Requests (${requests.length})`} onRefresh={onRefresh} />
            {requests.length===0 && !loading ? (
              <View style={styles.emptyState}>
                <Ionicons name="construct-outline" size={40} color="#1a2020" />
                <Text style={styles.emptyText}>No service requests</Text>
              </View>
            ) : null}
            {requests.map(r => (
              <View key={r.id} style={styles.listCard}>
                <View style={styles.listCardRow}>
                  <View style={{ flex:1 }}>
                    <Text style={styles.listCardTitle} numberOfLines={1}>
                      {r.subject || r.title || 'Untitled'}
                    </Text>
                    <Text style={styles.listCardSub}>{r.userName || r.email || 'Unknown'}</Text>
                    {r.message ? (
                      <Text style={styles.listCardMeta} numberOfLines={2}>{r.message}</Text>
                    ) : null}
                  </View>
                  <StatusBadge status={r.status} />
                </View>
                <View style={styles.actionRow}>
                  {['open','inprogress','resolved','closed'].map(s => (
                    <TouchableOpacity
                      key={s}
                      onPress={() => updateRequestStatus(r.id, s)}
                      style={[styles.actionBtn, r.status?.toLowerCase()===s && styles.actionBtnActive]}
                    >
                      <Text style={[styles.actionBtnText, r.status?.toLowerCase()===s && styles.actionBtnTextActive]}>
                        {s==='inprogress' ? 'In Progress' : s.charAt(0).toUpperCase()+s.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </>
        )}

        {/* â”€â”€ WEBINARS â”€â”€ */}
        {activeTab==='webinars' && (
          <>
            <SectionHeader icon="videocam-outline" title={`Webinars (${webinars.length})`} color="#9d7bff" onRefresh={onRefresh} />
            {webinars.length===0 && !loading ? (
              <View style={styles.emptyState}>
                <Ionicons name="videocam-outline" size={40} color="#1a1428" />
                <Text style={styles.emptyText}>No webinars found</Text>
              </View>
            ) : null}
            {webinars.map(w => (
              <View key={w.id} style={styles.listCard}>
                <View style={styles.listCardRow}>
                  <View style={[styles.webinarIcon, { backgroundColor:'#9d7bff18' }]}>
                    <Ionicons name="videocam-outline" size={20} color="#9d7bff" />
                  </View>
                  <View style={{ flex:1, marginLeft:12 }}>
                    <Text style={styles.listCardTitle} numberOfLines={1}>
                      {w.title || 'Untitled Webinar'}
                    </Text>
                    <Text style={styles.listCardSub}>{w.speaker || w.host || 'No speaker'}</Text>
                    {w.date ? (
                      <Text style={styles.listCardMeta}>
                        {typeof w.date==='string' ? w.date : w.date?.toDate?.()?.toLocaleDateString()}
                      </Text>
                    ) : null}
                  </View>
                  <StatusBadge status={w.status} />
                </View>
              </View>
            ))}
          </>
        )}

        {/* â”€â”€ ESCALATIONS â”€â”€ */}
        {activeTab==='escalations' && (
          <>
            <SectionHeader
              icon="alert-circle-outline"
              title={`Escalations (${escalations.length})`}
              color="#ff4757"
              onRefresh={onRefresh}
            />
            {escalations.length===0 && !loading ? (
              <View style={styles.emptyState}>
                <Ionicons name="checkmark-circle-outline" size={40} color="#1a2020" />
                <Text style={styles.emptyText}>No escalations pending</Text>
              </View>
            ) : null}
            {escalations.map(e => (
              <TouchableOpacity
                key={e.id}
                style={styles.escalationCard}
                onPress={() => openEscalationChat(e)}
                activeOpacity={0.82}
              >
                <View style={styles.escCardLeft}>
                  <View style={styles.escAvatar}>
                    <Text style={styles.escAvatarText}>{(e.name||'?')[0].toUpperCase()}</Text>
                  </View>
                  <View style={{ flex:1 }}>
                    <Text style={styles.escName}>{e.name || 'Anonymous User'}</Text>
                    <Text style={styles.escEmail}>{e.email || 'No email'}</Text>
                    {e.company ? <Text style={styles.listCardMeta}>{e.company}</Text> : null}
                    {e.lastMessage ? (
                      <Text style={styles.escMsg} numberOfLines={2}>{`"${e.lastMessage}"`}</Text>
                    ) : null}
                  </View>
                </View>
                <View style={styles.escRight}>
                  <Text style={styles.escTime}>{fmtDate(e.requestedAt)}</Text>
                  <View style={styles.escActions}>
                    <TouchableOpacity onPress={() => openEscalationChat(e)} style={styles.escOpenBtn}>
                      <Ionicons name="chatbubble-outline" size={13} color="#ff4757" />
                      <Text style={styles.escOpenText}>Open Chat</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteEscalation(e.id)} style={styles.escDeleteBtn}>
                      <Ionicons name="trash-outline" size={14} color="#ff4757" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>

      {/* User Detail Modal */}
      <Modal
        visible={userModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setUserModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <LinearGradient
              colors={['transparent','#00d4ff','#9d7bff','transparent']}
              start={{x:0,y:0}} end={{x:1,y:0}}
              style={{ height:1.5, marginBottom:20 }}
            />
            <View style={styles.modalHeader}>
              <View style={[styles.userAvatar, { backgroundColor:'#00d4ff18', width:56, height:56, borderRadius:16 }]}>
                <Text style={[styles.userAvatarText, { fontSize:22 }]}>
                  {(selectedUser?.name || selectedUser?.email || '?')[0].toUpperCase()}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setUserModalOpen(false)} style={styles.modalClose}>
                <Ionicons name="close" size={20} color="#3a5a70" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalName}>{selectedUser?.name || 'No Name'}</Text>
            <Text style={styles.modalEmail}>{selectedUser?.email}</Text>
            {[
              { icon:'call-outline',     label:'Phone',   value:selectedUser?.phone   },
              { icon:'business-outline', label:'Company', value:selectedUser?.company },
              { icon:'globe-outline',    label:'Country', value:selectedUser?.country },
            ].filter(f => f.value).map((f,i) => (
              <View key={i} style={styles.modalField}>
                <Ionicons name={f.icon} size={15} color="#00d4ff" />
                <View style={{ marginLeft:10 }}>
                  <Text style={styles.modalFieldLabel}>{f.label}</Text>
                  <Text style={styles.modalFieldValue}>{f.value}</Text>
                </View>
              </View>
            ))}
            <TouchableOpacity onPress={() => deleteUser(selectedUser?.id)} style={styles.deleteBtn}>
              <LinearGradient colors={['#ff475720','#ff475710']} style={styles.deleteBtnInner}>
                <Ionicons name="trash-outline" size={16} color="#ff4757" />
                <Text style={styles.deleteBtnText}>Remove User</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

// â”€â”€ Styles â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const styles = StyleSheet.create({
  container: { flex:1 },
  bgGlow1:   { position:'absolute', width:300, height:300, borderRadius:150, backgroundColor:'#ff9500', opacity:0.03, top:0, right:-80 },
  bgGlow2:   { position:'absolute', width:250, height:250, borderRadius:125, backgroundColor:'#00d4ff', opacity:0.02, bottom:100, left:-80 },

  header:        { paddingTop:50 },
  headerInner:   { borderBottomWidth:1, borderBottomColor:'#0d1a10', overflow:'hidden' },
  headerTopLine: { height:1.5 },
  headerContent: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingHorizontal:20, paddingVertical:14 },
  headerLeft:    { flexDirection:'row', alignItems:'center', gap:12 },
  headerIconWrap:{ width:40, height:40, borderRadius:12, backgroundColor:'#ff950018', alignItems:'center', justifyContent:'center', borderWidth:1, borderColor:'#ff950030' },
  headerTitle:   { color:'#fff0d4', fontSize:17, fontWeight:'900' },
  headerSub:     { color:'#3a2810', fontSize:11, marginTop:1 },
  logoutBtn:     { flexDirection:'row', alignItems:'center', gap:5, paddingHorizontal:12, paddingVertical:7, borderRadius:10, backgroundColor:'#ff475710', borderWidth:1, borderColor:'#ff475720' },
  logoutText:    { color:'#ff4757', fontSize:13, fontWeight:'700' },

  tabBar:        { maxHeight:52, borderBottomWidth:1, borderBottomColor:'#0d1a10' },
  tabBarContent: { paddingHorizontal:16, paddingVertical:8, gap:8 },
  tab:           { flexDirection:'row', alignItems:'center', gap:6, paddingHorizontal:14, paddingVertical:6, borderRadius:10, borderWidth:1, borderColor:'transparent' },
  tabActive:     { backgroundColor:'#ff950015', borderColor:'#ff950030' },
  tabLabel:      { color:'#2a3020', fontSize:13, fontWeight:'600' },
  tabLabelActive:{ color:'#ff9500' },
  tabBadge:      { backgroundColor:'#ff4757', borderRadius:8, paddingHorizontal:5, paddingVertical:1, minWidth:18, alignItems:'center' },
  tabBadgeText:  { color:'#fff', fontSize:10, fontWeight:'800' },

  content: { paddingHorizontal:16, paddingTop:16, paddingBottom:40 },

  statsGrid: { flexDirection:'row', flexWrap:'wrap', gap:10, marginBottom:24 },
  statCard:  { width:'47%', borderRadius:16, overflow:'hidden', borderWidth:1, borderColor:'#0d1a10' },
  statInner: { padding:16, alignItems:'flex-start' },
  statIconBg:{ width:36, height:36, borderRadius:10, alignItems:'center', justifyContent:'center', marginBottom:10 },
  statValue: { fontSize:26, fontWeight:'900', marginBottom:2 },
  statLabel: { color:'#2a3a20', fontSize:12, fontWeight:'600' },

  sectionHeader:     { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:10, marginTop:8 },
  sectionHeaderLeft: { flexDirection:'row', alignItems:'center', gap:8 },
  sectionIcon:       { width:28, height:28, borderRadius:8, alignItems:'center', justifyContent:'center' },
  sectionTitle:      { color:'#a0b8a8', fontSize:13, fontWeight:'800', letterSpacing:0.3 },
  sectionBadge:      { paddingHorizontal:6, paddingVertical:2, borderRadius:6, minWidth:18, alignItems:'center' },
  sectionBadgeText:  { color:'#fff', fontSize:10, fontWeight:'800' },

  listCard:    { backgroundColor:'#060f0a', borderRadius:16, borderWidth:1, borderColor:'#0d1a10', padding:14, marginBottom:8 },
  listCardRow: { flexDirection:'row', alignItems:'center' },
  listCardLeft:{ flex:1, marginRight:10 },
  listCardTitle:{ color:'#c8e4c0', fontSize:14, fontWeight:'700', marginBottom:2 },
  listCardSub: { color:'#2a4030', fontSize:12 },
  listCardMeta:{ color:'#1a2a18', fontSize:11, marginTop:3 },

  escalationCard:{ backgroundColor:'#0a0505', borderRadius:16, borderWidth:1, borderColor:'#ff475720', padding:14, marginBottom:8, flexDirection:'row', alignItems:'flex-start', gap:12 },
  escCardLeft:   { flex:1, flexDirection:'row', alignItems:'flex-start', gap:12 },
  escAvatar:     { width:42, height:42, borderRadius:12, backgroundColor:'#ff475718', alignItems:'center', justifyContent:'center', flexShrink:0, borderWidth:1, borderColor:'#ff475730' },
  escAvatarText: { color:'#ff4757', fontSize:17, fontWeight:'900' },
  escName:       { color:'#c8e4c0', fontSize:14, fontWeight:'700', marginBottom:2 },
  escEmail:      { color:'#2a4030', fontSize:12, marginBottom:4 },
  escMsg:        { color:'rgba(255,100,100,0.6)', fontSize:11, fontStyle:'italic', marginTop:2 },
  escRight:      { alignItems:'flex-end', gap:8 },
  escTime:       { color:'#2a3020', fontSize:10 },
  escOpenBtn:    { flexDirection:'row', alignItems:'center', gap:5, paddingHorizontal:10, paddingVertical:5, borderRadius:8, backgroundColor:'#ff475715', borderWidth:1, borderColor:'#ff475730' },
  escOpenText:   { color:'#ff4757', fontSize:11, fontWeight:'700' },
  escActions:    { flexDirection:'row', alignItems:'flex-end', gap:8 },
  escDeleteBtn:  { padding:6, borderRadius:8, backgroundColor:'rgba(255,71,87,0.1)', borderWidth:1, borderColor:'rgba(255,71,87,0.2)' },

  userAvatar:    { width:40, height:40, borderRadius:12, alignItems:'center', justifyContent:'center' },
  userAvatarText:{ color:'#00d4ff', fontSize:16, fontWeight:'800' },
  webinarIcon:   { width:44, height:44, borderRadius:12, alignItems:'center', justifyContent:'center' },

  badge:     { paddingHorizontal:10, paddingVertical:4, borderRadius:8, borderWidth:1 },
  badgeText: { fontSize:11, fontWeight:'700' },

  actionRow:          { flexDirection:'row', gap:6, marginTop:10, paddingTop:10, borderTopWidth:1, borderTopColor:'#0d1a10', flexWrap:'wrap' },
  actionBtn:          { paddingHorizontal:10, paddingVertical:5, borderRadius:8, backgroundColor:'#040a07', borderWidth:1, borderColor:'#0d1a10' },
  actionBtnActive:    { backgroundColor:'#ff950015', borderColor:'#ff950040' },
  actionBtnText:      { color:'#2a4030', fontSize:11, fontWeight:'600' },
  actionBtnTextActive:{ color:'#ff9500' },

  emptyState:{ alignItems:'center', paddingVertical:48, gap:12 },
  emptyText: { color:'#1a2a18', fontSize:14, fontWeight:'600' },

  modalOverlay:{ flex:1, backgroundColor:'#00000080', justifyContent:'flex-end' },
  modalCard:   { backgroundColor:'#060f0a', borderTopLeftRadius:28, borderTopRightRadius:28, borderTopWidth:1, borderTopColor:'#0d1a10', padding:24, paddingBottom:44 },
  modalHeader: { flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 },
  modalClose:  { padding:4 },
  modalName:   { color:'#c8e4c0', fontSize:20, fontWeight:'900', marginBottom:4 },
  modalEmail:  { color:'#2a4030', fontSize:14, marginBottom:20 },
  modalField:  { flexDirection:'row', alignItems:'center', paddingVertical:12, borderBottomWidth:1, borderBottomColor:'#0d1a10' },
  modalFieldLabel:{ color:'#1a3020', fontSize:11, fontWeight:'700', textTransform:'uppercase', letterSpacing:1 },
  modalFieldValue:{ color:'#8ab898', fontSize:14, marginTop:2 },
  deleteBtn:   { marginTop:20, borderRadius:14, overflow:'hidden', borderWidth:1, borderColor:'#ff475730' },
  deleteBtnInner:{ flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8, paddingVertical:14 },
  deleteBtnText: { color:'#ff4757', fontSize:14, fontWeight:'700' },
});
