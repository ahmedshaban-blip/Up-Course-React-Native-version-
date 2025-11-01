import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Divider, IconButton, List, Text, useTheme } from 'react-native-paper';
import { manufacturingApi } from '../../services/manufacturingApi';

const SupplierManagementScreen = () => {
  const theme = useTheme();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await manufacturingApi.getSuppliers();
      setSuppliers(response.items || []);
    } catch (error) {
      console.error('Failed to load suppliers', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadSuppliers();
    } finally {
      setRefreshing(false);
    }
  }, [loadSuppliers]);

  if (loading && suppliers.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>جاري تحميل الموردين...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>إدارة الموردين</Text>
        <Text style={styles.subtitle}>تعرف على تفاصيل الموردين والرولات المتاحة لديهم.</Text>
      </View>

      {suppliers.map((supplier) => (
        <Card key={supplier.id} style={styles.card}>
          <Card.Title
            title={supplier.name}
            subtitle={`نوع القماش: ${supplier.fabric_type || 'غير محدد'}`}
            left={(props) => <IconButton {...props} icon="account" />}
          />
          <Card.Content>
            <View style={styles.row}>
              <Text style={styles.label}>رقم الهاتف:</Text>
              <Text style={styles.value}>{supplier.phone || 'غير متوفر'}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>سعر المتر الافتراضي:</Text>
              <Text style={styles.value}>{supplier.default_roll_price_per_meter?.toFixed?.(2) ?? '0.00'}$</Text>
            </View>
            {supplier.notes ? (
              <View style={styles.row}>
                <Text style={styles.label}>ملاحظات:</Text>
                <Text style={styles.value}>{supplier.notes}</Text>
              </View>
            ) : null}
            <Divider style={styles.divider} />
            <List.Section>
              <List.Subheader>الرولات المسلمة</List.Subheader>
              {(supplier.rolls || []).map((roll) => (
                <List.Item
                  key={roll.id}
                  title={`رول ${roll.fabric_type} - ${roll.length_meters} متر`}
                  description={`متبقي ${roll.available_length} متر · سعر المتر ${roll.cost_per_meter}$`}
                  left={(props) => <List.Icon {...props} icon={roll.status === 'depleted' ? 'close-circle' : 'warehouse'} />}
                />
              ))}
              {(supplier.rolls || []).length === 0 && <List.Item title="لا توجد رولات مسجلة" />}
            </List.Section>
          </Card.Content>
        </Card>
      ))}

      {suppliers.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>لا يوجد موردون بعد</Text>
          <Text style={styles.emptyDescription}>يمكنك إضافة موردين من خلال الواجهة الخلفية أو استيراد البيانات.</Text>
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    color: 'rgba(0,0,0,0.7)',
  },
  value: {
    fontWeight: '500',
  },
  divider: {
    marginVertical: 8,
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

export default SupplierManagementScreen;
