import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';
import { authService } from '../../services/api/auth.service';

export const ConnectionStatus: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    checkConnection();
    // Check every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkConnection = async () => {
    try {
      const healthy = await authService.checkHealth();
      setIsConnected(healthy);
    } catch {
      setIsConnected(false);
    }
    setChecking(false);
  };

  if (checking) return null;

  return (
    <View style={[styles.container, isConnected ? styles.connected : styles.disconnected]}>
      <Text style={styles.dot}>{isConnected ? '🟢' : '🔴'}</Text>
      <Text style={styles.text}>
        {isConnected ? 'Backend Connected' : 'Backend Offline'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
  },
  connected: {
    backgroundColor: 'rgba(0, 210, 160, 0.1)',
  },
  disconnected: {
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
  },
  dot: {
    fontSize: 8,
    marginRight: spacing.xs,
  },
  text: {
    fontSize: 11,
    color: colors.textMuted,
  },
});