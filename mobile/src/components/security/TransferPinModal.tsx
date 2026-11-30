import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
} from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { storage } from '../../services/storage.service';

interface TransferPinModalProps {
  visible: boolean;
  onSuccess: () => void;
  onCancel: () => void;
  amount: string;
}

export const TransferPinModal: React.FC<TransferPinModalProps> = ({
  visible,
  onSuccess,
  onCancel,
  amount,
}) => {
  const [pin, setPin] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState('');
  const shakeAnim = React.useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const handleDigit = async (digit: string) => {
    const newPin = pin + digit;
    setPin(newPin);
    setError('');

    if (newPin.length === 4) {
      const storedPin = await storage.getItem('transferPin');

      if (newPin === storedPin) {
        // Success
        setPin('');
        setAttempts(0);
        setError('');
        onSuccess();
      } else {
        // Failed
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        shake();
        setPin('');
        setError(`Wrong PIN (${3 - newAttempts} attempts left)`);

        if (newAttempts >= 3) {
          setAttempts(0);
          setError('');
          setPin('');
          onCancel();
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const handleCancel = () => {
    setPin('');
    setAttempts(0);
    setError('');
    onCancel();
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.lockIcon}>🔐</Text>
          <Text style={typography.h3}>Confirm Transfer</Text>
          <Text style={[typography.bodySmall, { textAlign: 'center', marginTop: spacing.sm }]}>
            Enter your 4-digit transfer PIN to send ${amount}
          </Text>

          <Animated.View style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}>
            {[0, 1, 2, 3].map((i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i < pin.length && styles.dotFilled,
                ]}
              />
            ))}
          </Animated.View>

          {error !== '' && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          <View style={styles.numpad}>
            {[
              ['1', '2', '3'],
              ['4', '5', '6'],
              ['7', '8', '9'],
              ['', '0', '⌫'],
            ].map((row, ri) => (
              <View key={ri} style={styles.numpadRow}>
                {row.map((digit, di) => (
                  <View key={di} style={styles.keyWrapper}>
                    {digit !== '' ? (
                      <Text
                        style={styles.key}
                        onPress={() => digit === '⌫' ? handleDelete() : handleDigit(digit)}
                      >
                        {digit}
                      </Text>
                    ) : (
                      <View style={{ width: 60, height: 50 }} />
                    )}
                  </View>
                ))}
              </View>
            ))}
          </View>

          <Text style={styles.cancelText} onPress={handleCancel}>
            Cancel
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: colors.backgroundSecondary,
    borderTopLeftRadius: spacing.borderRadiusLarge,
    borderTopRightRadius: spacing.borderRadiusLarge,
    padding: spacing.lg,
    alignItems: 'center',
    paddingBottom: spacing.xxl,
  },
  lockIcon: {
    fontSize: 40,
    marginBottom: spacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    marginVertical: spacing.lg,
    gap: spacing.lg,
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: colors.warning,
  },
  dotFilled: {
    backgroundColor: colors.warning,
  },
  errorText: {
    color: colors.error,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  numpad: {},
  numpadRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  keyWrapper: {
    width: 75,
    height: 55,
    alignItems: 'center',
    justifyContent: 'center',
  },
  key: {
    fontSize: 26,
    color: colors.textPrimary,
    fontWeight: '600',
    width: 55,
    height: 55,
    textAlign: 'center',
    lineHeight: 55,
  },
  cancelText: {
    color: colors.textMuted,
    fontSize: 16,
    marginTop: spacing.lg,
  },
});