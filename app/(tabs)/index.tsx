import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../api/axiosConfig';
import { useServerCheck } from '../../hooks/use-server-check';

type User = {
    id: number;
    name: string;
    email: string;
};

export default function DashboardScreen() {
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchUsers = async () => {
        try {
            const response = await api.get('/api/users');
            if (response.data.success) {
                setUsers(response.data.users);
            }
        } catch {
            // network alert is already handled by the axios interceptor
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // refresh the list automatically once the server comes back
    const serverOnline = useServerCheck(fetchUsers);

    // refetch every time the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            fetchUsers();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchUsers();
    };

    const handleLogout = () => {
        Alert.alert('Log Out', 'Are you sure you want to log out?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Log Out',
                style: 'destructive',
                onPress: () => router.replace('/login'),
            },
        ]);
    };

    const renderRow = ({ item }: { item: User }) => {
        return (
            <View style={styles.row}>
                <Text style={[styles.cell, styles.cellId]}>{item.id}</Text>
                <Text style={[styles.cell, styles.cellName]}>{item.name}</Text>
                <Text style={[styles.cell, styles.cellEmail]}>{item.email}</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.welcome}>Welcome back ✨</Text>
                </View>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
            </View>

            {/* Total members */}
            <View style={styles.statsRow}>
                <View>
                    <Text style={styles.statsLabel}>Total Registered Members</Text>
                    <Text style={styles.statsCount}>{loading ? '...' : users.length}</Text>
                </View>
                <View style={[styles.liveBadge, !serverOnline && styles.offlineBadge]}>
                    <View style={[styles.liveDot, !serverOnline && styles.offlineDot]} />
                    <Text style={[styles.liveText, !serverOnline && styles.offlineText]}>
                        {serverOnline ? 'LIVE' : 'OFFLINE'}
                    </Text>
                </View>
            </View>

            {/* Directory table */}
            <Text style={styles.sectionTitle}>System Directory</Text>
            <View style={styles.table}>
                <View style={[styles.row, styles.headerRow]}>
                    <Text style={[styles.headerCell, styles.cellId]}>ID</Text>
                    <Text style={[styles.headerCell, styles.cellName]}>NAME</Text>
                    <Text style={[styles.headerCell, styles.cellEmail]}>EMAIL ADDRESS</Text>
                </View>
                {loading ? (
                    <ActivityIndicator style={styles.loader} color="#fff" />
                ) : (
                    <FlatList
                        data={users}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderRow}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
                        }
                        ListEmptyComponent={
                            <Text style={styles.emptyText}>No registered users yet.</Text>
                        }
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0d0d1a',
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 12,
    },
    welcome: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    logoutButton: {
        backgroundColor: '#ffe1e1',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    logoutText: {
        color: '#e0245e',
        fontWeight: '600',
        fontSize: 13,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 28,
    },
    statsLabel: {
        color: '#9a9ab0',
        fontSize: 13,
    },
    statsCount: {
        color: '#fff',
        fontSize: 34,
        fontWeight: '800',
        marginTop: 4,
    },
    liveBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2ecc71',
        borderRadius: 16,
        paddingHorizontal: 12,
        paddingVertical: 5,
    },
    liveDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        backgroundColor: '#2ecc71',
        marginRight: 6,
    },
    liveText: {
        color: '#2ecc71',
        fontSize: 12,
        fontWeight: '700',
    },
    offlineBadge: {
        borderColor: '#e74c3c',
    },
    offlineDot: {
        backgroundColor: '#e74c3c',
    },
    offlineText: {
        color: '#e74c3c',
    },
    sectionTitle: {
        color: '#9a9ab0',
        fontSize: 15,
        fontWeight: '600',
        marginTop: 28,
        marginBottom: 10,
    },
    table: {
        flex: 1,
        backgroundColor: '#141426',
        borderRadius: 12,
        overflow: 'hidden',
        marginBottom: 12,
    },
    headerRow: {
        backgroundColor: '#f5eef0',
    },
    headerCell: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3a3a3c',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: '#2a2a3d',
    },
    cell: {
        color: '#e5e5ef',
        fontSize: 13,
    },
    cellId: {
        width: 36,
    },
    cellName: {
        flex: 1,
    },
    cellEmail: {
        flex: 1.6,
        textAlign: 'right',
    },
    loader: {
        marginTop: 30,
    },
    emptyText: {
        color: '#9a9ab0',
        textAlign: 'center',
        marginTop: 30,
    },
});
