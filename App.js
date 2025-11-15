// Câu 1: Khởi tạo & cấu hình dự án
// App chính khởi tạo database và hiển thị ContactsScreen

import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';
import { initializeDatabase } from './db';
import ContactsScreen from './screens/ContactsScreen';

export default function App() {
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const setupDatabase = async () => {
            try {
                await initializeDatabase();
                setIsLoading(false);
            } catch (err) {
                console.error('Database initialization error:', err);
                setError(err.message);
                setIsLoading(false);
            }
        };

        setupDatabase();
    }, []);

    if (isLoading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Đang khởi tạo...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>Lỗi: {error}</Text>
            </View>
        );
    }

    return (
        <>
            <StatusBar style="auto" />
            <ContactsScreen />
        </>
    );
}

const styles = StyleSheet.create({
    centerContainer: {
        flex: 1,
        backgroundColor: '#f8fafc',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#64748b',
    },
    errorText: {
        fontSize: 16,
        color: '#ef4444',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
});
