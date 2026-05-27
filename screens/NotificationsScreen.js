import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { notificationAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

const typeIcon = { scan: '👁️', order: '📦', activation: '⚡', system: '🔔' };
const typeColor = { scan: '#60a5fa', order: '#a78bfa', activation: GOLD, system: '#9ca3af' };

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  useFocusEffect(useCallback(() => { fetchNotifications(); }, []));

  const fetchNotifications = async () => {
    try {
      const res = await notificationAPI.getAll();
      setNotifications(res.data.notifications);
    } catch { } finally { setLoading(false); setRefreshing(false); }
  };

  const handleMarkRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllRead = async () => {
    setMarkingAll(true);
    await notificationAPI.markAllRead();
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setMarkingAll(false);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.card, !item.read && styles.cardUnread]}
      onPress={() => !item.read && handleMarkRead(item._id)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconBox, { backgroundColor: typeColor[item.type] + '22' }]}>
        <Text style={styles.icon}>{typeIcon[item.type] || '🔔'}</Text>
      </View>
      <View style={styles.textBox}>
        <View style={styles.topRow}>
          <Text style={styles.notifTitle}>{item.title}</Text>
          {!item.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.notifMessage}>{item.message}</Text>
        <Text style={styles.notifTime}>{new Date(item.createdAt).toLocaleString()}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GOLD} /></View>;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <View style={styles.container}>
      <FlatList
        data={notifications}
        renderItem={renderItem}
        keyExtractor={i => i._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchNotifications(); }} tintColor={GOLD} />}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View>
              <Text style={styles.title}>Notifications</Text>
              {unreadCount > 0 && <Text style={styles.unreadCount}>{unreadCount} unread</Text>}
            </View>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={handleMarkAllRead} disabled={markingAll}>
                <Text style={styles.markAllText}>{markingAll ? '...' : 'Mark all read'}</Text>
              </TouchableOpacity>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={styles.emptyText}>No notifications yet.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  list: { padding: 20 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: GOLD },
  unreadCount: { color: '#888', fontSize: 13, marginTop: 2 },
  markAllText: { color: GOLD, fontSize: 13, fontWeight: '600', marginTop: 8 },
  card: { backgroundColor: CARD, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'flex-start', borderWidth: 1, borderColor: '#2a2a2a' },
  cardUnread: { borderColor: '#3a3000', backgroundColor: '#1a1600' },
  iconBox: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  icon: { fontSize: 20 },
  textBox: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  notifTitle: { color: '#fff', fontWeight: '600', fontSize: 14, flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: GOLD, marginLeft: 8 },
  notifMessage: { color: '#888', fontSize: 13, lineHeight: 18, marginBottom: 6 },
  notifTime: { color: '#444', fontSize: 11 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#555', fontSize: 16 },
});