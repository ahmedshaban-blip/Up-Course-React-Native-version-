import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, List, Text, useTheme } from 'react-native-paper';
import { manufacturingApi } from '../../services/manufacturingApi';

const EmployeeCommissionScreen = () => {
  const theme = useTheme();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const response = await manufacturingApi.getEmployees();
      setEmployees(response.items || []);
    } catch (error) {
      console.error('Failed to load employees', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadEmployees();
    } finally {
      setRefreshing(false);
    }
  }, [loadEmployees]);

  if (loading && employees.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>جاري تحميل الموظفين...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>عمولات الموظفين</Text>
        <Text style={styles.subtitle}>تابع أداء كل موظف والعمولة المستحقة.</Text>
      </View>

      {employees.map((employee) => (
        <Card key={employee.id} style={styles.card}>
          <Card.Title title={employee.name} subtitle={employee.role || 'بدون وظيفة'} />
          <Card.Content>
            <List.Item
              title="عدد القطع المنتجة"
              description={`${employee.total_pieces || 0} قطعة`}
              left={(props) => <List.Icon {...props} icon="tshirt-crew" />}
            />
            <List.Item
              title="إجمالي العمولات"
              description={`${(employee.total_commission || 0).toFixed(2)}$`}
              left={(props) => <List.Icon {...props} icon="cash" />}
            />
            <List.Item
              title="الآلة الرئيسية"
              description={employee.machine?.name || 'غير محدد'}
              left={(props) => <List.Icon {...props} icon="factory" />}
            />
          </Card.Content>
        </Card>
      ))}

      {employees.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>لا يوجد موظفون</Text>
          <Text style={styles.emptyDescription}>قم بإضافة الموظفين من خلال الواجهة الخلفية للبدء في تتبع العمولات.</Text>
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(0,0,0,0.6)',
  },
  card: {
    borderRadius: 18,
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 48,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyDescription: {
    textAlign: 'center',
    color: 'rgba(0,0,0,0.5)',
  },
});

export default EmployeeCommissionScreen;
