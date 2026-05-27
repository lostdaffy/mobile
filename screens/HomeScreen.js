import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl, StatusBar
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { tagAPI, vehicleAPI, notificationAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState({ tags: 0, vehicles: 0, scans: 0, notifications: 0 });
  const [recentTags, setRecentTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { fetchData(); }, []));

  const fetchData = async () => {
    try {
      const [tagsRes, vehiclesRes, notiRes] = await Promise.all([
        tagAPI.getMyTags(),
        vehicleAPI.getAll(),
        notificationAPI.getAll(),
      ]);
      const tags = tagsRes.data.tags;
      const totalScans = tags.reduce((sum, t) => sum + (t.scans || 0), 0);
      setStats({
        tags: tags.length,
        vehicles: vehiclesRes.data.vehicles.length,
        scans: totalScans,
        notifications: notiRes.data.unreadCount,
      });
      setRecentTags(tags.slice(0, 3));
    } catch (err) {
      console.log('Home fetch error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const StatCard = ({ label, value, icon, color = '#fff' }) => (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const QuickAction = ({ icon, label, onPress, highlight }) => (
    <TouchableOpacity
      style={[styles.quickAction, highlight && styles.quickActionHighlight]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.quickActionIcon}>{icon}</Text>
      <Text style={[styles.quickActionLabel, highlight && { color: '#000' }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={GOLD} />
      }
    >
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good day,</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0]} 👋</Text>
        </View>
        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Text style={styles.notifIcon}>🔔</Text>
          {stats.notifications > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{stats.notifications}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Tag Status Banner */}
      {loading ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator color={GOLD} />
        </View>
      ) : stats.tags === 0 ? (
        <TouchableOpacity style={styles.bannerCard} onPress={() => navigation.navigate('BuyTag')} activeOpacity={0.8}>
          <Text style={styles.bannerEmoji}>🏷️</Text>
          <View style={styles.bannerText}>
            <Text style={styles.bannerTitle}>Get Your ParkLink Tag</Text>
            <Text style={styles.bannerSub}>Order now and protect your vehicle</Text>
          </View>
          <Text style={styles.bannerArrow}>›</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.activeCard}>
          <View style={styles.activeLeft}>
            <View style={styles.activeDot} />
            <View>
              <Text style={styles.activeTitle}>Tag Active</Text>
              <Text style={styles.activeSub}>{stats.tags} tag{stats.tags > 1 ? 's' : ''} linked</Text>
            </View>
          </View>
          <Text style={styles.activeScanCount}>{stats.scans} scans</Text>
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsRow}>
        <StatCard label="Tags" value={stats.tags} icon="🏷️" color={GOLD} />
        <StatCard label="Vehicles" value={stats.vehicles} icon="🚗" color="#60a5fa" />
        <StatCard label="Scans" value={stats.scans} icon="👁️" color="#4ade80" />
        <StatCard label="Alerts" value={stats.notifications} icon="🔔" color="#f87171" />
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        <QuickAction icon="⚡" label="Activate Tag" onPress={() => navigation.navigate('ActivateTag')} highlight />
        <QuickAction icon="🛒" label="Buy Tag" onPress={() => navigation.navigate('BuyTag')} />
        <QuickAction icon="📷" label="Scan QR" onPress={() => navigation.navigate('QR')} />
        <QuickAction icon="🚗" label="Add Vehicle" onPress={() => navigation.navigate('Vehicles')} />
        <QuickAction icon="📦" label="My Orders" onPress={() => navigation.navigate('Orders')} />
        <QuickAction icon="📊" label="Scan History" onPress={() => navigation.navigate('ScanHistory')} />
      </View>

      {/* Recent Tags */}
      {recentTags.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Tags</Text>
            <TouchableOpacity onPress={() => navigation.navigate('MyTags')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {recentTags.map(tag => (
            <View key={tag._id} style={styles.tagRow}>
              <View style={[styles.tagDot, { backgroundColor: tag.status === 'active' ? '#4ade80' : '#f87171' }]} />
              <View style={styles.tagInfo}>
                <Text style={styles.tagId}>{tag.tagId}</Text>
                {tag.linkedVehicle && (
                  <Text style={styles.tagVehicle}>{tag.linkedVehicle.brand} {tag.linkedVehicle.model}</Text>
                )}
              </View>
              <Text style={styles.tagScans}>{tag.scans} scans</Text>
            </View>
          ))}
        </>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, marginTop: 8 },
  greeting: { color: '#666', fontSize: 14 },
  userName: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 2 },
  notifBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: CARD, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#2a2a2a' },
  notifIcon: { fontSize: 20 },
  notifBadge: { position: 'absolute', top: 6, right: 6, backgroundColor: '#f87171', borderRadius: 6, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center' },
  notifBadgeText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },
  loadingCard: { backgroundColor: CARD, borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 16 },
  bannerCard: { backgroundColor: '#1c1800', borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: GOLD },
  bannerEmoji: { fontSize: 32, marginRight: 14 },
  bannerText: { flex: 1 },
  bannerTitle: { color: GOLD, fontWeight: 'bold', fontSize: 16 },
  bannerSub: { color: '#888', fontSize: 13, marginTop: 2 },
  bannerArrow: { color: GOLD, fontSize: 28, fontWeight: '300' },
  activeCard: { backgroundColor: '#0a2e17', borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, borderWidth: 1, borderColor: '#4ade80' },
  activeLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  activeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#4ade80' },
  activeTitle: { color: '#4ade80', fontWeight: 'bold', fontSize: 15 },
  activeSub: { color: '#888', fontSize: 12, marginTop: 2 },
  activeScanCount: { color: '#4ade80', fontWeight: 'bold', fontSize: 18 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: CARD, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2a2a2a' },
  statIcon: { fontSize: 20, marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: 'bold' },
  statLabel: { color: '#555', fontSize: 10, marginTop: 3, textTransform: 'uppercase', letterSpacing: 0.5 },
  sectionTitle: { color: '#fff', fontWeight: '700', fontSize: 17, marginBottom: 12 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { color: GOLD, fontSize: 13 },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  quickAction: { width: '30.5%', backgroundColor: CARD, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#2a2a2a' },
  quickActionHighlight: { backgroundColor: GOLD, borderColor: GOLD },
  quickActionIcon: { fontSize: 24, marginBottom: 6 },
  quickActionLabel: { color: '#ccc', fontSize: 11, textAlign: 'center', fontWeight: '600' },
  tagRow: { backgroundColor: CARD, borderRadius: 12, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 8, borderWidth: 1, borderColor: '#2a2a2a' },
  tagDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  tagInfo: { flex: 1 },
  tagId: { color: '#fff', fontWeight: '600', fontSize: 14 },
  tagVehicle: { color: '#666', fontSize: 12, marginTop: 2 },
  tagScans: { color: GOLD, fontWeight: 'bold', fontSize: 14 },
});