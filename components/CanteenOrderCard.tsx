import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import UserBadge from './UserBadge';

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
  type: string;
  roomNumber?: string;
  userName?: string;
  userRole?: string;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onReady: (id: string) => void;
}

export default function CanteenOrderCard({ 
  id, userId, items, totalAmount, status, timestamp, type, roomNumber, userName, userRole,
  onAccept, onDecline, onReady 
}: CanteenOrderCardProps) {

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString();
  };

  const getStatusColor = () => {
    switch (status.toLowerCase()) {
      case 'pending': return '#FFA000';
      case 'accepted': return '#2196F3';
      case 'cooking': return '#2196F3';
      case 'ready': return '#4CAF50';
      case 'declined': return '#F44336';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  return (
    <View style={styles.card}>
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
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Text style={styles.statusText}>{status.toUpperCase()}</Text>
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
        <View>
          <Text style={styles.typeText}>
            Type: {type.toUpperCase()}
            {type.toLowerCase() === 'delivery' && roomNumber ? ` (Room: ${roomNumber})` : ''}
          </Text>
          <Text style={styles.totalText}>Total: ₹{totalAmount}</Text>
        </View>
      </View>

      {/* Action Buttons based on Status */}
      {status === 'pending' && (
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.declineButton]} 
            onPress={() => onDecline(id)}
          >
            <Ionicons name="close" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.acceptButton]} 
            onPress={() => onAccept(id)}
          >
            <Ionicons name="checkmark" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Accept</Text>
          </TouchableOpacity>
        </View>
      )}

      {status === 'cooking' && (
        <View style={styles.actionRow}>
          <View style={styles.cookingBadge}>
            <Ionicons name="bonfire-outline" size={18} color="#FF9800" />
            <Text style={styles.cookingText}>Cooking</Text>
          </View>
          <TouchableOpacity 
            style={[styles.actionButton, styles.readyButton]} 
            onPress={() => onReady(id)}
          >
            <Ionicons name="restaurant" size={18} color="#fff" />
            <Text style={styles.actionButtonText}>Mark as Ready</Text>
          </TouchableOpacity>
        </View>
      )}

      {(status === 'ready' || status === 'declined' || status === 'cancelled' || status === 'completed') && (
        <View style={[styles.readOnlyContainer, status === 'declined' || status === 'cancelled' ? styles.readOnlyRed : styles.readOnlyGreen]}>
          <Text style={[styles.readOnlyText, status === 'declined' || status === 'cancelled' ? styles.readOnlyTextRed : styles.readOnlyTextGreen]}>
            {status === 'ready' ? 'Ready for Pickup/Delivery' : `Order ${status}`}
          </Text>
        </View>
      )}
      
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12, // Space before action buttons
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  totalText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  acceptButton: {
    backgroundColor: '#2196F3', // Primary/Neutral color instead of green
  },
  declineButton: {
    backgroundColor: '#F44336',
  },
  readyButton: {
    backgroundColor: '#4CAF50', // Green for readiness
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cookingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
    flex: 1,
    justifyContent: 'center',
  },
  cookingText: {
    color: '#FF9800',
    fontWeight: 'bold',
    fontSize: 14,
  },
  readOnlyContainer: {
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  readOnlyGreen: {
    backgroundColor: '#E8F5E9',
  },
  readOnlyText: {
    fontWeight: '500',
    fontSize: 14,
  },
  readOnlyTextGreen: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  readOnlyRed: {
    backgroundColor: '#FFEBEE',
  },
  readOnlyTextRed: {
    color: '#F44336',
    fontWeight: 'bold',
  }
});
