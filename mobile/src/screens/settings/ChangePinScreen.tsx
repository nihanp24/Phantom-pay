import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Platform } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { storage } from '../../services/storage.service';
import { CustomAlert } from '../../components/common/CustomAlert';

export const ChangePinScreen: React.FC<any> = ({ navigation }) => {
  const [stage, setStage] = useState<'current' | 'new' | 'confirm'>('current');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertButtons, setAlertButtons] = useState<any[]>([]);

  const showAlert = (title: string, message: string, buttons?: any[]) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertButtons(buttons || []);
    setAlertVisible(true);
  };

  const handleDigit = async (digit: string) => {
    if (stage === 'current') {
      const pin = currentPin + digit;
      setCurrentPin(pin);
      if (pin.length === 6) {
        const stored = await storage.getItem('loginPin');
        if (pin === stored) {
          setStage('new');
        } else {
          showAlert('Wrong PIN', 'Please enter your current PIN');
          setCurrentPin('');
        }
      }
    } else if (stage === 'new') {
      const pin = newPin + digit;
      setNewPin(pin);
      if (pin.length === 6) setStage('confirm');
    } else {
      const pin = confirmPin + digit;
      setConfirmPin(pin);
      if (pin.length === 6) {
        if (pin === newPin) {
          await storage.setItem('loginPin', pin);
          showAlert('PIN Changed ✅', 'Your login PIN has been updated.', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } else {
          showAlert('Mismatch', 'PINs don\'t match. Try again.');
          setNewPin('');
          setConfirmPin('');
          setStage('new');
        }
      }
    }
  };

  const handleDelete = () => {
    if (stage === 'current') setCurrentPin(currentPin.slice(0, -1));
    else if (stage === 'new') setNewPin(newPin.slice(0, -1));
    else setConfirmPin(confirmPin.slice(0, -1));
  };

  const activePin = stage === 'current' ? currentPin : stage === 'new' ? newPin : confirmPin;
  const title = stage === 'current' ? 'Enter Current PIN' : stage === 'new' ? 'Enter New PIN' : 'Confirm New PIN';

  return (
    <View style={styles.container}>
      <Header title="Change PIN" showBack onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        <Text style={typography.h3}>{title}</Text>

        <View style={styles.dots}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={[styles.dot, i < activePin.length && styles.dotFilled]} />
          ))}
        </View>

        <View style={styles.numpad}>
          {[['1','2','3'],['4','5','6'],['7','8','9'],['','0','⌫']].map((row, ri) => (
            <View key={ri} style={styles.row}>
              {row.map((d, di) => (
                <View key={di} style={styles.keyWrap}>
                  {d !== '' ? (
                    <Text style={styles.key} onPress={() => d === '⌫' ? handleDelete() : handleDigit(d)}>
                      {d}
                    </Text>
                  ) : <View style={{ width: 60, height: 60 }} />}
                </View>
              ))}
            </View>
          ))}
        </View>
      </View>

      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        onClose={() => setAlertVisible(false)}
        buttons={alertButtons.length > 0 ? alertButtons : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.screenPadding },
  dots: { flexDirection: 'row', marginVertical: spacing.xl, gap: spacing.md },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.primary },
  dotFilled: { backgroundColor: colors.primary },
  numpad: { marginTop: spacing.lg },
  row: { flexDirection: 'row', justifyContent: 'center' },
  keyWrap: { width: 80, height: 60, alignItems: 'center', justifyContent: 'center' },
  key: { fontSize: 28, color: colors.textPrimary, fontWeight: '600', width: 60, height: 60, textAlign: 'center', lineHeight: 60 },
});