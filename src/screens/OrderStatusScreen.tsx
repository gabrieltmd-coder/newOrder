import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'OrderStatus'>;

export default function OrderStatusScreen({ route, navigation }: Props) {
  const { orderId, total, customerName } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark" size={48} color="#fff" />
        </View>
        <Text style={styles.title}>Pedido enviado!</Text>
        <Text style={styles.subtitle}>Obrigado, {customerName}. Seu pedido já está na fila.</Text>

        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Número do pedido</Text>
            <Text style={styles.cardValue}>{orderId.slice(-6).toUpperCase()}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Total</Text>
            <Text style={styles.cardValue}>R$ {total.toFixed(2)}</Text>
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Status</Text>
            <Text style={styles.statusBadge}>Pendente</Text>
          </View>
        </View>

        <Pressable
          style={styles.newOrderButton}
          onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Menu' }] })}
        >
          <Text style={styles.newOrderButtonText}>Fazer novo pedido</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#27ae60',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#222' },
  subtitle: { fontSize: 15, color: '#777', marginTop: 8, textAlign: 'center' },
  card: {
    width: '100%',
    backgroundColor: '#fafafa',
    borderRadius: 14,
    padding: 20,
    marginTop: 32,
    gap: 16,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { fontSize: 14, color: '#777' },
  cardValue: { fontSize: 16, fontWeight: '700', color: '#222' },
  statusBadge: {
    fontSize: 13,
    fontWeight: '700',
    color: '#d35400',
    backgroundColor: '#fdecdc',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  newOrderButton: {
    marginTop: 40,
    backgroundColor: '#222',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  newOrderButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
