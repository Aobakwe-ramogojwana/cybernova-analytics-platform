import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemColorScheme = useColorScheme();
  const [theme, setTheme] = useState('dark');
  const [isSystemDefault, setIsSystemDefault] = useState(true);

  useEffect(() => {
    if (isSystemDefault) {
      setTheme(systemColorScheme === 'light' ? 'light' : 'dark');
    }
  }, [systemColorScheme, isSystemDefault]);

  const toggleTheme = () => {
    setTheme((prev) => {
      setIsSystemDefault(false);
      return prev === 'dark' ? 'light' : 'dark';
    });
  };

  const setThemeMode = (mode) => {
    if (mode === 'system') {
      setIsSystemDefault(true);
      setTheme(systemColorScheme === 'light' ? 'light' : 'dark');
    } else {
      setIsSystemDefault(false);
      setTheme(mode);
    }
  };

  const isDark = theme === 'dark';

  const colors = {
    // ── Backgrounds ──────────────────────────────────────────────────
    background:          isDark ? '#050f1e' : '#f0f4f8',
    backgroundSecondary: isDark ? '#071525' : '#ffffff',
    backgroundTertiary:  isDark ? '#060d1a' : '#e8eef5',

    // ── Surfaces / Cards ─────────────────────────────────────────────
    surface:          isDark ? '#081422' : '#ffffff',
    surfaceSecondary: isDark ? '#0a1a2a' : '#f4f7fb',
    surfaceTertiary:  isDark ? '#0d2030' : '#eaf0f8',

    // ── Borders ───────────────────────────────────────────────────────
    border:       isDark ? '#0e2230' : '#ccd8e8',
    borderLight:  isDark ? '#1a3040' : '#dde6f2',
    borderStrong: isDark ? '#00d4ff30' : '#0077aa40',

    // ── Text ─────────────────────────────────────────────────────────
    // Primary text — dark on white in light mode, bright on dark in dark mode
    text:          isDark ? '#e0eef5' : '#0d1f2e',
    textSecondary: isDark ? '#a0b8c8' : '#2a4a60',
    textTertiary:  isDark ? '#5a7a90' : '#4a6a80',
    textMuted:     isDark ? '#2e4a5e' : '#7a9ab8',

    // Text that always shows dark (for use on accent/gradient buttons)
    textOnAccent: '#ffffff',

    // Inverse text — used when card bg is already dark even in light mode
    // (kept for backwards compat but now only used on gradient surfaces)
    textInverse:          isDark ? '#ffffff' : '#0d1f2e',
    textInverseSecondary: isDark ? '#c0d8e8' : '#2a4a60',

    // ── Accents ───────────────────────────────────────────────────────
    accent:      '#00d4ff',
    accentLight: isDark ? '#00d4ff18' : '#00d4ff22',
    accentDark:  '#0099cc',
    primary:     '#00ccee',
    primaryLight:'#00ddff',
    primaryDark: '#0099aa',
    primaryGlow: isDark ? '#00d4ff22' : '#00d4ff18',

    // ── Status ────────────────────────────────────────────────────────
    success:      '#00c853',
    successLight: isDark ? '#00c85318' : '#00c85322',
    warning:      '#ffa502',
    warningLight: isDark ? '#ffa50218' : '#ffa50222',
    error:        '#ff4757',
    errorLight:   isDark ? '#ff475718' : '#ff475722',

    // ── Misc ──────────────────────────────────────────────────────────
    divider:  isDark ? '#0e2230' : '#ccd8e8',
    overlay:  isDark ? 'rgba(5,15,30,0.85)' : 'rgba(15,30,50,0.55)',
    cardShadow: isDark ? 'transparent' : '#b0c8e040',

    // ── Input fields (always readable) ────────────────────────────────
    inputBg:     isDark ? '#060e1a' : '#f8fafc',
    inputBorder: isDark ? '#0e2230' : '#c4d4e4',
    inputText:   isDark ? '#c8e4f0' : '#0d1f2e',
    inputPlaceholder: isDark ? '#1e4060' : '#8a9fb8',
    labelText:   isDark ? '#1e4060' : '#4a6a80',
  };

  const gradients = {
    primary:    isDark ? ['#00ccee', '#006688'] : ['#0099cc', '#005577'],
    background: isDark
      ? ['#050f1e', '#071525', '#060d1a']
      : ['#f0f4f8', '#ffffff', '#e8eef5'],
    card:       isDark ? ['#081422', '#0a1a2a'] : ['#ffffff', '#f4f7fb'],
    avatar:     ['#00ccee', '#006688'],
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, colors, gradients, toggleTheme, setThemeMode, isSystemDefault }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}