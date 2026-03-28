import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { StatusBar } from 'expo-status-bar';

import { useAuthStore } from './src/store/authStore';
import { useThemeStore } from './src/store/themeStore';

import Login from './src/screens/Login';
import Register from './src/screens/Register';
import Dashboard from './src/screens/Dashboard';
import Transactions from './src/screens/Transactions';
import Accounts from './src/screens/Accounts';
import Categories from './src/screens/Categories';
import Profile from './src/screens/Profile';
import LoadingScreen from './src/components/LoadingScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          
          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Transactions':
              iconName = focused ? 'receipt' : 'receipt-outline';
              break;
            case 'Accounts':
              iconName = focused ? 'wallet' : 'wallet-outline';
              break;
            case 'Categories':
              iconName = focused ? 'pricetags' : 'pricetags-outline';
              break;
            case 'Profile':
              iconName = focused ? 'person' : 'person-outline';
              break;
          }
          
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: isDark ? '#94A3B8' : '#64748B',
        tabBarStyle: {
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderTopColor: isDark ? '#334155' : '#E2E8F0',
        },
        headerStyle: {
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        },
        headerTintColor: isDark ? '#F1F5F9' : '#1E293B',
        headerShadowVisible: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={Dashboard} options={{ title: 'Overview' }} />
      <Tab.Screen name="Transactions" component={Transactions} />
      <Tab.Screen name="Accounts" component={Accounts} />
      <Tab.Screen name="Categories" component={Categories} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { isAuthenticated, checkAuth, isLoading } = useAuthStore();
  const { theme, initTheme } = useThemeStore();

  useEffect(() => {
    checkAuth();
    initTheme();
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  const isDark = theme === 'dark';

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            cardStyle: { backgroundColor: isDark ? '#0F172A' : '#F8FAFC' }
          }}
        >
          {!isAuthenticated ? (
            <>
              <Stack.Screen name="Login" component={Login} />
              <Stack.Screen name="Register" component={Register} />
            </>
          ) : (
            <Stack.Screen name="Main" component={MainTabs} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
      <Toast />
    </>
  );
}

export default RootNavigator;
