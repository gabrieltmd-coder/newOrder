import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AdminHeader from '../components/AdminHeader';
import { useAuth } from '../context/AuthContext';
import { deleteMenuItem, fetchMenu } from '../services/menuService';
import { MenuItem, RootStackParamList } from '../types';
import { showConfirm } from '../utils/alerts';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminMenu'>;

export default function AdminMenuScreen({ navigation }: Props) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await fetchMenu();
    setItems(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      navigation.replace('AdminLogin');
    }
  }, [authLoading, user, navigation]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation, load]);

  const handleDelete = (item: MenuItem) => {
    showConfirm(
      'Remover item',
      `Remover "${item.name}" do cardápio?`,
      async () => {
        await deleteMenuItem(item.id);
        load();
      },
      'Remover'
    );
  };

  if (authLoading || !user) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#d35400" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <AdminHeader active="AdminMenu" navigation={navigation} />
      <View style={styles.titleRow}>
        <Text style={styles.title}>Cardápio</Text>
        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate('AdminMenuForm', { item: undefined })}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Novo item</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#d35400" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{item.name}</Text>
                  {!item.available && <Text style={styles.unavailableTag}>Indisponível</Text>}
                </View>
                <Text style={styles.category}>{item.category}</Text>
                <Text style={styles.price}>R$ {item.price.toFixed(2)}</Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  style={styles.actionButton}
                  accessibilityLabel={`Editar ${item.name}`}
                  onPress={() => navigation.navigate('AdminMenuForm', { item })}
                >
                  <Ionicons name="pencil" size={18} color="#222" />
                </Pressable>
                <Pressable
                  style={styles.actionButton}
                  accessibilityLabel={`Remover ${item.name}`}
                  onPress={() => handleDelete(item)}
                >
                  <Ionicons name="trash-outline" size={18} color="#c0392b" />
                </Pressable>
              </View>
            </View>
          )}
        />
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
    paddingHorizontal: 16,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#222' },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#d35400',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  list: { padding: 16, gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fafafa',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 16, fontWeight: '700', color: '#222' },
  unavailableTag: {
    fontSize: 11,
    color: '#c0392b',
    backgroundColor: '#fdecea',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '700',
  },
  category: { fontSize: 13, color: '#777', marginTop: 2 },
  price: { fontSize: 14, fontWeight: '600', color: '#d35400', marginTop: 4 },
  actions: { flexDirection: 'row', gap: 8 },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
