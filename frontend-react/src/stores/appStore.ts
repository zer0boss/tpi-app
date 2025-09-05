import { create } from 'zustand';

// 本地类型定义以避免循环导入
type ThemeType = 'light' | 'dark';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
}

interface AppState {
  user: User | null;
  theme: ThemeType;
  sidebarCollapsed: boolean;
  loading: boolean;
  
  // Actions
  setUser: (user: User | null) => void;
  setTheme: (theme: ThemeType) => void;
  toggleSidebar: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  theme: 'light',
  sidebarCollapsed: false,
  loading: false,

  setUser: (user) => set({ user }),
  
  setTheme: (theme) => {
    set({ theme });
    localStorage.setItem('theme', theme);
  },
  
  toggleSidebar: () => set((state) => ({ 
    sidebarCollapsed: !state.sidebarCollapsed 
  })),
  
  setLoading: (loading) => set({ loading }),
}));