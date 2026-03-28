import React, { useState, useEffect } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { useQuery, useQueryClient } from 'react-query';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const fetchCategories = async (type) => {
  const response = await api.get(`/categories${type ? `?type=${type}` : ''}`);
  return response.data.data;
};

const fetchAccounts = async () => {
  const response = await api.get('/accounts');
  return response.data.data;
};

const TransactionModal = ({ transaction, onClose, onSuccess }) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    account: '',
    toAccount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [isLoading, setIsLoading] = useState(false);

  const { data: categories } = useQuery(
    ['categories', formData.type === 'transfer' ? '' : formData.type],
    () => fetchCategories(formData.type === 'transfer' ? '' : formData.type)
  );
  
  const { data: accounts } = useQuery('accounts', fetchAccounts);

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category?._id || '',
        account: transaction.account?._id || '',
        toAccount: transaction.toAccount?._id || '',
        description: transaction.description || '',
        date: new Date(transaction.date).toISOString().split('T')[0]
      });
    }
  }, [transaction]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const payload = {
        ...formData,
        amount: parseFloat(formData.amount)
      };

      if (transaction) {
        await api.put(`/transactions/${transaction._id}`, payload);
        toast.success('Transaction updated');
      } else {
        await api.post('/transactions', payload);
        toast.success('Transaction added');
      }

      queryClient.invalidateQueries('transactions');
      queryClient.invalidateQueries('dashboardSummary');
      queryClient.invalidateQueries('accounts');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Filter categories based on type
  const filteredCategories = categories?.filter(c => 
    formData.type === 'transfer' ? true : c.type === formData.type
  ) || [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div className="fixed inset-0 transition-opacity bg-gray-900/50" onClick={onClose} />

        <div className="inline-block align-bottom bg-white dark:bg-dark-card rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full">
          <form onSubmit={handleSubmit}>
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {transaction ? 'Edit Transaction' : 'Add Transaction'}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              {/* Type */}
              <div>
                <label className="label">Transaction Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['income', 'expense', 'transfer'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, type, category: '' }))}
                      className={`py-2 px-4 rounded-lg font-medium capitalize transition-colors ${
                        formData.type === type
                          ? type === 'income'
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                            : type === 'expense'
                            ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                            : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="label">Amount</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  className="input"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                />
              </div>

              {/* Accounts */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="label">
                    {formData.type === 'transfer' ? 'From Account' : 'Account'}
                  </label>
                  <select
                    name="account"
                    value={formData.account}
                    onChange={handleChange}
                    className="input"
                    required
                  >
                    <option value="">Select account</option>
                    {accounts?.map((account) => (
                      <option key={account._id} value={account._id}>
                        {account.name} (${account.balance.toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                {formData.type === 'transfer' && (
                  <>
                    <div className="flex justify-center">
                      <ArrowRight className="w-5 h-5 text-gray-400 rotate-90" />
                    </div>
                    <div>
                      <label className="label">To Account</label>
                      <select
                        name="toAccount"
                        value={formData.toAccount}
                        onChange={handleChange}
                        className="input"
                        required
                      >
                        <option value="">Select account</option>
                        {accounts?.filter(a => a._id !== formData.account).map((account) => (
                          <option key={account._id} value={account._id}>
                            {account.name} (${account.balance.toFixed(2)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </>
                )}
              </div>

              {/* Category (not for transfers) */}
              {formData.type !== 'transfer' && (
                <div>
                  <label className="label">Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="input"
                    required
                  >
                    <option value="">Select category</option>
                    {filteredCategories?.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Description */}
              <div>
                <label className="label">Description (Optional)</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="input"
                  placeholder="e.g., Grocery shopping"
                />
              </div>

              {/* Date */}
              <div>
                <label className="label">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="input"
                  required
                />
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : transaction ? 'Update' : 'Add'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TransactionModal;
