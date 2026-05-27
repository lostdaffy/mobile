import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Alert, Linking } from 'react-native';
import { useAuth } from '../context/AuthContext';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function SettingsScreen({ navigation }) {
  const { logout } = useAuth();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [scanAlerts, setScanAlerts] = useState(true);
  const [orderUpdates, setOrderUpdates] = useState(true);

  const Section = ({ title, children }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );

  const SettingRow = ({ icon, label, subtitle, onPress, rightElement }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <Text style={styles.rowIcon}>{icon}</Text>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {rightElement || (onPress ? <Text style={styles.rowArrow}>›</Text> : null)}
    </TouchableOpacity>
  );

  const ToggleRow = ({ icon, label, subtitle, value, onToggle }) => (
    <SettingRow
      icon={icon} label={label} subtitle={subtitle}
      rightElement={<Switch value={value} onValueChange={onToggle} trackColor={{ false: '#333', true: '#3a2e00' }} thumbColor={value ? GOLD : '#666'} />}
    />
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Settings</Text>

      <Section title="Notifications">
        <ToggleRow icon="🔔" label="Push Notifications" subtitle="Receive app notifications" value={pushEnabled} onToggle={setPushEnabled} />
        <ToggleRow icon="👁️" label="Scan Alerts" subtitle="When your QR is scanned" value={scanAlerts} onToggle={setScanAlerts} />
        <ToggleRow icon="📦" label="Order Updates" subtitle="Shipping and delivery updates" value={orderUpdates} onToggle={setOrderUpdates} />
      </Section>

      <Section title="Account">
        <SettingRow icon="👤" label="Edit Profile" subtitle="Update your information" onPress={() => navigation.navigate('Profile')} />
        <SettingRow icon="🚗" label="My Vehicles" subtitle="Manage your vehicles" onPress={() => navigation.navigate('Vehicles')} />
        <SettingRow icon="🏷️" label="My Tags" subtitle="View active tags" onPress={() => navigation.navigate('MyTags')} />
        <SettingRow icon="📦" label="My Orders" subtitle="Track your orders" onPress={() => navigation.navigate('Orders')} />
      </Section>

      <Section title="Support">
        <SettingRow icon="❓" label="Help & FAQ" onPress={() => Linking.openURL('https://parklink.app/help')} />
        <SettingRow icon="📧" label="Contact Support" subtitle="support@parklink.app" onPress={() => Linking.openURL('mailto:support@parklink.app')} />
        <SettingRow icon="⭐" label="Rate the App" onPress={() => Alert.alert('Thank you!', 'Redirecting to App Store...')} />
        <SettingRow icon="📄" label="Privacy Policy" onPress={() => Linking.openURL('https://parklink.app/privacy')} />
        <SettingRow icon="📋" label="Terms of Service" onPress={() => Linking.openURL('https://parklink.app/terms')} />
      </Section>

      <Section title="App Info">
        <SettingRow icon="📱" label="App Version" rightElement={<Text style={styles.versionText}>1.0.0</Text>} />
        <SettingRow icon="🔧" label="Build" rightElement={<Text style={styles.versionText}>Phase 1</Text>} />
      </Section>

      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: logout }
        ])}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 20 },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: GOLD, marginBottom: 24, marginTop: 8 },
  section: { marginBottom: 24 },
  sectionTitle: { color: '#666', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingLeft: 4 },
  card: { backgroundColor: CARD, borderRadius: 16, borderWidth: 1, borderColor: '#2a2a2a', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#222' },
  rowIcon: { fontSize: 20, marginRight: 14, width: 26 },
  rowText: { flex: 1 },
  rowLabel: { color: '#fff', fontSize: 15, fontWeight: '500' },
  rowSub: { color: '#555', fontSize: 12, marginTop: 2 },
  rowArrow: { color: '#444', fontSize: 22 },
  versionText: { color: '#666', fontSize: 14 },
  logoutBtn: { backgroundColor: '#1e0a0a', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#f87171', marginTop: 8 },
  logoutText: { color: '#f87171', fontWeight: 'bold', fontSize: 16 },
});