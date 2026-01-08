import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Package, Truck, LogOut } from 'lucide-react-native';

const DashboardScreen = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Hello, Worker</Text>
                <TouchableOpacity onPress={() => navigation.replace('Login')}>
                    <LogOut size={24} color="white" />
                </TouchableOpacity>
            </View>

            <View style={styles.grid}>
                <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Picking')}>
                    <View style={[styles.iconBg, { backgroundColor: '#dbeafe' }]}>
                        <Package size={32} color="#2563eb" />
                    </View>
                    <Text style={styles.cardTitle}>Picking</Text>
                    <Text style={styles.cardSub}>5 Tasks Pending</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.card}>
                    <View style={[styles.iconBg, { backgroundColor: '#dcfce7' }]}>
                        <Truck size={32} color="#16a34a" />
                    </View>
                    <Text style={styles.cardTitle}>Putaway</Text>
                    <Text style={styles.cardSub}>Inbound: 12 Items</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f1f5f9' },
    header: { backgroundColor: '#1e293b', padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { color: 'white', fontSize: 24, fontWeight: 'bold' },
    grid: { padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
    card: { backgroundColor: 'white', width: '47%', padding: 20, borderRadius: 10, alignItems: 'center', elevation: 2 },
    iconBg: { padding: 15, borderRadius: 50, marginBottom: 10 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#334155' },
    cardSub: { fontSize: 12, color: '#94a3b8', marginTop: 5 }
});

export default DashboardScreen;
