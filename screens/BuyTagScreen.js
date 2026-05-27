import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { orderAPI } from '../services/api.service';
import { useAuth } from '../context/AuthContext';

const GOLD = '#FFD700';
const BG = '#0a0a0a';
const CARD = '#1a1a1a';

export default function BuyTagScreen({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: ''
  });

  const handleOrder = async () => {
    const required = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'pincode'];
    for (const field of required) {
      if (!form[field].trim()) return Alert.alert('Error', `Please fill ${field}.`);
    }
    setLoading(true);
    try {
      const res = await orderAPI.create({ shippingAddress: form, paymentMethod });
      Alert.alert('Order Placed! 🎉', `Order #${res.data.order._id.slice(-6).toUpperCase()} confirmed.`, [
        { text: 'View Orders', onPress: () => navigation.navigate('Orders') }
      ]);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Order failed.');
    } finally { setLoading(false); }
  };

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.productCard}>
        <Text style={styles.productEmoji}>🏷️</Text>
        <Text style={styles.productName}>ParkLink Smart QR Tag</Text>
        <Text style={styles.productDesc}>Premium car QR tag with instant notifications</Text>
        <Text style={styles.price}>₹499</Text>
        <Text style={styles.cod}>Free Delivery • Cash on Delivery Available</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Shipping Address</Text>
        {[
          { key: 'fullName', label: 'Full Name', placeholder: 'Enter full name' },
          { key: 'phone', label: 'Phone', placeholder: '10-digit mobile number', keyboardType: 'phone-pad' },
          { key: 'addressLine1', label: 'Address Line 1', placeholder: 'House No, Street, Area' },
          { key: 'addressLine2', label: 'Address Line 2 (Optional)', placeholder: 'Landmark, Colony' },
          { key: 'city', label: 'City', placeholder: 'City' },
          { key: 'state', label: 'State', placeholder: 'State' },
          { key: 'pincode', label: 'Pincode', placeholder: '6-digit pincode', keyboardType: 'numeric' },
        ].map(field => (
          <View key={field.key}>
            <Text style={styles.label}>{field.label}</Text>
            <TextInput
              style={styles.input}
              value={form[field.key]}
              onChangeText={v => update(field.key, v)}
              placeholder={field.placeholder}
              placeholderTextColor="#555"
              keyboardType={field.keyboardType || 'default'}
            />
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        {['cod', 'upi', 'online'].map(method => (
          <TouchableOpacity key={method} style={[styles.payOption, paymentMethod === method && styles.paySelected]} onPress={() => setPaymentMethod(method)}>
            <View style={[styles.radio, paymentMethod === method && styles.radioSelected]} />
            <Text style={styles.payText}>{method === 'cod' ? 'Cash on Delivery' : method === 'upi' ? 'UPI Payment' : 'Online Payment'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Product</Text><Text style={styles.summaryVal}>₹499</Text></View>
        <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Delivery</Text><Text style={[styles.summaryVal, { color: '#00C853' }]}>FREE</Text></View>
        <View style={[styles.summaryRow, styles.totalRow]}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalVal}>₹499</Text></View>
      </View>

      <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleOrder} disabled={loading}>
        {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.btnText}>Place Order — ₹499</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  content: { padding: 20 },
  productCard: { backgroundColor: '#1c1800', borderRadius: 16, padding: 24, marginBottom: 20, borderWidth: 1, borderColor: GOLD, alignItems: 'center' },
  productEmoji: { fontSize: 48, marginBottom: 8 },
  productName: { color: GOLD, fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  productDesc: { color: '#888', fontSize: 13, textAlign: 'center', marginBottom: 12 },
  price: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  cod: { color: '#666', fontSize: 12, marginTop: 4 },
  card: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  sectionTitle: { color: GOLD, fontWeight: '700', fontSize: 14, marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 },
  label: { color: '#aaa', fontSize: 12, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: '#111', color: '#fff', borderRadius: 10, padding: 13, fontSize: 15, marginBottom: 14, borderWidth: 1, borderColor: '#2a2a2a' },
  payOption: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#2a2a2a', marginBottom: 8 },
  paySelected: { borderColor: GOLD, backgroundColor: '#1c1800' },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#555', marginRight: 12 },
  radioSelected: { borderColor: GOLD, backgroundColor: GOLD },
  payText: { color: '#ccc', fontSize: 15 },
  summary: { backgroundColor: CARD, borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#2a2a2a' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#222' },
  totalRow: { borderBottomWidth: 0, paddingTop: 12 },
  summaryLabel: { color: '#666', fontSize: 14 },
  summaryVal: { color: '#ccc', fontSize: 14 },
  totalLabel: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  totalVal: { color: GOLD, fontWeight: 'bold', fontSize: 20 },
  btn: { backgroundColor: GOLD, borderRadius: 14, padding: 16, alignItems: 'center', marginBottom: 30 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },
});