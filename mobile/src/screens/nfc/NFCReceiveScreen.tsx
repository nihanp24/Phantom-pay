import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Platform } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { nfcManager } from '../../services/nfc/nfc-manager.service';

export const NFCReceiveScreen: React.FC<any> = ({ navigation }) => {
  const [status, setStatus] = useState<'initializing' | 'waiting' | 'received' | 'error'>('initializing');
  const [receivedAmount, setReceivedAmount] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isNFCReal, setIsNFCReal] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const checkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startReceiving();

    return () => {
      nfcManager.cancel();
    };
  }, []);

  useEffect(() => {
    if (status === 'waiting') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.4, duration: 1500,
            easing: Easing.inOut(Easing.ease), useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1, duration: 1500,
            easing: Easing.inOut(Easing.ease), useNativeDriver: true,
          }),
        ]),
      ).start();
    }
  }, [status]);

  const startReceiving = async () => {
    setStatus('initializing');

    const supported = await nfcManager.initialize();
    setIsNFCReal(supported);
    setStatus('waiting');

    // Start listening for NFC
    const result = await nfcManager.receivePayment((data) => {
      setReceivedAmount(data.amount);
      setStatus('received');

      // Bounce animation
      Animated.spring(checkScale, {
        toValue: 1, friction: 4, tension: 60, useNativeDriver: true,
      }).start();
    });

    if (!result.success && status !== 'received') {
      setErrorMessage(result.error || 'Failed to receive');
      setStatus('error');
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="Receive Payment"
        showBack
        onBack={() => { nfcManager.cancel(); navigation.goBack(); }}
      />

      {/* Demo badge */}
      {Platform.OS === 'web' && (
        <View style={styles.demoBadge}>
          <Text style={styles.demoText}>🌐 WEB DEMO MODE</Text>
        </View>
      )}

      <View style={styles.content}>
        {status === 'waiting' && (
          <>
            <View style={styles.nfcContainer}>
              <Animated.View style={[styles.pulseRing, {
                transform: [{ scale: pulseAnim }],
                opacity: pulseAnim.interpolate({
                  inputRange: [1, 1.4], outputRange: [0.3, 0],
                }),
              }]} />
              <View style={styles.iconCircle}>
                <Text style={styles.icon}>📲</Text>
              </View>
            </View>

            <Text style={typography.h2}>Ready to Receive</Text>
            <Text style={[typography.bodySmall, styles.desc]}>
              {isNFCReal
                ? 'Hold the sender\'s phone against yours'
                : 'Waiting for simulated payment...'
              }
            </Text>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {isNFCReal ? '📡 NFC Active — Listening...' : '🌐 Simulated NFC'}
              </Text>
            </View>
          </>
        )}

        {status === 'received' && (
          <>
            <Animated.View style={[styles.successCircle, {
              transform: [{ scale: checkScale }],
            }]}>
              <Text style={styles.checkIcon}>✓</Text>
            </Animated.View>

            <Text style={styles.receivedAmount}>${receivedAmount}</Text>
            <Text style={styles.receivedText}>Payment Received! 🎉</Text>

            <View style={styles.privacyBadge}>
              <Text style={styles.privacyText}>🔒 Zero-Knowledge Protected</Text>
            </View>
          </>
        )}

        {status === 'error' && (
          <>
            <View style={styles.errorCircle}>
              <Text style={styles.errorIcon}>❌</Text>
            </View>
            <Text style={typography.h3}>Failed to Receive</Text>
            <Text style={[typography.bodySmall, { marginTop: spacing.sm }]}>
              {errorMessage}
            </Text>
          </>
        )}
      </View>

      {/* Actions */}
      {(status === 'received' || status === 'error') && (
        <View style={styles.footer}>
          {status === 'error' && (
            <Button
              title="Try Again"
              onPress={() => { setStatus('initializing'); setErrorMessage(''); startReceiving(); }}
              size="large"
              style={{ marginBottom: spacing.md }}
            />
          )}
          <Button
            title="Done"
            onPress={() => navigation.navigate('Wallet', { screen: 'Dashboard' })}
            variant={status === 'error' ? 'outline' : 'primary'}
            size="large"
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  demoBadge: {
    alignSelf: 'center', backgroundColor: 'rgba(255, 165, 2, 0.2)',
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusFull,
    borderWidth: 1, borderColor: 'rgba(255, 165, 2, 0.5)',
  },
  demoText: { color: colors.warning, fontSize: 12, fontWeight: '700' },
  content: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: spacing.screenPadding,
  },
  nfcContainer: {
    width: 200, height: 200,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  pulseRing: {
    position: 'absolute', width: 200, height: 200,
    borderRadius: 100, backgroundColor: colors.success,
  },
  iconCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.success,
  },
  icon: { fontSize: 40 },
  desc: { textAlign: 'center', marginTop: spacing.md },
  badge: {
    marginTop: spacing.xl, backgroundColor: colors.backgroundCard,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: spacing.borderRadiusFull,
    borderWidth: 1, borderColor: colors.success,
  },
  badgeText: { color: colors.success, fontSize: 13 },
  successCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  checkIcon: { fontSize: 50, color: colors.white, fontWeight: '700' },
  receivedAmount: {
    fontSize: 48, fontWeight: '700', color: colors.success,
    marginBottom: spacing.sm,
  },
  receivedText: {
    fontSize: 22, fontWeight: '700', color: colors.success,
  },
  privacyBadge: {
    marginTop: spacing.xl, backgroundColor: 'rgba(0, 210, 160, 0.1)',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: spacing.borderRadiusFull,
    borderWidth: 1, borderColor: 'rgba(0, 210, 160, 0.3)',
  },
  privacyText: { color: colors.success, fontSize: 13, fontWeight: '600' },
  errorCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.error,
    marginBottom: spacing.lg,
  },
  errorIcon: { fontSize: 40 },
  footer: {
    padding: spacing.screenPadding, paddingBottom: spacing.xxl,
  },
});