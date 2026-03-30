import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import UserBadge from './UserBadge';

interface OrderItem {
  name: string;
  price: number;
  quantity: number;
}

interface OrderCardProps {
  id: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  timestamp: any;
  type: string;
  roomNumber?: string;
  userName?: string;
  userRole?: string;
  onCancel?: (id: string) => void;
}

export default function OrderCard({ id, items, totalAmount, status, timestamp, type, roomNumber, userName, userRole, onCancel }: OrderCardProps) {
  const [canCancel, setCanCancel] = useState(false);

  useEffect(() => {
    const checkCancelEligibility = () => {
      if (status !== 'pending' && status !== 'placed') {
        setCanCancel(false);
        return;
      }
      
      const orderTime = timestamp?.toDate ? timestamp.toDate().getTime() : new Date(timestamp).getTime();
      const currentTime = Date.now();
      const diffInMinutes = (currentTime - orderTime) / (1000 * 60);
      
      if (diffInMinutes <= 3) {
        setCanCancel(true);
      } else {
        setCanCancel(false);
      }
    };

    checkCancelEligibility();
    
    // Check every 10 seconds to update cancel button visibility
    const interval = setInterval(checkCancelEligibility, 10000);
    return () => clearInterval(interval);
  }, [timestamp, status]);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString();
  };

  const getStatusColor = () => {
    switch (status.toLowerCase()) {
      case 'pending': return '#FFA000';
      case 'accepted': return '#2196F3';
      case 'preparing': return '#2196F3';
      case 'cooking': return '#2196F3';
      case 'ready': return '#4CAF50';
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      case 'declined': return '#F44336';
      default: return '#757575';
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderId}>Order #{id.slice(-6).toUpperCase()}</Text>
          {userName && userRole && (
            <View style={{ marginTop: 4 }}>
              <UserBadge name={userName} role={userRole} />
            </View>
          )}
          <Text style={styles.date}>{formatDate(timestamp)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.itemList}>
        {items.map((item, index) => (
          <View key={index} style={styles.itemRow}>
            <Text style={styles.itemText}>{item.quantity}x {item.name}</Text>
            <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <View>
          <Text style={styles.typeText}>
            Type: {type.toUpperCase()}
            {type.toLowerCase() === 'delivery' && roomNumber ? ` (Room: ${roomNumber})` : ''}
          </Text>
          <Text style={styles.totalText}>Total: ₹{totalAmount}</Text>
        </View>
        
        {canCancel && onCancel && (
          <TouchableOpacity 
            style={styles.cancelButton}
            onPress={() => onCancel(id)}
          >
            <Text style={styles.cancelText}>Cancel Order</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 15,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 12,
  },
  itemList: {
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemText: {
    fontSize: 14,
    color: '#424242',
    flex: 1,
  },
  itemPrice: {
    fontSize: 14,
    color: '#424242',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cancelButton: {
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#FF3B30',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cancelText: {
    color: '#FF3B30',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
