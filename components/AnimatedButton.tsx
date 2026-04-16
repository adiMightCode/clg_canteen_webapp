import React, { useRef } from 'react';
import { Animated, TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

interface AnimatedButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export default function AnimatedButton({ 
  onPress, 
  title, 
  variant = 'primary', 
  disabled = false, 
  loading = false,
  style,
  textStyle,
  icon
}: AnimatedButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      bounciness: 0,
      speed: 20
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      bounciness: 10,
      speed: 20
    }).start();
  };

  const getBackgroundColor = () => {
    if (disabled) return '#E0E0E0';
    if (variant === 'secondary') return 'transparent';
    if (variant === 'danger') return COLORS.danger;
    if (variant === 'success') return COLORS.success;
    return COLORS.primary; // primary
  };

  const getTextColor = () => {
    if (disabled) return '#999999';
    if (variant === 'secondary') return COLORS.primary;
    return COLORS.white;
  };

  const getBorderColor = () => {
    if (disabled) return '#E0E0E0';
    if (variant === 'secondary') return COLORS.primary;
    return 'transparent';
  };

  const hasBorder = variant === 'secondary';

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }] }, style]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        disabled={disabled || loading}
        style={[
          styles.button,
          {
            backgroundColor: getBackgroundColor(),
            borderWidth: hasBorder ? 1.5 : 0,
            borderColor: getBorderColor(),
          },
          !hasBorder && !disabled && SHADOWS.soft
        ]}
      >
        {loading ? (
          <ActivityIndicator color={getTextColor()} />
        ) : (
          <>
            {icon && icon}
            <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
              {title}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    height: 52,
    borderRadius: RADIUS.button,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    gap: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.3,
  }
});
