import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Modal from 'react-native-modal';
import RNPickerSelect from 'react-native-picker-select';
import api from '../utils/api';
import Toast from 'react-native-toast-message';
import { formatCurrency } from '../utils/helpers';
import { useAuthStore } from '../store/authStore';

const TransactionModal = ({ visible, transaction, onClose, onSuccess }) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    account: '',
    toAccount: '',
    description: '',
  });
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);

  useEffect(() => {
    if (visible) {
      fetchData();
      if (transaction) {
        setFormData({
          type: transaction.type,
          amount: transaction.amount.toString(),
          category: transaction.category?._id || '',
          account: transaction.account?._id || '',
          toAccount: transaction.toAccount?._id || '',
          description: transaction.description || '',
        });
      } else {
        setFormData({
          type: 'expense',
          amount: '',
          category: '',
          account: '',
          toAccount: '',
          description: '',
        });
      }
    }
  }, [visible, transaction]);

  const fetchData = async () => {
    setFetchingData(true);
    try {
      const [categoriesRes, accountsRes] = await Promise.all([
        api.get('/categories'),
        api.get('/accounts'),
      ]);
      setCategories(categoriesRes.data.data);
      setAccounts(accountsRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setFetchingData(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.amount || !formData.account) {
      Toast.show({ type: 'error', text1: 'Please fill in required fields' });
      return;
    }

    if (formData.type !== 'transfer' && !formData.category) {
      Toast.show({ type: 'error', text1: 'Please select a category' });
      return;
    }

    if (formData.type === 'transfer' && !formData.toAccount) {
      Toast.show({ type: 'error', text1: 'Please select destination account' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
        date: new Date().toISOString(),
      };

      if (transaction) {
        await api.put(`/transactions/${transaction._id}`, payload);
        Toast.show({ type: 'success', text1: 'Transaction updated' });
      } else {
        await api.post('/transactions', payload);
        Toast.show({ type: 'success', text1: 'Transaction added' });
      }
      onSuccess();
    } catch (error) {
      Toast.show({ 
        type: 'error', 
        text1: 'Operation failed', 
        text2: error.response?.data?.message 
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter(c => 
    formData.type === 'transfer' ? true : c.type === formData.type
  );

  const typeButtons = [
    { key: 'income', label: 'Income', color: '#10B981', icon: 'arrow-down-circle' },
    { key: 'expense', label: 'Expense', color: '#EF4444', icon: 'arrow-up-circle' },
    { key: 'transfer', label: 'Transfer', color: '#3B82F6', icon: 'swap-horizontal' },
  ];

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      style={styles.modal}
      avoidKeyboard
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {transaction ? 'Edit Transaction' : 'Add Transaction'}
          </Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {fetchingData ? (
          <ActivityIndicator size="large" color="#3B82F6" style={styles.loader} />
        ) : (
          <ScrollView style={styles.form}>
            {/* Type Selection */}
            <View style={styles.typeContainer}>
              {typeButtons.map((type) => (
                <TouchableOpacity
                  key={type.key}
                  style={[
                    styles.typeButton,
                    formData.type === type.key && { 
                      backgroundColor: `${type.color}20`,
                      borderColor: type.color 
                    }
                  ]}
                  onPress={() => setFormData({ ...formData, type: type.key, category: '' })}
                >
                  <Ionicons 
                    name={type.icon} 
                    size={20} 
                    color={formData.type === type.key ? type.color : '#6B7280'} 
                  />
                  <Text style={[
                    styles.typeText,
                    formData.type === type.key && { color: type.color }
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Amount */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Amount</Text>
              <TextInput
                style={styles.input}
                value={formData.amount}
                onChangeText={(text) => setFormData({ ...formData, amount: text })}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Account Selection */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {formData.type === 'transfer' ? 'From Account' : 'Account'}
              </Text>
              <View style={styles.pickerContainer}>
                <RNPickerSelect
                  value={formData.account}
                  onValueChange={(value) => setFormData({ ...formData, account: value })}
                  items={accounts.map(acc => ({
                    label: `${acc.name} (${formatCurrency(acc.balance, user?.currency)})`,
                    value: acc._id,
                  }))}
                  placeholder={{ label: 'Select account', value: '' }}
                  style={pickerStyles}
                />
              </View>
            </View>

            {/* To Account (for transfers) */}
            {formData.type === 'transfer' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>To Account</Text>
                <View style={styles.pickerContainer}>
                  <RNPickerSelect
                    value={formData.toAccount}
                    onValueChange={(value) => setFormData({ ...formData, toAccount: value })}
                    items={accounts
                      .filter(acc => acc._id !== formData.account)
                      .map(acc => ({
                        label: `${acc.name} (${formatCurrency(acc.balance, user?.currency)})`,
                        value: acc._id,
                      }))}
                    placeholder={{ label: 'Select destination', value: '' }}
                    style={pickerStyles}
                  />
                </View>
              </View>
            )}

            {/* Category (not for transfers) */}
            {formData.type !== 'transfer' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Category</Text>
                <View style={styles.pickerContainer}>
                  <RNPickerSelect
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                    items={filteredCategories.map(cat => ({
                      label: cat.name,
                      value: cat._id,
                    }))}
                    placeholder={{ label: 'Select category', value: '' }}
                    style={pickerStyles}
                  />
                </View>
              </View>
            )}

            {/* Description */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="e.g., Grocery shopping"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={2}
              />
            </View>
          </ScrollView>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.submitButton, loading && styles.submitButtonDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitText}>
                {transaction ? 'Update' : 'Add'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const pickerStyles = {
  inputIOS: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: '#111827',
  },
  inputAndroid: {
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: '#111827',
  },
  placeholderColor: '#9CA3AF',
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  loader: {
    padding: 40,
  },
  form: {
    padding: 20,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  textArea: {
    height: 70,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  submitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default TransactionModal;
