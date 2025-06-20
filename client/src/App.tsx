import React from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import OrderStatusNotifications from "@/components/order-status-notifications";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import NotFound from "@/pages/not-found";
import TermsOfService from "@/pages/terms-of-service";
import PrivacyPolicy from "@/pages/privacy-policy";

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  balance: string;
  isAdmin: boolean;
}

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Handle navigation without page reloads
  React.useEffect(() => {
    if (isAuthenticated && user && !isLoading) {
      const currentPath = window.location.pathname;
      
      if (user.isAdmin) {
        // Admin should be on admin pages
        if (currentPath === '/' || currentPath === '/login' || currentPath === '/home' || currentPath === '/register') {
          // Use history.pushState for smooth navigation
          window.history.pushState({}, '', '/admin/dashboard');
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
      } else {
        // Regular user should be on user pages
        if (currentPath === '/' || currentPath === '/login' || currentPath === '/admin/login' || currentPath.startsWith('/admin') || currentPath === '/register') {
          // Use history.pushState for smooth navigation
          window.history.pushState({}, '', '/home');
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
      }
    }
  }, [isAuthenticated, user, isLoading]);

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50/50 to-blue-50/50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 shadow-lg"></div>
      </div>
    );
  }

  // Add debug info
  console.log('Auth state:', { isAuthenticated, isLoading, user, isAdmin: user?.isAdmin });

  return (
    <>
      <Switch>
        {!isAuthenticated ? (
          <>
            <Route path="/" component={Landing} />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            <Route path="/admin/login" component={AdminLogin} />
            <Route path="/terms-of-service" component={TermsOfService} />
            <Route path="/privacy-policy" component={PrivacyPolicy} />
          </>
        ) : (
          <>
            {(user as User)?.isAdmin ? (
              <>
                <Route path="/admin/dashboard" component={AdminDashboard} />
                <Route path="/admin" component={AdminDashboard} />
                <Route path="/home" component={AdminDashboard} />
                <Route path="/" component={AdminDashboard} />
                <Route path="/terms-of-service" component={TermsOfService} />
                <Route path="/privacy-policy" component={PrivacyPolicy} />
              </>
            ) : (
              <>
                <Route path="/" component={Home} />
                <Route path="/home" component={Home} />
                <Route path="/terms-of-service" component={TermsOfService} />
                <Route path="/privacy-policy" component={PrivacyPolicy} />
              </>
            )}
          </>
        )}
        <Route component={NotFound} />
      </Switch>
      {/* Always render notifications component - it handles its own visibility */}
      <OrderStatusNotifications />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
