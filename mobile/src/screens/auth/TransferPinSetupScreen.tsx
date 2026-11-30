import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { CustomAlert } from '../../components/common/CustomAlert';

export const TransferPinSetupScreen: React.FC<any> = ({ navigation, route }) => {
  const { loginPin, recoveryPhrase } = route.params;
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [stage, setStage] = useState<'create' | 'confirm'>('create');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  const handleDigit = (digit: string) => {
    if (stage === 'create') {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) setStage('confirm');
    } else {
      const newConfirm = confirmPin + digit;
      setConfirmPin(newConfirm);
      if (newConfirm.length === 4) {
        if (newConfirm === pin) {
          if (pin === loginPin.slice(0, 4)) {
            setAlertMessage('Transfer PIN must be different from your login PIN');
            setAlertVisible(true);
            setPin('');
            setConfirmPin('');
            setStage('create');
            return;
          }
          navigation.navigate('BiometricSetup', {
            loginPin,
            transferPin: pin,
            recoveryPhrase,
          });
        } else {
          setAlertMessage('PINs do not match. Please try again.');
          setAlertVisible(true);
          setPin('');
          setConfirmPin('');
          setStage('create');
        }
      }
    }
  };

  const handleDelete = () => {
    if (stage === 'create') setPin(pin.slice(0, -1));
    else setConfirmPin(confirmPin.slice(0, -1));
  };

  const currentPin = stage === 'create' ? pin : confirmPin;

  return (
    <View style={styles.container}>
      <Header title="Transfer PIN" subtitle="Extra security for sending money" showBack onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Card style={styles.infoCard}>
          <Text style={styles.infoIcon}>💸</Text>
          <Text style={typography.body}>Why a separate Transfer PIN?</Text>
          <Text style={[typography.bodySmall, { marginTop: spacing.xs }]}>
            Even if someone unlocks your phone, they can't send money without this PIN.
          </Text>
        </Card>

        <Text style={[typography.h3, { textAlign: 'center', marginTop: spacing.xl }]}>
          {stage === 'create' ? 'Create Transfer PIN' : 'Confirm Transfer PIN'}
        </Text>
        <Text style={[typography.bodySmall, { textAlign: 'center', marginTop: spacing.sm }]}>
          {stage === 'create' ? 'Choose a 4-digit PIN' : 'Enter same PIN again'}
        </Text>

        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.dot, i < currentPin.length && styles.dotFilled]} />
          ))}
        </View>

        <View style={styles.numpad}>
          {[['1','2','3'],['4','5','6'],['7','8','9'],['','0','⌫']].map((row, ri) => (
            <View key={ri} style={styles.numpadRow}>
              {row.map((digit, di) => (
                <View key={di} style={styles.keyWrapper}>
                  {digit !== '' ? (
                    <Text style={styles.key} onPress={() => digit === '⌫' ? handleDelete() : handleDigit(digit)}>{digit}</Text>
                  ) : <View style={{ width: 60, height: 60 }} />}
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>

      <CustomAlert visible={alertVisible} title="Transfer PIN" message={alertMessage} onClose={() => setAlertVisible(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.screenPadding, alignItems: 'center' },
  infoCard: { alignItems: 'center', width: '100%' },
  infoIcon: { fontSize: 32, marginBottom: spacing.sm },
  dotsRow: { flexDirection: 'row', marginVertical: spacing.xl, gap: spacing.lg },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.warning },
  dotFilled: { backgroundColor: colors.warning },
  numpad: { marginTop: spacing.md },
  numpadRow: { flexDirection: 'row', justifyContent: 'center' },
  keyWrapper: { width: 80, height: 60, alignItems: 'center', justifyContent: 'center' },
  key: { fontSize: 28, color: colors.textPrimary, fontWeight: '600', width: 60, height: 60, textAlign: 'center', lineHeight: 60 },
});