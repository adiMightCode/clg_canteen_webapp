import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { loginUser } from '../services/authService';
import AnimatedButton from '../components/AnimatedButton';
import { COLORS, RADIUS, TYPOGRAPHY } from '../constants/theme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter valid email and password");
      return;
    }

    try {
      await loginUser(email, password);
      router.replace('/');
    } catch (error: any) {
      // Improved error messaging
      let message = error.message;
      if (error.code === 'auth/invalid-credential') {
        message = 'Invalid email or password.';
      }
      Alert.alert("Login Failed", message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <AnimatedButton title="Login" onPress={handleLogin} />

      <View style={styles.signupLinkContainer}>
        <Text>Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push('/signup' as never)}>
          <Text style={styles.signupLink}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 30,
    textAlign: 'center',
    color: COLORS.dark,
    fontFamily: TYPOGRAPHY.fontFamily,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    padding: 16,
    marginBottom: 16,
    borderRadius: RADIUS.input,
    fontSize: 16,
  },
  signupLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  signupLink: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
});
