import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { logoutUser } from '../../services/authService';

export default function CanteenSettings() {
  const handleLogout = async () => {
    try {
      await logoutUser();
      // AuthContext will automatically route the user out
    } catch (error: any) {
      Alert.alert("Logout Error", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Button title="Logout" onPress={handleLogout} color="#FF3B30" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
});
