import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Modal } from 'react-native';
import { Camera, CheckCircle } from 'lucide-react-native';
import { getPickTasks, completePickTask } from '../api/client';

const PickingScreen = ({ navigation }) => {
    const [tasks, setTasks] = useState([]);
    const [activeTask, setActiveTask] = useState(null);
    const [isScannerOpen, setScannerOpen] = useState(false);

    useEffect(() => {
        // Mock Data if API fails in emulator
        setTasks([
            { _id: '1', orderId: 'ORD-101', sku: 'SKU-ABC', qty: 2, location: 'A-01-02' },
            { _id: '2', orderId: 'ORD-102', sku: 'SKU-XYZ', qty: 1, location: 'B-05-01' },
        ]);
    }, []);

    const handleScan = () => {
        // Simulate successful scan
        Alert.alert('Scanner', `Scanned ${activeTask.sku}!`, [
            { text: 'Confirm', onPress: () => confirmPick() }
        ]);
        setScannerOpen(false);
    };

    const confirmPick = async () => {
        // API Call
        // await completePickTask(activeTask._id);

        // UI Update
        setTasks(tasks.filter(t => t._id !== activeTask._id));
        setActiveTask(null);
        Alert.alert('Success', 'Item Picked');
    };

    const renderItem = ({ item }) => (
        <View style={styles.taskCard}>
            <View>
                <Text style={styles.sku}>{item.sku}</Text>
                <Text style={styles.loc}>Loc: {item.location}</Text>
                <Text style={styles.qty}>Qty: {item.qty}</Text>
            </View>
            <TouchableOpacity
                style={styles.scanBtn}
                onPress={() => { setActiveTask(item); setScannerOpen(true); }}
            >
                <Camera color="white" size={20} />
                <Text style={styles.scanText}>Scan</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Pick List</Text>
            <FlatList
                data={tasks}
                keyExtractor={item => item._id}
                renderItem={renderItem}
                contentContainerStyle={{ padding: 20 }}
                ListEmptyComponent={<Text style={styles.empty}>All caught up! No tasks.</Text>}
            />

            {/* Mock Camera Modal */}
            <Modal visible={isScannerOpen} animationType="slide">
                <View style={styles.cameraContainer}>
                    <Text style={styles.cameraOverlay}>Simulated Camera View</Text>
                    <Text style={styles.cameraInstr}>Point at Barcode: {activeTask?.sku}</Text>

                    <TouchableOpacity style={styles.captureBtn} onPress={handleScan}>
                        <View style={styles.captureInner} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.closeBtn} onPress={() => setScannerOpen(false)}>
                        <Text style={{ color: 'white' }}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    header: { fontSize: 20, fontWeight: 'bold', padding: 20, backgroundColor: 'white', elevation: 2 },
    taskCard: { backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
    sku: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
    loc: { color: '#64748b' },
    qty: { color: '#2563eb', fontWeight: 'bold', marginTop: 5 },
    scanBtn: { backgroundColor: '#2563eb', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 5, flexDirection: 'row', alignItems: 'center' },
    scanText: { color: 'white', marginLeft: 5, fontWeight: 'bold' },
    empty: { textAlign: 'center', marginTop: 50, color: '#94a3b8' },

    // Camera Mock
    cameraContainer: { flex: 1, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' },
    cameraOverlay: { color: 'white', marginBottom: 20 },
    cameraInstr: { color: '#fbbf24', fontSize: 18, fontWeight: 'bold', marginBottom: 50 },
    captureBtn: { width: 70, height: 70, borderRadius: 35, borderWidth: 5, borderColor: 'white', justifyContent: 'center', alignItems: 'center' },
    captureInner: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'red' },
    closeBtn: { marginTop: 40, padding: 10 }
});

export default PickingScreen;
