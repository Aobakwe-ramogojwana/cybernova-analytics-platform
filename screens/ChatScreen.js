import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Animated, Easing, Dimensions, ActivityIndicator,
  StatusBar, FlatList, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Path, Circle, Line, Rect, Polyline } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { db } from '../config/firebase';
import {
  collection, addDoc, serverTimestamp,
  onSnapshot, query, orderBy, where,
} from 'firebase/firestore';
import OfflineService from '../services/OfflineService';

const { width } = Dimensions.get('window');

// ─── Constants ────────────────────────────────────────────────────────────────
import Constants from 'expo-constants';

const _extra = Constants.expoConfig?.extra ?? Constants.manifest?.extra ?? {};
const OPENROUTER_KEY   = _extra.OPENROUTER_API_KEY   || '';
const OPENROUTER_MODEL = _extra.OPENROUTER_MODEL      || 'meta-llama/llama-3.1-8b-instruct';
const SYSTEM_PROMPT = `You are CyberNova AI, an expert cybersecurity assistant for CyberNova Analytics Ltd based in Gaborone, Botswana, serving Southern Africa.

Your expertise covers phishing detection, network security, malware analysis, incident response, AI-powered threat intelligence, endpoint protection, and digital resilience for SMEs and financial institutions.

Guidelines:
- Keep replies concise but complete (3–5 sentences max for simple questions, more for complex ones)
- Use plain language — avoid jargon unless the user clearly understands it
- Always provide actionable next steps or recommendations
- Be warm, professional, and confident
- If you are unsure about the answer, if the question is too complex, or if it requires specialist investigation, end your reply with exactly: NEEDS_AGENT
- If asked about something completely outside cybersecurity, briefly acknowledge and gently redirect to agent immediately
- Always transfer chat to agent if not sure or do not know answer to a question
- Never make up specific statistics or threat data you're not certain about`;

const SUGGESTIONS = [
  { label: 'What is phishing?',         color: '#ff4545', icon: 'fish-outline'             },
  { label: 'How to protect my network?',color: '#00d4ff', icon: 'shield-checkmark-outline' },
  { label: 'Ransomware response plan',  color: '#ffaa00', icon: 'alert-circle-outline'     },
  { label: 'Password best practices',   color: '#9d7bff', icon: 'lock-closed-outline'      },
];

const AI_STATES = {
  idle:     { color: '#00c853', label: 'ONLINE'   },
  thinking: { color: '#ffaa00', label: 'THINKING' },
};

const FALLBACKS = {
  phishing:   'Phishing uses deceptive emails or fake websites to steal credentials. Train staff to verify sender domains, enable MFA, and use our real-time link scanner for any suspicious URLs.',
  malware:    'Keep all software patched and updated, use reputable endpoint protection, and avoid downloading files from unknown sources. Schedule weekly scans as a baseline.',
  password:   'Use unique passwords of 14+ characters for every account. A password manager like Bitwarden or 1Password makes this manageable — and always enable two-factor authentication.',
  vpn:        'A VPN encrypts your traffic and masks your IP address. It\'s essential on public Wi-Fi. Choose a provider with a verified no-log policy and strong encryption standards.',
  ransomware: 'Maintain regular offline backups, patch systems promptly, and never pay the ransom — it only funds future attacks. Contact our incident response team immediately for guidance.',
  firewall:   'Configure your firewall to allow only necessary traffic through defined rules. Audit those rules quarterly to remove stale entries that create unnecessary exposure.',
  default:    'That\'s an important cybersecurity topic. Based on what you\'ve described, I\'d recommend a comprehensive security assessment to get tailored guidance. NEEDS_AGENT',
};

const getFallback = (text) => {
  const t = (text || '').toLowerCase();
  for (const [k, v] of Object.entries(FALLBACKS)) {
    if (k !== 'default' && t.includes(k)) return v;
  }
  return FALLBACKS.default;
};

const nowTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const getTopicFromMessage = (text = '') =>
  text.length > 45 ? text.slice(0, 45).trim() + '…' : text || 'New conversation';

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconMenu = ({ color = 'rgba(255,255,255,0.6)' }) => (
  <Svg width={18} height={14} viewBox="0 0 18 14" fill="none">
    <Line x1="0" y1="1"  x2="18" y2="1"  stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <Line x1="0" y1="7"  x2="13" y2="7"  stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    <Line x1="0" y1="13" x2="18" y2="13" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
  </Svg>
);

