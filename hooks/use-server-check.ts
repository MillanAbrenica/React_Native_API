import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';
import api from '../api/axiosConfig';


export function useServerCheck(onReconnect?: () => void) {
    const [serverOnline, setServerOnline] = useState(true);
    const serverOnlineRef = useRef(true);
    const onReconnectRef = useRef(onReconnect);
    onReconnectRef.current = onReconnect;

    const checkServer = async () => {
        try {
            await api.get('/api/test', { silent: true } as any);
            if (!serverOnlineRef.current) {
                serverOnlineRef.current = true;
                setServerOnline(true);
                onReconnectRef.current?.();
            }
        } catch {
            if (serverOnlineRef.current) {
                serverOnlineRef.current = false;
                setServerOnline(false);
                Alert.alert(
                    'Server Disconnected',
                    'The server has been closed or is unreachable. Please start the server again.'
                );
            }
        }
    };

    useFocusEffect(
        useCallback(() => {
            checkServer();
            const interval = setInterval(checkServer, 3000);
            return () => clearInterval(interval);
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [])
    );

    return serverOnline;
}
