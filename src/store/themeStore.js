import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const useThemeStore = create((set, get) => ({
  theme: 'system',
  
  initTheme: async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme) {
        set({ theme: savedTheme });
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  },

  setTheme: async (theme) => {
    set({ theme });
    try {
      await AsyncStorage.setItem('theme', theme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  },

  toggleTheme: async () => {
    const { theme } = get();
    const newTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    await get().setTheme(newTheme);
  }
}));

export { useThemeStore };
