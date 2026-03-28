import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-chart-kit';
import api from '../utils/api';
import { useAuthStore } from '../store/authStore';
import { formatCurrency } from '../utils/helpers';
import TransactionList from '../components/TransactionList';

const screenWidth = Dimensions.get('window').width;

const Dashboard = () => {
  const { user } = useAuthStore();
  const [summary, setSummary] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [summaryRes, categoryRes, trendRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/category-breakdown?type=expense'),
        api.get('/dashboard/monthly-trend?months=6'),
      ]);
      setSummary(summaryRes.data.data);
      setCategoryData(categoryRes.data.data);
      setMonthlyTrend(trendRes.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const stats = [
    {
      title: 'Total Balance',
      value: summary?.totalBalance || 0,
      icon: 'wallet',
      color: '#3B82F6',
    },
    {
      title: 'Monthly Income',
      value: summary?.monthlyIncome || 0,
      icon: 'arrow-up-circle',
      color: '#10B981',
    },
    {
      title: 'Monthly Expenses',
      value: summary?.monthlyExpense || 0,
      icon: 'arrow-down-circle',
      color: '#EF4444',
    },
    {
      title: 'Savings',
      value: summary?.monthlySavings || 0,
      icon: 'piggy-bank',
      color: '#8B5CF6',
    },
  ];

  const chartConfig = {
    backgroundColor: '#fff',
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(107, 114, 128, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#3B82F6',
    },
  };

  const pieChartData = categoryData.slice(0, 6).map((item) => ({
    name: item.name,
    amount: item.total,
    color: item.color,
    legendFontColor: '#6B7280',
    legendFontSize: 12,
  }));

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'User'}</Text>
        <Text style={styles.subtitle}>Here's your financial overview</Text>
      </View>

      {/* Stats Cards */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.statsContainer}
        contentContainerStyle={styles.statsContent}
      >
        {stats.map((stat, index) => (
          <View key={index} style={[styles.statCard, { borderLeftColor: stat.color }]}>
            <View style={[styles.iconContainer, { backgroundColor: `${stat.color}20` }]}>
              <Ionicons name={stat.icon} size={24} color={stat.color} />
            </View>
            <Text style={styles.statValue}>
              {formatCurrency(stat.value, user?.currency)}
            </Text>
            <Text style={styles.statTitle}>{stat.title}</Text>
          </View>
        ))}
      </ScrollView>

      {/* Charts */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Expense Breakdown</Text>
        {pieChartData.length > 0 ? (
          <PieChart
            data={pieChartData}
            width={screenWidth - 32}
            height={180}
            chartConfig={chartConfig}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="0"
            absolute
          />
        ) : (
          <Text style={styles.noDataText}>No expense data available</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Monthly Trend</Text>
        {monthlyTrend.length > 0 ? (
          <LineChart
            data={{
              labels: monthlyTrend.slice(-6).map(m => m.monthName),
              datasets: [
                {
                  data: monthlyTrend.slice(-6).map(m => m.income),
                  color: () => '#10B981',
                },
                {
                  data: monthlyTrend.slice(-6).map(m => m.expense),
                  color: () => '#EF4444',
                },
              ],
            }}
            width={screenWidth - 32}
            height={200}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        ) : (
          <Text style={styles.noDataText}>No trend data available</Text>
        )}
      </View>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <TransactionList transactions={summary?.recentTransactions || []} />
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
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  statsContainer: {
    maxHeight: 140,
  },
  statsContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    minWidth: 150,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  section: {
    backgroundColor: '#fff',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  noDataText: {
    textAlign: 'center',
    color: '#9CA3AF',
    paddingVertical: 20,
  },
});

export default Dashboard;
