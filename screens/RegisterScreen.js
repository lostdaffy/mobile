import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

function Field({
  label,
  placeholder,
  keyboardType,
  secureTextEntry,
  autoCapitalize,
  value,
  onChangeText,
  showPass
}) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#444"
        keyboardType={keyboardType || 'default'}
        secureTextEntry={secureTextEntry && !showPass}
        autoCapitalize={autoCapitalize || 'sentences'}
        autoCorrect={false}
      />
    </>
  );
}

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const update = (key, val) => {
    setForm(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleRegister = async () => {
    const { name, email, phone, password, confirmPassword } = form;

    if (!name.trim() || !email.trim() || !password.trim()) {
      return Alert.alert(
        'Error',
        'Name, email and password are required.'
      );
    }

    if (password !== confirmPassword) {
      return Alert.alert('Error', 'Passwords do not match.');
    }

    if (password.length < 6) {
      return Alert.alert(
        'Error',
        'Password must be at least 6 characters.'
      );
    }

    setLoading(true);

    try {
      await register(
        name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        password
      );
    } catch (err) {
      Alert.alert(
        'Registration Failed',
        err.response?.data?.message || 'Something went wrong.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoSection}>
          <Text style={styles.logo}>🏷️</Text>

          <Text style={styles.appName}>ParkLink</Text>

          <Text style={styles.tagline}>
            Create your account
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Get Started</Text>

          <Text style={styles.subtitle}>
            Register to activate your tag
          </Text>

          <Field
            label="Full Name"
            placeholder="John Doe"
            value={form.name}
            onChangeText={(v) => update('name', v)}
            showPass={showPass}
          />

          <Field
            label="Email Address"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={form.email}
            onChangeText={(v) => update('email', v)}
            showPass={showPass}
          />

          <Field
            label="Phone Number"
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
            autoCapitalize="none"
            value={form.phone}
            onChangeText={(v) => update('phone', v)}
            showPass={showPass}
          />

          <Field
            label="Password"
            placeholder="Min 6 characters"
            secureTextEntry
            autoCapitalize="none"
            value={form.password}
            onChangeText={(v) => update('password', v)}
            showPass={showPass}
          />

          <Field
            label="Confirm Password"
            placeholder="Re-enter password"
            secureTextEntry
            autoCapitalize="none"
            value={form.confirmPassword}
            onChangeText={(v) => update('confirmPassword', v)}
            showPass={showPass}
          />

          <TouchableOpacity
            style={styles.showPassRow}
            onPress={() => setShowPass(prev => !prev)}
          >
            <Text style={styles.showPassText}>
              {showPass
                ? '🙈 Hide passwords'
                : '👁️ Show passwords'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.registerBtn,
              loading && styles.registerBtnDisabled
            ]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.registerBtnText}>
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.loginLinkText}>
              Already have an account?{' '}
              <Text
                style={{
                  color: GOLD,
                  fontWeight: 'bold'
                }}
              >
                Sign In
              </Text>
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG
  },

  content: {
    padding: 24,
    paddingTop: 50
  },

  logoSection: {
    alignItems: 'center',
    marginBottom: 30
  },

  logo: {
    fontSize: 48,
    marginBottom: 6
  },

  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: GOLD,
    letterSpacing: 2
  },

  tagline: {
    color: '#555',
    fontSize: 14,
    marginTop: 4
  },

  card: {
    backgroundColor: CARD,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#2a2a2a'
  },

  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4
  },

  subtitle: {
    color: '#555',
    fontSize: 14,
    marginBottom: 24
  },

  label: {
    color: '#888',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8
  },

  input: {
    backgroundColor: '#111',
    color: '#fff',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#2a2a2a'
  },

  showPassRow: {
    marginBottom: 20,
    alignItems: 'flex-start'
  },

  showPassText: {
    color: '#666',
    fontSize: 13
  },

  registerBtn: {
    backgroundColor: GOLD,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center'
  },

  registerBtnDisabled: {
    opacity: 0.6
  },

  registerBtnText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16
  },

  loginLink: {
    alignItems: 'center',
    marginTop: 18
  },

  loginLinkText: {
    color: '#666',
    fontSize: 14
  }
});