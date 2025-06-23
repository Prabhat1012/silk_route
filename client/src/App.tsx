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
import Services from "@/pages/services";
import Orders from "@/pages/orders";
import FundWallet from "@/pages/fund-wallet";
import Support from "@/pages/support";
import Profile from "@/pages/profile";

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

  // Handle navigation - let login mutations handle redirects
  React.useEffect(() => {
    // Only handle navigation for already authenticated users on wrong pages
    if (isAuthenticated && user && !isLoading) {
      const currentPath = window.location.pathname;
      
      // Don't redirect if we're already on the correct page
      if (user.isAdmin && currentPath === '/admin/dashboard') return;
      if (!user.isAdmin && currentPath === '/home') return;
      
      // Only redirect if on completely wrong pages
      if (user.isAdmin && (currentPath === '/home' || currentPath.startsWith('/admin/login'))) {
        window.location.replace('/admin/dashboard');
      } else if (!user.isAdmin && (currentPath.startsWith('/admin') && currentPath !== '/admin/login')) {
        window.location.replace('/home');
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
