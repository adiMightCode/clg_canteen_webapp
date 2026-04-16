import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../../../firebaseConfig';
import MenuItem from '../../../components/MenuItem';
import { useCart } from '../../../context/CartContext';
import { useRouter } from 'expo-router';
import AnimatedButton from '../../../components/AnimatedButton';
import { COLORS, RADIUS, SHADOWS, TYPOGRAPHY } from '../../../constants/theme';

interface MenuData {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  isAvailable?: boolean;
}

export default function TeacherOrderFoodScreen() {
  const [menuItems, setMenuItems] = useState<MenuData[]>([]);
  const [loading, setLoading] = useState(true);
  const { cartItems, addToCart, updateQuantity, getCartTotal } = useCart();
  const router = useRouter();

  useEffect(() => {
    const menuRef = collection(db, 'menuItems');
    const unsubscribe = onSnapshot(menuRef, (snapshot) => {
      const items: MenuData[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          name: data.name,
          price: Number(data.price),
          imageUrl: data.image || data.imageUrl,
          isAvailable: data.isAvailable !== false,
        });
      });
      setMenuItems(items.filter(item => item.isAvailable));
      setLoading(false);
    }, (error) => {
      console.error("Error fetching menu:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getQuantity = (id: string) => {
    const item = cartItems.find(cartItem => cartItem.id === id);
    return item ? item.quantity : 0;
  };

  const handleAdd = (item: MenuData) => {
    const qty = getQuantity(item.id);
    if (qty > 0) {
      updateQuantity(item.id, 1);
    } else {
      addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        quantity: 1
      });
    }
  };

  const handleRemove = (id: string) => {
    updateQuantity(id, -1);
  };

  const cartTotal = getCartTotal();
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        bounces={true}
        overScrollMode="always"
        data={menuItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        renderItem={({ item }) => (
          <MenuItem
            id={item.id}
            name={item.name}
            price={item.price}
            imageUrl={item.imageUrl}
            quantity={getQuantity(item.id)}
            onAdd={() => handleAdd(item)}
            onRemove={() => handleRemove(item.id)}
          />
        )}
      />

      {cartItemCount > 0 && (
        <View style={styles.checkoutFooter}>
          <View>
            <Text style={styles.checkoutItems}>{cartItemCount} item{cartItemCount > 1 ? 's' : ''}</Text>
            <Text style={styles.checkoutTotal}>Total: ₹{cartTotal}</Text>
          </View>
          <AnimatedButton 
            title="Proceed to Checkout" 
            onPress={() => router.push('/teacher/checkout')} 
            style={{ minWidth: 150 }}
            textStyle={{ fontSize: 13 }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: 100, 
  },
  checkoutFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.medium,
  },
  checkoutItems: {
    fontSize: 14,
    color: COLORS.textLight,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  checkoutTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.dark,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
});
