import React, { useEffect, useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import { storage } from '../services/storage.service';
import { colors } from '../theme';

// Auth
import { WelcomeScreen } from '../screens/onboarding/WelcomeScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { TransferPinSetupScreen } from '../screens/auth/TransferPinSetupScreen';
import { BiometricSetupScreen } from '../screens/auth/BiometricSetupScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { PinRecoveryScreen } from '../screens/auth/PinRecoveryScreen';

// Wallet
import { DashboardScreen } from '../screens/wallet/DashboardScreen';
import { AddMoneyScreen } from '../screens/wallet/AddMoneyScreen';
import { AddMoneyProgressScreen } from '../screens/wallet/AddMoneyProgressScreen';
import { CashOutScreen } from '../screens/wallet/CashOutScreen';
import { TransactionHistoryScreen } from '../screens/wallet/TransactionHistoryScreen';
import { TransactionDetailScreen } from '../screens/wallet/TransactionDetailScreen';

// NFC
import { NFCHomeScreen } from '../screens/nfc/NFCHomeScreen';
import { NFCSendScreen } from '../screens/nfc/NFCSendScreen';
import { NFCReceiveScreen } from '../screens/nfc/NFCReceiveScreen';
import { NFCProgressScreen } from '../screens/nfc/NFCProgressScreen';
import { NFCResultScreen } from '../screens/nfc/NFCResultScreen';

// Settings
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { ChangePinScreen } from '../screens/settings/ChangePinScreen';
import { ViewRecoveryPhraseScreen } from '../screens/settings/ViewRecoveryPhraseScreen';

const RootStack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const WalletStack = createNativeStackNavigator();
const NFCStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
      <AuthStack.Screen name="PrivateRegister" component={RegisterScreen} />
      <AuthStack.Screen name="TransferPinSetup" component={TransferPinSetupScreen} />
      <AuthStack.Screen name="BiometricSetup" component={BiometricSetupScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="PinRecovery" component={PinRecoveryScreen} />
      <AuthStack.Screen name="GoogleAuth" component={WelcomeScreen} />
      <AuthStack.Screen name="AppleAuth" component={WelcomeScreen} />
    </AuthStack.Navigator>
  );
}

function WalletNavigator() {
  return (
    <WalletStack.Navigator screenOptions={{ headerShown: false }}>
      <WalletStack.Screen name="Dashboard" component={DashboardScreen} />
      <WalletStack.Screen name="AddMoney" component={AddMoneyScreen} />
      <WalletStack.Screen name="AddMoneyProgress" component={AddMoneyProgressScreen} />
      <WalletStack.Screen name="CashOut" component={CashOutScreen} />
      <WalletStack.Screen name="TransactionHistory" component={TransactionHistoryScreen} />
      <WalletStack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
    </WalletStack.Navigator>
  );
}

function NFCNavigator() {
  return (
    <NFCStack.Navigator screenOptions={{ headerShown: false }}>
      <NFCStack.Screen name="NFCHome" component={NFCHomeScreen} />
      <NFCStack.Screen name="NFCSend" component={NFCSendScreen} />
      <NFCStack.Screen name="NFCReceive" component={NFCReceiveScreen} />
      <NFCStack.Screen name="NFCProgress" component={NFCProgressScreen} />
      <NFCStack.Screen name="NFCResult" component={NFCResultScreen} />
    </NFCStack.Navigator>
  );
}

function SettingsNavigator() {
  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="SettingsHome" component={SettingsScreen} />
      <SettingsStack.Screen name="ChangePin" component={ChangePinScreen} />
      <SettingsStack.Screen name="ViewRecoveryPhrase" component={ViewRecoveryPhraseScreen} />
    </SettingsStack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.backgroundSecondary,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 85,
          paddingTop: 8,
          paddingBottom: 25,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Wallet"
        component={WalletNavigator}
        options={{ tabBarIcon: () => <Text style={{ fontSize: 24 }}>💰</Text> }}
      />
      <Tab.Screen
        name="NFC"
        component={NFCNavigator}
        options={{
          tabBarLabel: 'Tap Pay',
          tabBarIcon: () => <Text style={{ fontSize: 24 }}>📡</Text>,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{ tabBarIcon: () => <Text style={{ fontSize: 24 }}>⚙️</Text> }}
      />
    </Tab.Navigator>
  );
}

export const MainNavigator: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const registered = await storage.getItem('isRegistered');
      setIsRegistered(registered === 'true');
    } catch {
      setIsRegistered(false);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <View style={loadStyles.container}>
        <Text style={loadStyles.logo}>🔮</Text>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {isRegistered ? (
        <>
          <RootStack.Screen name="Login" component={LoginScreen} />
          <RootStack.Screen name="Main" component={MainTabs} />
          <RootStack.Screen name="PinRecovery" component={PinRecoveryScreen} />
        </>
      ) : (
        <>
          <RootStack.Screen name="Auth" component={AuthNavigator} />
          <RootStack.Screen name="Main" component={MainTabs} />
        </>
      )}
    </RootStack.Navigator>
  );
};

const loadStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { fontSize: 60, marginBottom: 20 },
});