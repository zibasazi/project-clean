
'use client';

import { 
  createContext, 
  useState, 
  useEffect, 
  ReactNode,
  useContext
} from 'react';
import type { UserProfile } from '@/lib/mock-requests';
import { realUsers } from '@/lib/data/real-users';

interface AuthContextType {
  user: any | null;
  userProfile: UserProfile | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userProfile: null,
  loading: true,
  login: async () => false,
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Real users for testing
  const testUsers = {
    admin: realUsers.find(user => user.role === 'admin') || {
      uid: 'admin-uid',
      email: 'admin@test.com',
      displayName: 'مدیر سیستم',
      username: 'admin',
      role: 'super-admin',
      bio: 'مدیر سیستم نیاز فایندر',
      createdAt: Date.now(),
      jumps: 999,
      isVerified: true,
      followersCount: 1250,
      followingCount: 45,
      postsCount: 89,
      location: 'تهران، ایران',
      website: 'https://niazfinder.com',
      socialLinks: {
        telegram: 'https://t.me/niazfinder',
        instagram: 'https://instagram.com/niazfinder',
      },
    },
    user: realUsers.find(user => user.uid === 'user_001') || {
      uid: 'user-uid',
      email: 'user@test.com',
      displayName: 'کاربر عادی',
      username: 'user',
      role: 'user',
      bio: 'کاربر عادی نیاز فایندر',
      createdAt: Date.now(),
      jumps: 5,
      isVerified: false,
      followersCount: 12,
      followingCount: 8,
      postsCount: 3,
      location: 'اصفهان، ایران',
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    setLoading(true);
    
    // Simple test authentication
    if (username === 'admin' && password === 'admin') {
      const userData = testUsers.admin;
      setUser({ uid: userData.uid, email: userData.email, displayName: userData.displayName });
      setUserProfile(userData);
      setLoading(false);
      return true;
    } else if (username === 'user' && password === 'user') {
      const userData = testUsers.user;
      setUser({ uid: userData.uid, email: userData.email, displayName: userData.displayName });
      setUserProfile(userData);
      setLoading(false);
      return true;
    }
    
    setLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    setUserProfile(null);
  };

  useEffect(() => {
    // Check for existing session in localStorage
    const savedUser = localStorage.getItem('test-user');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser({ uid: userData.uid, email: userData.email, displayName: userData.displayName });
      setUserProfile(userData);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Save user to localStorage when it changes
    if (userProfile) {
      localStorage.setItem('test-user', JSON.stringify(userProfile));
    } else {
      localStorage.removeItem('test-user');
    }
  }, [userProfile]);

  const value = { user, userProfile, loading, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
