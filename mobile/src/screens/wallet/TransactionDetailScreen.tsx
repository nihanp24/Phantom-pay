import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';

export const TransactionDetailScreen: React.FC<any> = ({ navigation, route }) => {
  const { txId } = route.params;

  // Mock data
  const tx = {
    id: txId,
    type: 'send',
    amount: '$25.00',
    status: 'confirmed',
    txHash: '0x7a8f...3b2c',
    nullifier: '0x9c4d...8e1f',
    commitment: '0x2b5e...7a3d',
    timestamp: 'March 13, 2026 at 3:45 PM',
    fee: '$0.01',
    privacyLevel: 'Maximum',
  };

  return (
    <View style={styles.container}>
      <Header
        title="Transaction Details"
        showBack
        onBack={() => navigation.goBack()}
      />

      <ScrollView style={styles.content}>
        {/* Status */}
        <View style={styles.statusSection}>
          <Text style={styles.statusIcon}>
            {tx.status === 'confirmed' ? '✅' : '⏳'}
          </Text>
          <Text style={typography.h1}>{tx.amount}</Text>
          <Text style={[typography.bodySmall, { marginTop: spacing.xs }]}>
            {tx.type === 'send' ? 'Sent via NFC' : 'Received via NFC'}
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: tx.status === 'confirmed' ? colors.success : colors.warning },
          ]}>
            <Text style={styles.statusText}>
              {tx.status === 'confirmed' ? 'Confirmed' : 'Pending'}
            </Text>
          </View>
        </View>

        {/* Details */}
        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={typography.bodySmall}>Date</Text>
            <Text style={typography.body}>{tx.timestamp}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={typography.bodySmall}>Fee</Text>
            <Text style={typography.body}>{tx.fee}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={typography.bodySmall}>Privacy</Text>
            <Text style={[typography.body, { color: colors.success }]}>
              🔒 {tx.privacyLevel}
            </Text>
          </View>
        </Card>

        {/* On-Chain Data */}
        <Text style={[typography.h3, { marginTop: spacing.lg }]}>
          Blockchain Data
        </Text>
        <Card style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={typography.bodySmall}>TX Hash</Text>
            <Text style={styles.hashText}>{tx.txHash}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={typography.bodySmall}>Nullifier</Text>
            <Text style={styles.hashText}>{tx.nullifier}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={typography.bodySmall}>Commitment</Text>
            <Text style={styles.hashText}>{tx.commitment}</Text>
          </View>
        </Card>

        <Card style={styles.privacyCard}>
          <Text style={styles.privacyText}>
            🔒 This transaction is fully shielded. The data above is only visible
            to you. Nobody on the blockchain can link this to your identity.
          </Text>
        </Card>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, padding: spacing.screenPadding },
  statusSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  statusIcon: { fontSize: 50, marginBottom: spacing.md },
  statusBadge: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: spacing.borderRadiusFull,
  },
  statusText: { color: colors.white, fontSize: 13, fontWeight: '600' },
  detailsCard: { marginTop: spacing.md },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  hashText: {
    color: colors.primary,
    fontSize: 13,
    fontFamily: 'monospace',
  },
  privacyCard: { marginTop: spacing.lg },
  privacyText: { color: colors.success, fontSize: 13, lineHeight: 20 },
});