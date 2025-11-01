import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { Button, Card, HelperText, Text, TextInput, useTheme } from 'react-native-paper';
import SelectField from '../../components/manufacturing/SelectField';
import { manufacturingApi } from '../../services/manufacturingApi';

const INITIAL_FORM = {
  supplier: null,
  roll: null,
  product: null,
  machine: null,
  employee: null,
  piecesRequested: '',
  salePricePerPiece: '',
  employeeCommissionPerPiece: '',
  notes: '',
};

const ProductionOrderScreen = () => {
  const theme = useTheme();
  const [form, setForm] = useState(INITIAL_FORM);
  const [dataSets, setDataSets] = useState({ suppliers: [], rolls: [], products: [], machines: [], employees: [] });
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [capacity, setCapacity] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [suppliersRes, rollsRes, productsRes, machinesRes, employeesRes] = await Promise.all([
        manufacturingApi.getSuppliers(),
        manufacturingApi.getRolls(),
        manufacturingApi.getProducts(),
        manufacturingApi.getMachines(),
        manufacturingApi.getEmployees(),
      ]);
      setDataSets({
        suppliers: suppliersRes.items || [],
        rolls: rollsRes.items || [],
        products: productsRes.items || [],
        machines: machinesRes.items || [],
        employees: employeesRes.items || [],
      });
    } catch (error) {
      console.error('Failed to load form data', error);
      Alert.alert('خطأ', 'تعذر تحميل البيانات، حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (form.roll && form.product) {
      manufacturingApi
        .getRollCapacity(form.roll.id, form.product.id)
        .then((response) => setCapacity(response.pieces_available_for_product))
        .catch((error) => {
          console.error('Failed to calculate capacity', error);
          setCapacity(null);
        });
    } else {
      setCapacity(null);
    }
  }, [form.roll, form.product]);

  const updateForm = (changes) => setForm((prev) => ({ ...prev, ...changes }));

  const handleSelectSupplier = (supplier) => {
    updateForm({ supplier, roll: null });
  };

  const filteredRolls = useMemo(() => {
    if (!form.supplier) return dataSets.rolls;
    return dataSets.rolls.filter((roll) => roll.supplier_id === form.supplier.id);
  }, [dataSets.rolls, form.supplier]);

  const handleSubmit = async () => {
    if (!form.supplier || !form.roll || !form.product || !form.machine || !form.employee) {
      Alert.alert('بيانات ناقصة', 'برجاء اختيار المورد والرول والمنتج والآلة والموظف.');
      return;
    }
    if (!form.piecesRequested || !form.salePricePerPiece) {
      Alert.alert('بيانات ناقصة', 'عدد القطع وسعر البيع لكل قطعة مطلوبان.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        supplier_id: form.supplier.id,
        roll_id: form.roll.id,
        product_id: form.product.id,
        machine_id: form.machine.id,
        employee_id: form.employee.id,
        pieces_requested: Number(form.piecesRequested),
        pieces_produced: Number(form.piecesRequested),
        sale_price_per_piece: Number(form.salePricePerPiece),
        employee_commission_per_piece: form.employeeCommissionPerPiece ? Number(form.employeeCommissionPerPiece) : undefined,
        notes: form.notes,
      };
      const response = await manufacturingApi.createProductionOrder(payload);
      Alert.alert('تم الحفظ', 'تم تسجيل أمر الإنتاج بنجاح!');
      setForm(INITIAL_FORM);
      setCapacity(null);
      return response;
    } catch (error) {
      console.error('Failed to submit production order', error);
      Alert.alert('خطأ', error.message || 'حدث خطأ أثناء حفظ الأمر.');
    } finally {
      setSubmitting(false);
    }
  };

  const fabricPerPiece = form.product?.fabric_required_per_piece || 0;
  const fabricRequired = fabricPerPiece * (Number(form.piecesRequested) || 0);
  const laborCost = (Number(form.employeeCommissionPerPiece || form.employee?.default_commission_per_piece || 0) * (Number(form.piecesRequested) || 0)).toFixed(2);
  const saleRevenue = (Number(form.salePricePerPiece || 0) * (Number(form.piecesRequested) || 0)).toFixed(2);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={styles.title}>تسجيل أمر إنتاج جديد</Text>
      <Text style={styles.subtitle}>حدد المورد والرول والمنتج والموظف لحساب القطع والتكلفة.</Text>

      <Card style={styles.card}>
        <Card.Content>
          <SelectField label="المورد" value={form.supplier} options={dataSets.suppliers} onSelect={handleSelectSupplier} />
          <SelectField label="الرول" value={form.roll} options={filteredRolls} onSelect={(roll) => updateForm({ roll })} disabled={!form.supplier} getOptionLabel={(roll) => `رول ${roll.fabric_type} (${roll.available_length}م)`} />
          <SelectField label="المنتج" value={form.product} options={dataSets.products} onSelect={(product) => updateForm({ product })} getOptionLabel={(product) => `${product.name} (${product.fabric_required_per_piece}م لكل قطعة)`} />
          <SelectField label="الآلة" value={form.machine} options={dataSets.machines} onSelect={(machine) => updateForm({ machine })} getOptionLabel={(machine) => `${machine.name} - ${machine.production_type || 'غير محدد'}`} />
          <SelectField label="الموظف" value={form.employee} options={dataSets.employees} onSelect={(employee) => updateForm({ employee, employeeCommissionPerPiece: employee.default_commission_per_piece?.toString?.() ?? '' })} getOptionLabel={(employee) => `${employee.name} (${employee.role || 'بدون وظيفة'})`} />

          <TextInput
            label="عدد القطع المطلوبة"
            value={form.piecesRequested}
            onChangeText={(text) => updateForm({ piecesRequested: text.replace(/[^0-9]/g, '') })}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
          />
          {capacity !== null && (
            <HelperText type={Number(form.piecesRequested) > capacity ? 'error' : 'info'}>
              {Number(form.piecesRequested) > capacity
                ? `الحد الأقصى للرول المختار هو ${capacity} قطعة فقط.`
                : `يمكن إنتاج حتى ${capacity} قطعة من هذا الرول.`}
            </HelperText>
          )}

          <TextInput
            label="سعر البيع لكل قطعة ($)"
            value={form.salePricePerPiece}
            onChangeText={(text) => updateForm({ salePricePerPiece: text.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            mode="outlined"
            style={styles.input}
          />

          <TextInput
            label="عمولة الموظف لكل قطعة ($)"
            value={form.employeeCommissionPerPiece}
            onChangeText={(text) => updateForm({ employeeCommissionPerPiece: text.replace(/[^0-9.]/g, '') })}
            keyboardType="decimal-pad"
            mode="outlined"
            style={styles.input}
            placeholder={form.employee?.default_commission_per_piece ? `الافتراضي ${form.employee.default_commission_per_piece}$` : undefined}
          />

          <TextInput
            label="ملاحظات إضافية"
            value={form.notes}
            onChangeText={(notes) => updateForm({ notes })}
            mode="outlined"
            style={styles.input}
            multiline
            numberOfLines={3}
          />

          <Card style={styles.summaryCard}>
            <Card.Content>
              <Text style={styles.summaryTitle}>ملخص الأمر</Text>
              <Text style={styles.summaryItem}>{`استهلاك القماش: ${fabricRequired.toFixed(2)} متر`}</Text>
              <Text style={styles.summaryItem}>{`تكلفة العمالة: ${laborCost}$`}</Text>
              <Text style={styles.summaryItem}>{`إيراد متوقع: ${saleRevenue}$`}</Text>
              {form.roll?.cost_per_meter ? (
                <Text style={styles.summaryItem}>{`تكلفة القماش: ${(form.roll.cost_per_meter * (fabricRequired || 0)).toFixed(2)}$`}</Text>
              ) : null}
            </Card.Content>
          </Card>

          <Button mode="contained" onPress={handleSubmit} loading={submitting} disabled={submitting || loading} style={styles.submitButton}>
            حفظ أمر الإنتاج
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
    color: 'rgba(0,0,0,0.6)',
  },
  card: {
    borderRadius: 18,
  },
  input: {
    marginBottom: 12,
  },
  summaryCard: {
    marginTop: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.04)',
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
  submitButton: {
    marginTop: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
});

export default ProductionOrderScreen;
