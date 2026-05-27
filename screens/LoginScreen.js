import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('Error', 'Please enter email and password.');
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (err) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <View style={styles.logoSection}>
          <Text style={styles.logo}>🏷️</Text>
          <Text style={styles.appName}>ParkLink</Text>
          <Text style={styles.tagline}>Smart QR Tag for Your Car</Text>
        </View>

        {/* Form */}
        <View style={styles.card}>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to your account</Text>

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor="#444"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passContainer}>
            <TextInput
              style={styles.passInput}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter password"
              placeholderTextColor="#444"
              secureTextEntry={!showPass}
            />
            <TouchableOpacity onPress={() => setShowPass(p => !p)} style={styles.eyeBtn}>
              <Text style={styles.eyeIcon}>{showPass ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading
              ? <ActivityIndicator color="#000" />
              : <Text style={styles.loginBtnText}>Sign In</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.registerLink} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLinkText}>
              Don't have an account? <Text style={{ color: GOLD, fontWeight: 'bold' }}>Register</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 24, paddingTop: 60, flexGrow: 1, justifyContent: 'center' },
  logoSection: { alignItems: 'center', marginBottom: 36 },
  logo: { fontSize: 56, marginBottom: 8 },
  appName: { fontSize: 36, fontWeight: 'bold', color: GOLD, letterSpacing: 2 },
  tagline: { color: '#555', fontSize: 14, marginTop: 4 },
  card: { backgroundColor: CARD, borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#2a2a2a' },
  title: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { color: '#555', fontSize: 14, marginBottom: 24 },
  label: { color: '#888', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  input: { backgroundColor: '#111', color: '#fff', borderRadius: 12, padding: 15, fontSize: 15, marginBottom: 18, borderWidth: 1, borderColor: '#2a2a2a' },
  passContainer: { flexDirection: 'row', backgroundColor: '#111', borderRadius: 12, borderWidth: 1, borderColor: '#2a2a2a', marginBottom: 24, alignItems: 'center' },
  passInput: { flex: 1, color: '#fff', padding: 15, fontSize: 15 },
  eyeBtn: { paddingHorizontal: 14 },
  eyeIcon: { fontSize: 18 },
  loginBtn: { backgroundColor: GOLD, borderRadius: 14, padding: 16, alignItems: 'center' },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
  registerLink: { alignItems: 'center', marginTop: 18 },
  registerLinkText: { color: '#666', fontSize: 14 },
});