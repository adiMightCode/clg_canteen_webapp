import React from 'react';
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

interface CanteenOrderCardProps {
  id: string;
  userId: string;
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
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onReady: (id: string) => void;
  onPaymentDecision?: (id: string, decision: 'paid' | 'unpaid') => void;
  onSettlePayment?: (id: string) => void;
}

export default function CanteenOrderCard({ 
  id, userId, items, totalAmount, status, timestamp, type, roomNumber, userName, userRole,
  deliveryMode, campus, paymentStatus = 'pending', paymentDecision = null, paidAt = null,
  onAccept, onDecline, onReady, onPaymentDecision, onSettlePayment
}: CanteenOrderCardProps) {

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
  const showPaymentWarning = paymentDecision === 'unpaid' && !isPaid;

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
          {userName && userRole ? (
            <View style={{ marginTop: 4 }}>
              <UserBadge name={userName} role={userRole} />
            </View>
          ) : (
            <Text style={styles.userId}>User: {userId.slice(-6).toUpperCase()}</Text>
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
          </View>
        ))}
      </View>

      <View style={styles.divider} />

      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.typeText}>
            Mode: {modeText}{effectiveMode === 'delivery' ? `${campusText}${roomText}` : ''}
          </Text>
          <Text style={styles.totalText}>Total: ₹{totalAmount}</Text>
        </View>
      </View>

      {/* Action Buttons based on Status */}
      {status === 'pending' && (
        <View style={styles.actionRow}>
          <AnimatedButton 
            title="Decline" 
            variant="danger" 
            onPress={() => onDecline(id)} 
            style={{ flex: 1 }}
          />
          <AnimatedButton 
            title="Accept" 
            variant="primary" 
            onPress={() => onAccept(id)} 
            style={{ flex: 1 }}
          />
        </View>
      )}

      {status === 'cooking' && (
        <View style={styles.actionRow}>
          <View style={styles.cookingBadge}>
            <Ionicons name="bonfire-outline" size={18} color={COLORS.warning} />
            <Text style={styles.cookingText}>Cooking</Text>
          </View>
          <AnimatedButton 
            title="Mark as Ready" 
            variant="success" 
            onPress={() => onReady(id)} 
            style={{ flex: 1 }}
          />
        </View>
      )}

      {/* Post-Ready Payment Decision (Dashboard) */}
      {status === 'ready' && paymentDecision === null && onPaymentDecision && (
        <View style={styles.decisionContainer}>
          <Text style={styles.decisionTitle}>Payment Status?</Text>
          <View style={styles.actionRow}>
            <AnimatedButton 
              title="Unpaid" 
              variant="secondary" 
              onPress={() => onPaymentDecision(id, 'unpaid')} 
              style={{ flex: 1 }}
            />
            <AnimatedButton 
              title="Paid" 
              variant="success" 
              onPress={() => onPaymentDecision(id, 'paid')} 
              style={{ flex: 1 }}
            />
          </View>
        </View>
      )}

      {/* History Views */}
      {(status === 'declined' || status === 'cancelled') && (
        <View style={[styles.readOnlyContainer, styles.readOnlyRed]}>
          <Text style={[styles.readOnlyText, styles.readOnlyTextRed]}>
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
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Text style={[styles.readOnlyText, { color: COLORS.warning }]}>
                  Payment Pending
                </Text>
                {onSettlePayment && (
                  <AnimatedButton 
                    title="Mark as Paid" 
                    variant="success" 
                    onPress={() => onSettlePayment(id)} 
                    style={styles.settleButtonOverride}
                    textStyle={{ fontSize: 12 }}
                  />
                )}
              </View>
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
  userId: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12, // Space before action buttons
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  decisionContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  decisionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 5,
    textAlign: 'center',
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  cookingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 6,
    flex: 1,
    justifyContent: 'center',
  },
  cookingText: {
    color: COLORS.warning,
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: TYPOGRAPHY.fontFamily,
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
  },
  readOnlyRed: {
    backgroundColor: '#FFEBEE',
  },
  readOnlyTextRed: {
    color: COLORS.danger,
    fontWeight: 'bold',
  },
  settleButtonOverride: {
    height: 36,
    paddingHorizontal: 16,
  }
});
