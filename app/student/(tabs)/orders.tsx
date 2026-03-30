import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Text, Alert } from 'react-native';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../../../firebaseConfig';
import { useAuth } from '../../../context/AuthContext';
import OrderCard from '../../../components/OrderCard';
import { Ionicons } from '@expo/vector-icons';

interface OrderData {
  id: string;
  items: any[];
  totalAmount: number;
  status: string;
  timestamp: any;
  type: string;
  userName?: string;
  userRole?: string;
}

export default function OrdersScreen() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // We fetch purely by userId and sort locally to avoid missing composite index errors in Firestore
    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
      const ordersList: OrderData[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        ordersList.push({
          id: doc.id,
          items: data.items || [],
          totalAmount: data.totalAmount || 0,
          status: data.status || 'pending',
          timestamp: data.timestamp,
          type: data.type || 'dine-in',
          userName: data.userName,
          userRole: data.userRole
        });
      });
      // Sort locally descending
      ordersList.sort((a, b) => {
        const timeA = a.timestamp?.toDate ? a.timestamp.toDate().getTime() : 0;
        const timeB = b.timestamp?.toDate ? b.timestamp.toDate().getTime() : 0;
        return timeB - timeA;
      });
      setOrders(ordersList);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching orders:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleCancelOrder = async (orderId: string) => {
    Alert.alert(
      "Cancel Order",
      "Are you sure you want to cancel this order?",
      [
        { text: "No", style: "cancel" },
        { 
          text: "Yes, Cancel", 
          style: "destructive",
          onPress: async () => {
            try {
              // Extra check if status is still valid and within 3 minutes just to be safe before updating
              const orderRef = doc(db, 'orders', orderId);
              const orderSnap = await getDoc(orderRef);
              
              if (orderSnap.exists()) {
                const data = orderSnap.data();
                if (data.status === 'pending' || data.status === 'placed') {
                  const stamp = data.timestamp;
                  const orderTime = stamp?.toDate ? stamp.toDate().getTime() : Date.now();
                  const diffMinutes = (Date.now() - orderTime) / (1000 * 60);
                  
                  if (diffMinutes <= 3) {
                    await updateDoc(orderRef, {
                      status: 'cancelled'
                    });
                  } else {
                    Alert.alert("Time Expired", "It has been more than 3 minutes. Order cannot be cancelled.");
                  }
                } else {
                  Alert.alert("Cannot Cancel", `This order is already ${data.status}.`);
                }
              }
            } catch (error) {
              console.error("Error cancelling order:", error);
              Alert.alert("Error", "Could not cancel the order.");
            }
          }
        }
      ]
    );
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
        <Ionicons name="receipt-outline" size={80} color="#ccc" />
        <Text style={styles.emptyText}>No orders yet</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <OrderCard
            id={item.id}
            items={item.items}
            totalAmount={item.totalAmount}
            status={item.status}
            timestamp={item.timestamp}
            type={item.type}
            userName={item.userName}
            userRole={item.userRole}
            onCancel={handleCancelOrder}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  },
  listContent: {
    paddingVertical: 10,
    paddingBottom: 30,
  },
});
