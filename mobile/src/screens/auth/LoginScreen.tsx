import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Platform } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { storage } from '../../services/storage.service';
import { authService } from '../../services/api/auth.service';

export const LoginScreen: React.FC<any> = ({ navigation }) => {
  const [pin, setPin] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const shakeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => { tryBiometric(); }, []);

  useEffect(() => {
    if (lockTimer > 0) {
      const timer = setTimeout(() => setLockTimer(lockTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (isLocked && lockTimer === 0) {
      setIsLocked(false);
    }
  }, [lockTimer, isLocked]);

  const tryBiometric = async () => {
    if (Platform.OS === 'web') return;
    try {
      const biometricEnabled = await storage.getItem('biometricEnabled');
      if (biometricEnabled !== 'true') return;
      const LocalAuthentication = require('expo-local-authentication');
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Phantom Pay',
        cancelLabel: 'Use PIN',
      });
      if (result.success) {
        await loginToBackend();
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      }
    } catch {}
  };

  const loginToBackend = async () => {
    try {
      const deviceId = await storage.getItem('deviceId');
      if (deviceId) {
        const storedPin = await storage.getItem('loginPin');
        await authService.login({ deviceId, pin: storedPin || '' });
      }
    } catch {
      // Backend might be offline — continue anyway
      console.log('Backend login failed, continuing with local auth');
    }
  };

  const shakeAnimation = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const handleDigit = async (digit: string) => {
    if (isLocked || isLoading) return;
    const newPin = pin + digit;
    setPin(newPin);

    if (newPin.length === 6) {
      setIsLoading(true);
      const storedPin = await storage.getItem('loginPin');

      if (newPin === storedPin) {
        setFailedAttempts(0);
        // Login to backend for JWT token
        await loginToBackend();
        setIsLoading(false);
        navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
      } else {
        const attempts = failedAttempts + 1;
        setFailedAttempts(attempts);
        shakeAnimation();
        setPin('');
        setIsLoading(false);
        if (attempts >= 5) {
          setIsLocked(true);
          setLockTimer(300);
          setFailedAttempts(0);
        }
      }
    }
  };

  const handleDelete = () => { setPin(pin.slice(0, -1)); };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🔮</Text>
        <Text style={typography.h2}>Welcome Back</Text>
        {isLoading ? (
          <Text style={styles.loadingText}>Authenticating...</Text>
        ) : isLocked ? (
          <Text style={styles.lockedText}>
            Locked. Try in {Math.floor(lockTimer / 60)}:{(lockTimer % 60).toString().padStart(2, '0')}
          </Text>
        ) : (
          <Text style={typography.bodySmall}>Enter your PIN</Text>
        )}
      </View>

      <Animated.View style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled, failedAttempts > 0 && i < pin.length && styles.dotError]} />
        ))}
      </Animated.View>

      {failedAttempts > 0 && !isLocked && (
        <Text style={styles.errorText}>Incorrect PIN ({5 - failedAttempts} left)</Text>
      )}

      <View style={styles.numpad}>
        {[['1','2','3'],['4','5','6'],['7','8','9'],['👆','0','⌫']].map((row, ri) => (
          <View key={ri} style={styles.numpadRow}>
            {row.map((digit, di) => (
              <View key={di} style={styles.keyWrapper}>
                <Text
                  style={[styles.key, (isLocked || isLoading) && styles.keyDisabled]}
                  onPress={() => {
                    if (digit === '⌫') handleDelete();
                    else if (digit === '👆') tryBiometric();
                    else handleDigit(digit);
                  }}
                >{digit}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <Text style={styles.forgotText} onPress={() => navigation.navigate('PinRecovery')}>
        Forgot PIN? Recover with phrase
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: spacing.screenPadding },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  logo: { fontSize: 60, marginBottom: spacing.md },
  lockedText: { color: colors.error, fontSize: 14, marginTop: spacing.sm },
  loadingText: { color: colors.primary, fontSize: 14, marginTop: spacing.sm },
  dotsRow: { flexDirection: 'row', marginBottom: spacing.lg, gap: spacing.md },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.primary },
  dotFilled: { backgroundColor: colors.primary },
  dotError: { borderColor: colors.error, backgroundColor: colors.error },
  errorText: { color: colors.error, fontSize: 13, marginBottom: spacing.md },
  numpad: { marginTop: spacing.md },
  numpadRow: { flexDirection: 'row', justifyContent: 'center' },
  keyWrapper: { width: 80, height: 65, alignItems: 'center', justifyContent: 'center' },
  key: { fontSize: 28, color: colors.textPrimary, fontWeight: '600', width: 65, height: 65, textAlign: 'center', lineHeight: 65, borderRadius: 33 },
  keyDisabled: { opacity: 0.3 },
  forgotText: { color: colors.primary, fontSize: 14, marginTop: spacing.xl, fontWeight: '500' },
});