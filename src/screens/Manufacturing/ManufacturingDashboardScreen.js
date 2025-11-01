import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ActivityIndicator, Avatar, Card, Chip, Text, Title, useTheme } from 'react-native-paper';
import { manufacturingApi } from '../../services/manufacturingApi';

const SummaryCard = ({ icon, title, value, subtitle, color }) => {
  const theme = useTheme();
  return (
    <Card style={[styles.summaryCard, { backgroundColor: color || theme.colors.surfaceVariant }]}> 
      <Card.Content style={styles.summaryContent}>
        <Avatar.Icon size={48} icon={icon} style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} />
        <View style={styles.summaryText}>
          <Text style={styles.summaryTitle}>{title}</Text>
          <Title style={styles.summaryValue}>{value}</Title>
          {subtitle ? <Text style={styles.summarySubtitle}>{subtitle}</Text> : null}
        </View>
      </Card.Content>
    </Card>
  );
};

const SectionCard = ({ title, children }) => (
  <Card style={styles.sectionCard}>
    <Card.Content>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </Card.Content>
  </Card>
);

const ManufacturingDashboardScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const data = await manufacturingApi.getSummary();
      setSummary(data);
    } catch (error) {
      console.error('Failed to load dashboard', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await fetchSummary();
    } finally {
      setRefreshing(false);
    }
  }, [fetchSummary]);

  if (loading && !summary) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>جاري تحميل لوحة التحكم...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.contentContainer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.screenTitle}>لوحة تحكم التصنيع</Text>
      <Text style={styles.screenSubtitle}>راقب الإنتاج والموردين في لمحة واحدة.</Text>
      <View style={styles.quickActions}>
        <Chip icon="account-group" onPress={() => navigation.navigate('SupplierManagement')}>الموردون</Chip>
        <Chip icon="warehouse" onPress={() => navigation.navigate('RollInventory')}>الرولات</Chip>
        <Chip icon="play-circle" onPress={() => navigation.navigate('ProductionOrder')}>أمر إنتاج</Chip>
        <Chip icon="cash" onPress={() => navigation.navigate('EmployeeCommission')}>عمولات الموظفين</Chip>
      </View>

      <View style={styles.summaryGrid}>
        <SummaryCard icon="account-group" title="الموردون" value={summary?.totals?.suppliers ?? 0} subtitle="شركاء التوريد" color="#E8F5E9" />
        <SummaryCard icon="cube" title="الرولات" value={summary?.totals?.rolls ?? 0} subtitle="الرولات المسجلة" color="#FFF3E0" />
        <SummaryCard icon="tshirt-crew" title="المنتجات" value={summary?.totals?.products ?? 0} subtitle="تصاميم جاهزة" color="#E3F2FD" />
        <SummaryCard icon="factory" title="الآلات" value={summary?.totals?.orders ?? 0} subtitle="أوامر الإنتاج" color="#F3E5F5" />
      </View>

      <View style={styles.summaryGrid}>
        <SummaryCard icon="cash" title="الإيراد" value={`${summary?.totals?.revenue?.toFixed?.(2) ?? '0.00'}$`} subtitle="إجمالي مبيعات القطع" color="#FFFDE7" />
        <SummaryCard icon="chart-line" title="الربح" value={`${summary?.totals?.profit?.toFixed?.(2) ?? '0.00'}$`} subtitle="صافى الأرباح" color="#E0F7FA" />
        <SummaryCard icon="account-cash" title="تكلفة العمالة" value={`${summary?.totals?.labor_cost?.toFixed?.(2) ?? '0.00'}$`} subtitle="عمولات الموظفين" color="#FCE4EC" />
        <SummaryCard icon="warehouse" title="المخزون النشط" value={summary?.inventory?.active_rolls ?? 0} subtitle="رولات بها خام" color="#F1F8E9" />
      </View>

      <SectionCard title="الإنتاج حسب المنتج">
        {summary?.pieces_by_product?.length ? (
          summary.pieces_by_product.map((item) => (
            <Chip key={item.product} style={styles.chip} icon="package-variant">
              {`${item.product}: ${item.pieces} قطعة`}
            </Chip>
          ))
        ) : (
          <Text style={styles.emptyText}>لم يتم تسجيل إنتاج بعد.</Text>
        )}
      </SectionCard>

      <SectionCard title="أعلى الموظفين حسب العمولات">
        {summary?.commission_by_employee?.length ? (
          summary.commission_by_employee.map((item) => (
            <Chip key={item.employee} style={styles.chip} icon="account-cash">
              {`${item.employee}: ${item.commission.toFixed(2)}$`}
            </Chip>
          ))
        ) : (
          <Text style={styles.emptyText}>لا توجد بيانات عمولات حالياً.</Text>
        )}
      </SectionCard>

      <SectionCard title="إجمالي القطع لكل مورد">
        {summary?.supplier_totals?.length ? (
          summary.supplier_totals.map((item) => (
            <Chip key={item.supplier} style={styles.chip} icon="account">
              {`${item.supplier}: ${item.pieces} قطعة`}
            </Chip>
          ))
        ) : (
          <Text style={styles.emptyText}>لم يتم استهلاك خامات الموردين بعد.</Text>
        )}
      </SectionCard>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 24,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  screenSubtitle: {
    fontSize: 16,
    marginBottom: 24,
    color: 'rgba(0,0,0,0.6)',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryCard: {
    width: '48%',
    borderRadius: 18,
    marginBottom: 12,
    elevation: 2,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  summaryText: {
    flex: 1,
  },
  summaryTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  summaryValue: {
    fontWeight: '700',
  },
  summarySubtitle: {
    fontSize: 12,
    color: 'rgba(0,0,0,0.5)',
  },
  sectionCard: {
    borderRadius: 18,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  sectionBody: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: 'rgba(0,0,0,0.5)',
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
});

export default ManufacturingDashboardScreen;
