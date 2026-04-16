import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useCart } from '../../../context/CartContext';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AnimatedButton from '../../../components/AnimatedButton';
import { COLORS, RADIUS, TYPOGRAPHY } from '../../../constants/theme';

export default function CheckoutScreen() {
  const { cartItems, getCartTotal, clearCart, updateQuantity } = useCart();
  const { user, name, role } = useAuth();
  const router = useRouter();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  const [deliveryMode, setDeliveryMode] = useState<'pickup' | 'delivery'>('pickup');
  const [campus, setCampus] = useState<'RG' | 'IG'>('RG');
  const [roomNumber, setRoomNumber] = useState('');

  const totalAmount = getCartTotal();

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Please add items to your cart before proceeding.");
      return;
    }

    if (deliveryMode === 'delivery' && !roomNumber.trim()) {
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
        paymentStatus: 'pending',
        paymentDecision: null,
        paidAt: null,
        timestamp: serverTimestamp(),
        type: deliveryMode === 'delivery' ? 'delivery' : 'dine-in', // Legacy compat
        deliveryMode,
        campus: deliveryMode === 'delivery' ? campus : null,
        roomNumber: deliveryMode === 'delivery' ? roomNumber.trim() : null,
        userName: name || 'Unknown',
        userRole: role || 'teacher',
      };

      await addDoc(collection(db, 'orders'), orderData);
      
      clearCart();
      setRoomNumber('');
      setDeliveryMode('pickup');
      setCampus('RG');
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
          <Ionicons name="remove" size={16} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity 
          style={styles.qtyBtn}
          onPress={() => updateQuantity(item.id, 1)}
        >
          <Ionicons name="add" size={16} color={COLORS.primary} />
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
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <AnimatedButton 
          title="Browse Menu" 
          onPress={() => router.push('/teacher')} 
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FlatList
        bounces={true}
        overScrollMode="always"
        data={cartItems}
        keyExtractor={(item) => item.id}
        renderItem={renderCartItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Order Summary</Text>}
        ListFooterComponent={
          <View style={styles.optionsContainer}>
            <Text style={styles.sectionTitle}>Delivery Mode</Text>
            
            <View style={styles.typeSelectorRow}>
              <TouchableOpacity
                style={[styles.typeOption, deliveryMode === 'pickup' && styles.typeOptionSelected]}
                onPress={() => setDeliveryMode('pickup')}
              >
                <Ionicons 
                  name="restaurant" 
                  size={20} 
                  color={deliveryMode === 'pickup' ? '#fff' : COLORS.textLight} 
                />
                <Text style={[styles.typeOptionText, deliveryMode === 'pickup' && styles.typeOptionTextSelected]}>
                  Pickup
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.typeOption, deliveryMode === 'delivery' && styles.typeOptionSelected]}
                onPress={() => setDeliveryMode('delivery')}
              >
                <Ionicons 
                  name="bicycle" 
                  size={20} 
                  color={deliveryMode === 'delivery' ? '#fff' : COLORS.textLight} 
                />
                <Text style={[styles.typeOptionText, deliveryMode === 'delivery' && styles.typeOptionTextSelected]}>
                  Delivery
                </Text>
              </TouchableOpacity>
            </View>

            {deliveryMode === 'delivery' && (
              <View style={styles.deliveryInputContainer}>
                <Text style={styles.sectionTitle}>Campus</Text>
                <View style={styles.typeSelectorRow}>
                  <TouchableOpacity
                    style={[styles.typeOption, campus === 'RG' && styles.typeOptionSelected]}
                    onPress={() => setCampus('RG')}
                  >
                    <Text style={[styles.typeOptionText, campus === 'RG' && styles.typeOptionTextSelected]}>RG</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.typeOption, campus === 'IG' && styles.typeOptionSelected]}
                    onPress={() => setCampus('IG')}
                  >
                    <Text style={[styles.typeOptionText, campus === 'IG' && styles.typeOptionTextSelected]}>IG</Text>
                  </TouchableOpacity>
                </View>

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

        <AnimatedButton 
          title="Confirm Order" 
          onPress={handlePlaceOrder} 
          loading={isPlacingOrder} 
          disabled={isPlacingOrder}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.textLight,
    marginTop: 15,
    marginBottom: 25,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  listContent: {
    padding: 15,
    backgroundColor: COLORS.background,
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
    color: COLORS.textLight,
    marginTop: 4,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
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
    backgroundColor: COLORS.border,
    marginVertical: 5,
  },
  optionsContainer: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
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
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    backgroundColor: COLORS.white,
    gap: 8,
  },
  typeOptionSelected: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  typeOptionText: {
    fontSize: 16,
    color: COLORS.textLight,
    fontWeight: '600',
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
    color: COLORS.danger,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    borderRadius: RADIUS.input,
    fontSize: 16,
    backgroundColor: COLORS.white,
  },
  footer: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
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
    color: COLORS.textLight,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
