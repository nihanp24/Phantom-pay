import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput,
  TouchableOpacity, ScrollView,
} from 'react-native';
import { useSelector } from 'react-redux';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CustomAlert } from '../../components/common/CustomAlert';
import { RootState } from '../../state/store';

export const CashOutScreen: React.FC<any> = ({ navigation }) => {
  const [amount, setAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertButtons, setAlertButtons] = useState<any[]>([]);

  const wallet = useSelector((state: RootState) => state.wallet);
  const balance = wallet.balance.available;
  const balanceNum = parseFloat(balance) || 0;

  const showAlert = (title: string, message: string, buttons?: any[]) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertButtons(buttons || []);
    setAlertVisible(true);
  };

  const handleCashOut = () => {
    if (!amount || parseFloat(amount) <= 0) {
      showAlert('Invalid Amount', 'Please enter a valid amount');
      return;
    }
    if (parseFloat(amount) > balanceNum) {
      showAlert('Insufficient Balance', `You only have $${balance} available`);
      return;
    }

    showAlert(
      'Confirm Cash Out',
      `Withdraw $${amount} to your bank account?\n\nEstimated arrival: 1-3 business days`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            setIsProcessing(true);
            setTimeout(() => {
              setIsProcessing(false);
              showAlert(
                'Cash Out Initiated ✅',
                `$${amount} will arrive in your bank in 1-3 business days.`,
                [{ text: 'OK', onPress: () => navigation.goBack() }],
              );
            }, 2000);
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Cash Out" subtitle="Withdraw to your bank" showBack onBack={() => navigation.goBack()} />

      <ScrollView style={styles.content}>
        <Card style={styles.balanceCard}>
          <Text style={typography.caption}>Available Balance</Text>
          <Text style={[typography.h1, { color: balanceNum > 0 ? colors.success : colors.textMuted }]}>${balance}</Text>
        </Card>

        {balanceNum <= 0 ? (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>💰</Text>
            <Text style={typography.body}>No funds to withdraw</Text>
            <Text style={[typography.caption, { marginTop: spacing.xs }]}>
              Add money first to cash out later
            </Text>
          </Card>
        ) : (
          <>
            <View style={styles.amountContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput style={styles.amountInput} value={amount} onChangeText={setAmount} placeholder="0.00" placeholderTextColor={colors.textMuted} keyboardType="decimal-pad" />
            </View>

            <TouchableOpacity style={styles.maxButton} onPress={() => setAmount(balance)}>
              <Text style={styles.maxText}>Withdraw Max</Text>
            </TouchableOpacity>

            <Text style={[typography.h3, { marginTop: spacing.xl }]}>Withdraw To</Text>
            <Card style={styles.bankCard}>
              <Text style={styles.bankIcon}>🏦</Text>
              <View style={styles.bankInfo}>
                <Text style={typography.body}>Bank Account</Text>
                <Text style={typography.caption}>Tap to add bank account</Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </Card>

            <Card style={styles.feeCard}>
              <View style={styles.feeRow}><Text style={typography.bodySmall}>Withdrawal</Text><Text style={typography.body}>${amount || '0.00'}</Text></View>
              <View style={styles.feeRow}><Text style={typography.bodySmall}>Fee</Text><Text style={typography.body}>$0.01</Text></View>
              <View style={[styles.feeRow, styles.feeTotal]}>
                <Text style={typography.body}>You Receive</Text>
                <Text style={[typography.body, { color: colors.success, fontWeight: '700' }]}>
                  ${amount ? (parseFloat(amount) - 0.01).toFixed(2) : '0.00'}
                </Text>
              </View>
            </Card>
          </>
        )}

        <View style={{ height: spacing.xxl }} />
      </ScrollView>

      {balanceNum > 0 && (
        <View style={styles.footer}>
          <Button title={`Cash Out $${amount || '0.00'}`} onPress={handleCashOut} size="large" loading={isProcessing} disabled={!amount || parseFloat(amount) <= 0} />
        </View>
      )}

      <CustomAlert visible={alertVisible} title={alertTitle} message={alertMessage} onClose={() => setAlertVisible(false)} buttons={alertButtons.length > 0 ? alertButtons : undefined} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.screenPadding },
  balanceCard: { alignItems: 'center', marginBottom: spacing.lg },
  emptyCard: { alignItems: 'center', paddingVertical: spacing.xl },
  emptyIcon: { fontSize: 40, marginBottom: spacing.md },
  amountContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  currencySymbol: { fontSize: 32, color: colors.textMuted, marginRight: spacing.sm },
  amountInput: { fontSize: 48, color: colors.textPrimary, fontWeight: '700', minWidth: 80, textAlign: 'center' },
  maxButton: { alignSelf: 'center', marginTop: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: spacing.borderRadiusFull, borderWidth: 1, borderColor: colors.primary },
  maxText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  bankCard: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.md },
  bankIcon: { fontSize: 28, marginRight: spacing.md },
  bankInfo: { flex: 1 },
  arrow: { fontSize: 20, color: colors.textMuted },
  feeCard: { marginTop: spacing.xl },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  feeTotal: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: spacing.sm, paddingTop: spacing.md },
  footer: { padding: spacing.screenPadding, paddingBottom: spacing.xxl },
});