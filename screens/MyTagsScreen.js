import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Share } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { tagAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function MyTagsScreen({ navigation }) {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { fetchTags(); }, []));

  const fetchTags = async () => {
    try {
      const res = await tagAPI.getMyTags();
      setTags(res.data.tags);
    } catch (err) {
      console.log(err.message);
    } finally { setLoading(false); setRefreshing(false); }
  };

  const shareTag = async (tag) => {
    await Share.share({ message: `ParkLink QR Tag: https://parklink.app/t/${tag.qrSlug}`, title: 'My ParkLink Tag' });
  };

  const renderTag = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, { backgroundColor: item.status === 'active' ? '#00C853' : '#FF6B6B' }]} />
        <Text style={styles.tagId}>{item.tagId}</Text>
        <Text style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? '#0a2e17' : '#2e0a0a', color: item.status === 'active' ? '#00C853' : '#FF6B6B' }]}>{item.status.toUpperCase()}</Text>
      </View>
      {item.linkedVehicle && (
        <View style={styles.vehicleInfo}>
          <Text style={styles.vehicleText}>🚗 {item.linkedVehicle.brand} {item.linkedVehicle.model} — {item.linkedVehicle.vehicleNumber}</Text>
        </View>
      )}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{item.scans}</Text>
          <Text style={styles.statLabel}>Total Scans</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statVal}>{item.qrSlug}</Text>
          <Text style={styles.statLabel}>QR Slug</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('ScanHistory')}>
          <Text style={styles.actionText}>Scan History</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnGold]} onPress={() => shareTag(item)}>
          <Text style={styles.actionTextGold}>Share QR</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GOLD} /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={tags}
        renderItem={renderTag}
        keyExtractor={i => i._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchTags(); }} tintColor={GOLD} />}
        ListHeaderComponent={<Text style={styles.title}>My Tags</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No active tags yet.</Text>
            <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('ActivateTag')}>
              <Text style={styles.btnText}>Activate a Tag</Text>
            </TouchableOpacity>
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
  title: { fontSize: 28, fontWeight: 'bold', color: GOLD, marginBottom: 20 },
  card: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  tagId: { flex: 1, color: '#fff', fontWeight: '700', fontSize: 16 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, fontSize: 11, fontWeight: '700' },
  vehicleInfo: { backgroundColor: '#111', borderRadius: 8, padding: 10, marginBottom: 12 },
  vehicleText: { color: '#ccc', fontSize: 13 },
  statsRow: { flexDirection: 'row', marginBottom: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { color: GOLD, fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#666', fontSize: 11, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#333', alignItems: 'center' },
  actionBtnGold: { borderColor: GOLD, backgroundColor: '#1c1800' },
  actionText: { color: '#888', fontSize: 13 },
  actionTextGold: { color: GOLD, fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#555', fontSize: 16, marginBottom: 20 },
  btn: { backgroundColor: GOLD, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  btnText: { color: '#000', fontWeight: 'bold' },
});