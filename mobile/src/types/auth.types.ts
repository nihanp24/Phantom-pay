export type AuthMethod = 'google' | 'apple' | 'private';

export interface AuthState {
  isAuthenticated: boolean;
  isLocked: boolean;
  userId: string | null;
  authMethod: AuthMethod | null;
  tier: string;
  isLoading: boolean;
  error: string | null;
  hasBiometric: boolean;
  hasPin: boolean;
}

export interface PinRecovery {
  recoveryPhrase: string[];  // 12 word phrase
  securityQuestion: string;
  securityAnswerHash: string;
}