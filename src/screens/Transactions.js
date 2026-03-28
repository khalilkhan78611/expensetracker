import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../utils/api';
import TransactionList from '../components/TransactionList';
import TransactionModal from '../components/TransactionModal';
import Toast from 'react-native-toast-message';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchTransactions = async (pageNum = 1, shouldRefresh = false) => {
    try {
      const params = new URLSearchParams({
        page: pageNum,
        limit: 20,
        ...(filter && { type: filter })
      });
      
      const response = await api.get(`/transactions?${params}`);
      const newData = response.data.data;
      
      if (shouldRefresh || pageNum === 1) {
        setTransactions(newData);
      } else {
        setTransactions(prev => [...prev, ...newData]);
      }
      
      setHasMore(newData.length === 20);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions(1, true);
  }, [filter]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchTransactions(1, true);
  };

  const loadMore = () => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchTransactions(nextPage);
    }
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setModalVisible(true);
  };

  const handleAdd = () => {
    setEditingTransaction(null);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditingTransaction(null);
  };

  const handleSuccess = () => {
    fetchTransactions(1, true);
    handleCloseModal();
  };

  const handleDelete = async (transaction) => {
    try {
      await api.delete(`/transactions/${transaction._id}`);
      Toast.show({ type: 'success', text1: 'Transaction deleted' });
      fetchTransactions(1, true);
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Failed to delete transaction' });
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterButton, filter === '' && styles.filterButtonActive]}
            onPress={() => setFilter('')}
          >
            <Text style={[styles.filterText, filter === '' && styles.filterTextActive]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'income' && styles.filterButtonActive]}
            onPress={() => setFilter('income')}
          >
            <Text style={[styles.filterText, filter === 'income' && styles.filterTextActive]}>Income</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'expense' && styles.filterButtonActive]}
            onPress={() => setFilter('expense')}
          >
            <Text style={[styles.filterText, filter === 'expense' && styles.filterTextActive]}>Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, filter === 'transfer' && styles.filterButtonActive]}
            onPress={() => setFilter('transfer')}
          >
            <Text style={[styles.filterText, filter === 'transfer' && styles.filterTextActive]}>Transfer</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Transaction List */}
      <ScrollView
        style={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 20) {
            loadMore();
          }
        }}
        scrollEventThrottle={400}
      >
        {loading && transactions.length === 0 ? (
          <ActivityIndicator size="large" color="#3B82F6" style={styles.loader} />
        ) : (
          <>
            <TransactionList 
              transactions={transactions} 
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
            {loading && page > 1 && (
              <ActivityIndicator size="small" color="#3B82F6" style={styles.loader} />
            )}
          </>
        )}
      </ScrollView>

      {/* Modal */}
      <TransactionModal
        visible={modalVisible}
        transaction={editingTransaction}
        onClose={handleCloseModal}
        onSuccess={handleSuccess}
      />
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
  addButton: {
    width: 44,
    height: 44,
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  loader: {
    marginVertical: 20,
  },
});

export default Transactions;
