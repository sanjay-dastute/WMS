import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { loginWorker } from '../api/client';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async () => {
        try {
            // Mock Login for demo if backend not reachable from emulator
            if (email === 'worker' && password === 'pass') {
                navigation.replace('Dashboard');
                return;
            }

            await loginWorker(email, password);
            navigation.replace('Dashboard');
        } catch (error) {
            Alert.alert('Login Failed', 'Invalid credentials or server unreachable');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>WMS Worker</Text>
            <View style={styles.card}>
                <Text style={styles.label}>Worker ID / Email</Text>
                <TextInput
                    style={styles.input}
                    placeholder="worker@wms.com"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                />

                <Text style={styles.label}>Password</Text>
                <TextInput
                    style={styles.input}
                    placeholder="••••••"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                <TouchableOpacity style={styles.button} onPress={handleLogin}>
                    <Text style={styles.buttonText}>Log In</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#1e293b', justifyContent: 'center', padding: 20 },
    title: { fontSize: 32, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 40 },
    card: { backgroundColor: 'white', padding: 20, borderRadius: 10 },
    label: { fontWeight: 'bold', marginBottom: 5, color: '#475569' },
    input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 5, padding: 10, marginBottom: 20 },
    button: { backgroundColor: '#2563eb', padding: 15, borderRadius: 5, alignItems: 'center' },
    buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});

export default LoginScreen;
