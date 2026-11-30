import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Button } from '../../components/common/Button';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { useNFC } from '../../hooks/useNFC';

export const NFCHomeScreen: React.FC<any> = ({ navigation }) => {
  const { initializeNFC, isSupported, status } = useNFC();

  useEffect(() => {
    initializeNFC();
  }, []);

  return (
    <View style={styles.container}>
      <Header title="NFC Payment" subtitle="Tap phones to pay" />

      <View style={styles.content}>
        <Text style={styles.icon}>📡</Text>
        <Text style={typography.h2}>Tap to Pay</Text>
        <Text style={[typography.bodySmall, styles.desc]}>
          The fastest, most private way to send money.
          Just tap phones together.
        </Text>

        {/* NFC Status */}
        <Card style={styles.statusCard}>
          <View style={styles.statusRow}>
            <Text style={styles.statusIcon}>
              {Platform.OS === 'web' ? '🌐' : isSupported ? '✅' : '❌'}
            </Text>
            <View>
              <Text style={typography.body}>
                {Platform.OS === 'web'
                  ? 'Web Mode (Simulated)'
                  : isSupported
                  ? 'NFC Hardware Ready'
                  : 'NFC Not Available'
                }
              </Text>
              <Text style={typography.caption}>
                {Platform.OS === 'web'
                  ? 'Real NFC works on phone only'
                  : isSupported
                  ? 'Hold phones back-to-back to pay'
                  : 'This device does not support NFC'
                }
              </Text>
            </View>
          </View>
        </Card>

        {/* Security Info */}
        <Card style={styles.securityCard}>
          <Text style={styles.securityTitle}>🔒 NFC Security Layers</Text>
          <Text style={styles.securityItem}>✅ ECDH key exchange (ephemeral keys)</Text>
          <Text style={styles.securityItem}>✅ AES-256 encrypted payload</Text>
          <Text style={styles.securityItem}>✅ Distance bounding (anti-relay)</Text>
          <Text style={styles.securityItem}>✅ Zero-knowledge proof attached</Text>
          <Text style={styles.securityItem}>✅ One-time stealth address</Text>
        </Card>

        <View style={styles.buttons}>
          <Button
            title="Send Money"
            onPress={() => navigation.navigate('NFCSend')}
            size="large"
            style={styles.button}
          />
          <Button
            title="Receive Money"
            onPress={() => navigation.navigate('NFCReceive')}
            variant="outline"
            size="large"
            style={styles.button}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: spacing.screenPadding,
  },
  icon: { fontSize: 80, marginBottom: spacing.lg },
  desc: { textAlign: 'center', marginTop: spacing.md, marginBottom: spacing.lg },
  statusCard: { width: '100%', marginBottom: spacing.md },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  statusIcon: { fontSize: 24, marginRight: spacing.md },
  securityCard: {
    width: '100%', marginBottom: spacing.xl,
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  securityTitle: {
    color: colors.primaryLight, fontSize: 14,
    fontWeight: '600', marginBottom: spacing.sm,
  },
  securityItem: {
    color: colors.textSecondary, fontSize: 12,
    marginBottom: 4,
  },
  buttons: { width: '100%' },
  button: { marginBottom: spacing.md },
});