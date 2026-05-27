import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { vehicleAPI, tagAPI } from '../services/api.service';
import { useAuth } from '../context/AuthContext';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function ActivateTagScreen({ navigation, route }) {
  const { refreshUser } = useAuth();
  const [activationCode, setActivationCode] = useState('');
  const [barcode, setBarcode] = useState('');
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchingVehicles, setFetchingVehicles] = useState(true);

  useEffect(() => {
    fetchVehicles();
    if (route.params?.activationCode) setActivationCode(route.params.activationCode);
    if (route.params?.barcode) setBarcode(route.params.barcode);
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await vehicleAPI.getAll();
      setVehicles(res.data.vehicles);
    } catch { } finally { setFetchingVehicles(false); }
  };

  const handleActivate = async () => {
    if (!activationCode.trim() || !barcode.trim()) {
      return Alert.alert('Error', 'Please enter activation code and barcode.');
    }
    setLoading(true);
    try {
      const payload = { activationCode: activationCode.trim().toUpperCase(), barcode: barcode.trim(), vehicleId: selectedVehicle };
      const res = await tagAPI.activate(payload);
      await refreshUser();
      Alert.alert('Success! 🎉', res.data.message, [{ text: 'View My Tags', onPress: () => navigation.navigate('MyTags') }]);
    } catch (err) {
      Alert.alert('Activation Failed', err.response?.data?.message || 'Something went wrong.');
    } finally { setLoading(false); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Activate Tag</Text>
        <Text style={styles.subtitle}>Enter details from your ParkLink package</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Activation Code</Text>
        <TextInput
          style={styles.input}
          value={activationCode}
          onChangeText={setActivationCode}
          placeholder="e.g. ABCD-1234"
          placeholderTextColor="#555"
          autoCapitalize="characters"
          maxLength={9}
        />
        <Text style={styles.label}>Barcode Number</Text>
        <TextInput
          style={styles.input}
          value={barcode}
          onChangeText={setBarcode}
          placeholder="Enter barcode from sticker"
          placeholderTextColor="#555"
          keyboardType="default"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Link to Vehicle (Optional)</Text>
        {fetchingVehicles ? (
          <ActivityIndicator color={GOLD} />
        ) : vehicles.length === 0 ? (
          <TouchableOpacity onPress={() => navigation.navigate('Vehicles')}>
            <Text style={styles.addVehicleText}>+ Add a vehicle first</Text>
          </TouchableOpacity>
        ) : (
          vehicles.map(v => (
            <TouchableOpacity
              key={v._id}
              style={[styles.vehicleOption, selectedVehicle === v._id && styles.vehicleSelected]}
              onPress={() => setSelectedVehicle(selectedVehicle === v._id ? null : v._id)}
            >
              <Text style={styles.vehicleText}>{v.brand} {v.model}</Text>
              <Text style={styles.vehicleNum}>{v.vehicleNumber}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

      <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleActivate} disabled={loading}>
        {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>Activate Tag</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 20 },
  header: { marginBottom: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: GOLD },
  subtitle: { color: '#888', marginTop: 4, fontSize: 14 },
  card: { backgroundColor: CARD, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  label: { color: '#aaa', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 },
  input: { backgroundColor: '#111', color: '#fff', borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 16, borderWidth: 1, borderColor: '#333' },
  vehicleOption: { padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#333', marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  vehicleSelected: { borderColor: GOLD, backgroundColor: '#1c1800' },
  vehicleText: { color: '#fff', fontWeight: '600' },
  vehicleNum: { color: GOLD, fontSize: 13 },
  addVehicleText: { color: GOLD, textAlign: 'center', padding: 10 },
  btn: { backgroundColor: GOLD, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
});