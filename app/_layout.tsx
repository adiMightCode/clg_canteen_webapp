import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { AuthProvider, useAuth } from "../context/AuthContext";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, role, name, isLoading } = useAuth();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (isLoading) return;

    const segment = segments[0];

    const inAuthScreen =
      segment === 'login' ||
      segment === 'signup' ||
      segment === 'setup-profile';

    if (!user && !inAuthScreen) {
      router.replace('/login');
    }

    if (user && role && !name && segment !== 'setup-profile') {
      router.replace('/setup-profile');
    }
  }, [user, role, name, isLoading, segments]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthGuard>
    </AuthProvider>
  );
}
