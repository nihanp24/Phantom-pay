import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { TransferPinModal } from '../../components/security/TransferPinModal';

export const NFCSendScreen: React.FC<any> = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);

  const handleSend = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    // Show transfer PIN before proceeding
    setShowPinModal(true);
  };

  const handlePinSuccess = () => {
    setShowPinModal(false);
    // PIN verified — proceed to NFC
    navigation.navigate('NFCProgress', { mode: 'send', amount });
  };

  const handlePinCancel = () => {
    setShowPinModal(false);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title="Send Money"
        subtitle="Enter amount to send via NFC"
        showBack
        onBack={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.amountContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={colors.textMuted}
            keyboardType="decimal-pad"
            autoFocus
          />
        </View>

        <Text style={styles.hint}>
          Enter the amount and tap phones together to send
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Network Fee</Text>
          <Text style={styles.infoValue}>~$0.01</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Privacy</Text>
          <Text style={[styles.infoValue, { color: colors.success }]}>🔒 ZK Protected</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Security</Text>
          <Text style={[styles.infoValue, { color: colors.warning }]}>🔐 Transfer PIN required</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue to Tap"
          onPress={handleSend}
          disabled={!amount || parseFloat(amount) <= 0}
          size="large"
        />
      </View>

      <TransferPinModal
        visible={showPinModal}
        onSuccess={handlePinSuccess}
        onCancel={handlePinCancel}
        amount={amount}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screenPadding,
    justifyContent: 'center',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  currencySymbol: {
    fontSize: 36,
    color: colors.textMuted,
    marginRight: spacing.sm,
    fontWeight: '300',
  },
  amountInput: {
    fontSize: 64,
    color: colors.textPrimary,
    fontWeight: '700',
    minWidth: 100,
    textAlign: 'center',
  },
  hint: {
    ...typography.bodySmall,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    ...typography.bodySmall,
  },
  infoValue: {
    ...typography.body,
    fontWeight: '600',
  },
  footer: {
    padding: spacing.screenPadding,
    paddingBottom: spacing.xxl,
  },
});