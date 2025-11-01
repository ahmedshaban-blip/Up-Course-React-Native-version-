import React from 'react';
import { Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
} from '@react-navigation/drawer';

import HomeScreen from '../screens/HomeScreen';
import CourseStack from './CourseStack';
import MyCoursesScreen from '../screens/MyCoursesScreen';
import ChatbotScreen from '../AdminDashboard/pages/chatbot';
import Login from '../login/Login';
import Registration from '../Registration/Registration';
import ManufacturingNavigator from './ManufacturingNavigator';
import { logout } from '../lib/auth';

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const navigation = useNavigation();
  const { t } = useTranslation();

  const handleLogout = () => {
    Alert.alert(
      t('logout.confirm'),
      t('logout.message'),
      [
        {
          text: t('cancel'),
          style: 'cancel',
        },
        {
          text: t('ok'),
          onPress: () => {
            logout()
              .then(() => {
                navigation.navigate('Login');
              })
              .catch((error) => {
                console.log(error);
              });
          },
        },
      ],
    );
  };

  return (
    <DrawerContentScrollView {...props}>
      <DrawerItemList {...props} />
      <DrawerItem label={t('logout.button', { defaultValue: 'Logout' })} onPress={handleLogout} />
    </DrawerContentScrollView>
  );
}

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Drawer.Screen name="Home" component={HomeScreen} options={{ title: 'الرئيسية' }} />
      <Drawer.Screen name="Courses" component={CourseStack} options={{ title: 'الدورات' }} />
      <Drawer.Screen name="MyCourses" component={MyCoursesScreen} options={{ title: 'دوراتي' }} />
      <Drawer.Screen name="Chatbot" component={ChatbotScreen} options={{ title: 'مساعد ذكي' }} />
      <Drawer.Screen name="Manufacturing" component={ManufacturingNavigator} options={{ title: 'منصة التصنيع' }} />
      <Drawer.Screen name="Login" component={Login} options={{ title: 'تسجيل الدخول' }} />
      <Drawer.Screen name="Registration" component={Registration} options={{ title: 'إنشاء حساب' }} />
    </Drawer.Navigator>
  );
}

export { CustomDrawerContent };
export default DrawerNavigator;
