import { create } from 'zustand';
import { UserProfile } from '@workspace/api-client-react';

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (user: UserProfile) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  login: (user) => {
    localStorage.setItem('auth_session', JSON.stringify(user));
    set({ user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('auth_session');
    set({ user: null, isAuthenticated: false });
  },
}));

// Initialize from localStorage
const savedSession = localStorage.getItem('auth_session');
if (savedSession) {
  try {
    const user = JSON.parse(savedSession);
    useAuthStore.setState({ user, isAuthenticated: true });
  } catch (e) {
    localStorage.removeItem('auth_session');
  }
}
