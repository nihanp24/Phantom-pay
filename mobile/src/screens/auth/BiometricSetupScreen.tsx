import React, { useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { storage } from '../../services/storage.service';

export const BiometricSetupScreen: React.FC<any> = ({ navigation, route }) => {
  const { loginPin, transferPin, recoveryPhrase } = route.params;
  const [isSettingUp, setIsSettingUp] = useState(false);

  const saveCredentials = async (biometric: boolean) => {
    await storage.setItem('loginPin', loginPin);
    await storage.setItem('transferPin', transferPin);
    await storage.setItem('recoveryPhrase', JSON.stringify(recoveryPhrase));
    await storage.setItem('biometricEnabled', biometric ? 'true' : 'false');
    await storage.setItem('isRegistered', 'true');
  };

  const enableBiometric = async () => {
    setIsSettingUp(true);

    if (Platform.OS === 'web') {
      // Biometric not available on web
      await saveCredentials(false);
      completeSetup();
      return;
    }

    try {
      const LocalAuthentication = require('expo-local-authentication');
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        await saveCredentials(false);
        completeSetup();
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Enable biometric login for Phantom Pay',
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        await saveCredentials(true);
        completeSetup();
      } else {
        setIsSettingUp(false);
      }
    } catch {
      await saveCredentials(false);
      completeSetup();
    }
  };

  const skipBiometric = async () => {
    await saveCredentials(false);
    completeSetup();
  };

  const completeSetup = () => {
    try {
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch {
      navigation.navigate('Main');
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Biometric Login"
        subtitle="Quick and secure access"
        showBack
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <Text style={styles.icon}>👆</Text>
        <Text style={[typography.h2, { textAlign: 'center' }]}>
          Enable Biometric Login?
        </Text>
        <Text style={[typography.bodySmall, styles.desc]}>
          Use your face or fingerprint to unlock the app instantly.
          Your PIN still works as a backup.
        </Text>
        <Card style={styles.benefitsCard}>
          <Text style={styles.benefitRow}>⚡ Instant unlock — no PIN typing</Text>
          <Text style={styles.benefitRow}>🔐 Hardware-level security</Text>
          <Text style={styles.benefitRow}>🛡️ Cannot be spoofed or copied</Text>
          <Text style={styles.benefitRow}>📵 Works offline</Text>
        </Card>
      </View>

      <View style={styles.footer}>
        <Button
          title="Enable Biometric Login"
          onPress={enableBiometric}
          size="large"
          loading={isSettingUp}
          style={{ marginBottom: spacing.md }}
        />
        <Button
          title="Skip for now"
          onPress={skipBiometric}
          variant="outline"
          size="large"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1, padding: spacing.screenPadding,
    alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 80, marginBottom: spacing.lg },
  desc: { textAlign: 'center', marginTop: spacing.md, marginBottom: spacing.xl },
  benefitsCard: { width: '100%' },
  benefitRow: { ...typography.body, marginBottom: spacing.sm },
  footer: { padding: spacing.screenPadding, paddingBottom: spacing.xxl },
});