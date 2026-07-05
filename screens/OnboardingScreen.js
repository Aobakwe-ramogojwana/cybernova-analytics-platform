import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Animated,
  FlatList,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// Recommendation: Use react-native-reanimated for spring-based gesture-driven transitions.
// Recommendation: Add haptic feedback (expo-haptics) on slide change and CTA press.

const SLIDES = [
  {
    id: '1',
    icon: 'shield-checkmark',
    iconColor: '#00e5ff',
    title: 'Phishing Attack\nShield',
    subtitle: 'CyberNova intercepts threats before they reach you — keeping your organization breach-free.',
    accentColor: '#00e5ff',
    bgColors: ['#030d1a', '#071828', '#040f1d'],
    shapesColor: '#00e5ff',
  },
  {
    id: '2',
    icon: 'analytics',
    iconColor: '#00ff9d',
    title: 'AI-Powered\nThreat Intelligence',
    subtitle: 'Real-time monitoring and predictive analytics detect threats before they can strike.',
    accentColor: '#00ff9d',
    bgColors: ['#030d1a', '#04160d', '#030d0a'],
    shapesColor: '#00ff9d',
  },
  {
    id: '3',
    icon: 'chatbubbles',
    iconColor: '#9d7bff',
    title: 'Smart Cyber\nAssistant',
    subtitle: 'Chat with our AI and get seamless handoff to human security experts when needed.',
    accentColor: '#9d7bff',
    bgColors: ['#030d1a', '#0d0a20', '#080515'],
    shapesColor: '#9d7bff',
  },
];

function SlideIcon({ icon, color, isActive }) {
  const pulse = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 1600, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
          Animated.timing(pulse, { toValue: 1, duration: 1600, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        ])
      ).start();
      Animated.loop(
        Animated.timing(rotate, { toValue: 1, duration: 18000, useNativeDriver: true, easing: Easing.linear })
      ).start();
    } else {
      pulse.stopAnimation(); rotate.stopAnimation();
    }
  }, [isActive]);

  const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={styles.iconZone}>
      {/* Orbital ring */}
      <Animated.View style={[styles.orbitalRing, { borderColor: color + '18', transform: [{ rotate: spin }] }]}>
        <View style={[styles.orbitalDot, { backgroundColor: color }]} />
      </Animated.View>
      <Animated.View style={[styles.orbitalRing2, { borderColor: color + '10', transform: [{ rotate: spin }] }]} />

      {/* Glow layers */}
      <View style={[styles.glowOuter, { backgroundColor: color, opacity: 0.04 }]} />
      <View style={[styles.glowMid, { backgroundColor: color, opacity: 0.08 }]} />

      {/* Icon card */}
      <Animated.View style={[styles.iconCardWrapper, { transform: [{ scale: pulse }] }]}>
        <LinearGradient
          colors={['#0e2030', '#081520']}
          style={styles.iconCard}
        >
          <View style={[styles.iconCircle, { borderColor: color + '30' }]}>
            <View style={[styles.iconInner, { backgroundColor: color + '15' }]}>
              <Ionicons name={icon} size={58} color={color} />
            </View>
          </View>
          {/* Corner accents */}
          <View style={[styles.cardCornerTL, { borderColor: color + '40' }]} />
          <View style={[styles.cardCornerBR, { borderColor: color + '40' }]} />
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

