import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { logoutUser } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebaseConfig';
import UserBadge from '../../components/UserBadge';
import AnimatedButton from '../../components/AnimatedButton';
import { COLORS, RADIUS, TYPOGRAPHY, SHADOWS } from '../../constants/theme';

export default function TeacherSettings() {
  const { user, name, phone, role } = useAuth();
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (name) setEditName(name);
    if (phone) setEditPhone(phone);
  }, [name, phone]);

  const handleSave = async () => {
    if (!editName.trim()) {
      Alert.alert('Required', 'Please enter your full name.');
      return;
    }
    if (!user) return;

    setIsSubmitting(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: editName.trim(),
        phone: editPhone.trim()
      });
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error("Profile save error:", error);
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (error: any) {
      Alert.alert("Logout Error", error.message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} bounces={true} overScrollMode="always">
      <View style={styles.header}>
        <UserBadge name={name || 'Unknown'} role={role || 'teacher'} />
        <Text style={styles.emailText}>{user?.email}</Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={editName}
          onChangeText={setEditName}
          autoCapitalize="words"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          value={editPhone}
          onChangeText={setEditPhone}
          keyboardType="phone-pad"
        />
      </View>

      <AnimatedButton 
        title="Update Profile" 
        variant="success" 
        onPress={handleSave} 
        loading={isSubmitting} 
        disabled={isSubmitting}
      />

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
  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 8, fontFamily: TYPOGRAPHY.fontFamily },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.input,
    padding: 16,
    fontSize: 16,
  },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 24 },
});
