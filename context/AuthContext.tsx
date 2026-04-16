import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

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

  return (
    <AuthContext.Provider value={{ user, role, name, phone, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
