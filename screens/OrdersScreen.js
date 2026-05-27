import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { orderAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

const statusColors = {
  pending: '#FFA500', confirmed: '#2196F3', shipped: '#9C27B0', delivered: '#00C853', cancelled: '#FF4444'
};

export default function OrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { fetchOrders(); }, []));

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getAll();
      setOrders(res.data.orders);
    } catch { } finally { setLoading(false); setRefreshing(false); }
  };

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.orderId}>#{item._id.slice(-6).toUpperCase()}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColors[item.status] + '22', borderColor: statusColors[item.status] }]}>
          <Text style={[styles.statusText, { color: statusColors[item.status] }]}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.row}><Text style={styles.rowLabel}>Amount</Text><Text style={styles.rowVal}>₹{item.amount}</Text></View>
      <View style={styles.row}><Text style={styles.rowLabel}>Payment</Text><Text style={styles.rowVal}>{item.paymentMethod.toUpperCase()}</Text></View>
      <View style={styles.row}><Text style={styles.rowLabel}>Date</Text><Text style={styles.rowVal}>{new Date(item.createdAt).toLocaleDateString()}</Text></View>
      {item.trackingId && <View style={styles.row}><Text style={styles.rowLabel}>Tracking</Text><Text style={[styles.rowVal, { color: GOLD }]}>{item.trackingId}</Text></View>}
      {item.assignedTag && <View style={styles.row}><Text style={styles.rowLabel}>Tag ID</Text><Text style={[styles.rowVal, { color: '#00C853' }]}>{item.assignedTag.tagId}</Text></View>}
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GOLD} /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={i => i._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOrders(); }} tintColor={GOLD} />}
        ListHeaderComponent={<Text style={styles.title}>My Orders</Text>}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No orders yet.</Text>
            <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('BuyTag')}>
              <Text style={styles.btnText}>Buy a Tag</Text>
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
  card: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#2a2a2a' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  orderId: { color: '#fff', fontWeight: '700', fontSize: 16 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1 },
  statusText: { fontSize: 11, fontWeight: '700' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: '#222' },
  rowLabel: { color: '#666', fontSize: 13 },
  rowVal: { color: '#ccc', fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: '#555', fontSize: 16, marginBottom: 20 },
  btn: { backgroundColor: GOLD, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  btnText: { color: '#000', fontWeight: 'bold' },
});