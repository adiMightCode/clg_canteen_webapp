import React from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { logoutUser } from '../../services/authService';
import AnimatedButton from '../../components/AnimatedButton';
import UserBadge from '../../components/UserBadge';
import { useAuth } from '../../context/AuthContext';
import { COLORS, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';

export default function CanteenSettings() {
  const { user, name, role } = useAuth();

  const handleLogout = async () => {
    try {
      await logoutUser();
      // AuthContext will automatically route the user out
    } catch (error: any) {
      Alert.alert("Logout Error", error.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} bounces={true} overScrollMode="always">
      <View style={styles.header}>
        <UserBadge name={name || 'Unknown'} role={role || 'canteen'} />
        <Text style={styles.emailText}>{user?.email}</Text>
      </View>

      <Text style={styles.sectionTitle}>Account Setup Profile</Text>
      <Text style={styles.bodyText}>Manage your details from the main dashboard settings. Need help? Contact the support operator using the number provided downstairs.</Text>

      <View style={styles.divider} />

      <AnimatedButton 
        title="Logout Account" 
        variant="danger" 
        onPress={handleLogout} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: RADIUS.card,
    alignItems: 'center',
    marginBottom: 24,
    ...SHADOWS.soft,
  },
  emailText: {
    marginTop: 8,
    color: COLORS.textLight,
    fontSize: 14,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    fontFamily: TYPOGRAPHY.fontFamily,
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 14,
    color: COLORS.textLight,
    fontFamily: TYPOGRAPHY.fontFamily,
    lineHeight: 20,
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 24 },
});
