import { Stack, useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CanteenLayout() {
  const router = useRouter();

  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen 
        name="(tabs)" 
        options={{ 
          headerShown: false,
          title: 'Canteen Dashboard',
          headerRight: () => (
            <TouchableOpacity onPress={() => router.push('/canteen/settings')} style={{ marginRight: 15 }}>
              <Ionicons name="settings-outline" size={24} color="black" />
            </TouchableOpacity>
          )
        }} 
      />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}
