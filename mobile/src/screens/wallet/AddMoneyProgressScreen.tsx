import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { colors, spacing, typography } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STEPS = [
  { message: 'Processing payment...', icon: '💳', delay: 300 },
  { message: 'Converting to crypto...', icon: '🔄', delay: 400 },
  { message: 'Entering privacy pool...', icon: '🛡️', delay: 300 },
  { message: 'Shielding funds...', icon: '🔒', delay: 400 },
];

export const AddMoneyProgressScreen: React.FC<any> = ({ navigation, route }) => {
  const { amount, method } = route.params;
  const [currentStep, setCurrentStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;
  const amountScale = useRef(new Animated.Value(1)).current;
  const bgFlash = useRef(new Animated.Value(0)).current;
  const statusOpacity = useRef(new Animated.Value(1)).current;
  const confettiY = useRef(new Animated.Value(-100)).current;
  const confettiOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Spin animation
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1500,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();

    // Run steps
    let totalDelay = 0;
    const timers: NodeJS.Timeout[] = [];

    STEPS.forEach((step, index) => {
      totalDelay += step.delay;

      const timer = setTimeout(() => {
        Animated.timing(statusOpacity, {
          toValue: 0,
          duration: 80,
          useNativeDriver: true,
        }).start(() => {
          setCurrentStep(index);
          Animated.timing(statusOpacity, {
            toValue: 1,
            duration: 80,
            useNativeDriver: true,
          }).start();
        });

        Animated.timing(progressWidth, {
          toValue: ((index + 1) / STEPS.length) * 100,
          duration: 200,
          easing: Easing.out(Easing.ease),
          useNativeDriver: false,
        }).start();
      }, totalDelay);

      timers.push(timer);
    });

    // Complete
    totalDelay += 300;
    const completeTimer = setTimeout(() => {
      playComplete();
    }, totalDelay);
    timers.push(completeTimer);

    return () => timers.forEach(clearTimeout);
  }, []);

  const playComplete = () => {
    setIsComplete(true);

    Animated.timing(progressWidth, {
      toValue: 100,
      duration: 200,
      useNativeDriver: false,
    }).start();

    Animated.parallel([
      Animated.sequence([
        Animated.timing(checkScale, {
          toValue: 1.3,
          duration: 300,
          easing: Easing.out(Easing.back(2)),
          useNativeDriver: true,
        }),
        Animated.timing(checkScale, {
          toValue: 1,
          duration: 200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(checkOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(amountScale, {
          toValue: 1.2,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(amountScale, {
          toValue: 1,
          duration: 300,
          easing: Easing.bounce,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(bgFlash, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(bgFlash, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(confettiOpacity, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(confettiY, {
          toValue: 400,
          duration: 1500,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    setTimeout(() => {
      navigation.replace('Dashboard');
    }, 1800);
  };

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Background flash */}
      <Animated.View style={[styles.bgFlash, {
        opacity: bgFlash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.15] }),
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

      {/* Icon */}
      {!isComplete ? (
        <Animated.Text style={[styles.spinner, { transform: [{ rotate: spin }] }]}>
          {STEPS[currentStep].icon}
        </Animated.Text>
      ) : (
        <Animated.View style={[styles.completeCircle, {
          transform: [{ scale: checkScale }],
          opacity: checkOpacity,
        }]}>
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>
      )}

      {/* Amount */}
      <Animated.Text style={[
        styles.amount,
        isComplete && styles.amountComplete,
        { transform: [{ scale: amountScale }] },
      ]}>
        ${amount}
      </Animated.Text>

      {/* Status */}
      {!isComplete ? (
        <Animated.Text style={[styles.status, { opacity: statusOpacity }]}>
          {STEPS[currentStep].message}
        </Animated.Text>
      ) : (
        <Animated.Text style={[styles.statusComplete, { opacity: checkOpacity }]}>
          Funds Added! 🎉
        </Animated.Text>
      )}

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[
            styles.progressFill,
            isComplete && styles.progressComplete,
            {
              width: progressWidth.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]} />
        </View>
      </View>

      {/* Steps */}
      {!isComplete && (
        <View style={styles.stepsContainer}>
          {STEPS.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[styles.stepDot, index <= currentStep && styles.stepDotDone]} />
              <Text style={[
                styles.stepText,
                index <= currentStep && styles.stepTextActive,
                index === currentStep && styles.stepTextCurrent,
              ]}>
                {step.icon} {step.message}
              </Text>
            </View>
          ))}
        </View>
      )}

      {!isComplete && (
        <View style={styles.bottomArea}>
          <View style={styles.securityBadge}>
            <Text style={styles.securityText}>🔒 Entering privacy pool</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.success,
  },
  confettiContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  confetti: {
    position: 'absolute',
    fontSize: 24,
  },
  spinner: {
    fontSize: 60,
    marginBottom: spacing.lg,
  },
  completeCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 25,
    elevation: 15,
  },
  checkIcon: {
    fontSize: 50,
    color: colors.white,
    fontWeight: '700',
  },
  amount: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    letterSpacing: -1,
  },
  amountComplete: {
    color: colors.success,
  },
  status: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    fontWeight: '500',
  },
  statusComplete: {
    fontSize: 22,
    color: colors.success,
    marginBottom: spacing.xl,
    fontWeight: '700',
  },
  progressContainer: {
    width: SCREEN_WIDTH * 0.7,
    marginBottom: spacing.xl,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: colors.backgroundCard,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressComplete: {
    backgroundColor: colors.success,
  },
  stepsContainer: {
    width: '80%',
    marginBottom: spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textMuted,
    marginRight: spacing.sm,
  },
  stepDotDone: {
    backgroundColor: colors.success,
  },
  stepText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  stepTextActive: {
    color: colors.textSecondary,
  },
  stepTextCurrent: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  bottomArea: {
    position: 'absolute',
    bottom: spacing.xxl + spacing.xl,
    alignItems: 'center',
  },
  securityBadge: {
    backgroundColor: 'rgba(108, 92, 231, 0.1)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusFull,
    borderWidth: 1,
    borderColor: 'rgba(108, 92, 231, 0.3)',
  },
  securityText: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: '500',
  },
});