import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Card, Chip, ProgressBar, Text, useTheme } from 'react-native-paper';
import { manufacturingApi } from '../../services/manufacturingApi';

const RollInventoryScreen = () => {
  const theme = useTheme();
  const [rolls, setRolls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadRolls = useCallback(async () => {
    setLoading(true);
    try {
      const response = await manufacturingApi.getRolls();
      setRolls(response.items || []);
    } catch (error) {
      console.error('Failed to load rolls', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRolls();
  }, [loadRolls]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadRolls();
    } finally {
      setRefreshing(false);
    }
  }, [loadRolls]);

  const totals = useMemo(() => {
    const lengthTotal = rolls.reduce((acc, roll) => acc + (roll.length_meters || 0), 0);
    const lengthAvailable = rolls.reduce((acc, roll) => acc + (roll.available_length || 0), 0);
    const cost = rolls.reduce((acc, roll) => acc + (roll.total_cost || 0), 0);
    return { lengthTotal, lengthAvailable, cost };
  }, [rolls]);

  if (loading && rolls.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>جاري تحميل الرولات...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>مخزون الرولات</Text>
        <Text style={styles.subtitle}>تابع حالة كل رول وعدد الأمتار المتاحة.</Text>
      </View>

      <Card style={styles.summaryCard}>
        <Card.Content>
          <Text style={styles.summaryTitle}>ملخص سريع</Text>
          <Text style={styles.summaryItem}>{`إجمالي الأمتار: ${totals.lengthTotal} متر`}</Text>
          <Text style={styles.summaryItem}>{`الأمتار المتاحة: ${totals.lengthAvailable} متر`}</Text>
          <Text style={styles.summaryItem}>{`القيمة الإجمالية: ${totals.cost.toFixed(2)}$`}</Text>
        </Card.Content>
      </Card>

      {rolls.map((roll) => {
        const utilization = roll.utilization_percent ?? 0;
        return (
          <Card key={roll.id} style={styles.card}>
            <Card.Title title={`رول ${roll.fabric_type || 'غير معروف'}`} subtitle={roll.supplier?.name || 'بدون مورد'} />
            <Card.Content>
              <View style={styles.row}>
                <Text style={styles.label}>الطول الكلي:</Text>
                <Text style={styles.value}>{roll.length_meters} متر</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>المتاح:</Text>
                <Text style={styles.value}>{roll.available_length} متر</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>سعر المتر:</Text>
                <Text style={styles.value}>{roll.cost_per_meter}$</Text>
              </View>
              <View style={styles.progressRow}>
                <Text style={styles.label}>نسبة الاستخدام:</Text>
                <Text style={styles.value}>{`${utilization}%`}</Text>
              </View>
              <ProgressBar progress={(utilization || 0) / 100} style={styles.progressBar} color={theme.colors.primary} />
              <View style={styles.chipRow}>
                <Chip icon="warehouse">الموقع: {roll.warehouse_location || 'غير محدد'}</Chip>
                <Chip icon={roll.status === 'depleted' ? 'close-circle' : 'check-circle'}>{roll.status === 'depleted' ? 'مستهلك' : 'متاح'}</Chip>
              </View>
            </Card.Content>
          </Card>
        );
      })}

      {rolls.length === 0 && !loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>لا يوجد مخزون مسجل</Text>
          <Text style={styles.emptyDescription}>يمكنك إضافة رولات جديدة من خلال الواجهة الخلفية.</Text>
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
  summaryCard: {
    borderRadius: 18,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  summaryItem: {
    fontSize: 14,
    marginBottom: 4,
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
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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

export default RollInventoryScreen;
