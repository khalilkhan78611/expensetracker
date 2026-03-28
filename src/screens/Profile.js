import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import api from '../utils/api';
import Toast from 'react-native-toast-message';

const currencies = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'AUD'];

const Profile = () => {
  const { user, updateUser, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    currency: user?.currency || 'USD',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const handleUpdateProfile = async () => {
    try {
      await api.put('/auth/update-profile', formData);
      updateUser(formData);
      Toast.show({ type: 'success', text1: 'Profile updated' });
      setIsEditing(false);
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Update failed' });
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Toast.show({ type: 'error', text1: 'Passwords do not match' });
      return;
    }

    try {
      await api.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      Toast.show({ type: 'success', text1: 'Password changed successfully' });
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Password change failed' });
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'light': return 'sunny';
      case 'dark': return 'moon';
      default: return 'contrast';
    }
  };

  const getThemeLabel = () => {
    switch (theme) {
      case 'light': return 'Light';
      case 'dark': return 'Dark';
      default: return 'System';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      {/* Profile Info Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Personal Information</Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
            <Text style={styles.editButton}>
              {isEditing ? 'Cancel' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        {isEditing ? (
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Ionicons name="person-outline" size={20} color="#6B7280" />
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Ionicons name="cash-outline" size={20} color="#6B7280" />
              <View style={styles.currencyContainer}>
                {currencies.map((curr) => (
                  <TouchableOpacity
                    key={curr}
                    style={[
                      styles.currencyButton,
                      formData.currency === curr && styles.currencyButtonActive
                    ]}
                    onPress={() => setFormData({ ...formData, currency: curr })}
                  >
                    <Text style={[
                      styles.currencyText,
                      formData.currency === curr && styles.currencyTextActive
                    ]}>
                      {curr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.buttonGroup}>
              <TouchableOpacity 
                style={[styles.button, styles.cancelBtn]} 
                onPress={() => setIsEditing(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.button, styles.saveBtn]} 
                onPress={handleUpdateProfile}
              >
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.profileInfo}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={32} color="#3B82F6" />
            </View>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={styles.infoRow}>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Currency</Text>
                <Text style={styles.infoValue}>{user?.currency}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Theme</Text>
                <Text style={styles.infoValue}>{getThemeLabel()}</Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Theme Settings */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Appearance</Text>
        <View style={styles.themeContainer}>
          <TouchableOpacity
            style={[styles.themeButton, theme === 'light' && styles.themeButtonActive]}
            onPress={() => setTheme('light')}
          >
            <Ionicons name="sunny" size={24} color={theme === 'light' ? '#F59E0B' : '#9CA3AF'} />
            <Text style={[styles.themeText, theme === 'light' && styles.themeTextActive]}>Light</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.themeButton, theme === 'dark' && styles.themeButtonActive]}
            onPress={() => setTheme('dark')}
          >
            <Ionicons name="moon" size={24} color={theme === 'dark' ? '#6366F1' : '#9CA3AF'} />
            <Text style={[styles.themeText, theme === 'dark' && styles.themeTextActive]}>Dark</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.themeButton, theme === 'system' && styles.themeButtonActive]}
            onPress={() => setTheme('system')}
          >
            <Ionicons name="contrast" size={24} color={theme === 'system' ? '#3B82F6' : '#9CA3AF'} />
            <Text style={[styles.themeText, theme === 'system' && styles.themeTextActive]}>System</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Password */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.sectionIcon}>
            <Ionicons name="lock-closed" size={20} color="#6B7280" />
          </View>
          <Text style={styles.cardTitle}>Password</Text>
          <TouchableOpacity onPress={() => setIsChangingPassword(!isChangingPassword)}>
            <Text style={styles.editButton}>
              {isChangingPassword ? 'Cancel' : 'Change'}
            </Text>
          </TouchableOpacity>
        </View>

        {isChangingPassword && (
          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Current Password"
              secureTextEntry
              value={passwordData.currentPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, currentPassword: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="New Password"
              secureTextEntry
              value={passwordData.newPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, newPassword: text })}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm New Password"
              secureTextEntry
              value={passwordData.confirmPassword}
              onChangeText={(text) => setPasswordData({ ...passwordData, confirmPassword: text })}
            />
            <TouchableOpacity 
              style={[styles.button, styles.saveBtn, { marginTop: 8 }]} 
              onPress={handleChangePassword}
            >
              <Text style={styles.saveBtnText}>Update Password</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Logout */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.sectionIcon, { backgroundColor: '#FEE2E2' }]}>
            <Ionicons name="log-out" size={20} color="#EF4444" />
          </View>
          <View>
            <Text style={styles.cardTitle}>Logout</Text>
            <Text style={styles.logoutSubtitle}>Sign out of your account</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appInfoText}>Expense Tracker v1.0.0</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    padding: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  editButton: {
    color: '#3B82F6',
    fontWeight: '600',
    fontSize: 14,
  },
  profileInfo: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 32,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  form: {
    gap: 12,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  currencyContainer: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  currencyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  currencyButtonActive: {
    backgroundColor: '#3B82F6',
  },
  currencyText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  currencyTextActive: {
    color: '#fff',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
  },
  cancelBtnText: {
    color: '#374151',
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: '#3B82F6',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: '600',
  },
  themeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  themeButton: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  themeButtonActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#3B82F6',
  },
  themeText: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  themeTextActive: {
    color: '#3B82F6',
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoutSubtitle: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontWeight: '600',
  },
  appInfo: {
    alignItems: 'center',
    padding: 20,
  },
  appInfoText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});

export default Profile;
