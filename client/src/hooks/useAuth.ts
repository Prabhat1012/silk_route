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
      localStorage.setItem("auth_token", data.token);
      queryClient.setQueryData(["/api/auth/me"], data.user);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      
      // Force immediate redirect based on user type
      setTimeout(() => {
        if (data.user.isAdmin) {
          window.location.replace('/admin/dashboard');
        } else {
          window.location.replace('/home');
        }
      }, 200);
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: { email: string; password: string; firstName?: string; lastName?: string }) => {
      const response = await apiRequest("POST", "/api/auth/register", userData);
      return response.json() as Promise<AuthResponse>;
    },
    onSuccess: (data) => {
      localStorage.setItem("auth_token", data.token);
      queryClient.setQueryData(["/api/auth/me"], data.user);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
  });

  const logout = () => {
    // Clear authentication data
    localStorage.removeItem("auth_token");
    localStorage.removeItem("token");
    
    // Clear React Query cache
    queryClient.clear();
    queryClient.invalidateQueries();
    
    // Force complete page refresh to landing page
    window.location.assign("/");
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


