import { create } from 'zustand'

type ConnectionState = {
  status: 'connected' | 'connecting' | 'disconnected'
  setStatus: (status: ConnectionState['status']) => void
}

export const useConnectionStore = create<ConnectionState>()((set) => ({
  status: 'disconnected',
  setStatus: (status) => set({ status }),
}))
