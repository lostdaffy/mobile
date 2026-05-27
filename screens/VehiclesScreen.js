import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Modal, TextInput, ScrollView, ActivityIndicator,
  Alert, RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { vehicleAPI } from '../services/api.service';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

const emptyForm = {
  vehicleNumber: '', brand: '', model: '', color: '', year: '',
  emergencyContact: { name: '', phone: '', relation: '' }
};

export default function VehiclesScreen() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useFocusEffect(useCallback(() => { fetchVehicles(); }, []));

  const fetchVehicles = async () => {
    try {
      const res = await vehicleAPI.getAll();
      setVehicles(res.data.vehicles);
    } catch { } finally { setLoading(false); setRefreshing(false); }
  };

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));
  const updateEmergency = (key, val) => setForm(p => ({ ...p, emergencyContact: { ...p.emergencyContact, [key]: val } }));

  const handleAdd = async () => {
    const { vehicleNumber, brand, model, color } = form;
    if (!vehicleNumber.trim() || !brand.trim() || !model.trim() || !color.trim()) {
      return Alert.alert('Error', 'Vehicle number, brand, model and color are required.');
    }
    setSaving(true);
    try {
      await vehicleAPI.add(form);
      await fetchVehicles();
      setModalVisible(false);
      setForm(emptyForm);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Could not add vehicle.');
    } finally { setSaving(false); }
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Vehicle', 'Are you sure you want to remove this vehicle?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await vehicleAPI.delete(id);
            fetchVehicles();
          } catch { Alert.alert('Error', 'Could not delete vehicle.'); }
        }
      }
    ]);
  };

  const renderVehicle = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.vehicleNumber}>{item.vehicleNumber}</Text>
        {item.linkedTag && (
          <View style={styles.tagLinked}>
            <Text style={styles.tagLinkedText}>🏷️ Linked</Text>
          </View>
        )}
      </View>
      <Text style={styles.vehicleName}>{item.brand} {item.model}</Text>
      <View style={styles.detailsRow}>
        <Text style={styles.detail}>🎨 {item.color}</Text>
        {item.year ? <Text style={styles.detail}>📅 {item.year}</Text> : null}
      </View>
      {item.emergencyContact?.phone && (
        <View style={styles.emergencyRow}>
          <Text style={styles.emergencyLabel}>Emergency: </Text>
          <Text style={styles.emergencyVal}>{item.emergencyContact.name} • {item.emergencyContact.phone}</Text>
        </View>
      )}
      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item._id)}>
        <Text style={styles.deleteBtnText}>Remove</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GOLD} /></View>;

  return (
    <View style={styles.container}>
      <FlatList
        data={vehicles}
        renderItem={renderVehicle}
        keyExtractor={i => i._id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchVehicles(); }} tintColor={GOLD} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>My Vehicles</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
              <Text style={styles.addBtnText}>+ Add</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🚗</Text>
            <Text style={styles.emptyText}>No vehicles added yet.</Text>
            <TouchableOpacity style={styles.addBtnLarge} onPress={() => setModalVisible(true)}>
              <Text style={styles.addBtnLargeText}>Add Your First Vehicle</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add Vehicle Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Vehicle</Text>
              <TouchableOpacity onPress={() => { setModalVisible(false); setForm(emptyForm); }}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {[
                { key: 'vehicleNumber', label: 'Vehicle Number *', placeholder: 'e.g. MH12AB1234', autoCapitalize: 'characters' },
                { key: 'brand', label: 'Brand *', placeholder: 'e.g. Honda, Toyota' },
                { key: 'model', label: 'Model *', placeholder: 'e.g. City, Innova' },
                { key: 'color', label: 'Color *', placeholder: 'e.g. White, Black' },
                { key: 'year', label: 'Year', placeholder: 'e.g. 2022', keyboardType: 'numeric' },
              ].map(field => (
                <View key={field.key}>
                  <Text style={styles.label}>{field.label}</Text>
                  <TextInput
                    style={styles.input}
                    value={form[field.key]}
                    onChangeText={v => update(field.key, v)}
                    placeholder={field.placeholder}
                    placeholderTextColor="#444"
                    keyboardType={field.keyboardType || 'default'}
                    autoCapitalize={field.autoCapitalize || 'words'}
                  />
                </View>
              ))}
              <Text style={styles.sectionLabel}>Emergency Contact (Optional)</Text>
              {[
                { key: 'name', label: 'Name', placeholder: 'Contact name' },
                { key: 'phone', label: 'Phone', placeholder: 'Contact phone', keyboardType: 'phone-pad' },
                { key: 'relation', label: 'Relation', placeholder: 'e.g. Spouse, Parent' },
              ].map(field => (
                <View key={field.key}>
                  <Text style={styles.label}>{field.label}</Text>
                  <TextInput
                    style={styles.input}
                    value={form.emergencyContact[field.key]}
                    onChangeText={v => updateEmergency(field.key, v)}
                    placeholder={field.placeholder}
                    placeholderTextColor="#444"
                    keyboardType={field.keyboardType || 'default'}
                  />
                </View>
              ))}
              <TouchableOpacity
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleAdd}
                disabled={saving}
              >
                {saving ? <ActivityIndicator color="#000" /> : <Text style={styles.saveBtnText}>Add Vehicle</Text>}
              </TouchableOpacity>
              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG },
  list: { padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: GOLD },
  addBtn: { backgroundColor: GOLD, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  addBtnText: { color: '#000', fontWeight: 'bold', fontSize: 14 },
  card: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 14, borderWidth: 1, borderColor: '#2a2a2a' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  vehicleNumber: { color: GOLD, fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  tagLinked: { backgroundColor: '#0a2e17', borderWidth: 1, borderColor: '#4ade80', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tagLinkedText: { color: '#4ade80', fontSize: 11, fontWeight: '600' },
  vehicleName: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 10 },
  detailsRow: { flexDirection: 'row', gap: 16, marginBottom: 10 },
  detail: { color: '#888', fontSize: 13 },
  emergencyRow: { flexDirection: 'row', backgroundColor: '#1e0a0a', borderRadius: 8, padding: 10, marginBottom: 12, flexWrap: 'wrap' },
  emergencyLabel: { color: '#f87171', fontSize: 12, fontWeight: '600' },
  emergencyVal: { color: '#ccc', fontSize: 12 },
  deleteBtn: { alignSelf: 'flex-end', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#f87171' },
  deleteBtnText: { color: '#f87171', fontSize: 12, fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#555', fontSize: 16, marginBottom: 20 },
  addBtnLarge: { backgroundColor: GOLD, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  addBtnLargeText: { color: '#000', fontWeight: 'bold' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#111', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  modalClose: { color: '#666', fontSize: 20, padding: 4 },
  sectionLabel: { color: GOLD, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginTop: 8, marginBottom: 12 },
  label: { color: '#888', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  input: { backgroundColor: '#1a1a1a', color: '#fff', borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 14, borderWidth: 1, borderColor: '#2a2a2a' },
  saveBtn: { backgroundColor: GOLD, borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 6 },
  saveBtnText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
});