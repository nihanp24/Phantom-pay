import { createSlice, PayloadAction } from '@reduxjs/toolkit';

type NFCStatus = 'idle' | 'discovering' | 'handshaking' | 'authenticating' |
  'generating_proof' | 'transmitting' | 'confirming' | 'complete' | 'error';

interface NFCState {
  status: NFCStatus;
  progress: number;
  message: string;
  sessionId: string | null;
  lastTxHash: string | null;
  error: string | null;
}

const initialState: NFCState = {
  status: 'idle',
  progress: 0,
  message: '',
  sessionId: null,
  lastTxHash: null,
  error: null,
};

const nfcSlice = createSlice({
  name: 'nfc',
  initialState,
  reducers: {
    setNFCStatus: (state, action: PayloadAction<{
      status: NFCStatus;
      progress: number;
      message: string;
    }>) => {
      state.status = action.payload.status;
      state.progress = action.payload.progress;
      state.message = action.payload.message;
    },
    setSessionId: (state, action: PayloadAction<string>) => {
      state.sessionId = action.payload;
    },
    setComplete: (state, action: PayloadAction<string>) => {
      state.status = 'complete';
      state.progress = 100;
      state.lastTxHash = action.payload;
    },
    setError: (state, action: PayloadAction<string>) => {
      state.status = 'error';
      state.error = action.payload;
    },
    resetNFC: () => initialState,
  },
});

export const { setNFCStatus, setSessionId, setComplete, setError, resetNFC } = nfcSlice.actions;
export default nfcSlice.reducer;