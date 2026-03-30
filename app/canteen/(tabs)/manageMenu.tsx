import React, { useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TextInput, 
  TouchableOpacity, ActivityIndicator, Alert, Modal, Image, Switch, ScrollView 
} from 'react-native';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../firebaseConfig';
import { Ionicons } from '@expo/vector-icons';

interface MenuData {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  isAvailable: boolean;
}

export default function ManageMenuScreen() {
  const [menuItems, setMenuItems] = useState<MenuData[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [isModalVisible, setModalVisible] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const menuRef = collection(db, 'menuItems');
    const unsubscribe = onSnapshot(menuRef, (snapshot) => {
      const items: MenuData[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          name: data.name || '',
          price: Number(data.price) || 0,
          description: data.description || '',
          imageUrl: data.image || data.imageUrl || '',
          isAvailable: data.isAvailable !== false, // default true
        });
      });
      setMenuItems(items);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching menu:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const resetForm = () => {
    setItemName('');
    setItemPrice('');
    setItemDescription('');
    setItemImageUrl('');
    setIsAvailable(true);
    setEditingItemId(null);
    setModalVisible(false);
  };

  const handleEditItem = (item: MenuData) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemPrice(item.price.toString());
    setItemDescription(item.description);
    setItemImageUrl(item.imageUrl);
    setIsAvailable(item.isAvailable);
    setModalVisible(true);
  };

  const handleSaveItem = async () => {
    if (!itemName || !itemPrice) {
      Alert.alert("Error", "Please provide at least a Name and Price.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingItemId) {
        // Edit mode: Update existing document
        const itemRef = doc(db, 'menuItems', editingItemId);
        await updateDoc(itemRef, {
          name: itemName,
          price: Number(itemPrice),
          description: itemDescription,
          imageUrl: itemImageUrl,
          isAvailable,
        });
        Alert.alert("Success", "Menu item updated successfully!");
      } else {
        // Add mode: Create new document
        await addDoc(collection(db, 'menuItems'), {
          name: itemName,
          price: Number(itemPrice),
          description: itemDescription,
          imageUrl: itemImageUrl,
          isAvailable,
          createdAt: serverTimestamp(),
        });
        Alert.alert("Success", "Menu item added successfully!");
      }
      resetForm();
    } catch (error) {
      console.error("Error saving item:", error);
      Alert.alert("Error", "Failed to save menu item.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleAvailability = async (id: string, currentStatus: boolean) => {
    try {
      const itemRef = doc(db, 'menuItems', id);
      await updateDoc(itemRef, { isAvailable: !currentStatus });
    } catch (error) {
      console.error("Error toggling availability:", error);
      Alert.alert("Error", "Failed to toggle item availability.");
    }
  };

  const handleDeleteItem = (id: string, name: string) => {
    Alert.alert(
      "Delete Menu Item",
      `Are you sure you want to delete "${name}"? This action cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Delete", 
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'menuItems', id));
            } catch (error) {
              console.error("Error deleting item:", error);
              Alert.alert("Error", "Failed to delete item.");
            }
          }
        }
      ]
    );
  };

  const renderMenuItem = ({ item }: { item: MenuData }) => (
    <View style={[styles.itemCard, !item.isAvailable && styles.itemCardUnavailable]}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      ) : (
        <View style={styles.placeholderImage}>
          <Ionicons name="fast-food-outline" size={32} color="#999" />
        </View>
      )}
      
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>
        {item.description ? (
          <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
        ) : null}
      </View>

      <View style={styles.itemActions}>
        <View style={styles.switchContainer}>
          <Text style={styles.switchLabel}>{item.isAvailable ? 'On' : 'Off'}</Text>
          <Switch
            value={item.isAvailable}
            onValueChange={() => handleToggleAvailability(item.id, item.isAvailable)}
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={item.isAvailable ? "#2196F3" : "#f4f3f4"}
          />
        </View>
        <TouchableOpacity 
          style={styles.editButton}
          onPress={() => handleEditItem(item)}
        >
          <Ionicons name="pencil-outline" size={20} color="#2196F3" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleDeleteItem(item.id, item.name)}
        >
          <Ionicons name="trash-outline" size={20} color="#F44336" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header section with add button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Menu Items ({menuItems.length})</Text>
        <TouchableOpacity 
          style={styles.headerAddButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.headerAddButtonText}>Add New</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={renderMenuItem}
        ListEmptyComponent={(
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>Menu is empty. Add some items!</Text>
          </View>
        )}
      />

      {/* Add Item Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={resetForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingItemId ? 'Edit Menu Item' : 'Add Menu Item'}</Text>
              <TouchableOpacity onPress={resetForm}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={styles.inputLabel}>Item Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Samosa"
                value={itemName}
                onChangeText={setItemName}
              />

              <Text style={styles.inputLabel}>Price (₹) *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 15"
                keyboardType="numeric"
                value={itemPrice}
                onChangeText={setItemPrice}
              />

              <Text style={styles.inputLabel}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Delicious hot samosa"
                value={itemDescription}
                onChangeText={setItemDescription}
                multiline
              />

              <Text style={styles.inputLabel}>Image URL (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://example.com/image.jpg"
                value={itemImageUrl}
                onChangeText={setItemImageUrl}
              />

              <View style={styles.formRow}>
                <Text style={styles.inputLabel}>Available Immediately</Text>
                <Switch
                  value={isAvailable}
                  onValueChange={setIsAvailable}
                  trackColor={{ false: "#767577", true: "#81b0ff" }}
                  thumbColor={isAvailable ? "#2196F3" : "#f4f3f4"}
                />
              </View>
            </ScrollView>

            <TouchableOpacity 
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSaveItem}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>{editingItemId ? 'Save Changes' : 'Save Item'}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    padding: 15,
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  headerAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF5722',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  headerAddButtonText: { color: '#fff', fontWeight: 'bold', marginLeft: 4 },
  listContent: { padding: 15, paddingBottom: 100 },
  emptyContainer: { alignItems: 'center', marginTop: 50 },
  emptyText: { color: '#757575', fontSize: 16, marginTop: 10 },
  
  itemCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  itemCardUnavailable: { opacity: 0.6 },
  itemImage: { width: 60, height: 60, borderRadius: 8, marginRight: 12 },
  placeholderImage: {
    width: 60, height: 60, borderRadius: 8, marginRight: 12,
    backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center'
  },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  itemPrice: { fontSize: 14, color: '#FF5722', fontWeight: '600', marginTop: 2 },
  itemDescription: { fontSize: 12, color: '#757575', marginTop: 4 },
  
  itemActions: { alignItems: 'flex-end', justifyContent: 'space-between', flexDirection: 'column', gap: 6 },
  switchContainer: { alignItems: 'center', marginBottom: 5 },
  switchLabel: { fontSize: 10, color: '#757575', marginBottom: 2 },
  editButton: { padding: 8, backgroundColor: '#E3F2FD', borderRadius: 8 },
  deleteButton: { padding: 8, backgroundColor: '#FFF0F0', borderRadius: 8 },

  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, maxHeight: '80%'
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: 'bold' },
  modalForm: { marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: '500', color: '#333', marginBottom: 6, marginTop: 12 },
  input: {
    borderWidth: 1, borderColor: '#eee', borderRadius: 8, padding: 12, fontSize: 16,
    backgroundColor: '#f9f9f9'
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  formRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20,
    paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#eee'
  },
  submitButton: {
    backgroundColor: '#4CAF50', padding: 15, borderRadius: 12, alignItems: 'center'
  },
  submitButtonDisabled: { backgroundColor: '#a5d6a7' },
  submitButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
