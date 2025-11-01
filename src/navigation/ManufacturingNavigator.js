import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ManufacturingDashboardScreen from '../screens/Manufacturing/ManufacturingDashboardScreen';
import SupplierManagementScreen from '../screens/Manufacturing/SupplierManagementScreen';
import RollInventoryScreen from '../screens/Manufacturing/RollInventoryScreen';
import ProductionOrderScreen from '../screens/Manufacturing/ProductionOrderScreen';
import EmployeeCommissionScreen from '../screens/Manufacturing/EmployeeCommissionScreen';

const Stack = createNativeStackNavigator();

const ManufacturingNavigator = () => (
  <Stack.Navigator>
    <Stack.Screen
      name="ManufacturingDashboard"
      component={ManufacturingDashboardScreen}
      options={{ title: 'لوحة التصنيع' }}
    />
    <Stack.Screen
      name="SupplierManagement"
      component={SupplierManagementScreen}
      options={{ title: 'إدارة الموردين' }}
    />
    <Stack.Screen
      name="RollInventory"
      component={RollInventoryScreen}
      options={{ title: 'مخزون الرولات' }}
    />
    <Stack.Screen
      name="ProductionOrder"
      component={ProductionOrderScreen}
      options={{ title: 'أمر إنتاج جديد' }}
    />
    <Stack.Screen
      name="EmployeeCommission"
      component={EmployeeCommissionScreen}
      options={{ title: 'عمولات الموظفين' }}
    />
  </Stack.Navigator>
);

export default ManufacturingNavigator;
