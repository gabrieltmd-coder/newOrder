import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCart } from '../context/CartContext';
import { fetchMenu } from '../services/menuService';
import { MenuItem, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Menu'>;

export default function MenuScreen({ navigation }: Props) {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { addItem, itemCount, total } = useCart();

  useEffect(() => {
    fetchMenu().then((items) => {
      setMenu(items);
      setActiveCategory(items[0]?.category ?? null);
      setLoading(false);
    });
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(menu.map((item) => item.category))),
    [menu]
  );

  const filteredItems = useMemo(
    () => menu.filter((item) => item.category === activeCategory),
    [menu, activeCategory]
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#d35400" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Cardápio</Text>
        <Pressable style={styles.adminButton} onPress={() => navigation.navigate('AdminLogin')}>
          <Ionicons name="settings-outline" size={20} color="#aaa" />
        </Pressable>
      </View>

      <FlatList
        data={categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(c) => c}
        contentContainerStyle={styles.categoryList}
        renderItem={({ item: category }) => (
          <Pressable
            style={[styles.categoryChip, activeCategory === category && styles.categoryChipActive]}
            onPress={() => setActiveCategory(category)}
          >
            <Text
              style={[
                styles.categoryChipText,
                activeCategory === category && styles.categoryChipTextActive,
              ]}
            >
              {category}
            </Text>
          </Pressable>
        )}
      />

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.itemList}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{item.name}</Text>
              {item.description ? (
                <Text style={styles.cardDescription}>{item.description}</Text>
              ) : null}
              <Text style={styles.cardPrice}>R$ {item.price.toFixed(2)}</Text>
            </View>
            <Pressable style={styles.addButton} onPress={() => addItem(item)}>
              <Ionicons name="add" size={22} color="#fff" />
            </Pressable>
          </View>
        )}
      />

      {itemCount > 0 && (
        <Pressable style={styles.cartBar} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.cartBarText}>
            {itemCount} {itemCount === 1 ? 'item' : 'itens'} · R$ {total.toFixed(2)}
          </Text>
          <Text style={styles.cartBarAction}>Ver carrinho</Text>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  title: { fontSize: 28, fontWeight: '700', color: '#222' },
  adminButton: { padding: 8 },
  categoryList: { paddingHorizontal: 16, paddingVertical: 16, gap: 8 },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f2f2f2',
    marginRight: 8,
  },
  categoryChipActive: { backgroundColor: '#d35400' },
  categoryChipText: { color: '#555', fontWeight: '600' },
  categoryChipTextActive: { color: '#fff' },
  itemList: { paddingHorizontal: 16, paddingBottom: 100, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fafafa',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardInfo: { flex: 1, paddingRight: 12 },
  cardName: { fontSize: 17, fontWeight: '700', color: '#222' },
  cardDescription: { fontSize: 13, color: '#777', marginTop: 4 },
  cardPrice: { fontSize: 15, fontWeight: '600', color: '#d35400', marginTop: 8 },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#d35400',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
    backgroundColor: '#222',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartBarText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  cartBarAction: { color: '#ffb066', fontWeight: '700', fontSize: 15 },
});
