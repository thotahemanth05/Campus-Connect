import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { toast } from 'sonner';
import api from '../services/api';
import type { User, LoginCredentials, StudentSignupData, FacultySignupData } from '../types';

interface SignupResult {
  userId: string;
  email: string;
  otpSent: boolean;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  signupStudent: (data: StudentSignupData) => Promise<SignupResult>;
  signupFaculty: (data: FacultySignupData) => Promise<SignupResult>;
  verifyOTP: (userId: string, otp: string) => Promise<void>;
  resendOTP: (userId: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (email: string, otp: string, newPassword: string) => Promise<void>;
  refreshAccessToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('accessToken')
  );
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // ============================
  // SESSION CLEANUP
  // ============================
  const clearSession = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');

    delete api.defaults.headers.common['Authorization'];
  };

  // ============================
  // INITIAL LOAD
  // ============================
  useEffect(() => {
    const initialize = async () => {
      const storedAccessToken = localStorage.getItem('accessToken');

      try {
        if (!storedAccessToken) {
          clearSession();
          return;
        }

        const response = await api.get('/auth/me');

        if (!response.data.user) {
          clearSession();
          return;
        }

        const currentAccessToken = localStorage.getItem('accessToken');

        if (!currentAccessToken) {
          clearSession();
          return;
        }

        setUser(response.data.user);
        setToken(currentAccessToken);

        localStorage.setItem(
          'user',
          JSON.stringify(response.data.user)
        );

        api.defaults.headers.common['Authorization'] =
          `Bearer ${currentAccessToken}`;

      } catch {
        clearSession();
      } finally {
        setIsLoading(false);
      }
    };

    initialize();
  }, []);

  // ============================
  // LOGIN
  // ============================
  const login = async (credentials: LoginCredentials) => {
    try {
      setIsLoading(true);

      const response = await api.post('/auth/login', {
        ...credentials,
        email: credentials.email.trim().toLowerCase()
      });

      const { user, accessToken, refreshToken } = response.data;

      setUser(user);
      setToken(accessToken);

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      localStorage.setItem('user', JSON.stringify(user));

      api.defaults.headers.common['Authorization'] =
        `Bearer ${accessToken}`;

      toast.success('Login successful!');

    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // ============================
  // STUDENT SIGNUP
  // ============================
  const signupStudent = async (
    data: StudentSignupData
  ): Promise<SignupResult> => {
    const response = await api.post('/auth/signup-student', data);

    return {
      userId: response.data.userId,
      email: response.data.email,
      otpSent: response.data.otpSent === true
    };
  };

  // ============================
  // FACULTY SIGNUP
  // ============================
  const signupFaculty = async (
    data: FacultySignupData
  ): Promise<SignupResult> => {
    const response = await api.post('/auth/signup-faculty', data);

    return {
      userId: response.data.userId,
      email: response.data.email,
      otpSent: response.data.otpSent === true
    };
  };

  // ============================
  // VERIFY OTP
  // ============================
  const verifyOTP = async (userId: string, otp: string) => {
    await api.post('/auth/verify-otp', {
      userId,
      otp
    });
  };

  // ============================
  // RESEND OTP
  // ============================
  const resendOTP = async (userId: string) => {
    await api.post('/auth/resend-otp', {
      userId
    });
  };

  // ============================
  // LOGOUT
  // ============================
  const logout = async () => {
    try {
      if (localStorage.getItem('accessToken')) {
        await api.post('/auth/logout');
      }
    } catch {
      // Clear the local session even if the request fails.
    } finally {
      clearSession();
    }
  };

  // ============================
  // FORGOT PASSWORD
  // ============================
  const forgotPassword = async (email: string) => {
    await api.post('/auth/forgot-password', {
      email: email.trim().toLowerCase()
    });
  };

  // ============================
  // RESET PASSWORD
  // ============================
  const resetPassword = async (
    email: string,
    otp: string,
    newPassword: string
  ) => {
    await api.post('/auth/reset-password', {
      email: email.trim().toLowerCase(),
      otp,
      newPassword
    });
  };

  // ============================
  // REFRESH TOKEN
  // ============================
  const refreshAccessToken = async (): Promise<boolean> => {
    try {
      const storedRefreshToken =
        localStorage.getItem('refreshToken');

      if (!storedRefreshToken) {
        clearSession();
        return false;
      }

      const response = await api.post('/auth/refresh', {
        refreshToken: storedRefreshToken
      });

      const {
        accessToken,
        refreshToken: newRefreshToken
      } = response.data;

      if (!accessToken || !newRefreshToken) {
        clearSession();
        return false;
      }

      setToken(accessToken);

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', newRefreshToken);

      api.defaults.headers.common['Authorization'] =
        `Bearer ${accessToken}`;

      return true;

    } catch {
      clearSession();
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        login,
        signupStudent,
        signupFaculty,
        verifyOTP,
        resendOTP,
        logout,
        forgotPassword,
        resetPassword,
        refreshAccessToken
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}