import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSelector, useDispatch } from 'react-redux';
import { colors, spacing, typography } from '../../theme';
import { Card } from '../../components/common/Card';
import { ConnectionStatus } from '../../components/common/ConnectionStatus';
import { RootState, AppDispatch } from '../../state/store';
import { createWallet, fetchBalance } from '../../state/slices/wallet.slice';
import { checkBackend } from '../../state/slices/auth.slice';

export const DashboardScreen: React.FC<any> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const wallet = useSelector((state: RootState) => state.wallet);
  const auth = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(checkBackend());
    if (!wallet.id) {
      dispatch(createWallet('device-' + Date.now()));
    }
  }, []);

  // Fetch balance whenever wallet.id exists + refresh every 10 seconds
  useEffect(() => {
    if (wallet.id) {
      dispatch(fetchBalance(wallet.id));
      const interval = setInterval(() => {
        if (wallet.id) dispatch(fetchBalance(wallet.id));
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [wallet.id]);

  const balance = parseFloat(wallet.balance.available) || 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <ConnectionStatus />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={typography.bodySmall}>Welcome back</Text>
          <Text style={typography.h2}>Phantom Pay 🔮</Text>
        </View>

        {auth.backendConnected && (
          <View style={styles.connectedBanner}>
            <Text style={styles.connectedText}>✅ Connected to server</Text>
          </View>
        )}

        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            ${balance.toFixed(2)}
          </Text>
          <Text style={styles.balanceSub}>
            {wallet.address
              ? `Wallet: ${wallet.address.slice(0, 8)}...${wallet.address.slice(-6)}`
              : 'Creating wallet...'
            }
          </Text>

          <View style={styles.balanceActions}>
            <TouchableOpacity style={styles.balanceAction} onPress={() => navigation.navigate('AddMoney')}>
              <Text style={styles.actionIcon}>+</Text>
              <Text style={styles.actionText}>Add</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.balanceAction} onPress={() => {
              if (balance <= 0) {
                // Can't cash out with zero balance
              } else {
                navigation.navigate('CashOut');
              }
            }}>
              <Text style={[styles.actionIcon, balance <= 0 && { opacity: 0.4 }]}>↓</Text>
              <Text style={[styles.actionText, balance <= 0 && { opacity: 0.4 }]}>Cash Out</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.balanceAction} onPress={() => navigation.navigate('TransactionHistory')}>
              <Text style={styles.actionIcon}>⏱</Text>
              <Text style={styles.actionText}>History</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {wallet.id && (
          <Card style={styles.walletInfo}>
            <Text style={typography.caption}>Wallet ID</Text>
            <Text style={[typography.bodySmall, { color: colors.primary, marginTop: 2 }]}>{wallet.id}</Text>
            {wallet.address && (
              <>
                <Text style={[typography.caption, { marginTop: spacing.sm }]}>Address</Text>
                <Text style={[typography.bodySmall, { color: colors.primary, marginTop: 2 }]}>{wallet.address}</Text>
              </>
            )}
          </Card>
        )}

        <View style={styles.section}>
          <Text style={typography.h3}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <Card style={styles.quickAction}>
              <TouchableOpacity onPress={() => navigation.navigate('NFC', { screen: 'NFCSend' })} style={styles.quickActionInner}>
                <Text style={styles.quickActionIcon}>📡</Text>
                <Text style={typography.body}>Send via NFC</Text>
                <Text style={typography.caption}>Tap to pay</Text>
              </TouchableOpacity>
            </Card>
            <Card style={styles.quickAction}>
              <TouchableOpacity onPress={() => navigation.navigate('NFC', { screen: 'NFCReceive' })} style={styles.quickActionInner}>
                <Text style={styles.quickActionIcon}>📲</Text>
                <Text style={typography.body}>Receive</Text>
                <Text style={typography.caption}>Get paid</Text>
              </TouchableOpacity>
            </Card>
          </View>
        </View>

        <Card style={styles.privacyCard}>
          <View style={styles.privacyHeader}>
            <Text style={styles.privacyIcon}>🔒</Text>
            <Text style={typography.h3}>Privacy Active</Text>
          </View>
          <Text style={typography.bodySmall}>All transactions are shielded with zero-knowledge proofs.</Text>
          <View style={styles.privacyBadges}>
            <View style={styles.badge}><Text style={styles.badgeText}>ZK Protected</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>End-to-End</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>Self Custody</Text></View>
          </View>
        </Card>

        <View style={styles.section}>
          <Text style={typography.h3}>Recent Activity</Text>
          <Card style={{ marginTop: spacing.md }}>
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>{balance > 0 ? '💰' : '📭'}</Text>
              <Text style={typography.body}>{balance > 0 ? `Balance: $${balance.toFixed(2)}` : 'No transactions yet'}</Text>
              <Text style={typography.caption}>{balance > 0 ? 'Your funds are shielded' : 'Add money to get started'}</Text>
            </View>
          </Card>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.screenPadding, paddingTop: spacing.xl, paddingBottom: spacing.md },
  connectedBanner: { backgroundColor: 'rgba(0, 210, 160, 0.1)', marginHorizontal: spacing.screenPadding, borderRadius: spacing.borderRadiusSmall, padding: spacing.sm, marginBottom: spacing.sm },
  connectedText: { color: colors.success, fontSize: 12, textAlign: 'center', fontWeight: '600' },
  balanceCard: { margin: spacing.screenPadding, borderRadius: spacing.borderRadiusLarge, padding: spacing.lg },
  balanceLabel: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  balanceAmount: { ...typography.amount, marginVertical: spacing.sm },
  balanceSub: { color: 'rgba(255,255,255,0.6)', fontSize: 14, marginBottom: spacing.lg },
  balanceActions: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)', paddingTop: spacing.md },
  balanceAction: { alignItems: 'center' },
  actionIcon: { fontSize: 24, color: colors.white, marginBottom: 4 },
  actionText: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  walletInfo: { marginHorizontal: spacing.screenPadding, marginBottom: spacing.md },
  section: { paddingHorizontal: spacing.screenPadding, marginTop: spacing.lg },
  quickActions: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.md },
  quickAction: { flex: 1 },
  quickActionInner: { alignItems: 'center', paddingVertical: spacing.md },
  quickActionIcon: { fontSize: 32, marginBottom: spacing.sm },
  privacyCard: { margin: spacing.screenPadding, marginTop: spacing.lg, backgroundColor: '#1a1a2e' },
  privacyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  privacyIcon: { fontSize: 20, marginRight: spacing.sm },
  privacyBadges: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm },
  badge: { backgroundColor: colors.primaryDark, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: spacing.borderRadiusFull },
  badgeText: { color: colors.primaryLight, fontSize: 11, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: spacing.xl },
  emptyIcon: { fontSize: 40, marginBottom: spacing.md },
});