export default function OnboardingScreen({ onNavigate }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const buttonScale = useRef(new Animated.Value(1)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const contentY = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    Animated.sequence([
      Animated.timing(buttonScale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
      Animated.timing(buttonScale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();

    if (currentIndex < SLIDES.length - 1) {
      Animated.parallel([
        Animated.timing(contentOpacity, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(contentY, { toValue: -12, duration: 180, useNativeDriver: true }),
      ]).start(() => {
        flatListRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
        setCurrentIndex(currentIndex + 1);
        contentY.setValue(16);
        Animated.parallel([
          Animated.timing(contentOpacity, { toValue: 1, duration: 280, useNativeDriver: true }),
          Animated.timing(contentY, { toValue: 0, duration: 280, easing: Easing.out(Easing.exp), useNativeDriver: true }),
        ]).start();
      });
    } else {
      onNavigate('login');
    }
  };

  const slide = SLIDES[currentIndex];

  const renderSlide = ({ item, index }) => (
    <LinearGradient colors={item.bgColors} style={styles.slide} start={{ x: 0.3, y: 0 }} end={{ x: 0.7, y: 1 }}>
      {/* Subtle dot grid */}
      {[...Array(8)].map((_, r) =>
        [...Array(6)].map((_, c) => (
          <View key={`${r}-${c}`} style={[styles.dotGrid, { top: 60 + r * 70, left: 20 + c * 62, backgroundColor: item.accentColor }]} />
        ))
      )}
      <SlideIcon icon={item.icon} color={item.accentColor} isActive={index === currentIndex} />
    </LinearGradient>
  );

  return (
    <View style={styles.container}>
      {/* Slide canvas */}
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        style={{ flex: 1 }}
      />

      {/* Content overlay panel */}
      <View style={styles.panel}>
        {/* Progress indicator */}
        <View style={styles.progressRow}>
          {SLIDES.map((s, i) => (
            <View key={i} style={styles.progressTrack}>
              <Animated.View style={[
                styles.progressFill,
                { backgroundColor: slide.accentColor, width: i === currentIndex ? '100%' : i < currentIndex ? '100%' : '0%', opacity: i <= currentIndex ? 1 : 0.2 },
              ]} />
            </View>
          ))}
        </View>

        {/* Slide text */}
        <Animated.View style={[styles.textBlock, { opacity: contentOpacity, transform: [{ translateY: contentY }] }]}>
          <View style={[styles.tagPill, { backgroundColor: slide.accentColor + '18', borderColor: slide.accentColor + '30' }]}>
            <View style={[styles.tagDot, { backgroundColor: slide.accentColor }]} />
            <Text style={[styles.tagText, { color: slide.accentColor }]}>CyberNova AI Protection</Text>
          </View>
          <Text style={styles.slideTitle}>{slide.title}</Text>
          <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
        </Animated.View>

         {/* Controls */}
         <View style={styles.controls}>
           <TouchableOpacity onPress={() => onNavigate('login')} style={styles.skipBtn}>
             <Text style={styles.skipText}>Skip</Text>
           </TouchableOpacity>

          {/* Dots */}
          <View style={styles.dotsRow}>
            {SLIDES.map((_, i) => (
              <View key={i} style={[styles.dot, i === currentIndex && [styles.dotActive, { backgroundColor: slide.accentColor }]]} />
            ))}
          </View>

          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity onPress={handleNext}>
              <LinearGradient
                colors={currentIndex === SLIDES.length - 1
                  ? ['#00e5ff', '#0099bb']
                  : [slide.accentColor, slide.accentColor + 'bb']}
                style={styles.nextBtn}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons
                  name={currentIndex === SLIDES.length - 1 ? 'checkmark' : 'arrow-forward'}
                  size={22}
                  color="#fff"
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const ICON_CARD = 190;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#030d1a' },

  slide: { width, height, alignItems: 'center', justifyContent: 'center', paddingBottom: 260 },

  dotGrid: { position: 'absolute', width: 2, height: 2, borderRadius: 1, opacity: 0.07 },

  // Icon zone
  iconZone: { alignItems: 'center', justifyContent: 'center' },
  glowOuter: { position: 'absolute', width: 280, height: 280, borderRadius: 140 },
  glowMid: { position: 'absolute', width: 200, height: 200, borderRadius: 100 },
  orbitalRing: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    borderWidth: 1,
  },
  orbitalDot: { position: 'absolute', top: -4, left: '50%', width: 8, height: 8, borderRadius: 4, marginLeft: -4 },
  orbitalRing2: { position: 'absolute', width: 310, height: 310, borderRadius: 155, borderWidth: 1 },
  iconCardWrapper: {},
  iconCard: {
    width: ICON_CARD,
    height: ICON_CARD,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ffffff08',
  },
  iconCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInner: {
    width: 124,
    height: 124,
    borderRadius: 62,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardCornerTL: { position: 'absolute', top: 12, left: 12, width: 16, height: 16, borderTopWidth: 1.5, borderLeftWidth: 1.5, borderRadius: 0 },
  cardCornerBR: { position: 'absolute', bottom: 12, right: 12, width: 16, height: 16, borderBottomWidth: 1.5, borderRightWidth: 1.5, borderRadius: 0 },

  // Panel
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#071320',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 48,
    borderTopWidth: 1,
    borderTopColor: '#0d2236',
  },
  progressRow: { flexDirection: 'row', gap: 6, marginBottom: 28 },
  progressTrack: { flex: 1, height: 3, backgroundColor: '#0d2236', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },

  tagPill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, marginBottom: 16 },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontSize: 11, fontWeight: '700', letterSpacing: 1 },

  textBlock: { marginBottom: 32 },
  slideTitle: { color: '#fff', fontSize: 30, fontWeight: '900', lineHeight: 38, marginBottom: 12, letterSpacing: 0.3 },
  slideSubtitle: { color: '#5a7d94', fontSize: 15, lineHeight: 24 },

  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  skipBtn: { paddingVertical: 10, paddingHorizontal: 4 },
  skipText: { color: '#3a5568', fontSize: 15, fontWeight: '600' },
  dotsRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
   dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#1a2f42' },
  dotActive: { width: 24, borderRadius: 4 },
  nextBtn: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
});