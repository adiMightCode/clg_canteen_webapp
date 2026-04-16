import { Ionicons } from '@expo/vector-icons';
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import CanteenOrderCard from '../../../components/CanteenOrderCard';
import { COLORS, TYPOGRAPHY } from '../../../constants/theme';
import { db } from '../../../firebaseConfig';

interface OrderData {
  id: string;
  userId: string;
  items: any[];
  totalAmount: number;
  status: string;
  type: string;
  roomNumber?: string;
  userName?: string;
  userRole?: string;
  paymentStatus?: string;
  deliveryMode?: string;
  campus?: string;
  paymentDecision?: 'paid' | 'unpaid' | null;
  paidAt?: any;
}

export default function CanteenOrdersScreen() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Only fetch orders that are active
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
      const ordersList: OrderData[] = [];
      const activeStatuses = ['pending', 'accepted', 'cooking'];

      snapshot.forEach((doc) => {
        const data = doc.data();
        if (activeStatuses.includes(data.status) || (data.status === 'ready' && data.paymentDecision == null)) {
          ordersList.push({
            id: doc.id,
            userId: data.userId || 'unknown',
            items: data.items || [],
            totalAmount: data.totalAmount || 0,
            status: data.status || 'pending',
            timestamp: data.timestamp,
            type: data.type || 'dine-in',
            roomNumber: data.roomNumber,
            userName: data.userName,
            userRole: data.userRole,
            paymentStatus: data.paymentStatus || 'pending',
            deliveryMode: data.deliveryMode,
            campus: data.campus,
            paymentDecision: data.paymentDecision || null,
            paidAt: data.paidAt || null
          });
        }
      });
      setOrders(ordersList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching active orders:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { status: newStatus });
    } catch (error) {
      console.error(`Error updating order to ${newStatus}:`, error);
      Alert.alert("Error", `Could not update order status to ${newStatus}.`);
    }
  };

  const handlePaymentDecision = async (orderId: string, decision: 'paid' | 'unpaid') => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      if (decision === 'paid') {
        await updateDoc(orderRef, {
          paymentDecision: 'paid',
          paymentStatus: 'paid',
          paidAt: new Date() // Fallback without importing serverTimestamp
        });
      } else {
        await updateDoc(orderRef, {
          paymentDecision: 'unpaid',
          paymentStatus: 'pending',
          paidAt: null
        });
      }
    } catch (error) {
      console.error("Error updating payment decision:", error);
      Alert.alert("Error", "Could not process payment decision.");
    }
  };

  const handleAccept = (id: string) => updateOrderStatus(id, 'cooking');

  const handleDecline = (id: string) => {
    Alert.alert(
      "Decline Order",
      "Are you sure you want to decline this order?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Decline",
          style: "destructive",
          onPress: () => updateOrderStatus(id, 'declined')
        }
      ]
    );
  };

  const handleReady = (id: string) => updateOrderStatus(id, 'ready');

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="receipt-outline" size={80} color="#ccc" />
        <Text style={styles.emptyText}>No incoming orders yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        bounces={true}
        overScrollMode="always"
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <CanteenOrderCard
            id={item.id}
            userId={item.userId}
            items={item.items}
            totalAmount={item.totalAmount}
            status={item.status}
            timestamp={item.timestamp}
            type={item.type}
            roomNumber={item.roomNumber}
            userName={item.userName}
            userRole={item.userRole}
            paymentStatus={item.paymentStatus}
            deliveryMode={item.deliveryMode}
            campus={item.campus}
            paymentDecision={item.paymentDecision}
            paidAt={item.paidAt}
            onAccept={handleAccept}
            onDecline={handleDecline}
            onReady={handleReady}
            onPaymentDecision={handlePaymentDecision}
          />
        )}
      />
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
  listContent: {
    paddingVertical: 10,
    paddingBottom: 30,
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
    fontFamily: TYPOGRAPHY.fontFamily,
  },
});
