import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import AdminLoginScreen from '../screens/AdminLoginScreen';
import AdminMenuFormScreen from '../screens/AdminMenuFormScreen';
import AdminMenuScreen from '../screens/AdminMenuScreen';
import AdminOrdersScreen from '../screens/AdminOrdersScreen';
import CartScreen from '../screens/CartScreen';
import MenuScreen from '../screens/MenuScreen';
import OrderStatusScreen from '../screens/OrderStatusScreen';
import { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Menu" component={MenuScreen} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="OrderStatus" component={OrderStatusScreen} />
      <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
      <Stack.Screen name="AdminOrders" component={AdminOrdersScreen} />
      <Stack.Screen name="AdminMenu" component={AdminMenuScreen} />
      <Stack.Screen
        name="AdminMenuForm"
        component={AdminMenuFormScreen}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
