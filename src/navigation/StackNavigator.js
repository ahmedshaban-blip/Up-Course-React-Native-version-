import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AddCoursePage from '../AdminDashboard/pages/AddPage';
import AdminPage from '../AdminDashboard/pages/Home';
import EditCourseScreen from '../AdminDashboard/pages/EditCourseScreen';
import Login from '../login/Login';
import Registration from '../Registration/Registration';
import HomeScreen from '../screens/HomeScreen';
import MyCourses from '../screens/Mycourses';
import MyCoursesScreen from '../screens/MyCoursesScreen';
import PayPalCheckoutNative from '../screens/Paypal/checkout';
import DrawerNavigator from './DrawerNavigator';

const Stack = createNativeStackNavigator();

const StackNavigator = () => (
  <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={Login} />
    <Stack.Screen name="Registration" component={Registration} />
    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="Drawer" component={DrawerNavigator} />
    <Stack.Screen name="MyCourses" component={MyCoursesScreen} />
    <Stack.Screen name="My Courses" component={MyCourses} />
    <Stack.Screen name="AdminPage" component={AdminPage} />
    <Stack.Screen name="AddPage" component={AddCoursePage} />
    <Stack.Screen name="EditCourse" component={EditCourseScreen} />
    <Stack.Screen name="PayPalCheckout" component={PayPalCheckoutNative} />
  </Stack.Navigator>
);

export default StackNavigator;
