import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation } from '@react-navigation/native';

const GOLD = '#FFD700';
const BG = '#0a0a0a';

export default function QRScreen() {
  const navigation = useNavigation();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [torch, setTorch] = useState(false);

  useEffect(() => { if (!permission?.granted) requestPermission(); }, []);

  const handleBarCodeScanned = ({ data }) => {
    if (scanned) return;
    setScanned(true);

    // Detect ParkLink URLs
    const activationMatch = data.match(/parklink\.app\/a\/([a-zA-Z0-9_-]+)/);
    const publicMatch = data.match(/parklink\.app\/t\/([a-zA-Z0-9_-]+)/);

    if (activationMatch) {
      const slug = activationMatch[1];
      Alert.alert('Activate Tag', `Activation QR detected.\n\nSlug: ${slug}`, [
        { text: 'Cancel', onPress: () => setScanned(false), style: 'cancel' },
        { text: 'Activate Now', onPress: () => navigation.navigate('ActivateTag', { qrSlug: slug }) }
      ]);
    } else if (publicMatch) {
      const slug = publicMatch[1];
      Alert.alert('ParkLink Tag', `Vehicle QR detected.\n\nSlug: ${slug}`, [
        { text: 'Cancel', onPress: () => setScanned(false), style: 'cancel' },
        { text: 'View Vehicle', onPress: () => navigation.navigate('PublicVehicle', { slug }) }
      ]);
    } else {
      Alert.alert('QR Scanned', `Not a ParkLink QR.\n\nData: ${data.slice(0, 80)}`, [
        { text: 'Scan Again', onPress: () => setScanned(false) }
      ]);
    }
  };

  if (!permission) return (
    <View style={styles.center}><ActivityIndicator color={GOLD} /></View>
  );

  if (!permission.granted) return (
    <View style={styles.center}>
      <Text style={styles.permText}>Camera permission is required to scan QR codes.</Text>
      <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
        <Text style={styles.permBtnText}>Grant Permission</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={torch}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.topOverlay} />
        <View style={styles.middleRow}>
          <View style={styles.sideOverlay} />
          <View style={styles.scanBox}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <View style={styles.sideOverlay} />
        </View>
        <View style={styles.bottomOverlay}>
          <Text style={styles.scanHint}>
            {scanned ? '✅ QR Detected!' : 'Point camera at a ParkLink QR code'}
          </Text>
          <View style={styles.controls}>
            <TouchableOpacity style={styles.controlBtn} onPress={() => setTorch(t => !t)}>
              <Text style={styles.controlText}>{torch ? '🔦 On' : '🔦 Off'}</Text>
            </TouchableOpacity>
            {scanned && (
              <TouchableOpacity style={[styles.controlBtn, styles.rescanBtn]} onPress={() => setScanned(false)}>
                <Text style={styles.rescanText}>Scan Again</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const SCAN_BOX = 260;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: BG, padding: 30 },
  permText: { color: '#ccc', fontSize: 16, textAlign: 'center', marginBottom: 20 },
  permBtn: { backgroundColor: GOLD, borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  permBtnText: { color: '#000', fontWeight: 'bold' },
  overlay: { flex: 1 },
  topOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' },
  middleRow: { flexDirection: 'row', height: SCAN_BOX },
  sideOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' },
  scanBox: { width: SCAN_BOX, height: SCAN_BOX, position: 'relative' },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: GOLD, borderWidth: 3 },
  cornerTL: { top: 0, left: 0, borderBottomWidth: 0, borderRightWidth: 0 },
  cornerTR: { top: 0, right: 0, borderBottomWidth: 0, borderLeftWidth: 0 },
  cornerBL: { bottom: 0, left: 0, borderTopWidth: 0, borderRightWidth: 0 },
  cornerBR: { bottom: 0, right: 0, borderTopWidth: 0, borderLeftWidth: 0 },
  bottomOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', paddingTop: 30 },
  scanHint: { color: '#fff', fontSize: 15, textAlign: 'center', marginBottom: 20 },
  controls: { flexDirection: 'row', gap: 12 },
  controlBtn: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  controlText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  rescanBtn: { backgroundColor: GOLD },
  rescanText: { color: '#000', fontWeight: 'bold', fontSize: 14 },
});