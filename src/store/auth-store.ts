import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}

// Demo user for showcase purposes
const DEMO_USER: User = {
  id: 'demo-user-001',
  email: 'demo@agentforge.ai',
  name: 'Demo User',
  avatarUrl: undefined,
  createdAt: new Date().toISOString()
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: DEMO_USER, // Start with demo user for showcase
      isLoading: false,

      setUser: (user) => set({ user }),

      setLoading: (isLoading) => set({ isLoading }),

      logout: () => set({ user: null })
    }),
    {
      name: 'agentforge-auth',
      partialize: (state) => ({ user: state.user })
    }
  )
);
