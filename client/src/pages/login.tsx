import React from 'react';
import { Link, useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { CompassIcon } from '@/components/ui/icons';
import logoImage from '@assets/Screenshot_2025-06-11_131135-removebg-preview_1749874874344.png';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const { login, isLoginLoading } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await login(data);
      toast({
        title: "Welcome back!",
        description: "You have been successfully logged in.",
      });
      // Redirect based on user role
      setTimeout(() => {
        // The login response should contain user data with isAdmin flag
        // We'll redirect to root and let the routing handle the admin check
        setLocation('/');
      }, 500);
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-900 to-black"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      
      <Card className="w-full max-w-md relative bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 rounded-2xl overflow-hidden group">
        {/* Glassmorphism border effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/30 via-pink-500/20 to-blue-500/30 p-[1px]">
          <div className="absolute inset-[1px] rounded-2xl bg-slate-900/80 backdrop-blur-xl"></div>
        </div>
        
        {/* Floating particles */}
        <div className="absolute top-6 right-6 w-2 h-2 bg-purple-400 rounded-full animate-bounce opacity-60"></div>
        <div className="absolute bottom-8 left-8 w-1 h-1 bg-pink-400 rounded-full animate-ping opacity-80"></div>
        
        <CardHeader className="text-center relative z-10 pb-8">
          <div className="flex items-center justify-center space-x-4 mb-8 group-hover:scale-105 transition-transform duration-300">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
              <img 
                src={logoImage} 
                alt="Silk Route Logo" 
                className="w-14 h-14 object-contain relative z-10 drop-shadow-2xl"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent tracking-wide">SILK ROUTE</span>
              <span className="text-xs text-purple-300 -mt-1">Social Media Services</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <CardTitle className="text-3xl font-bold text-white mb-2">Welcome Back</CardTitle>
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full"></div>
              <p className="text-sm text-purple-200 font-medium">Sign in to continue your journey</p>
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full"></div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="relative z-10 px-8 pb-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-semibold text-purple-200">Email Address</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        className="bg-white/10 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/20 backdrop-blur-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-semibold text-purple-200">Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter your password"
                        className="bg-white/10 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/20 backdrop-blur-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="pt-4">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 hover:from-purple-500 hover:via-pink-500 hover:to-purple-500 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group border-0"
                  disabled={isLoginLoading}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 group-hover:animate-pulse"></div>
                  <span className="relative z-10">
                    {isLoginLoading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Signing in...</span>
                      </div>
                    ) : (
                      "Sign In"
                    )}
                  </span>
                </Button>
              </div>
            </form>
          </Form>
          
          <div className="mt-8 pt-6 border-t border-white/10 text-center relative">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent"></div>
            
            <p className="text-sm text-purple-200 font-medium mb-4">
              Don't have an account?{' '}
              <Link 
                href="/register" 
                className="text-pink-400 hover:text-pink-300 font-semibold transition-colors duration-300 relative group"
              >
                <span className="relative z-10">Sign up here</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-pink-400 to-purple-400 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </p>

            <Link 
              href="/admin/login" 
              className="text-xs text-purple-400 hover:text-purple-300 transition-colors duration-300 relative group"
            >
              <span className="relative z-10">Admin Access</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-purple-400 transition-all duration-300 group-hover:w-full"></span>
            </Link>
            
            {/* Trust indicators */}
            <div className="mt-6 flex items-center justify-center space-x-4 text-xs text-purple-300">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Secure Login</span>
              </div>
              <div className="w-1 h-1 bg-purple-300 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
