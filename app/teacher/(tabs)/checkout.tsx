import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function CheckoutScreen() {
  const { cartItems, getCartTotal, clearCart, updateQuantity } = useCart();
  const { user, name, role } = useAuth();
  const router = useRouter();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  const [orderType, setOrderType] = useState<'dine-in' | 'delivery'>('dine-in');
  const [roomNumber, setRoomNumber] = useState('');

  const totalAmount = getCartTotal();

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add items to your cart before proceeding.");
      return;
    }

    if (orderType === 'delivery' && !roomNumber.trim()) {
      Alert.alert("Missing Information", "Please enter a valid Room Number for delivery.");
      return;
    }

    if (!user) {
      Alert.alert("Authentication Error", "You must be logged in to place an order.");
      return;
    }

    setIsPlacingOrder(true);

    try {
      const orderData = {
        userId: user.uid,
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        totalAmount,
        status: 'pending',
        timestamp: serverTimestamp(),
        type: orderType,
        roomNumber: orderType === 'delivery' ? roomNumber.trim() : null,
        userName: name || 'Unknown',
        userRole: role || 'teacher',
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      clearCart();
      setRoomNumber('');
      setOrderType('dine-in');
      Alert.alert("Success", "Your order has been placed successfully!");
      router.push('/teacher/orders');
    } catch (error) {
      console.error("Error placing order:", error);
      Alert.alert("Error", "Could not place the order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>
      </View>
      
      <View style={styles.quantityControls}>
        <TouchableOpacity 
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.id, -1)}
        >
          <Ionicons name="remove" size={16} color="#FF5722" />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity 
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.id, 1)}
        >
          <Ionicons name="add" size={16} color="#FF5722" />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.itemTotal}>₹{item.price * item.quantity}</Text>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="cart-outline" size={80} color="#ccc" />
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <TouchableOpacity 
          style={styles.browseButton}
          onPress={() => router.push('/teacher')}
        >
          <Text style={styles.browseButtonText}>Browse Menu</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id}
        renderItem={renderCartItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Order Summary</Text>}
        ListFooterComponent={
          <View style={styles.optionsContainer}>
            <Text style={styles.sectionTitle}>Order Type</Text>
            
            <View style={styles.typeSelectorRow}>
              <TouchableOpacity
                style={[styles.typeOption, orderType === 'dine-in' && styles.typeOptionSelected]}
                onPress={() => setOrderType('dine-in')}
              >
                <Ionicons 
                  name="restaurant" 
                  size={20} 
                  color={orderType === 'dine-in' ? '#fff' : '#757575'} 
                />
                <Text style={[styles.typeOptionText, orderType === 'dine-in' && styles.typeOptionTextSelected]}>
                  Dine-In
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.typeOption, orderType === 'delivery' && styles.typeOptionSelected]}
                onPress={() => setOrderType('delivery')}
              >
                <Ionicons 
                  name="bicycle" 
                  size={20} 
                  color={orderType === 'delivery' ? '#fff' : '#757575'} 
                />
                <Text style={[styles.typeOptionText, orderType === 'delivery' && styles.typeOptionTextSelected]}>
                  Delivery
                </Text>
              </TouchableOpacity>
            </View>

            {orderType === 'delivery' && (
              <View style={styles.deliveryInputContainer}>
                <Text style={styles.inputLabel}>Room Number <Text style={styles.requiredAsterisk}>*</Text></Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. A-101"
                  value={roomNumber}
                  onChangeText={setRoomNumber}
                  returnKeyType="done"
                  keyboardType="default"
                />
              </View>
            )}
          </View>
        }
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Amount</Text>
          <Text style={styles.totalAmount}>₹{totalAmount}</Text>
        </View>

        <TouchableOpacity 
          style={[styles.confirmButton, isPlacingOrder && styles.disabledButton]}
          onPress={handlePlaceOrder}
          disabled={isPlacingOrder}
        >
          {isPlacingOrder ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmButtonText}>Confirm Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#757575',
    marginTop: 15,
    marginBottom: 25,
  },
  browseButton: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 15,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  itemInfo: {
    flex: 2,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  itemPrice: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FF5722',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF5F2',
  },
  qtyText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 12,
  },
  itemTotal: {
    flex: 1,
    textAlign: 'right',
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  separator: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 5,
  },
  optionsContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  typeSelectorRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    backgroundColor: '#fff',
    gap: 8,
  },
  typeOptionSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  typeOptionText: {
    fontSize: 16,
    color: '#757575',
    fontWeight: '500',
  },
  typeOptionTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  deliveryInputContainer: {
    marginTop: 5,
  },
  inputLabel: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  requiredAsterisk: {
    color: '#FF3B30',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingBottom: 30,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 18,
    color: '#757575',
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  confirmButton: {
    backgroundColor: '#FF5722',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ffaa91',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
