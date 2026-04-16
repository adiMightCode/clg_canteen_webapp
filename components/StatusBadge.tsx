import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '../constants/theme';

interface StatusBadgeProps {
  status: string;
  type?: 'order' | 'payment';
}

export default function StatusBadge({ status, type = 'order' }: StatusBadgeProps) {
  const getStatusColor = (statusStr: string) => {
    const s = statusStr.toLowerCase();
    
    if (type === 'payment') {
      if (s === 'paid') return COLORS.success;
      if (s === 'pending pay' || s === 'pending') return COLORS.danger;
      return COLORS.textLight;
    }
    
    // Order Status
    switch (s) {
      case 'pending': return COLORS.warning;
      case 'accepted': return COLORS.secondary; // 80s Teal
      case 'preparing': return COLORS.secondary;
      case 'cooking': return COLORS.secondary;
      case 'ready': return COLORS.success;
      case 'completed': return COLORS.success;
      case 'cancelled': return COLORS.danger;
      case 'declined': return COLORS.danger;
      default: return COLORS.textLight;
    }
  };

  const backgroundColor = getStatusColor(status);

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={styles.text}>{status.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.badge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  }
});
