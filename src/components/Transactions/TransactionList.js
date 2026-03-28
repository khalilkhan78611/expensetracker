import React from 'react';
import { ArrowUpRight, ArrowDownRight, ArrowLeftRight, Clock } from 'lucide-react';
import { formatCurrency, formatDateRelative } from '../utils/helpers';
import { useAuthStore } from '../store/authStore';

const iconMap = {
  'Food & Dining': 'utensils',
  'Transportation': 'car',
  'Shopping': 'shopping-bag',
  'Entertainment': 'film',
  'Bills & Utilities': 'file-text',
  'Healthcare': 'heart-pulse',
  'Education': 'graduation-cap',
  'Travel': 'plane',
  'Salary': 'banknote',
  'Freelance': 'laptop',
  'Investments': 'trending-up',
  'Gifts': 'gift'
};

const TransactionList = ({ transactions = [], showViewAll = false, onViewAll }) => {
  const { user } = useAuthStore();

  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <p>No transactions yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => {
        const isIncome = transaction.type === 'income';
        const isExpense = transaction.type === 'expense';
        const isTransfer = transaction.type === 'transfer';

        return (
          <div
            key={transaction._id}
            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="flex items-center space-x-3">
              {/* Icon */}
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isIncome
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                    : isExpense
                    ? 'bg-red-100 dark:bg-red-900/30 text-red-600'
                    : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                }`}
              >
                {isIncome && <ArrowDownRight className="w-5 h-5" />}
                {isExpense && <ArrowUpRight className="w-5 h-5" />}
                {isTransfer && <ArrowLeftRight className="w-5 h-5" />}
              </div>

              {/* Details */}
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {transaction.description || transaction.category?.name || 'Transaction'}
                </p>
                <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <span>{transaction.account?.name}</span>
                  {transaction.category?.name && (
                    <>
                      <span>•</span>
                      <span>{transaction.category.name}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Amount & Date */}
            <div className="text-right">
              <p
                className={`font-semibold ${
                  isIncome
                    ? 'text-green-600 dark:text-green-400'
                    : isExpense
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-blue-600 dark:text-blue-400'
                }`}
              >
                {isIncome ? '+' : isExpense ? '-' : ''}
                {formatCurrency(transaction.amount, user?.currency)}
              </p>
              <div className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="w-3 h-3" />
                <span>{formatDateRelative(transaction.date)}</span>
              </div>
            </div>
          </div>
        );
      })}

      {showViewAll && (
        <button
          onClick={onViewAll}
          className="w-full py-3 text-center text-primary-600 hover:text-primary-700 font-medium text-sm border-t border-gray-200 dark:border-gray-700"
        >
          View All Transactions
        </button>
      )}
    </div>
  );
};

export default TransactionList;
