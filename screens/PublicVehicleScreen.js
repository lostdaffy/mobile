import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Linking, ScrollView } from 'react-native';
import { publicAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function PublicVehicleScreen({ route }) {
  const { slug } = route.params;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const res = await publicAPI.getTagPage(slug);
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Tag not found.');
    } finally { setLoading(false); }
  };

  const callOwner = () => { if (data?.ownerPhone) Linking.openURL(`tel:${data.ownerPhone}`); };
  const whatsappOwner = () => { if (data?.ownerPhone) Linking.openURL(`https://wa.me/${data.ownerPhone}?text=Hi, I scanned your ParkLink QR on your vehicle ${data?.vehicle?.vehicleNumber || ''}.`); };
  const callEmergency = () => { if (data?.vehicle?.emergencyContact?.phone) Linking.openURL(`tel:${data.vehicle.emergencyContact.phone}`); };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GOLD} /></View>;
  if (error) return <View style={styles.center}><Text style={styles.errorText}>{error}</Text></View>;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>⭐ ParkLink Verified</Text>
      </View>
      <Text style={styles.ownerName}>{data.ownerName}'s Vehicle</Text>

      {data.vehicle && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vehicle Details</Text>
          <View style={styles.row}><Text style={styles.rowLabel}>Number</Text><Text style={styles.rowVal}>{data.vehicle.vehicleNumber}</Text></View>
          <View style={styles.row}><Text style={styles.rowLabel}>Brand</Text><Text style={styles.rowVal}>{data.vehicle.brand}</Text></View>
          <View style={styles.row}><Text style={styles.rowLabel}>Model</Text><Text style={styles.rowVal}>{data.vehicle.model}</Text></View>
          <View style={styles.row}><Text style={styles.rowLabel}>Color</Text><Text style={styles.rowVal}>{data.vehicle.color}</Text></View>
        </View>
      )}

      {data.ownerPhone && (
        <View style={styles.actionsCard}>
          <Text style={styles.cardTitle}>Contact Owner</Text>
          <TouchableOpacity style={styles.callBtn} onPress={callOwner}>
            <Text style={styles.callBtnText}>📞 Call Owner</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.whatsappBtn} onPress={whatsappOwner}>
            <Text style={styles.whatsappBtnText}>💬 WhatsApp</Text>
          </TouchableOpacity>
        </View>
      )}

      {data.vehicle?.emergencyContact?.phone && (
        <View style={styles.emergencyCard}>
          <Text style={styles.emergencyTitle}>Emergency Contact</Text>
          <Text style={styles.emergencyName}>{data.vehicle.emergencyContact.name} ({data.vehicle.emergencyContact.relation})</Text>
          <TouchableOpacity style={styles.emergencyBtn} onPress={callEmergency}>
            <Text style={styles.emergencyBtnText}>🆘 Emergency Call</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.footer}>Powered by ParkLink • parklink.app</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 20, paddingTop: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  badge: { backgroundColor: '#1c1800', borderWidth: 1, borderColor: GOLD, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, alignSelf: 'center', marginBottom: 16 },
  badgeText: { color: GOLD, fontSize: 12, fontWeight: '700' },
  ownerName: { fontSize: 26, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 24 },
  card: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  actionsCard: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  cardTitle: { color: GOLD, fontWeight: '700', fontSize: 14, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#222' },
  rowLabel: { color: '#666', fontSize: 14 },
  rowVal: { color: '#fff', fontWeight: '600', fontSize: 14 },
  callBtn: { backgroundColor: '#1a2e1a', borderWidth: 1, borderColor: '#00C853', borderRadius: 12, padding: 14, alignItems: 'center', marginBottom: 10 },
  callBtnText: { color: '#00C853', fontWeight: '700', fontSize: 16 },
  whatsappBtn: { backgroundColor: '#1a2a1a', borderWidth: 1, borderColor: '#25D366', borderRadius: 12, padding: 14, alignItems: 'center' },
  whatsappBtnText: { color: '#25D366', fontWeight: '700', fontSize: 16 },
  emergencyCard: { backgroundColor: '#1e0a0a', borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#FF4444' },
  emergencyTitle: { color: '#FF4444', fontWeight: '700', fontSize: 14, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  emergencyName: { color: '#ccc', marginBottom: 12 },
  emergencyBtn: { backgroundColor: '#FF4444', borderRadius: 12, padding: 14, alignItems: 'center' },
  emergencyBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  errorText: { color: '#FF6B6B', fontSize: 16 },
  footer: { color: '#333', textAlign: 'center', marginTop: 20, fontSize: 12 },
});