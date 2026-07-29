import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AdminHeader from '../components/AdminHeader';
import { useAuth } from '../context/AuthContext';
import { subscribeToOrders, updateOrderStatus } from '../services/orderService';
import { Order, OrderStatus, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminOrders'>;

const STATUS_LABELS: Record<OrderStatus, string> = {
  pendente: 'Pendente',
  preparando: 'Preparando',
  pronto: 'Pronto',
  entregue: 'Entregue',
};

const STATUS_COLORS: Record<OrderStatus, string> = {
  pendente: '#d35400',
  preparando: '#2980b9',
  pronto: '#27ae60',
  entregue: '#7f8c8d',
};

const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  pendente: 'preparando',
  preparando: 'pronto',
  pronto: 'entregue',
  entregue: null,
};

export default function AdminOrdersScreen({ navigation }: Props) {
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigation.replace('AdminLogin');
    }
  }, [authLoading, user, navigation]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToOrders((data) => {
      setOrders(data);
      setLoadingOrders(false);
    });
    return unsubscribe;
  }, [user]);

  if (authLoading || !user) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#d35400" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AdminHeader active="AdminOrders" navigation={navigation} />
      <Text style={styles.title}>Pedidos</Text>

      {loadingOrders ? (
        <ActivityIndicator size="large" color="#d35400" style={{ marginTop: 40 }} />
      ) : orders.length === 0 ? (
        <Text style={styles.emptyText}>Nenhum pedido ainda.</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o.id!}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const next = NEXT_STATUS[item.status];
            return (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.customerName}>{item.customerName}</Text>
                  <View style={[styles.badge, { backgroundColor: STATUS_COLORS[item.status] }]}>
                    <Text style={styles.badgeText}>{STATUS_LABELS[item.status]}</Text>
                  </View>
                </View>
                {item.items.map((i, idx) => (
                  <Text key={idx} style={styles.itemLine}>
                    {i.quantity}x {i.name}
                  </Text>
                ))}
                <Text style={styles.total}>Total: R$ {item.total.toFixed(2)}</Text>
                {next && (
                  <Pressable
                    style={styles.advanceButton}
                    onPress={() => updateOrderStatus(item.id!, next)}
                  >
                    <Text style={styles.advanceButtonText}>
                      Marcar como {STATUS_LABELS[next]}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, fontWeight: '700', paddingHorizontal: 16, paddingTop: 4, color: '#222' },
  emptyText: { textAlign: 'center', marginTop: 40, color: '#777', fontSize: 15 },
  list: { padding: 16, gap: 12 },
  card: {
    backgroundColor: '#fafafa',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    gap: 6,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  customerName: { fontSize: 17, fontWeight: '700', color: '#222' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  itemLine: { fontSize: 14, color: '#555' },
  total: { fontSize: 15, fontWeight: '700', color: '#222', marginTop: 4 },
  advanceButton: {
    marginTop: 8,
    backgroundColor: '#222',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  advanceButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
