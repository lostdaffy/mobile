import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { tagAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function ScanHistoryScreen() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { fetchLogs(); }, []));

  const fetchLogs = async () => {
    try {
      const res = await tagAPI.getScanHistory();
      setLogs(res.data.logs);
    } catch { } finally { setLoading(false); setRefreshing(false); }
  };

  const renderLog = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardRow}>
        <Text style={styles.scanIcon}>👁️</Text>
        <View style={styles.scanInfo}>
          <Text style={styles.tagId}>{item.tag?.tagId || 'Unknown Tag'}</Text>
          <Text style={styles.device}>{item.device || 'Unknown device'}</Text>
        </View>
        <Text style={styles.time}>{new Date(item.scannedAt).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.ip}>IP: {item.ip || '—'}</Text>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GOLD} /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={logs}
        renderItem={renderLog}
        keyExtractor={i => i._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchLogs(); }} tintColor={GOLD} />}
        ListHeaderComponent={<Text style={styles.title}>Scan History</Text>}
        ListEmptyComponent={<Text style={styles.emptyText}>No scans yet. Share your QR tag!</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  list: { padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: GOLD, marginBottom: 20 },
  card: { backgroundColor: CARD, borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#2a2a2a' },
  cardRow: { flexDirection: 'row', alignItems: 'center' },
  scanIcon: { fontSize: 24, marginRight: 12 },
  scanInfo: { flex: 1 },
  tagId: { color: '#fff', fontWeight: '600', fontSize: 14 },
  device: { color: '#666', fontSize: 12, marginTop: 2 },
  time: { color: GOLD, fontSize: 12 },
  ip: { color: '#444', fontSize: 11, marginTop: 6 },
  emptyText: { color: '#555', textAlign: 'center', paddingTop: 60 },
});