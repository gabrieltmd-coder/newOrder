import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createMenuItem, updateMenuItem } from '../services/menuService';
import { RootStackParamList } from '../types';
import { showAlert } from '../utils/alerts';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminMenuForm'>;

export default function AdminMenuFormScreen({ route, navigation }: Props) {
  const existing = route.params?.item;
  const isEditing = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [category, setCategory] = useState(existing?.category ?? '');
  const [available, setAvailable] = useState(existing?.available ?? true);
  const [submitting, setSubmitting] = useState(false);

  const handleSave = async () => {
    const parsedPrice = Number(price.replace(',', '.'));
    if (!name.trim() || !category.trim() || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      showAlert('Dados inválidos', 'Preencha nome, categoria e um preço válido.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        price: parsedPrice,
        category: category.trim(),
        available,
      };
      if (isEditing && existing) {
        await updateMenuItem(existing.id, payload);
      } else {
        await createMenuItem(payload);
      }
      navigation.goBack();
    } catch (error) {
      showAlert('Erro', 'Não foi possível salvar o item.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{isEditing ? 'Editar item' : 'Novo item'}</Text>

        <Text style={styles.label}>Nome</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Ex: X-Burguer" />

        <Text style={styles.label}>Descrição</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder="Opcional"
        />

        <Text style={styles.label}>Categoria</Text>
        <TextInput
          style={styles.input}
          value={category}
          onChangeText={setCategory}
          placeholder="Ex: Lanches"
        />

        <Text style={styles.label}>Preço (R$)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          placeholder="Ex: 18.90"
          keyboardType="decimal-pad"
        />

        <View style={styles.switchRow}>
          <Text style={styles.label}>Disponível</Text>
          <Switch value={available} onValueChange={setAvailable} />
        </View>

        <Pressable
          style={[styles.saveButton, submitting && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={submitting}
        >
          <Text style={styles.saveButtonText}>{submitting ? 'Salvando...' : 'Salvar'}</Text>
        </Pressable>

        <Pressable style={styles.cancelButton} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelButtonText}>Cancelar</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, gap: 8 },
  title: { fontSize: 24, fontWeight: '700', color: '#222', marginBottom: 12 },
  label: { fontSize: 13, color: '#777', marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  saveButton: {
    backgroundColor: '#d35400',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: { opacity: 0.6 },
  saveButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  cancelButton: { alignItems: 'center', marginTop: 12, paddingVertical: 8 },
  cancelButtonText: { color: '#777', fontSize: 14 },
});
