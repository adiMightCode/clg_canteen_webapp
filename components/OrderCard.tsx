import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import UserBadge from './UserBadge';
import AnimatedCard from './AnimatedCard';
import StatusBadge from './StatusBadge';
import AnimatedButton from './AnimatedButton';
import { COLORS, TYPOGRAPHY } from '../constants/theme';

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
  type?: string;
  roomNumber?: string;
  userName?: string;
  userRole?: string;
  deliveryMode?: string;
  campus?: string;
  paymentStatus?: string;
  paymentDecision?: 'paid' | 'unpaid' | null;
  paidAt?: any;
  onCancel?: (id: string) => void;
}

export default function OrderCard({ 
  id, items, totalAmount, status, timestamp, type, roomNumber, userName, userRole, 
  deliveryMode, campus, paymentStatus = 'pending', paymentDecision = null, paidAt = null, onCancel 
}: OrderCardProps) {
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

  // Determine effective delivery info
  const effectiveMode = deliveryMode || type || 'pickup';
  const modeText = effectiveMode.toUpperCase();
  const campusText = campus ? ` (Campus: ${campus})` : '';
  const roomText = roomNumber ? ` (Room: ${roomNumber})` : '';
  
  // Format Payment display
  const isPaid = paymentStatus.toLowerCase() === 'paid';

  const getPaidAtText = () => {
    if (!paidAt) return '';
    const date = paidAt?.toDate ? paidAt.toDate() : new Date(paidAt);
    return date.toLocaleString();
  };

  return (
    <AnimatedCard style={styles.cardContainer}>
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
        <View style={{ alignItems: 'flex-end', gap: 6 }}>
          <StatusBadge status={status} />
          <StatusBadge status={isPaid ? 'PAID' : 'PENDING PAY'} type="payment" />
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
            Mode: {modeText}{effectiveMode === 'delivery' ? `${campusText}${roomText}` : ''}
          </Text>
          <Text style={styles.totalText}>Total: ₹{totalAmount}</Text>
        </View>
        
        {canCancel && onCancel && (
          <AnimatedButton 
            title="Cancel" 
            variant="danger" 
            onPress={() => onCancel(id)} 
            style={styles.cancelButtonOverride}
            textStyle={{ fontSize: 13 }}
          />
        )}
      </View>

      {/* History Views */}
      {(status === 'declined' || status === 'cancelled') && (
        <View style={[styles.readOnlyContainer, { backgroundColor: '#FFEBEE' }]}>
          <Text style={[styles.readOnlyText, { color: COLORS.danger }]}>
            Order {status}
          </Text>
        </View>
      )}

      {(status === 'ready' || status === 'completed') && paymentDecision !== null && (
        <View style={{ marginTop: 10 }}>
          {isPaid ? (
            <View style={[styles.readOnlyContainer, { backgroundColor: '#E8F5E9' }]}>
              <Text style={[styles.readOnlyText, { color: COLORS.success }]}>
                Paid on: {getPaidAtText()}
              </Text>
            </View>
          ) : (
            <View style={[styles.readOnlyContainer, { backgroundColor: '#FFF3E0' }]}>
              <Text style={[styles.readOnlyText, { color: COLORS.warning }]}>
                Payment Pending
              </Text>
            </View>
          )}
        </View>
      )}
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 15,
    marginVertical: 8,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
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
    color: COLORS.textLight,
    marginBottom: 4,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  totalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primary,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  cancelButtonOverride: {
    height: 38,
    paddingHorizontal: 16,
  },
  readOnlyContainer: {
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'flex-start',
  },
  readOnlyText: {
    fontWeight: '600',
    fontSize: 14,
    fontFamily: TYPOGRAPHY.fontFamily,
  }
});