const IconSend = ({ active }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path d="M22 2L11 13" stroke={active ? '#fff' : 'rgba(255,255,255,0.3)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M22 2L15 22 11 13 2 9l20-7z" stroke={active ? '#fff' : 'rgba(255,255,255,0.3)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

const IconChip = ({ color = '#fff' }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Rect x="7" y="7" width="10" height="10" rx="2" stroke={color} strokeWidth="1.8" />
    <Line x1="12" y1="2"  x2="12" y2="7"  stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="12" y1="17" x2="12" y2="22" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="2"  y1="12" x2="7"  y2="12" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="17" y1="12" x2="22" y2="12" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="7"  y1="2"  x2="7"  y2="7"  stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="17" y1="2"  x2="17" y2="7"  stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="7"  y1="17" x2="7"  y2="22" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    <Line x1="17" y1="17" x2="17" y2="22" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </Svg>
);

const IconClose = ({ color = 'rgba(255,255,255,0.4)' }) => (
  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
    <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

// ─── Thinking dots ────────────────────────────────────────────────────────────
function ThinkDot({ delay }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(y, { toValue: -5, duration: 300, useNativeDriver: true }),
        Animated.timing(y, { toValue: 0,  duration: 300, useNativeDriver: true }),
        Animated.delay(600),
      ])
    ).start();
  }, []);
  return <Animated.View style={[styles.thinkDot, { transform: [{ translateY: y }] }]} />;
}

// ─── Message Bubble ───────────────────────────────────────────────────────────
function Bubble({ msg }) {
  const fadeY = useRef(new Animated.Value(12)).current;
  const fade  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,  { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.timing(fadeY, { toValue: 0, duration: 300, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  const isUser = msg.role === 'user';

  return (
    <Animated.View style={[
      styles.bubbleRow,
      isUser && styles.bubbleRowUser,
      { opacity: fade, transform: [{ translateY: fadeY }] },
    ]}>
      {!isUser && (
        <LinearGradient
          colors={msg.isAdminReply ? ['#ff9500','#cc6000'] : ['#00ccee','#005588']}
          style={styles.aiAvatar}
        >
          <IconChip color="#fff" />
        </LinearGradient>
      )}
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAI]}>
        {msg.isAdminReply && (
          <Text style={styles.adminLabel}>SECURITY ENGINEER</Text>
        )}
        {msg.thinking ? (
          <View style={styles.thinkRow}>
            <ThinkDot delay={0} />
            <ThinkDot delay={160} />
            <ThinkDot delay={320} />
          </View>
        ) : (
          <>
            <Text style={[styles.bubbleText, isUser && styles.bubbleTextUser]}>
              {msg.content}
            </Text>
            <Text style={[styles.bubbleTime, isUser && styles.bubbleTimeUser]}>
              {msg.time}
            </Text>
          </>
        )}
      </View>
    </Animated.View>
  );
}

// ─── History Drawer ───────────────────────────────────────────────────────────
function HistoryDrawer({ visible, conversations, activeId, onSelect, onNewChat, onClose }) {
  const slideX = useRef(new Animated.Value(-300)).current;
  const overlay = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideX,  { toValue: visible ? 0 : -300, duration: 320, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      Animated.timing(overlay, { toValue: visible ? 1 : 0,    duration: 320, useNativeDriver: true }),
    ]).start();
  }, [visible]);

  return (
    <>
      <Animated.View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.drawerOverlay, { opacity: overlay }]}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideX }] }]}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(4,10,22,0.98)', 'rgba(6,14,28,0.99)']} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={['transparent', 'rgba(0,212,255,0.25)', 'transparent']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.drawerAccent}
        />

        <View style={styles.drawerHeader}>
          <Text style={styles.drawerTitle}>Conversations</Text>
          <TouchableOpacity style={styles.newChatBtn} onPress={onNewChat} activeOpacity={0.7}>
            <Text style={styles.newChatIcon}>✦</Text>
            <Text style={styles.newChatLabel}>New conversation</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={conversations}
          keyExtractor={(item) => item.id}
          style={styles.convoList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.convoItem, item.id === activeId && styles.convoItemActive]}
              onPress={() => { onSelect(item); onClose(); }}
              activeOpacity={0.7}
            >
              <View style={[styles.convoActiveLine, item.id === activeId && styles.convoActiveLineOn]} />
              <Text style={styles.convoTopic} numberOfLines={1}>{item.topic}</Text>
              <Text style={styles.convoPreview} numberOfLines={1}>{item.preview}</Text>
              <Text style={styles.convoTime}>{item.time}</Text>
              {item.id === activeId && <View style={styles.convoDot} />}
            </TouchableOpacity>
          )}
        />
      </Animated.View>
    </>
  );
}

