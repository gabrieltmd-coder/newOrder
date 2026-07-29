import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { createOrder } from '../services/orderService';
import { RootStackParamList } from '../types';
import { showAlert } from '../utils/alerts';

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

export default function CartScreen({ navigation }: Props) {
  const { items, updateQuantity, removeItem, total, clearCart } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    if (!customerName.trim()) {
      showAlert('Nome necessário', 'Informe seu nome ou número da mesa para continuar.');
      return;
    }

    setSubmitting(true);
    try {
      const orderId = await createOrder({
        items: items.map((i) => ({
          menuItemId: i.menuItem.id,
          name: i.menuItem.name,
          price: i.menuItem.price,
          quantity: i.quantity,
        })),
        total,
        customerName: customerName.trim(),
      });

      const finalTotal = total;
      const finalName = customerName.trim();
      clearCart();
      navigation.replace('OrderStatus', { orderId, total: finalTotal, customerName: finalName });
    } catch (error) {
      console.error(error);
      showAlert('Erro', 'Não foi possível enviar o pedido. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.emptyText}>Seu carrinho está vazio</Text>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Voltar ao cardápio</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <Text style={styles.title}>Seu pedido</Text>

      <FlatList
        data={items}
        keyExtractor={(i) => i.menuItem.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.rowInfo}>
              <Text style={styles.rowName}>{item.menuItem.name}</Text>
              <Text style={styles.rowPrice}>
                R$ {(item.menuItem.price * item.quantity).toFixed(2)}
              </Text>
            </View>
            <View style={styles.stepper}>
              <Pressable
                style={styles.stepperButton}
                onPress={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
              >
                <Ionicons name="remove" size={18} color="#222" />
              </Pressable>
              <Text style={styles.stepperValue}>{item.quantity}</Text>
              <Pressable
                style={styles.stepperButton}
                onPress={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
              >
                <Ionicons name="add" size={18} color="#222" />
              </Pressable>
            </View>
            <Pressable onPress={() => removeItem(item.menuItem.id)} style={styles.removeButton}>
              <Ionicons name="trash-outline" size={20} color="#c0392b" />
            </Pressable>
          </View>
        )}
      />

      <View style={styles.footer}>
        <TextInput
          style={styles.input}
          placeholder="Seu nome ou número da mesa"
          value={customerName}
          onChangeText={setCustomerName}
        />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>R$ {total.toFixed(2)}</Text>
        </View>
        <Pressable
          style={[styles.checkoutButton, submitting && styles.checkoutButtonDisabled]}
          onPress={handleCheckout}
          disabled={submitting}
        >
          <Text style={styles.checkoutButtonText}>
            {submitting ? 'Enviando...' : 'Finalizar pedido'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { fontSize: 17, color: '#777' },
  backButton: { paddingHorizontal: 20, paddingVertical: 12, backgroundColor: '#d35400', borderRadius: 10 },
  backButtonText: { color: '#fff', fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '700', paddingHorizontal: 20, paddingTop: 12, color: '#222' },
  list: { padding: 16, gap: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fafafa',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 16, fontWeight: '600', color: '#222' },
  rowPrice: { fontSize: 14, color: '#d35400', marginTop: 4, fontWeight: '600' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: 8 },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValue: { fontSize: 15, fontWeight: '700', minWidth: 20, textAlign: 'center' },
  removeButton: { padding: 6 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    padding: 20,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: 16, color: '#555' },
  totalValue: { fontSize: 20, fontWeight: '700', color: '#222' },
  checkoutButton: {
    backgroundColor: '#d35400',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  checkoutButtonDisabled: { opacity: 0.6 },
  checkoutButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
