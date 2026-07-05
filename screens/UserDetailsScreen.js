import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';

export default function UserDetailsScreen() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>User Details</Text>
      {user ? (
        <View style={styles.card}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <Text style={styles.phone}>{user.phone}</Text>
          <Text style={styles.company}>{user.company}</Text>
          <Text style={styles.country}>{user.country}</Text>
        </View>
      ) : (
        <Text style={styles.noUser}>No user logged in</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a1628', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { color: '#fff', fontSize: 24, fontWeight: '900', marginBottom: 20 },
  card: { backgroundColor: '#0d1526', borderRadius: 16, padding: 20, width: '100%', borderWidth: 1, borderColor: '#1e2d40' },
  name: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 8 },
  email: { color: '#8899aa', fontSize: 14, marginBottom: 8 },
  phone: { color: '#8899aa', fontSize: 14, marginBottom: 8 },
  company: { color: '#8899aa', fontSize: 14, marginBottom: 8 },
  country: { color: '#8899aa', fontSize: 14 },
  noUser: { color: '#ff4444', fontSize: 16 },
});