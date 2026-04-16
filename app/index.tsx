import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { COLORS, TYPOGRAPHY } from '../constants/theme';

export default function Index() {
  const { user, role, name, isLoading } = useAuth();
  const router = useRouter();
  
  const [startTime] = useState(Date.now());
  const [isNavigating, setIsNavigating] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const devOpacity = useRef(new Animated.Value(0)).current;

  // Initial Animation Mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.sequence([
      Animated.delay(300),
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(devOpacity, {
        toValue: 0.6,
        duration: 400,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  // Navigation Logic synced with minimum animated bounds
  useEffect(() => {
    if (isLoading || isNavigating) return;

    const navigate = () => {
      setIsNavigating(true);
      if (user && role && name) {
        // Suppress TS strict type error on role string by casting
        router.replace(`/${role}` as any);
      } else {
        router.replace('/login');
      }
    };

    const elapsed = Date.now() - startTime;
    
    if (elapsed < 2000) {
      const remainingTime = 2000 - elapsed;
      const timeoutId = setTimeout(navigate, remainingTime);
      return () => clearTimeout(timeoutId);
    } else {
      navigate();
    }
  }, [user, role, name, isLoading, router, startTime, isNavigating]);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.content}>
        <Animated.Image 
          source={require('../assets/images/icon.png')} 
          style={[styles.logo, { transform: [{ scale: scaleAnim }] }]} 
          resizeMode="cover"
        />
        
        <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
          FOODIE
        </Animated.Text>
        
        <Animated.Text style={[styles.developer, { opacity: devOpacity }]}>
          Aditya Pramod Yadav
        </Animated.Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background || '#F7F7F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 90,
    height: 90,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#1A1A1A',
    fontFamily: TYPOGRAPHY.fontFamily,
    marginBottom: 4,
  },
  developer: {
    fontSize: 13,
    color: '#1A1A1A',
    fontFamily: TYPOGRAPHY.fontFamily,
  }
});
