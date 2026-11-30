import { storage } from '../../services/storage.service';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { CustomAlert } from '../../components/common/CustomAlert';

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertButtons, setAlertButtons] = useState<any[]>([]);

  const showAlert = (
    title: string,
    message: string,
    buttons?: any[],
  ) => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertButtons(buttons || []);
    setAlertVisible(true);
  };

   const handleLogout = () => {
    showAlert(
      '🚪 Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            // Clear ALL stored data
            await storage.removeItem('isRegistered');
            await storage.removeItem('loginPin');
            await storage.removeItem('transferPin');
            await storage.removeItem('recoveryPhrase');
            await storage.removeItem('biometricEnabled');
            await storage.removeItem('accessToken');
            await storage.removeItem('refreshToken');
            await storage.removeItem('deviceId');

            // Reload app — goes back to Welcome screen
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          },
        },
      ],
    );
  };

  const settingsGroups = [
    {
      title: 'Security',
      items: [
        {
          icon: '🔐',
          label: 'Change PIN',
          action: () => {
            try {
              navigation.navigate('ChangePin');
            } catch {
              showAlert('Change PIN', 'PIN change screen coming soon.');
            }
          },
        },
        {
          icon: '👆',
          label: 'Biometric Login',
          value: 'Enabled',
          action: () => showAlert(
            '👆 Biometric Login',
            'Biometric login is currently enabled.\n\nUse your fingerprint or face to unlock the app instantly.\n\n• Works offline\n• Hardware-level security\n• Cannot be spoofed',
          ),
        },
        {
          icon: '📝',
          label: 'Recovery Phrase',
          action: () => {
            try {
              navigation.navigate('ViewRecoveryPhrase');
            } catch {
              showAlert('Recovery Phrase', 'Recovery phrase viewer coming soon.');
            }
          },
        },
        {
          icon: '💸',
          label: 'Change Transfer PIN',
          value: '',
          action: () => showAlert(
            '💸 Transfer PIN',
            'Your transfer PIN is a separate 4-digit code required to authorize money transfers.\n\nThis adds an extra layer of security — even if someone unlocks your phone, they can\'t send money without this PIN.\n\nChange Transfer PIN feature coming soon.',
          ),
        },
      ],
    },
    {
      title: 'Privacy',
      items: [
        {
          icon: '🔒',
          label: 'Privacy Level',
          value: 'Maximum',
          action: () => showAlert(
            '🔒 Maximum Privacy Active',
            'Your privacy level is set to maximum.\n\n✅ Zero-knowledge proofs active\n✅ Stealth addresses enabled\n✅ Transaction amounts hidden\n✅ Sender identity hidden\n✅ Receiver identity hidden\n✅ No personal data stored\n✅ End-to-end encrypted NFC\n\nNobody — not even us — can see your transactions.',
          ),
        },
        {
          icon: '🧅',
          label: 'Tor Routing',
          value: 'Off',
          action: () => showAlert(
            '🧅 Tor Routing',
            'Tor routing hides your IP address when submitting transactions to the blockchain.\n\nStatus: Coming in Phase 6\n\nWhen enabled:\n• Your real IP is hidden behind Tor network\n• Transactions are routed through multiple nodes\n• Even your internet provider can\'t see what you\'re doing',
          ),
        },
        {
          icon: '📊',
          label: 'Analytics',
          value: 'Disabled',
          action: () => showAlert(
            '📊 Analytics — Permanently Disabled',
            'We collect ZERO analytics data.\n\n❌ No usage tracking\n❌ No screen recording\n❌ No behavior analysis\n❌ No data sold to third parties\n❌ No cookies\n❌ No fingerprinting\n\nThis setting cannot be changed.\nYour privacy is non-negotiable.',
          ),
        },
      ],
    },
    {
      title: 'Wallet',
      items: [
        {
          icon: '🏦',
          label: 'Linked Banks',
          action: () => showAlert(
            '🏦 Bank Accounts',
            'No bank accounts linked yet.\n\nOnce you link a bank account, you can:\n\n• Add money from your bank instantly\n• Cash out to your bank account\n• Set up recurring deposits\n\nBank linking will be available when fiat integration is complete in Phase 5.',
          ),
        },
        {
          icon: '🔑',
          label: 'Export Keys',
          action: () => showAlert(
            '⚠️ Export Keys',
            'WARNING: Exporting your private keys is a sensitive operation.\n\nYour keys give full access to your funds. Never share them with anyone.\n\nKey export will require:\n1. Biometric verification\n2. Your transfer PIN\n3. Your login PIN\n\nThis feature is coming soon.',
          ),
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: 'ℹ️',
          label: 'Version',
          value: '0.1.0',
          action: () => showAlert(
            '🔮 Phantom Pay v0.1.0',
            'The most private payment app ever built.\n\nBuilt with:\n• Zero-Knowledge Proofs (Groth16)\n• NFC Tap-to-Pay\n• Stealth Addresses\n• Pedersen Commitments\n• ChaCha20 + AES-256 Encryption\n• Poseidon Hash Function\n• Merkle Tree Accumulator\n\n© 2026 Phantom Pay\nAll rights reserved.',
          ),
        },
        {
          icon: '📄',
          label: 'Privacy Policy',
          action: () => showAlert(
            '📄 Privacy Policy',
            'Phantom Pay Privacy Policy\n\n1. DATA COLLECTION\nWe collect ZERO personal data. No name, no email, no phone number, no address.\n\n2. TRANSACTION DATA\nWe cannot see your transactions. They are shielded by zero-knowledge proofs on the blockchain.\n\n3. BALANCE\nWe cannot see your balance. Only your device knows your balance.\n\n4. ANALYTICS\nWe collect zero analytics. No tracking whatsoever.\n\n5. THIRD PARTIES\nWe share nothing with anyone because we have nothing to share.\n\n6. YOUR RIGHTS\nYou own your money. You own your data. We cannot freeze, seize, or access your funds.\n\nLast updated: March 2026',
          ),
        },
        {
          icon: '📋',
          label: 'Terms of Service',
          action: () => showAlert(
            '📋 Terms of Service',
            'Phantom Pay Terms of Service\n\n1. SELF CUSTODY\nYou are the sole custodian of your funds. We cannot access, move, or freeze your money.\n\n2. RESPONSIBILITY\nYou are responsible for:\n• Keeping your PIN secure\n• Storing your recovery phrase safely\n• Your transfer PIN\n\n3. IRREVERSIBILITY\nAll transactions are final and cannot be reversed.\n\n4. NO RECOVERY\nIf you lose your PIN AND recovery phrase, your funds cannot be recovered. This is by design.\n\n5. COMPLIANCE\nYou agree to comply with all applicable laws in your jurisdiction.\n\n6. PROHIBITED USE\nDo not use Phantom Pay for illegal activities.\n\nLast updated: March 2026',
          ),
        },
      ],
    },
  ];

  return (
    <View style={styles.container}>
      <Header title="Settings" subtitle="Manage your account" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {settingsGroups.map((group, gi) => (
          <View key={gi} style={styles.group}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <Card>
              {group.items.map((item, ii) => (
                <TouchableOpacity
                  key={ii}
                  style={[
                    styles.settingRow,
                    ii < group.items.length - 1 && styles.settingBorder,
                  ]}
                  onPress={item.action}
                  activeOpacity={0.7}
                >
                  <View style={styles.settingLeft}>
                    <Text style={styles.settingIcon}>{item.icon}</Text>
                    <Text style={typography.body}>{item.label}</Text>
                  </View>
                  <Text style={typography.bodySmall}>
                    {(item as any).value || '→'}
                  </Text>
                </TouchableOpacity>
              ))}
            </Card>
          </View>
        ))}

        <View style={styles.group}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Text style={styles.logoutText}>🚪 Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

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
  group: {
    paddingHorizontal: spacing.screenPadding,
    marginBottom: spacing.md,
  },
  groupTitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  settingBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    fontSize: 18,
    marginRight: spacing.md,
  },
  logoutButton: {
    backgroundColor: colors.backgroundCard,
    borderRadius: spacing.borderRadius,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: {
    color: colors.error,
    fontSize: 16,
    fontWeight: '600',
  },
});