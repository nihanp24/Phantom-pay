import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
} from 'react-native';
import { storage } from '../../services/storage.service';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { CustomAlert } from '../../components/common/CustomAlert';

export const PinRecoveryScreen: React.FC<any> = ({ navigation }) => {
  const [words, setWords] = useState<string[]>(Array(12).fill(''));
  const [isVerifying, setIsVerifying] = useState(false);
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

  const updateWord = (index: number, value: string) => {
    const newWords = [...words];
    newWords[index] = value.toLowerCase().trim();
    setWords(newWords);
  };

  const handleRecover = async () => {
    setIsVerifying(true);

    if (words.some(w => w === '')) {
      showAlert('Incomplete', 'Please fill in all 12 words');
      setIsVerifying(false);
      return;
    }

    const storedPhrase = await storage.getItem('recoveryPhrase');
    if (!storedPhrase) {
      showAlert('Error', 'No recovery phrase found on this device');
      setIsVerifying(false);
      return;
    }

    try {
      const stored = JSON.parse(storedPhrase);
      const matches = words.every((word, i) => word === stored[i]);

      if (matches) {
        showAlert(
          'Recovery Successful! ✅',
          'You can now set a new PIN.',
          [
            {
              text: 'Set New PIN',
              onPress: () => navigation.navigate('PrivateRegister'),
            },
          ],
        );
      } else {
        showAlert(
          'Recovery Failed ❌',
          'The recovery phrase does not match. Please check each word carefully.',
        );
      }
    } catch {
      showAlert('Error', 'Failed to verify recovery phrase. Please try again.');
    }

    setIsVerifying(false);
  };

  return (
    <View style={styles.container}>
      <Header
        title="Recover Account"
        subtitle="Enter your 12-word recovery phrase"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content}>
        <Card style={styles.warningCard}>
          <Text style={styles.warningText}>
            🔒 Enter the 12 words you wrote down during registration.
            This is the only way to recover your PIN.
          </Text>
        </Card>

        <View style={styles.wordGrid}>
          {words.map((word, index) => (
            <View key={index} style={styles.wordInput}>
              <Text style={styles.wordNumber}>{index + 1}.</Text>
              <TextInput
                style={styles.input}
                value={word}
                onChangeText={(text) => updateWord(index, text)}
                placeholder="word"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Recover Account"
          onPress={handleRecover}
          size="large"
          loading={isVerifying}
          disabled={words.some(w => w === '')}
        />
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
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: spacing.screenPadding,
  },
  warningCard: {
    borderColor: colors.warning,
    marginBottom: spacing.lg,
  },
  warningText: {
    color: colors.warning,
    fontSize: 14,
    textAlign: 'center',
  },
  wordGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  wordInput: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundInput,
    borderRadius: spacing.borderRadiusSmall,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  wordNumber: {
    color: colors.textMuted,
    fontSize: 13,
    width: 25,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    paddingVertical: spacing.md,
  },
  footer: {
    padding: spacing.screenPadding,
    paddingBottom: spacing.xxl,
  },
});