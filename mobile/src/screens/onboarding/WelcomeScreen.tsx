import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, typography } from '../../theme';
import { Button } from '../../components/common/Button';
import { CustomAlert } from '../../components/common/CustomAlert';

const { height } = Dimensions.get('window');

export const WelcomeScreen: React.FC<any> = ({ navigation }) => {
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#1A1A2E', '#0A0A0F']} style={styles.gradient}>
        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.logo}>🔮</Text>
          <Text style={styles.title}>Phantom Pay</Text>
          <Text style={styles.tagline}>Tap. Pay. Private.</Text>
        </Animated.View>

        <Animated.View style={[styles.features, { opacity: fadeAnim }]}>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>📡</Text>
            <View style={styles.featureText}>
              <Text style={typography.body}>NFC Tap-to-Pay</Text>
              <Text style={typography.caption}>Send money by tapping phones</Text>
            </View>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>🔒</Text>
            <View style={styles.featureText}>
              <Text style={typography.body}>Zero-Knowledge Privacy</Text>
              <Text style={typography.caption}>Nobody can trace your transactions</Text>
            </View>
          </View>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>🏦</Text>
            <View style={styles.featureText}>
              <Text style={typography.body}>Bank Connected</Text>
              <Text style={typography.caption}>Add money from your bank instantly</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={[styles.authButtons, { opacity: fadeAnim }]}>
          <Button
            title="Continue with Google"
            onPress={() => { setAlertMessage('Google Sign-In will be available soon!\n\nFor now, create a Private Account for maximum privacy.'); setAlertVisible(true); }}
            variant="secondary"
            size="large"
            style={styles.authButton}
            icon={<Text style={styles.authIcon}>G</Text>}
          />
          <Button
            title="Continue with Apple"
            onPress={() => { setAlertMessage('Apple Sign-In will be available soon!\n\nFor now, create a Private Account for maximum privacy.'); setAlertVisible(true); }}
            variant="secondary"
            size="large"
            style={styles.authButton}
            icon={<Text style={styles.authIcon}></Text>}
          />

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Create Private Account"
            onPress={() => navigation.navigate('PrivateRegister')}
            size="large"
            style={styles.authButton}
            icon={<Text style={styles.authIcon}>🔒</Text>}
          />
          <Text style={styles.privateHint}>No email required — maximum privacy</Text>

          <View style={styles.loginRow}>
            <Text style={typography.bodySmall}>Already have an account? </Text>
            <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>Log in</Text>
          </View>
        </Animated.View>

        <CustomAlert visible={alertVisible} title="Coming Soon" message={alertMessage} onClose={() => setAlertVisible(false)} />
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1, justifyContent: 'space-between', padding: spacing.screenPadding, paddingTop: height * 0.1, paddingBottom: spacing.xxl },
  header: { alignItems: 'center' },
  logo: { fontSize: 72, marginBottom: spacing.md },
  title: { fontSize: 36, fontWeight: '700', color: colors.textPrimary, letterSpacing: -1 },
  tagline: { fontSize: 18, color: colors.primaryLight, marginTop: spacing.sm, fontWeight: '500' },
  features: { marginVertical: spacing.xl },
  featureRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  featureIcon: { fontSize: 28, marginRight: spacing.md, width: 40, textAlign: 'center' },
  featureText: { flex: 1 },
  authButtons: { marginTop: spacing.md },
  authButton: { marginBottom: spacing.md },
  authIcon: { fontSize: 18, marginRight: spacing.sm, color: colors.textPrimary, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, marginHorizontal: spacing.md, fontSize: 14 },
  privateHint: { color: colors.success, fontSize: 12, textAlign: 'center', marginTop: -spacing.sm, marginBottom: spacing.md },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.md },
  loginLink: { color: colors.primary, fontWeight: '600', fontSize: 14 },
});