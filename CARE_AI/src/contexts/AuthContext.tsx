import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: 'patient' | 'doctor' | 'admin';
  superAdmin?: boolean;
  avatar?: string;
  phone?: string;
  specialization?: string;
  experience?: number;
  rating?: number;
  fee?: number;
  createdAt?: string;
  dateOfBirth?: string;
  address?: string;
  bloodType?: string;
  allergies?: string;
  emergencyContact?: string;
  gender?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: 'patient' | 'doctor' | 'admin') => Promise<User>;
  signup: (userData: Partial<User> & { password: string }) => Promise<void>;
  logout: () => void;
  createAdmin: (adminData: { name: string; email: string; password: string }) => Promise<any>;
  updateUser: (userData: Partial<User>) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('careai_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string, role: 'patient' | 'doctor' | 'admin'): Promise<User> => {
    setIsLoading(true);
    try {
      // Use the API for all roles including admin
      // Note: Admins can login with patient/doctor role selection (hidden admin feature)
      const res = await apiFetch<{ token: string; user: User }>(
        '/api/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password, role })
        }
      );
      const loggedIn: User = {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        username: res.user.username,
        role: res.user.role,
        superAdmin: res.user.superAdmin,
        avatar: res.user.avatar,
        phone: res.user.phone,
        specialization: res.user.specialization,
        experience: res.user.experience,
        rating: res.user.rating,
        fee: res.user.fee,
        createdAt: res.user.createdAt
      };
      localStorage.setItem('careai_token', res.token);
      localStorage.setItem('careai_user', JSON.stringify(loggedIn));
      setUser(loggedIn);
      return loggedIn;
    } catch (error: any) {
      // Re-throw with the actual error message from the backend
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData: Partial<User> & { password: string }) => {
    setIsLoading(true);
    try {
      // Prevent admin signup - admins can only login with predefined credentials
      if (userData.role === 'admin') {
        throw new Error('Admin registration is not allowed');
      }
      
      const res = await apiFetch<{ token: string; user: User }>(
        '/api/auth/signup',
        {
          method: 'POST',
          body: JSON.stringify({
            name: userData.name,
            email: userData.email,
            username: userData.username || userData.name, // Add username field
            password: userData.password,
            role: userData.role,
            specialization: userData.specialization,
            experience: userData.experience,
            fee: userData.fee,
          })
        }
      );
      const created: User = {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        role: res.user.role,
        avatar: res.user.avatar,
        phone: res.user.phone,
        specialization: res.user.specialization,
        experience: res.user.experience,
        rating: res.user.rating,
        fee: res.user.fee,
      };
      localStorage.setItem('careai_token', res.token);
      localStorage.setItem('careai_user', JSON.stringify(created));
      setUser(created);
    } catch (error) {
      throw new Error('Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const createAdmin = async (adminData: { name: string; email: string; password: string }) => {
    // Only existing admins can create new admins
    if (user?.role !== 'admin') {
      throw new Error('Only administrators can create admin accounts');
    }

    setIsLoading(true);
    try {
      // In a real app, this would make an API call to create the admin
      // For now, we'll simulate the process
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Admin created:', adminData);
      // The created admin would be returned from the API call
      return {
        id: 'admin-' + Date.now(),
        name: adminData.name,
        email: adminData.email,
        role: 'admin' as const,
        createdBy: user.id,
        createdAt: new Date()
      };
    } catch (error) {
      throw new Error('Failed to create admin account');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    // Clear chat histories before logout
    if (user?.id) {
      localStorage.removeItem(`careai_patient_chat_${user.id}`);
      localStorage.removeItem(`careai_doctor_chat_${user.id}`);
    }
    // Clear RAG chat session
    localStorage.removeItem('careai_current_session_id');
    
    setUser(null);
    localStorage.removeItem('careai_user');
    localStorage.removeItem('careai_token');
    // Navigate to home page after logout
    window.location.href = '/';
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('careai_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      signup,
      logout,
      createAdmin,
      updateUser,
      isLoading
    }}>
      {children}
    </AuthContext.Provider>
  );
};