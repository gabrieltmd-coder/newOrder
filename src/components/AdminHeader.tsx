import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { RootStackParamList } from '../types';

interface Props {
  active: 'AdminOrders' | 'AdminMenu';
  navigation: NativeStackNavigationProp<RootStackParamList>;
}

export default function AdminHeader({ active, navigation }: Props) {
  const { logout } = useAuth();

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, active === 'AdminOrders' && styles.tabActive]}
          onPress={() => navigation.replace('AdminOrders')}
        >
          <Text style={[styles.tabText, active === 'AdminOrders' && styles.tabTextActive]}>
            Pedidos
          </Text>
        </Pressable>
        <Pressable
          style={[styles.tab, active === 'AdminMenu' && styles.tabActive]}
          onPress={() => navigation.replace('AdminMenu')}
        >
          <Text style={[styles.tabText, active === 'AdminMenu' && styles.tabTextActive]}>
            Cardápio
          </Text>
        </Pressable>
      </View>
      <Pressable
        style={styles.logoutButton}
        onPress={async () => {
          await logout();
          navigation.replace('Menu');
        }}
      >
        <Text style={styles.logoutText}>Sair</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f2f2f2',
  },
  tabActive: { backgroundColor: '#222' },
  tabText: { color: '#555', fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  logoutButton: { paddingHorizontal: 12, paddingVertical: 8 },
  logoutText: { color: '#c0392b', fontWeight: '600' },
});
