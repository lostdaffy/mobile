import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, ActivityIndicator, Alert, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function ProfileScreen({ navigation }) {
  const { user, logout, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmNew: '' });
  const [showPassSection, setShowPassSection] = useState(false);
  const [passLoading, setPassLoading] = useState(false);

  useFocusEffect(useCallback(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '' });
  }, [user]));

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    setRefreshing(false);
  };

  const handleUpdateProfile = async () => {
    if (!form.name.trim()) return Alert.alert('Error', 'Name cannot be empty.');
    setLoading(true);
    try {
      await authAPI.updateProfile(form);
      await refreshUser();
      setEditing(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Update failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    const { currentPassword, newPassword, confirmNew } = passForm;
    if (!currentPassword || !newPassword || !confirmNew) return Alert.alert('Error', 'All password fields required.');
    if (newPassword !== confirmNew) return Alert.alert('Error', 'New passwords do not match.');
    if (newPassword.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters.');
    setPassLoading(true);
    try {
      await authAPI.changePassword({ currentPassword, newPassword });
      Alert.alert('Success', 'Password changed successfully.');
      setPassForm({ currentPassword: '', newPassword: '', confirmNew: '' });
      setShowPassSection(false);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Password change failed.');
    } finally {
      setPassLoading(false);
    }
  };

  const InfoRow = ({ label, value }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={GOLD} />}
    >
      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase() || '?'}</Text>
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.toUpperCase()}</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{user?.activeTags?.length || 0}</Text>
          <Text style={styles.statLbl}>Tags</Text>
        </View>
        <View style={[styles.statItem, styles.statBorder]}>
          <Text style={styles.statNum}>{user?.status === 'active' ? '✓' : '✗'}</Text>
          <Text style={styles.statLbl}>Status</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNum}>{new Date(user?.createdAt || Date.now()).getFullYear()}</Text>
          <Text style={styles.statLbl}>Since</Text>
        </View>
      </View>

      {/* Profile Info / Edit */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Profile Info</Text>
          <TouchableOpacity onPress={() => setEditing(e => !e)}>
            <Text style={styles.editBtn}>{editing ? 'Cancel' : 'Edit'}</Text>
          </TouchableOpacity>
        </View>

        {editing ? (
          <>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={v => setForm(p => ({ ...p, name: v }))}
              placeholder="Enter name"
              placeholderTextColor="#444"
            />
            <Text style={styles.label}>Phone Number</Text>
            <TextInput
              style={styles.input}
              value={form.phone}
              onChangeText={v => setForm(p => ({ ...p, phone: v }))}
              placeholder="Enter phone"
              placeholderTextColor="#444"
              keyboardType="phone-pad"
            />
            <TouchableOpacity
              style={[styles.saveBtn, loading && { opacity: 0.6 }]}
              onPress={handleUpdateProfile}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <InfoRow label="Name" value={user?.name} />
            <InfoRow label="Email" value={user?.email} />
            <InfoRow label="Phone" value={user?.phone} />
            <InfoRow label="Account Status" value={user?.status?.toUpperCase()} />
          </>
        )}
      </View>

      {/* Change Password */}
      <View style={styles.card}>
        <TouchableOpacity style={styles.cardHeader} onPress={() => setShowPassSection(p => !p)}>
          <Text style={styles.cardTitle}>Change Password</Text>
          <Text style={styles.editBtn}>{showPassSection ? '▲' : '▼'}</Text>
        </TouchableOpacity>
        {showPassSection && (
          <>
            {[
              { key: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
              { key: 'newPassword', label: 'New Password', placeholder: 'Min 6 characters' },
              { key: 'confirmNew', label: 'Confirm New Password', placeholder: 'Re-enter new password' },
            ].map(field => (
              <View key={field.key}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  value={passForm[field.key]}
                  onChangeText={v => setPassForm(p => ({ ...p, [field.key]: v }))}
                  placeholder={field.placeholder}
                  placeholderTextColor="#444"
                  secureTextEntry
                />
              </View>
            ))}
            <TouchableOpacity
              style={[styles.saveBtn, passLoading && { opacity: 0.6 }]}
              onPress={handleChangePassword}
              disabled={passLoading}
            >
              {passLoading ? <ActivityIndicator color="#000" /> : <Text style={styles.saveBtnText}>Update Password</Text>}
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Menu Items */}
      <View style={styles.card}>
        {[
          { icon: '🏷️', label: 'My Tags', onPress: () => navigation.navigate('MyTags') },
          { icon: '🚗', label: 'My Vehicles', onPress: () => navigation.navigate('Vehicles') },
          { icon: '📦', label: 'My Orders', onPress: () => navigation.navigate('Orders') },
          { icon: '🔔', label: 'Notifications', onPress: () => navigation.navigate('Notifications') },
        ].map((item, i) => (
          <TouchableOpacity key={i} style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => Alert.alert('Sign Out', 'Are you sure?', [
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
  avatarSection: { alignItems: 'center', marginBottom: 24, marginTop: 10 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#1c1800', borderWidth: 2, borderColor: GOLD, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: GOLD, fontSize: 32, fontWeight: 'bold' },
  userName: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  userEmail: { color: '#666', fontSize: 14, marginTop: 4 },
  roleBadge: { backgroundColor: '#1c1800', borderWidth: 1, borderColor: GOLD, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, marginTop: 8 },
  roleText: { color: GOLD, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  statsRow: { flexDirection: 'row', backgroundColor: CARD, borderRadius: 16, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  statItem: { flex: 1, alignItems: 'center' },
  statBorder: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#2a2a2a' },
  statNum: { color: GOLD, fontSize: 22, fontWeight: 'bold' },
  statLbl: { color: '#555', fontSize: 11, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  card: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#2a2a2a' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  cardTitle: { color: '#fff', fontWeight: '700', fontSize: 15 },
  editBtn: { color: GOLD, fontSize: 14, fontWeight: '600' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#222' },
  infoLabel: { color: '#666', fontSize: 14 },
  infoValue: { color: '#ccc', fontWeight: '500', fontSize: 14 },
  label: { color: '#888', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  input: { backgroundColor: '#111', color: '#fff', borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 14, borderWidth: 1, borderColor: '#2a2a2a' },
  saveBtn: { backgroundColor: GOLD, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 4 },
  saveBtnText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#222' },
  menuIcon: { fontSize: 20, marginRight: 14, width: 28 },
  menuLabel: { flex: 1, color: '#ccc', fontSize: 15 },
  menuArrow: { color: '#444', fontSize: 22 },
  logoutBtn: { backgroundColor: '#1e0a0a', borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#f87171' },
  logoutText: { color: '#f87171', fontWeight: 'bold', fontSize: 16 },
});