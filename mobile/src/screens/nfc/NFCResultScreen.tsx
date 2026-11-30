import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Platform } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Button } from '../../components/common/Button';

export const NFCResultScreen: React.FC<any> = ({ navigation, route }) => {
  const { success, amount, txHash, error } = route.params;

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const badgeScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.sequence([
      // Icon bounces in
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
      // Content fades in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(badgeScale, {
          toValue: 1,
          friction: 5,
          tension: 80,
          delay: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      {/* Success glow */}
      {success && <View style={styles.glow} />}

      <View style={styles.content}>
        {/* Icon */}
        <Animated.View
          style={[
            styles.iconContainer,
            success ? styles.iconSuccess : styles.iconError,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <Text style={styles.icon}>{success ? '✓' : '✕'}</Text>
        </Animated.View>

        {/* Title */}
        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
          <Text style={[styles.title, !success && { color: colors.error }]}>
            {success ? 'Payment Sent!' : 'Payment Failed'}
          </Text>
        </Animated.View>

        {/* Amount */}
        {amount && (
          <Animated.Text
            style={[
              styles.amount,
              success ? { color: colors.success } : { color: colors.error },
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            ${amount}
          </Animated.Text>
        )}

        {/* Details */}
        {success && (
          <Animated.View style={[styles.details, { opacity: fadeAnim }]}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Transaction</Text>
              <Text style={styles.detailValue}>{txHash?.slice(0, 20)}...</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status</Text>
              <Text style={[styles.detailValue, { color: colors.success }]}>Confirmed ✓</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Fee</Text>
              <Text style={styles.detailValue}>$0.01</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Time</Text>
              <Text style={styles.detailValue}>~3 seconds</Text>
            </View>

            {/* Privacy badge */}
            <Animated.View style={[styles.privacyBadge, { transform: [{ scale: badgeScale }] }]}>
              <Text style={styles.privacyText}>🔒 Zero-Knowledge Protected</Text>
              <Text style={styles.privacySubtext}>
                This transaction is completely private and untraceable
              </Text>
            </Animated.View>
          </Animated.View>
        )}

        {error && (
          <Animated.Text style={[styles.errorText, { opacity: fadeAnim }]}>
            {error}
          </Animated.Text>
        )}
      </View>

      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        {success && (
          <Button
            title="Send Another"
            onPress={() => navigation.navigate('NFCSend')}
            variant="outline"
            size="large"
            style={{ marginBottom: spacing.md }}
          />
        )}
        <Button
          title="Done"
          onPress={() => navigation.navigate('Wallet', { screen: 'Dashboard' })}
          size="large"
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  glow: {
    position: 'absolute',
    top: '15%',
    alignSelf: 'center',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: colors.success,
    opacity: 0.05,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.screenPadding,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  iconSuccess: {
    backgroundColor: colors.success,
    shadowColor: colors.success,
  },
  iconError: {
    backgroundColor: colors.error,
    shadowColor: colors.error,
  },
  icon: {
    fontSize: 50,
    color: colors.white,
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  amount: {
    fontSize: 48,
    fontWeight: '700',
    marginTop: spacing.sm,
    letterSpacing: -1,
  },
  details: {
    width: '100%',
    marginTop: spacing.xl,
    backgroundColor: colors.backgroundCard,
    borderRadius: spacing.borderRadius,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: 14,
  },
  detailValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  privacyBadge: {
    marginTop: spacing.md,
    backgroundColor: 'rgba(0, 210, 160, 0.1)',
    borderRadius: spacing.borderRadiusSmall,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 210, 160, 0.2)',
  },
  privacyText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: '600',
  },
  privacySubtext: {
    color: colors.success,
    fontSize: 11,
    marginTop: 4,
    opacity: 0.8,
  },
  errorText: {
    color: colors.error,
    fontSize: 16,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  footer: {
    padding: spacing.screenPadding,
    paddingBottom: spacing.xxl,
  },
});