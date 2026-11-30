import { useSelector } from 'react-redux';
import { RootState } from '../../state/store';
import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { colors, spacing, typography } from '../../theme';
import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';

const MOCK_TRANSACTIONS = [
  { id: '1', type: 'deposit', amount: '+$100.00', status: 'confirmed', time: '2 min ago', icon: '💳' },
  { id: '2', type: 'send', amount: '-$25.00', status: 'confirmed', time: '1 hour ago', icon: '📡' },
  { id: '3', type: 'receive', amount: '+$50.00', status: 'confirmed', time: '3 hours ago', icon: '📲' },
  { id: '4', type: 'send', amount: '-$10.00', status: 'pending', time: '5 hours ago', icon: '📡' },
  { id: '5', type: 'deposit', amount: '+$200.00', status: 'confirmed', time: 'Yesterday', icon: '💳' },
  { id: '6', type: 'withdraw', amount: '-$75.00', status: 'confirmed', time: 'Yesterday', icon: '🏦' },
  { id: '7', type: 'receive', amount: '+$30.00', status: 'confirmed', time: '2 days ago', icon: '📲' },
];

export const TransactionHistoryScreen: React.FC<any> = ({ navigation }) => {
  const renderTransaction = ({ item }: { item: typeof MOCK_TRANSACTIONS[0] }) => (
    <TouchableOpacity
      style={styles.txRow}
      onPress={() => navigation.navigate('TransactionDetail', { txId: item.id })}
    >
      <View style={styles.txIcon}>
        <Text style={styles.txIconText}>{item.icon}</Text>
      </View>

      <View style={styles.txInfo}>
        <Text style={typography.body}>
          {item.type === 'deposit' && 'Added Money'}
          {item.type === 'send' && 'Sent via NFC'}
          {item.type === 'receive' && 'Received via NFC'}
          {item.type === 'withdraw' && 'Cash Out'}
        </Text>
        <Text style={typography.caption}>
          {item.time} • {item.status === 'pending' ? '⏳ Pending' : '✅ Confirmed'}
        </Text>
      </View>

      <Text style={[
        styles.txAmount,
        { color: item.amount.startsWith('+') ? colors.success : colors.textPrimary },
      ]}>
        {item.amount}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Transaction History"
        subtitle="All your private transactions"
        showBack
        onBack={() => navigation.goBack()}
      />

      <Card style={styles.privacyBanner}>
        <Text style={styles.privacyText}>
          🔒 All transactions are ZK-protected. Only you can see this history.
        </Text>
      </Card>

      <FlatList
        data={MOCK_TRANSACTIONS}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📭</Text>
            <Text style={typography.body}>No transactions yet</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  privacyBanner: {
    marginHorizontal: spacing.screenPadding,
    marginBottom: spacing.md,
  },
  privacyText: { color: colors.success, fontSize: 13, textAlign: 'center' },
  list: { padding: spacing.screenPadding },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  txIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.backgroundCard,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  txIconText: { fontSize: 22 },
  txInfo: { flex: 1 },
  txAmount: { fontSize: 16, fontWeight: '700' },
  separator: { height: 1, backgroundColor: colors.border },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyIcon: { fontSize: 40, marginBottom: spacing.md },
});