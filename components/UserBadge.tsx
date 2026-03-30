import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface UserBadgeProps {
  name: string;
  role?: string;
}

export default function UserBadge({ name, role }: UserBadgeProps) {
  // Gracefully fallback to standard text if no explicit role rendering is configured
  if (!role || (role !== 'teacher' && role !== 'student')) {
    return <Text style={styles.nameText}>{name || 'Unknown User'}</Text>;
  }

  const isTeacher = role === 'teacher';
  const circleColor = isTeacher ? '#000' : '#FFD54F'; // Black for Teacher, Yellow for Student
  const letter = isTeacher ? 'T' : 'S';
  const letterColor = isTeacher ? '#fff' : '#000';

  return (
    <View style={styles.badgeContainer}>
      <View style={[styles.circle, { backgroundColor: circleColor }]}>
        <Text style={[styles.letter, { color: letterColor }]}>{letter}</Text>
      </View>
      <Text style={styles.nameText}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  nameText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
});
