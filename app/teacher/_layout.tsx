import { Stack, useRouter } from 'expo-router';
import { CartProvider } from '../../context/CartContext';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function TeacherLayout() {
  const router = useRouter();

  return (
    <CartProvider>
      <Stack screenOptions={{ headerShown: true }}>
        <Stack.Screen 
          name="(tabs)" 
          options={{ 
            headerShown: false,
            title: 'Teacher Dashboard',
            headerRight: () => (
              <TouchableOpacity onPress={() => router.push('/teacher/settings')} style={{ marginRight: 15 }}>
                <Ionicons name="settings-outline" size={24} color="black" />
              </TouchableOpacity>
            )
          }} 
        />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </CartProvider>
  );
}
