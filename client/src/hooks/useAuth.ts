import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  balance: string;
  isAdmin: boolean;
}

interface AuthResponse {
  token: string;
  user: User;
}

export function useAuth() {
  const queryClient = useQueryClient();
  const [authState, setAuthState] = React.useState({
    isLoading: true,
    isAuthenticated: false,
    user: null as User | null,
  });

  const hasToken = typeof window !== 'undefined' && !!localStorage.getItem("auth_token");
  
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/me"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: hasToken && typeof window !== 'undefined', // Only run if token exists and we're in browser
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchInterval: false,
    refetchOnReconnect: false,
  });

  // Update auth state based on query results
  React.useEffect(() => {
    if (!hasToken) {
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
      return;
    }

    if (isLoading) {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      return;
    }

    if (error) {
      localStorage.removeItem("auth_token");
      queryClient.removeQueries({ queryKey: ["/api/auth/me"] });
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
      return;
    }

    if (user) {
      setAuthState({
        isLoading: false,
        isAuthenticated: true,
        user,
      });
    }
  }, [hasToken, isLoading, error, user, queryClient]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", credentials);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      // Store token immediately
      localStorage.setItem("auth_token", data.token);
      
      // Set user data in cache
      queryClient.setQueryData(["/api/auth/me"], data.user);
      
      // Update auth state immediately
      setAuthState({
        isLoading: false,
        isAuthenticated: true,
        user: data.user,
      });
      
      // Force page reload to ensure token is available for all requests
      setTimeout(() => {
        if (data.user.isAdmin) {
          window.location.replace('/admin/dashboard');
        } else {
          window.location.replace('/home');
        }
      }, 100);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: { email: string; password: string; firstName?: string; lastName?: string }) => {
      const response = await apiRequest("POST", "/api/auth/register", userData);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      // Store token immediately
      localStorage.setItem("auth_token", data.token);
      
      // Set user data in cache
      queryClient.setQueryData(["/api/auth/me"], data.user);
      
      // Update auth state immediately
      setAuthState({
        isLoading: false,
        isAuthenticated: true,
        user: data.user,
      });
      
      // Force page reload for register too
      setTimeout(() => {
        window.location.replace('/home');
      }, 100);
    },
  });

  const logout = () => {
    console.log('Logout initiated - clearing all data');
    
    try {
      // Clear all possible auth tokens
      localStorage.removeItem("auth_token");
      localStorage.removeItem("token");
      
      // Update auth state first
      setAuthState({
        isLoading: false,
        isAuthenticated: false,
        user: null,
      });
      
      // Clear query cache
      queryClient.clear();
      
      // Force immediate redirect with page reload
      window.location.href = '/';
      
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback - force reload anyway
      window.location.reload();
    }
  };

  return {
    user: authState.user,
    isLoading: authState.isLoading,
    isAuthenticated: authState.isAuthenticated,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
  };
}


