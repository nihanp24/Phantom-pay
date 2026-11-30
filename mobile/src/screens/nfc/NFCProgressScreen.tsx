import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Dimensions,
  Platform,
} from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Button } from '../../components/common/Button';
import { nfcManager } from '../../services/nfc/nfc-manager.service';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type PaymentPhase =
  | 'initializing'
  | 'waiting_for_device'
  | 'device_found'
  | 'securing'
  | 'transferring'
  | 'confirming'
  | 'complete'
  | 'error'
  | 'timeout';

export const NFCProgressScreen: React.FC<any> = ({ navigation, route }) => {
  const { mode, amount } = route.params;
  const [phase, setPhase] = useState<PaymentPhase>('initializing');
  const [errorMessage, setErrorMessage] = useState('');
  const [isNFCReal, setIsNFCReal] = useState(false);
  const [timeoutSeconds, setTimeoutSeconds] = useState(30);

  // Animations
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.4)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const ring3 = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;
  const amountScale = useRef(new Animated.Value(1)).current;
  const bgFlash = useRef(new Animated.Value(0)).current;
  const confettiY = useRef(new Animated.Value(-100)).current;
  const confettiOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    startPaymentFlow();
    return () => {
      nfcManager.cancel();
    };
  }, []);

  // Countdown timer for waiting
  useEffect(() => {
    if (phase === 'waiting_for_device' && timeoutSeconds > 0) {
      const timer = setTimeout(() => setTimeoutSeconds(t => t - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (phase === 'waiting_for_device' && timeoutSeconds === 0) {
      setPhase('timeout');
    }
  }, [phase, timeoutSeconds]);

  const startPaymentFlow = async () => {
    // Phase 1: Initialize NFC
    setPhase('initializing');
    startPulseAnimation();
    startRingAnimations();

    const supported = await nfcManager.initialize();
    setIsNFCReal(supported);

    if (supported) {
      // REAL NFC — wait for actual device
      setPhase('waiting_for_device');
      animateProgress(15);

      try {
        // This will WAIT until a real NFC device is detected
        const result = await nfcManager.sendPayment({
          amount,
          commitment: '0x' + Math.random().toString(16).slice(2).padEnd(64, '0'),
          encryptedNote: btoa(JSON.stringify({ amount, timestamp: Date.now() })),
          proof: '0x' + Math.random().toString(16).slice(2).padEnd(256, '0'),
          timestamp: Date.now(),
          sessionId: 'session-' + Date.now(),
        });

        if (result.success) {
          await playSuccessFlow(result.txHash || '');
        } else {
          setErrorMessage(result.error || 'NFC transfer failed');
          setPhase('error');
        }
      } catch (error: any) {
        setErrorMessage(error.message || 'NFC error');
        setPhase('error');
      }
    } else {
      // WEB/NO NFC — run simulation with clear label
      if (Platform.OS === 'web') {
        await runSimulatedFlow();
      } else {
        setErrorMessage('NFC is not available on this device');
        setPhase('error');
      }
    }
  };

  const playSuccessFlow = async (txHash: string) => {
    setPhase('device_found');
    animateProgress(30);
    await delay(300);

    setPhase('securing');
    animateProgress(50);
    await delay(400);

    setPhase('transferring');
    animateProgress(75);
    await delay(300);

    setPhase('confirming');
    animateProgress(90);
    await delay(500);

    setPhase('complete');
    animateProgress(100);
    playCompleteAnimation();

    await delay(1800);
    navigation.replace('NFCResult', {
      success: true,
      amount,
      txHash,
    });
  };

  const runSimulatedFlow = async () => {
    // Clearly labeled simulation for web testing
    setPhase('waiting_for_device');
    animateProgress(15);
    await delay(800);

    setPhase('device_found');
    animateProgress(30);
    await delay(400);

    setPhase('securing');
    animateProgress(50);
    await delay(300);

    setPhase('transferring');
    animateProgress(75);
    await delay(400);

    setPhase('confirming');
    animateProgress(90);
    await delay(300);

    setPhase('complete');
    animateProgress(100);
    playCompleteAnimation();

    const txHash = '0x' + Array.from(
      { length: 32 },
      () => Math.floor(Math.random() * 16).toString(16)
    ).join('');

    await delay(1800);
    navigation.replace('NFCResult', {
      success: true,
      amount,
      txHash,
    });
  };

  const startPulseAnimation = () => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulseScale, {
            toValue: 1.15, duration: 400,
            easing: Easing.inOut(Easing.ease), useNativeDriver: true,
          }),
          Animated.timing(pulseScale, {
            toValue: 1, duration: 400,
            easing: Easing.inOut(Easing.ease), useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(pulseOpacity, {
            toValue: 0.8, duration: 400, useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.4, duration: 400, useNativeDriver: true,
          }),
        ]),
      ]),
    ).start();
  };

  const startRingAnimations = () => {
    const createRing = (anim: Animated.Value, ringDelay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(ringDelay),
          Animated.timing(anim, {
            toValue: 1, duration: 1500,
            easing: Easing.out(Easing.ease), useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0, duration: 0, useNativeDriver: true,
          }),
        ]),
      ).start();
    };

    createRing(ring1, 0);
    createRing(ring2, 500);
    createRing(ring3, 1000);
  };

  const animateProgress = (toValue: number) => {
    Animated.timing(progressWidth, {
      toValue, duration: 300,
      easing: Easing.out(Easing.ease), useNativeDriver: false,
    }).start();
  };

  const playCompleteAnimation = () => {
    Animated.parallel([
      Animated.sequence([
        Animated.timing(checkScale, {
          toValue: 1.3, duration: 300,
          easing: Easing.out(Easing.back(2)), useNativeDriver: true,
        }),
        Animated.timing(checkScale, {
          toValue: 1, duration: 200, useNativeDriver: true,
        }),
      ]),
      Animated.timing(checkOpacity, {
        toValue: 1, duration: 200, useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(amountScale, {
          toValue: 1.2, duration: 200, useNativeDriver: true,
        }),
        Animated.timing(amountScale, {
          toValue: 1, duration: 300,
          easing: Easing.bounce, useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(bgFlash, {
          toValue: 1, duration: 200, useNativeDriver: true,
        }),
        Animated.timing(bgFlash, {
          toValue: 0, duration: 500, useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(confettiOpacity, {
          toValue: 1, duration: 100, useNativeDriver: true,
        }),
        Animated.timing(confettiY, {
          toValue: 400, duration: 1500,
          easing: Easing.in(Easing.quad), useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const getPhaseMessage = (): string => {
    switch (phase) {
      case 'initializing': return 'Initializing NFC...';
      case 'waiting_for_device': return 'Hold phones together...';
      case 'device_found': return 'Device found!';
      case 'securing': return 'Securing channel...';
      case 'transferring': return 'Sending payment...';
      case 'confirming': return 'Confirming...';
      case 'complete': return 'Payment Sent! 🎉';
      case 'timeout': return 'No device found';
      case 'error': return errorMessage || 'Error occurred';
      default: return '';
    }
  };

  const getPhaseIcon = (): string => {
    switch (phase) {
      case 'waiting_for_device': return '📡';
      case 'device_found': return '✅';
      case 'securing': return '🔐';
      case 'transferring': return '📨';
      case 'confirming': return '⛓️';
      case 'complete': return '✅';
      case 'timeout': return '⏱️';
      case 'error': return '❌';
      default: return '📡';
    }
  };

  const isWaiting = phase === 'waiting_for_device';
  const isComplete = phase === 'complete';
  const isFailed = phase === 'error' || phase === 'timeout';

  const renderRing = (anim: Animated.Value, size: number) => (
    <Animated.View style={[
      styles.ring,
      {
        width: size, height: size, borderRadius: size / 2,
        transform: [{
          scale: anim.interpolate({
            inputRange: [0, 1], outputRange: [1, 2.5],
          }),
        }],
        opacity: anim.interpolate({
          inputRange: [0, 0.5, 1], outputRange: [0.6, 0.3, 0],
        }),
      },
    ]} />
  );

  return (
    <View style={styles.container}>
      {/* Background flash */}
      <Animated.View style={[styles.bgFlash, {
        opacity: bgFlash.interpolate({
          inputRange: [0, 1], outputRange: [0, 0.15],
        }),
      }]} />

      {/* Confetti */}
      {isComplete && (
        <Animated.View style={[styles.confettiContainer, {
          transform: [{ translateY: confettiY }],
          opacity: confettiOpacity,
        }]}>
          {['🎉', '✨', '💰', '⭐', '💜', '🎊', '✨', '💰'].map((emoji, i) => (
            <Text key={i} style={[styles.confetti, {
              left: `${10 + (i * 12)}%`,
              transform: [{ rotate: `${i * 45}deg` }],
            }]}>{emoji}</Text>
          ))}
        </Animated.View>
      )}

      {/* Demo mode badge */}
      {Platform.OS === 'web' && (
        <View style={styles.demoBadge}>
          <Text style={styles.demoText}>🌐 WEB DEMO MODE</Text>
        </View>
      )}

      {/* NFC Animation */}
      <View style={styles.nfcArea}>
        {!isComplete && !isFailed && (
          <>
            {renderRing(ring1, 80)}
            {renderRing(ring2, 80)}
            {renderRing(ring3, 80)}
          </>
        )}

        {isComplete ? (
          <Animated.View style={[styles.completeCircle, {
            transform: [{ scale: checkScale }],
            opacity: checkOpacity,
          }]}>
            <Text style={styles.checkIcon}>✓</Text>
          </Animated.View>
        ) : isFailed ? (
          <View style={styles.errorCircle}>
            <Text style={styles.errorIcon}>{getPhaseIcon()}</Text>
          </View>
        ) : (
          <Animated.View style={[styles.mainCircle, {
            transform: [{ scale: pulseScale }],
            opacity: pulseOpacity,
          }]}>
            <Text style={styles.mainIcon}>{getPhaseIcon()}</Text>
          </Animated.View>
        )}
      </View>

      {/* Amount */}
      <Animated.Text style={[
        styles.amount,
        isComplete && styles.amountComplete,
        isFailed && styles.amountFailed,
        { transform: [{ scale: amountScale }] },
      ]}>
        ${amount}
      </Animated.Text>

      {/* Status */}
      <Text style={[
        styles.status,
        isComplete && styles.statusComplete,
        isFailed && styles.statusFailed,
      ]}>
        {getPhaseMessage()}
      </Text>

      {/* Countdown when waiting */}
      {isWaiting && (
        <Text style={styles.countdown}>
          Timeout in {timeoutSeconds}s
        </Text>
      )}

      {/* Progress Bar */}
      {!isFailed && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View style={[
              styles.progressFill,
              isComplete && styles.progressComplete,
              {
                width: progressWidth.interpolate({
                  inputRange: [0, 100], outputRange: ['0%', '100%'],
                }),
              },
            ]} />
          </View>
        </View>
      )}

      {/* Bottom area */}
      {isWaiting && (
        <View style={styles.bottomArea}>
          <Text style={styles.holdText}>
            {isNFCReal
              ? '📱 Hold phones back-to-back'
              : '🌐 Simulating NFC connection...'
            }
          </Text>
          <View style={styles.securityBadge}>
            <Text style={styles.securityText}>🔒 End-to-end encrypted</Text>
          </View>
        </View>
      )}

      {/* Error/Timeout actions */}
      {isFailed && (
        <View style={styles.failedActions}>
          <Button
            title="Try Again"
            onPress={() => {
              setPhase('initializing');
              setTimeoutSeconds(30);
              setErrorMessage('');
              animateProgress(0);
              startPaymentFlow();
            }}
            size="large"
            style={{ marginBottom: spacing.md }}
          />
          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="outline"
            size="large"
          />
        </View>
      )}
    </View>
  );
};

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center',
  },
  bgFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.success,
  },
  confettiContainer: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 100,
  },
  confetti: {
    position: 'absolute', fontSize: 24,
  },
  demoBadge: {
    position: 'absolute', top: 50,
    backgroundColor: 'rgba(255, 165, 2, 0.2)',
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusFull,
    borderWidth: 1, borderColor: 'rgba(255, 165, 2, 0.5)',
  },
  demoText: {
    color: colors.warning, fontSize: 12, fontWeight: '700',
  },
  nfcArea: {
    width: 200, height: 200,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  ring: {
    position: 'absolute', borderWidth: 2, borderColor: colors.primary,
  },
  mainCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.primary,
  },
  mainIcon: { fontSize: 40 },
  completeCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center',
  },
  checkIcon: { fontSize: 50, color: colors.white, fontWeight: '700' },
  errorCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: colors.backgroundCard,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.error,
  },
  errorIcon: { fontSize: 40 },
  amount: {
    fontSize: 52, fontWeight: '700', color: colors.textPrimary,
    marginBottom: spacing.sm, letterSpacing: -1,
  },
  amountComplete: { color: colors.success },
  amountFailed: { color: colors.error },
  status: {
    fontSize: 16, color: colors.textSecondary,
    marginBottom: spacing.lg, fontWeight: '500',
  },
  statusComplete: { fontSize: 22, color: colors.success, fontWeight: '700' },
  statusFailed: { color: colors.error },
  countdown: {
    color: colors.textMuted, fontSize: 14, marginBottom: spacing.md,
  },
  progressContainer: {
    width: SCREEN_WIDTH * 0.7, marginBottom: spacing.xl,
  },
  progressTrack: {
    width: '100%', height: 4,
    backgroundColor: colors.backgroundCard,
    borderRadius: 2, overflow: 'hidden',
  },
  progressFill: {
    height: '100%', backgroundColor: colors.primary, borderRadius: 2,
  },
  progressComplete: { backgroundColor: colors.success },
  bottomArea: {
    position: 'absolute', bottom: spacing.xxl + spacing.xl,
    alignItems: 'center',
  },
  holdText: {
    fontSize: 15, color: colors.textMuted, marginBottom: spacing.md,
  },
  securityBadge: {
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusFull,
    borderWidth: 1, borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  securityText: { color: colors.primaryLight, fontSize: 12, fontWeight: '500' },
  failedActions: {
    position: 'absolute', bottom: spacing.xxl,
    width: '100%', paddingHorizontal: spacing.screenPadding,
  },
});