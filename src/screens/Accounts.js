import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Modal from 'react-native-modal';
import api from '../utils/api';
import { formatCurrency } from '../utils/helpers';
import { useAuthStore } from '../store/authStore';
import Toast from 'react-native-toast-message';

const accountColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
  '#EC4899', '#06B6D4', '#84CC16'
];

const accountTypes = [
  { label: 'Cash', value: 'cash', icon: 'cash' },
  { label: 'Bank', value: 'bank', icon: 'business' },
  { label: 'Wallet', value: 'wallet', icon: 'wallet' },
  { label: 'Credit Card', value: 'credit_card', icon: 'card' },
  { label: 'Investment', value: 'investment', icon: 'trending-up' },
  { label: 'Other', value: 'other', icon: 'albums' },
];

const Accounts = () => {
  const { user } = useAuthStore();
  const [accounts, setAccounts] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'cash',
    balance: '',
    color: accountColors[0],
    notes: '',
  });
  const [transferData, setTransferData] = useState({
    fromAccount: '',
    toAccount: '',
    amount: '',
  });

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data.data);
      setTotalBalance(response.data.totalBalance);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAccounts();
  };

  const handleAdd = () => {
    setEditingAccount(null);
    setFormData({
      name: '',
      type: 'cash',
      balance: '',
      color: accountColors[0],
      notes: '',
    });
    setModalVisible(true);
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      type: account.type,
      balance: account.balance.toString(),
      color: account.color,
      notes: account.notes || '',
    });
    setModalVisible(true);
  };

  const handleDelete = (account) => {
    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete ${account.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`/accounts/${account._id}`);
              Toast.show({ type: 'success', text1: 'Account deleted' });
              fetchAccounts();
            } catch (error) {
              Toast.show({ type: 'error', text1: 'Failed to delete account' });
            }
          },
        },
      ]
    );
  };

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
        balance: parseFloat(formData.balance) || 0,
      };

      if (editingAccount) {
        await api.put(`/accounts/${editingAccount._id}`, payload);
        Toast.show({ type: 'success', text1: 'Account updated' });
      } else {
        await api.post('/accounts', payload);
        Toast.show({ type: 'success', text1: 'Account created' });
      }
      setModalVisible(false);
      fetchAccounts();
    } catch (error) {
      Toast.show({ 
        type: 'error', 
        text1: 'Operation failed',
        text2: error.response?.data?.message 
      });
    }
  };

  const handleTransfer = async () => {
    if (!transferData.fromAccount || !transferData.toAccount || !transferData.amount) {
      Toast.show({ type: 'error', text1: 'Please fill in all fields' });
      return;
    }

    try {
      await api.post('/accounts/transfer', {
        fromAccount: transferData.fromAccount,
        toAccount: transferData.toAccount,
        amount: parseFloat(transferData.amount),
      });
      Toast.show({ type: 'success', text1: 'Transfer completed' });
      setTransferModalVisible(false);
      setTransferData({ fromAccount: '', toAccount: '', amount: '' });
      fetchAccounts();
    } catch (error) {
      Toast.show({ 
        type: 'error', 
        text1: 'Transfer failed',
        text2: error.response?.data?.message 
      });
    }
  };

  const getAccountIcon = (type) => {
    const accountType = accountTypes.find(t => t.value === type);
    return accountType?.icon || 'albums';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Accounts</Text>
          <Text style={styles.subtitle}>
            Total: {formatCurrency(totalBalance, user?.currency)}
          </Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={[styles.addButton, styles.transferButton]} 
            onPress={() => setTransferModalVisible(true)}
          >
            <Ionicons name="swap-horizontal" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Accounts List */}
      <ScrollView
        style={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading ? (
          <ActivityIndicator size="large" color="#3B82F6" style={styles.loader} />
        ) : (
          accounts.map((account) => (
            <View key={account._id} style={styles.accountCard}>
              <View style={styles.accountHeader}>
                <View style={[styles.iconContainer, { backgroundColor: `${account.color}20` }]}>
                  <Ionicons name={getAccountIcon(account.type)} size={24} color={account.color} />
                </View>
                <View style={styles.accountInfo}>
                  <Text style={styles.accountName}>{account.name}</Text>
                  <Text style={styles.accountType}>{account.type.replace('_', ' ')}</Text>
                </View>
                <View style={styles.accountActions}>
                  <TouchableOpacity 
                    style={styles.actionButton} 
                    onPress={() => handleEdit(account)}
                  >
                    <Ionicons name="create-outline" size={18} color="#6B7280" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.actionButton} 
                    onPress={() => handleDelete(account)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={[styles.balance, { color: account.color }]}>
                {formatCurrency(account.balance, user?.currency)}
              </Text>
              {account.notes && (
                <Text style={styles.notes}>{account.notes}</Text>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal isVisible={modalVisible} onBackdropPress={() => setModalVisible(false)}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>
            {editingAccount ? 'Edit Account' : 'Add Account'}
          </Text>
          
          <TextInput
            style={styles.input}
            placeholder="Account Name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
            {accountTypes.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.typeButton,
                  formData.type === type.value && styles.typeButtonActive
                ]}
                onPress={() => setFormData({ ...formData, type: type.value })}
              >
                <Ionicons 
                  name={type.icon} 
                  size={20} 
                  color={formData.type === type.value ? '#fff' : '#6B7280'} 
                />
                <Text style={[
                  styles.typeButtonText,
                  formData.type === type.value && styles.typeButtonTextActive
                ]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {!editingAccount && (
            <TextInput
              style={styles.input}
              placeholder="Initial Balance"
              keyboardType="decimal-pad"
              value={formData.balance}
              onChangeText={(text) => setFormData({ ...formData, balance: text })}
            />
          )}

          <Text style={styles.label}>Color</Text>
          <View style={styles.colorContainer}>
            {accountColors.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorButton,
                  { backgroundColor: color },
                  formData.color === color && styles.colorButtonSelected
                ]}
                onPress={() => setFormData({ ...formData, color })}
              />
            ))}
          </View>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Notes (Optional)"
            value={formData.notes}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            multiline
            numberOfLines={2}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]} 
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]} 
              onPress={handleSubmit}
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Transfer Modal */}
      <Modal isVisible={transferModalVisible} onBackdropPress={() => setTransferModalVisible(false)}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Transfer Money</Text>
          
          <Text style={styles.label}>From Account</Text>
          <View style={styles.pickerWrapper}>
            {accounts.map((acc) => (
              <TouchableOpacity
                key={acc._id}
                style={[
                  styles.accountOption,
                  transferData.fromAccount === acc._id && styles.accountOptionSelected
                ]}
                onPress={() => setTransferData({ ...transferData, fromAccount: acc._id })}
              >
                <Text style={transferData.fromAccount === acc._id && styles.accountOptionTextSelected}>
                  {acc.name} ({formatCurrency(acc.balance, user?.currency)})
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>To Account</Text>
          <View style={styles.pickerWrapper}>
            {accounts
              .filter(acc => acc._id !== transferData.fromAccount)
              .map((acc) => (
                <TouchableOpacity
                  key={acc._id}
                  style={[
                    styles.accountOption,
                    transferData.toAccount === acc._id && styles.accountOptionSelected
                  ]}
                  onPress={() => setTransferData({ ...transferData, toAccount: acc._id })}
                >
                  <Text style={transferData.toAccount === acc._id && styles.accountOptionTextSelected}>
                    {acc.name} ({formatCurrency(acc.balance, user?.currency)})
                  </Text>
                </TouchableOpacity>
              ))}
          </View>

          <TextInput
            style={styles.input}
            placeholder="Amount"
            keyboardType="decimal-pad"
            value={transferData.amount}
            onChangeText={(text) => setTransferData({ ...transferData, amount: text })}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity 
              style={[styles.modalButton, styles.cancelButton]} 
              onPress={() => setTransferModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.saveButton]} 
              onPress={handleTransfer}
            >
              <Text style={styles.saveText}>Transfer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  addButton: {
    width: 44,
    height: 44,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  transferButton: {
    backgroundColor: '#8B5CF6',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loader: {
    marginTop: 40,
  },
  accountCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  accountHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountInfo: {
    flex: 1,
    marginLeft: 12,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  accountType: {
    fontSize: 13,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  accountActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
  },
  balance: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  notes: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
  },
  textArea: {
    height: 60,
    textAlignVertical: 'top',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  typeScroll: {
    marginBottom: 12,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  typeButtonActive: {
    backgroundColor: '#3B82F6',
  },
  typeButtonText: {
    fontSize: 13,
    color: '#6B7280',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  colorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  colorButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  colorButtonSelected: {
    borderWidth: 3,
    borderColor: '#111827',
  },
  pickerWrapper: {
    marginBottom: 12,
  },
  accountOption: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    marginBottom: 6,
  },
  accountOptionSelected: {
    backgroundColor: '#3B82F6',
  },
  accountOptionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelText: {
    color: '#374151',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#3B82F6',
  },
  saveText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default Accounts;
