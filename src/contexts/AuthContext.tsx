import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  signOut, 
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export type UserRole = 'candidate' | 'recruiter' | null;

export interface User {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  emailVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (firebaseUser: FirebaseUser) => {
    try {
      console.log("[Auth] Fetching user data for:", firebaseUser.uid);
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        console.log("[Auth] Firestore data found:", data.role);
        setUser({
          uid: firebaseUser.uid,
          name: data.name || firebaseUser.displayName || 'User',
          email: firebaseUser.email || '',
          role: data.role as UserRole,
          avatar: data.photoURL || firebaseUser.photoURL || '',
          emailVerified: firebaseUser.emailVerified
        });
      } else {
        console.log("[Auth] No Firestore doc for user, setting initial state");
        setUser({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || 'User',
          email: firebaseUser.email || '',
          role: null, // Critical: role needs to be assigned
          avatar: firebaseUser.photoURL || '',
          emailVerified: firebaseUser.emailVerified
        });
      }
    } catch (error) {
      console.error("[Auth] Error fetching user data:", error);
      // Still set user with minimal info so app doesn't hang
      setUser({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'User',
        email: firebaseUser.email || '',
        role: null,
        avatar: firebaseUser.photoURL || '',
        emailVerified: firebaseUser.emailVerified
      });
    }
  };

  useEffect(() => {
    console.log("[Auth] Initializing onAuthStateChanged listener");
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        console.log("[Auth] Firebase user detected:", firebaseUser.email);
        await fetchUserData(firebaseUser);
      } else {
        console.log("[Auth] No Firebase user detected");
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("[Auth] Logout error:", error);
    }
  };

  const refreshUser = async () => {
    if (auth.currentUser) {
      try {
        await auth.currentUser.reload();
        await fetchUserData(auth.currentUser);
      } catch (error) {
        console.error("[Auth] Refresh user error:", error);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      logout, 
      isAuthenticated: !!user,
      refreshUser
    }}>
      {loading ? (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
            <p className="text-on-surface-variant font-label-md animate-pulse">Initializing CareerEdge...</p>
          </div>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
