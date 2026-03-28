import React, { useState } from 'react';
import { useQuery, useQueryClient } from 'react-query';
import { Plus, Wallet, ArrowRightLeft, Trash2, Edit2, Landmark, CreditCard, PiggyBank } from 'lucide-react';
import api from '../utils/api';
import { formatCurrency } from '../utils/helpers';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const fetchAccounts = async () => {
  const response = await api.get('/accounts');
  return response.data;
};

const accountIcons = {
  cash: Wallet,
  bank: Landmark,
  wallet: Wallet,
  credit_card: CreditCard,
  investment: PiggyBank,
  other: Wallet
};

const Accounts = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery('accounts', fetchAccounts);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this account?')) return;
    
    try {
      await api.delete(`/accounts/${id}`);
      toast.success('Account deleted');
      refetch();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accounts</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Total Balance: <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(data?.totalBalance || 0, user?.currency)}</span>
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="btn-secondary flex items-center space-x-2"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Transfer</span>
          </button>
          <button
            onClick={() => {
              setEditingAccount(null);
              setIsModalOpen(true);
            }}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Accounts Grid */}
      {isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.data?.map((account) => {
            const Icon = accountIcons[account.type] || Wallet;
            return (
              <div key={account._id} className="card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${account.color}20` }}
                    >
                      <Icon className="w-6 h-6" style={{ color: account.color }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{account.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{account.type.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleEdit(account)}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(account._id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatCurrency(account.balance, user?.currency)}
                  </p>
                  {account.notes && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{account.notes}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Account Modal */}
      {isModalOpen && (
        <AccountModal
          account={editingAccount}
          onClose={() => {
            setIsModalOpen(false);
            setEditingAccount(null);
          }}
          onSuccess={() => {
            refetch();
            setIsModalOpen(false);
            setEditingAccount(null);
          }}
        />
      )}

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <TransferModal
          accounts={data?.data || []}
          onClose={() => setIsTransferModalOpen(false)}
          onSuccess={() => {
            refetch();
            setIsTransferModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

const AccountModal = ({ account, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: account?.name || '',
    type: account?.type || 'cash',
    balance: account?.balance || 0,
    icon: account?.icon || 'wallet',
    color: account?.color || '#3B82F6',
    notes: account?.notes || ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (account) {
        await api.put(`/accounts/${account._id}`, formData);
        toast.success('Account updated');
      } else {
        await api.post('/accounts', formData);
        toast.success('Account created');
      }
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-gray-900/50" onClick={onClose} />
        <div className="relative bg-white dark:bg-dark-card rounded-xl shadow-xl max-w-md w-full p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {account ? 'Edit Account' : 'Add Account'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Account Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input"
                required
              />
            </div>

            <div>
              <label className="label">Account Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="input"
              >
                <option value="cash">Cash</option>
                <option value="bank">Bank Account</option>
                <option value="wallet">Wallet</option>
                <option value="credit_card">Credit Card</option>
                <option value="investment">Investment</option>
                <option value="other">Other</option>
              </select>
            </div>

            {!account && (
              <div>
                <label className="label">Initial Balance</label>
                <input
                  type="number"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: parseFloat(e.target.value) })}
                  className="input"
                  step="0.01"
                />
              </div>
            )}

            <div>
              <label className="label">Color</label>
              <div className="flex space-x-2">
                {['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'].map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className={`w-8 h-8 rounded-full ${formData.color === color ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="label">Notes (Optional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input"
                rows="2"
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button type="button" onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
              <button type="submit" disabled={isLoading} className="flex-1 btn-primary">
                {isLoading ? 'Saving...' : account ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const TransferModal = ({ accounts, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    fromAccount: '',
    toAccount: '',
    amount: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await api.post('/accounts/transfer', {
        fromAccount: formData.fromAccount,
        toAccount: formData.toAccount,
        amount: parseFloat(formData.amount)
      });
      toast.success('Transfer completed');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-gray-900/50" onClick={onClose} />
        <div className="relative bg-white dark:bg-dark-card rounded-xl shadow-xl max-w-md w-full p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Transfer Money</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">From Account</label>
              <select
                value={formData.fromAccount}
                onChange={(e) => setFormData({ ...formData, fromAccount: e.target.value })}
                className="input"
                required
              >
                <option value="">Select account</option>
                {accounts.map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name} (${acc.balance.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">To Account</label>
              <select
                value={formData.toAccount}
                onChange={(e) => setFormData({ ...formData, toAccount: e.target.value })}
                className="input"
                required
              >
                <option value="">Select account</option>
                {accounts.filter(a => a._id !== formData.fromAccount).map((acc) => (
                  <option key={acc._id} value={acc._id}>
                    {acc.name} (${acc.balance.toFixed(2)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Amount</label>
              <input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="input"
                step="0.01"
                min="0.01"
                required
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <button type="button" onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
              <button type="submit" disabled={isLoading} className="flex-1 btn-primary">
                {isLoading ? 'Processing...' : 'Transfer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Accounts;