// ─── Agent Transfer Card ──────────────────────────────────────────────────────
function AgentTransferCard({ onAccept, onDismiss }) {
  const fade   = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade,   { toValue: 1, duration: 320, useNativeDriver: true }),
      Animated.timing(slideY, { toValue: 0, duration: 320, easing: Easing.out(Easing.exp), useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[styles.agentCard, { opacity: fade, transform: [{ translateY: slideY }] }]}>
      <View style={styles.agentCardTop}>
        <View style={{ flex: 1 }}>
          <Text style={styles.agentCardTitle}>Connect to a human agent?</Text>
          <Text style={styles.agentCardSub}>
            I want to make sure you get the most accurate answer. A security engineer can dig deeper into your specific situation.
          </Text>
        </View>
        <TouchableOpacity onPress={onDismiss} style={styles.agentClose}>
          <IconClose />
        </TouchableOpacity>
      </View>
      <View style={styles.agentBtns}>
        <TouchableOpacity style={styles.agentBtnYes} onPress={onAccept} activeOpacity={0.8}>
          <LinearGradient colors={['rgba(157,123,255,0.2)', 'rgba(85,51,204,0.2)']} style={StyleSheet.absoluteFill} borderRadius={11} />
          <Text style={styles.agentBtnYesText}>Yes, connect me</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.agentBtnNo} onPress={onDismiss} activeOpacity={0.8}>
          <Text style={styles.agentBtnNoText}>Continue with AI</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ChatScreen({ navigation }) {
  const { user } = useAuth();
  const insets   = useSafeAreaInsets();
  const scrollRef = useRef(null);

  const firstName = user?.name?.split(' ')[0] || 'there';

  const [aiState,    setAiState]    = useState('idle');
  const [inputText,  setInputText]  = useState('');
  const [messages,   setMessages]   = useState([{
    id: '0',
    role: 'assistant',
    content: `Hi ${firstName}! I'm CyberNova AI — your personal cybersecurity expert. Ask me anything about protecting your organization, detecting threats, or staying secure online.`,
    time: nowTime(),
  }]);
  const [showDrawer,    setShowDrawer]    = useState(false);
  const [showAgent,     setShowAgent]     = useState(false);
  const [agentMode,     setAgentMode]     = useState(false);
  const [conversations, setConversations] = useState([
    { id: 'c1', topic: 'Phishing attack response',  preview: 'What should I do if my employee clicked...', time: 'Now'       },
    { id: 'c2', topic: 'Network security audit',    preview: 'Can you walk me through the steps to...',   time: '2h ago'    },
    { id: 'c3', topic: 'Ransomware prevention',     preview: 'We were hit by ransomware last month...',   time: 'Yesterday' },
    { id: 'c4', topic: 'Password policy setup',     preview: 'How do I enforce strong passwords...',      time: '2 days ago'},
  ]);
  const [activeConvoId, setActiveConvoId] = useState('c1');

  // Track which Firestore doc IDs we've already added to avoid duplicates
  const shownAdminIds = useRef(new Set());

  // Track offline sync subscription
  const offlineSyncSubscription = useRef(null);

  const scrollToBottom = () =>
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);

  // Sync offline messages when coming online
  useEffect(() => {
    // Subscribe to online/offline events
    const unsubscribe = OfflineService.addOnlineListener(async (isOnline) => {
      if (isOnline) {
        // Try to sync pending messages when we come online
        try {
          await OfflineService.syncWhenOnline();
          // Optionally show a toast or notification that sync completed
        } catch (error) {
          console.warn('Failed to sync offline messages:', error);
        }
      }
    });

    // Cleanup subscription on unmount
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const addMsg = useCallback((role, content, extra = {}) => {
    const id = Date.now().toString() + Math.random().toString(36).slice(2);
    const msg = { id, role, content, time: nowTime(), ...extra };
    setMessages(prev => [...prev, msg]);
    scrollToBottom();
    return id;
  }, []);

  const removeMsg = useCallback((id) =>
    setMessages(prev => prev.filter(m => m.id !== id)), []);

  // ── Listen for admin replies when in agent mode ────────────────────────────
  useEffect(() => {
    if (!agentMode || !user?.uid) return;

    const q = query(
      collection(db, 'conversations'),
      where('uid', '==', user.uid),
      where('sender', '==', 'admin'),
      orderBy('timestamp', 'asc'),
    );

    const unsub = onSnapshot(q,
      (snap) => {
        snap.docChanges().forEach((change) => {
          if (change.type !== 'added') return;
          const data = change.doc.data();
          const docId = change.doc.id;

          // Only show messages we haven't shown yet
          if (shownAdminIds.current.has(docId)) return;

          shownAdminIds.current.add(docId);

          const content = data.content || data.aiReply || '';
          if (!content) return;

          setMessages(prev => [...prev, {
            id:          docId + '_admin',
            firestoreId: docId,
            role:        'assistant',
            content,
            time:        nowTime(),
            isAdminReply: true,
          }]);
          scrollToBottom();
        });
      },
      (error) => {
        // Silently ignore permission errors — user may not have access yet
        console.warn('Chat listener error (non-critical):', error.code);
      }
    );

    return () => unsub();
  }, [agentMode, user?.uid]);

  // ── OpenRouter API call ────────────────────────────────────────────────────
  const callAI = async (history) => {
    if (!OPENROUTER_KEY) {
      await new Promise(r => setTimeout(r, 800));
      return getFallback(history.at(-1)?.content || '');
    }
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://cybernova.app',
          'X-Title': 'CyberNova AI',
        },
        body: JSON.stringify({
          model: OPENROUTER_MODEL,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...history,
          ],
          max_tokens: 300,
          temperature: 0.65,
        }),
      });

      if (!res.ok) {
        console.warn('OpenRouter error:', res.status);
        return getFallback(history.at(-1)?.content || '');
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content?.trim();
      return reply || getFallback(history.at(-1)?.content || '');
    } catch (err) {
      console.warn('AI call failed, using fallback');
      return getFallback(history.at(-1)?.content || '');
    }
  };

   // ── Send message ───────────────────────────────────────────────────────────
   const sendText = async (overrideText) => {
     const text = (overrideText || inputText).trim();
     if (!text || aiState === 'thinking') return;
     setInputText('');

     // Check if we're online
     const isOnline = OfflineService.isOnline();
     
     if (agentMode) {
       addMsg('user', text);
       // Save user message to Firestore so admin can see it
       try {
         if (isOnline) {
           await addDoc(collection(db, 'conversations'), {
             uid:         user?.uid,
             sender:      'user',
             content:     text,
             userMessage: text,
             aiReply:     '',
             timestamp:   serverTimestamp(),
           });
         } else {
           await OfflineService.saveChatMessageLocally({
             uid:         user?.uid,
             sender:      'user',
             content:     text,
             userMessage: text,
             aiReply:     '',
             timestamp:   new Date().toISOString(),
           });
         }
       } catch (e) {
         console.warn('Save user message error:', e.code);
         // Even if Firestore fails, try to save locally for offline resilience
         await OfflineService.saveChatMessageLocally({
           uid:         user?.uid,
           sender:      'user',
             content:     text,
             userMessage: text,
             aiReply:     '',
             timestamp:   new Date().toISOString(),
         });
       }
       return;
     }

     addMsg('user', text);

     const thinkId = addMsg('assistant', '', { thinking: true });
     setAiState('thinking');

     const history = messages
       .filter(m => (m.role === 'user' || m.role === 'assistant') && !m.thinking)
       .map(m => ({ role: m.role, content: m.content }));
     history.push({ role: 'user', content: text });

     let reply = await callAI(history);
     const needsAgent = reply.includes('NEEDS_AGENT');
     if (needsAgent) reply = reply.replace('NEEDS_AGENT', '').trim();

     removeMsg(thinkId);
     addMsg('assistant', reply);
     setAiState('idle');

     if (needsAgent) setShowAgent(true);

     // Save AI conversation to Firestore or locally
     try {
       if (isOnline) {
         await addDoc(collection(db, 'conversations'), {
           uid:         user?.uid,
           sender:      'ai',
           userMessage: text,
           aiReply:     reply,
           content:     reply,
           timestamp:   serverTimestamp(),
         });
       } else {
         await OfflineService.saveChatMessageLocally({
           uid:         user?.uid,
           sender:      'ai',
           userMessage: text,
           aiReply:     reply,
           content:     reply,
           timestamp:   new Date().toISOString(),
         });
       }
     } catch (e) {
       console.warn('Save conversation error:', e.code);
         // Even if Firestore fails, try to save locally for offline resilience
         await OfflineService.saveChatMessageLocally({
           uid:         user?.uid,
           sender:      'ai',
           userMessage: text,
           aiReply:     reply,
           content:     reply,
           timestamp:   new Date().toISOString(),
         });
     }

     const topic = getTopicFromMessage(text);
     setConversations(prev => [
       { id: 'current', topic, preview: text, time: 'Now' },
       ...prev.filter(c => c.id !== 'current').slice(0, 9),
     ]);
     setActiveConvoId('current');
   };

  // ── Connect to human agent ─────────────────────────────────────────────────
  const connectAgent = async () => {
    setShowAgent(false);
    setAgentMode(true);
    shownAdminIds.current.clear(); // reset so we catch new admin replies

    addMsg('assistant',
      '🔁 Connecting you to a CyberNova security engineer now. Average wait time is about 2 minutes — please stay on this screen and a team member will join shortly.'
    );

    try {
      await addDoc(collection(db, 'humanEscalations'), {
        uid:         user?.uid,
        name:        user?.name  || 'Unknown',
        email:       user?.email || '',
        company:     user?.company || '',
        requestedAt: serverTimestamp(),
        lastMessage: messages.filter(m => !m.thinking).at(-1)?.content || '',
      });
    } catch (e) {
      console.warn('Escalation save error:', e.code);
    }
  };

  const startNewChat = () => {
    setMessages([{
      id: Date.now().toString(),
      role: 'assistant',
      content: 'New conversation started. What cybersecurity topic can I help you with today?',
      time: nowTime(),
    }]);
    setAgentMode(false);
    setShowAgent(false);
    setActiveConvoId('');
    shownAdminIds.current.clear();
  };

  const loadConversation = (convo) => {
    setActiveConvoId(convo.id);
    setMessages([{
      id: 'loaded-0',
      role: 'assistant',
      content: `Loaded conversation: "${convo.topic}". How can I continue helping you?`,
      time: nowTime(),
    }]);
  };

  const currentStatus = AI_STATES[aiState] || AI_STATES.idle;
  const canSend = inputText.trim().length > 0 && aiState !== 'thinking';

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <LinearGradient colors={['#060a12', '#04091e', '#060a12']} style={StyleSheet.absoluteFill} />
      <View style={styles.bgGlow1} />
      <View style={styles.bgGlow2} />

      <HistoryDrawer
        visible={showDrawer}
        conversations={conversations}
        activeId={activeConvoId}
        onSelect={loadConversation}
        onNewChat={() => { startNewChat(); setShowDrawer(false); }}
        onClose={() => setShowDrawer(false)}
      />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.menuBtn} onPress={() => setShowDrawer(true)} activeOpacity={0.7}>
          <IconMenu />
        </TouchableOpacity>

        <View style={styles.aiIdentity}>
          <LinearGradient
            colors={agentMode ? ['#ff9500','#cc6000'] : ['#00ccee','#005588']}
            style={styles.aiOrb}
          >
            <IconChip color="#fff" />
          </LinearGradient>
          <View>
            <Text style={styles.aiName}>{agentMode ? 'Security Engineer' : 'CyberNova AI'}</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: currentStatus.color, shadowColor: currentStatus.color }]} />
              <Text style={[styles.statusLabel, { color: currentStatus.color }]}>
                {agentMode ? 'HUMAN · LIVE' : currentStatus.label}
              </Text>
            </View>
          </View>
        </View>

        {!agentMode && (
          <TouchableOpacity style={styles.agentPill} onPress={() => setShowAgent(true)} activeOpacity={0.7}>
            <Text style={styles.agentPillText}>+ Agent</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Messages */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.messages}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map(msg => <Bubble key={msg.id} msg={msg} />)}

          {/* Quick suggestions on fresh chat */}
          {messages.length === 1 && !agentMode && (
            <View style={styles.suggestions}>
              <Text style={styles.sugLabel}>Quick questions</Text>
              <View style={styles.sugGrid}>
                {SUGGESTIONS.map(s => (
                  <TouchableOpacity
                    key={s.label}
                    style={[styles.sugChip, { borderColor: s.color + '30' }]}
                    onPress={() => sendText(s.label)}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.sugDot, { backgroundColor: s.color }]} />
                    <Text style={styles.sugText}>{s.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Agent transfer card */}
        {showAgent && (
          <AgentTransferCard onAccept={connectAgent} onDismiss={() => setShowAgent(false)} />
        )}

        {/* Text input bar */}
        <View style={styles.textBar}>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.textInput}
              value={inputText}
              onChangeText={setInputText}
              placeholder={agentMode ? 'Message the security team...' : 'Ask about cybersecurity...'}
              placeholderTextColor="rgba(255,255,255,0.2)"
              multiline
              maxLength={800}
              returnKeyType="default"
              blurOnSubmit={false}
            />
          </View>
          <TouchableOpacity
            onPress={() => sendText()}
            disabled={!canSend}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={canSend ? ['#00ccee', '#006699'] : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.05)']}
              style={styles.sendBtn}
            >
              {aiState === 'thinking'
                ? <ActivityIndicator color="rgba(255,255,255,0.5)" size="small" />
                : <IconSend active={canSend} />}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#060a12' },

  bgGlow1: { position: 'absolute', top: -100, left: -80, width: 280, height: 280, borderRadius: 140, backgroundColor: 'rgba(0,180,255,0.04)' },
  bgGlow2: { position: 'absolute', bottom: 200, right: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(100,50,255,0.04)' },

  // Drawer
  drawerOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 200 },
  drawer:        { position: 'absolute', top: 0, left: 0, bottom: 0, width: 290, zIndex: 300, overflow: 'hidden', borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  drawerAccent:  { position: 'absolute', top: 0, left: 0, right: 0, height: 1 },
  drawerHeader:  { paddingTop: 60, paddingHorizontal: 20, paddingBottom: 16, borderBottomWidth: 1, borderColor: 'rgba(255,255,255,0.06)', gap: 12 },
  drawerTitle:   { fontFamily: 'monospace', fontSize: 9, letterSpacing: 3, color: 'rgba(255,255,255,0.22)', textTransform: 'uppercase' },
  newChatBtn:    { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,212,255,0.07)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.2)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 },
  newChatIcon:   { fontSize: 14, color: '#00d4ff' },
  newChatLabel:  { fontSize: 12, fontWeight: '700', color: '#00d4ff', letterSpacing: 0.3 },
  convoList:     { flex: 1 },
  convoItem:     { paddingVertical: 13, paddingHorizontal: 20, paddingRight: 36, position: 'relative', borderLeftWidth: 2, borderLeftColor: 'transparent' },
  convoItemActive:  { backgroundColor: 'rgba(0,212,255,0.04)', borderLeftColor: '#00d4ff' },
  convoActiveLine:  { position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, backgroundColor: 'transparent' },
  convoActiveLineOn:{ backgroundColor: '#00d4ff' },
  convoTopic:    { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.78)', marginBottom: 3 },
  convoPreview:  { fontSize: 10, color: 'rgba(255,255,255,0.28)' },
  convoTime:     { position: 'absolute', top: 13, right: 14, fontSize: 9, color: 'rgba(255,255,255,0.2)' },
  convoDot:      { position: 'absolute', bottom: 13, right: 14, width: 6, height: 6, borderRadius: 3, backgroundColor: '#00d4ff' },

  // Header
  header:     { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 14 },
  menuBtn:    { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  aiIdentity: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  aiOrb:      { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  aiName:     { fontSize: 15, fontWeight: '800', color: '#fff' },
  statusRow:  { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  statusDot:  { width: 5, height: 5, borderRadius: 2.5, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.9, shadowRadius: 5 },
  statusLabel:{ fontFamily: 'monospace', fontSize: 9, letterSpacing: 1 },
  agentPill:  { backgroundColor: 'rgba(0,212,255,0.07)', borderWidth: 1, borderColor: 'rgba(0,212,255,0.2)', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 12 },
  agentPillText: { fontSize: 11, fontWeight: '700', color: '#00d4ff', letterSpacing: 0.3 },

  // Messages
  messages:        { flex: 1 },
  messagesContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  bubbleRow:       { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginBottom: 12 },
  bubbleRowUser:   { flexDirection: 'row-reverse' },
  aiAvatar:        { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble:          { maxWidth: width * 0.72, borderRadius: 18, padding: 12, paddingBottom: 8 },
  bubbleAI:        { backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)', borderBottomLeftRadius: 4 },
  bubbleUser:      { backgroundColor: '#007799', borderBottomRightRadius: 4 },
  bubbleText:      { fontSize: 14, lineHeight: 21, color: 'rgba(255,255,255,0.85)' },
  bubbleTextUser:  { color: '#fff' },
  bubbleTime:      { fontSize: 9, color: 'rgba(255,255,255,0.25)', marginTop: 5, textAlign: 'right' },
  bubbleTimeUser:  { color: 'rgba(255,255,255,0.5)' },
  adminLabel:      { color: '#ff9500', fontSize: 8, fontWeight: '800', letterSpacing: 1.2, marginBottom: 4 },
  thinkRow:        { flexDirection: 'row', gap: 5, alignItems: 'center', paddingVertical: 4 },
  thinkDot:        { width: 7, height: 7, borderRadius: 3.5, backgroundColor: 'rgba(0,212,255,0.6)' },

  // Suggestions
  suggestions: { marginTop: 8, marginBottom: 4 },
  sugLabel:    { fontSize: 9, letterSpacing: 2, color: 'rgba(255,255,255,0.2)', textTransform: 'uppercase', marginBottom: 10 },
  sugGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sugChip:     { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderRadius: 20, paddingVertical: 9, paddingHorizontal: 13 },
  sugDot:      { width: 5, height: 5, borderRadius: 2.5 },
  sugText:     { fontSize: 12, fontWeight: '600', color: 'rgba(255,255,255,0.55)' },

  // Agent card
  agentCard:      { marginHorizontal: 16, marginBottom: 8, backgroundColor: 'rgba(157,123,255,0.07)', borderWidth: 1, borderColor: 'rgba(157,123,255,0.22)', borderRadius: 16, padding: 14, gap: 12 },
  agentCardTop:   { flexDirection: 'row', gap: 10 },
  agentCardTitle: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.85)', marginBottom: 5 },
  agentCardSub:   { fontSize: 11, color: 'rgba(255,255,255,0.35)', lineHeight: 17 },
  agentClose:     { padding: 2 },
  agentBtns:      { flexDirection: 'row', gap: 8 },
  agentBtnYes:    { flex: 1, borderRadius: 11, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(157,123,255,0.3)', overflow: 'hidden' },
  agentBtnYesText:{ fontSize: 12, fontWeight: '700', color: '#9d7bff' },
  agentBtnNo:     { flex: 1, borderRadius: 11, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  agentBtnNoText: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.35)' },

  // Text bar
  textBar:   { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 16, backgroundColor: 'rgba(4,9,22,0.97)', borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  inputWrap: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 18, paddingHorizontal: 16, paddingVertical: 11, maxHeight: 130 },
  textInput: { fontSize: 14, color: 'rgba(255,255,255,0.88)', lineHeight: 20 },
  sendBtn:   { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
});