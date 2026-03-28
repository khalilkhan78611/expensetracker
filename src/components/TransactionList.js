import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency, formatDateRelative } from '../utils/helpers';
import { useAuthStore } from '../store/authStore';

const TransactionList = ({ transactions = [], onEdit, onDelete }) => {
  const { user } = useAuthStore();

  if (transactions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No transactions yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {transactions.map((transaction, index) => {
        const isIncome = transaction.type === 'income';
        const isExpense = transaction.type === 'expense';
        const isTransfer = transaction.type === 'transfer';

        let iconName = 'swap-horizontal';
        let iconColor = '#6B7280';
        let bgColor = '#F3F4F6';

        if (isIncome) {
          iconName = 'arrow-down-circle';
          iconColor = '#10B981';
          bgColor = '#D1FAE5';
        } else if (isExpense) {
          iconName = 'arrow-up-circle';
          iconColor = '#EF4444';
          bgColor = '#FEE2E2';
        } else if (isTransfer) {
          iconName = 'swap-horizontal';
          iconColor = '#3B82F6';
          bgColor = '#DBEAFE';
        }

        return (
          <TouchableOpacity 
            key={transaction._id || index}
            style={styles.transactionItem}
            onPress={() => onEdit && onEdit(transaction)}
          >
            <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
              <Ionicons name={iconName} size={24} color={iconColor} />
            </View>

            <View style={styles.detailsContainer}>
              <Text style={styles.description}>
                {transaction.description || transaction.category?.name || 'Transaction'}
              </Text>
              <Text style={styles.subDetails}>
                {transaction.account?.name}
                {transaction.category?.name && ` • ${transaction.category.name}`}
              </Text>
            </View>

            <View style={styles.amountContainer}>
              <Text style={[
                styles.amount,
                { color: isIncome ? '#10B981' : isExpense ? '#EF4444' : '#3B82F6' }
              ]}>
                {isIncome ? '+' : isExpense ? '-' : ''}
                {formatCurrency(transaction.amount, user?.currency)}
              </Text>
              <Text style={styles.date}>
                {formatDateRelative(transaction.date)}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsContainer: {
    flex: 1,
    marginLeft: 12,
  },
  description: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  subDetails: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
});

export default TransactionList;
