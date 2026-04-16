import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../../firebaseConfig';
import CanteenOrderCard from '../../../components/CanteenOrderCard';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY } from '../../../constants/theme';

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

export default function CanteenHistoryScreen() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch newest first for history visualization
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
      const ordersList: OrderData[] = [];
      const historyStatuses = ['ready', 'declined', 'cancelled'];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        // History shows finished items AND 'ready' items ONLY AFTER a payment decision is made!
        if (historyStatuses.includes(data.status)) {
          if (data.status === 'ready' && data.paymentDecision == null) {
            // Still in Dashboard deciding Payment
            return;
          }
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
      console.error("Error fetching history orders:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSettlePayment = async (orderId: string) => {
    try {
      const { doc, updateDoc } = await import('firebase/firestore');
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, { 
        paymentStatus: 'paid',
        paidAt: new Date()
      });
    } catch (error) {
      console.error("Error settling payment:", error);
    }
  };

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
        <Ionicons name="time-outline" size={80} color="#ccc" />
        <Text style={styles.emptyText}>No order history available.</Text>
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
            onAccept={() => {}}    // Disabled in History
            onDecline={() => {}}   // Disabled in History
            onReady={() => {}}     // Disabled in History
            onSettlePayment={handleSettlePayment}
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
