import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';
import { useRouter, useSegments } from 'expo-router';

// Define context type
type AuthContextType = {
  user: User | null;
  role: string | null;
  name: string | null;
  phone: string | null;
  isLoading: boolean;
};

// Create the context
const AuthContext = createContext<AuthContextType>({ user: null, role: null, name: null, phone: null, isLoading: true });

// Export custom hook
export const useAuth = () => useContext(AuthContext);

// Create the provider component
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  
  const segments = useSegments();
  const router = useRouter();

  // Listen to Firebase authentication state changes
  useEffect(() => {
    let unsubscribeDoc: () => void;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        unsubscribeDoc = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            setRole(data.role);
            setName(data.name || null);
            setPhone(data.phone || null);
          }
          setIsLoading(false);
        });
      } else {
        setRole(null);
        setName(null);
        setPhone(null);
        setIsLoading(false);
        if (unsubscribeDoc) unsubscribeDoc();
      }
    });

    // Cleanup subscription on unmount
    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  // Handle routing based on authentication state
  useEffect(() => {
    // Wait until authentication state and roles are resolved
    if (isLoading) return;

    // Check if the user is currently on an authentication/setup screen
    const segmentStr = segments[0] as string;
    const inAuthGroup = segmentStr === 'login' || segmentStr === 'signup' || segmentStr === 'setup-profile';

    if (!user && !inAuthGroup) {
      // If the user is not authenticated and not on an auth screen, redirect them to login
      router.replace('/login' as never);
    } else if (user) {
      if (role && !name && segmentStr !== 'setup-profile') {
        // If they have a role but haven't set their name, trap them in the onboarding profile
        router.replace('/setup-profile' as never);
      } else if (role && name && inAuthGroup) {
        // If the user is authenticated, mapped out fully, and lingering in auth bounds -> boot to dashboard
        router.replace(`/${role}` as never);
      }
    }
  }, [user, role, name, isLoading, segments]);

  return (
    <AuthContext.Provider value={{ user, role, name, phone, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
