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

const adminLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type AdminLoginFormData = z.infer<typeof adminLoginSchema>;

export default function AdminLogin() {
  const { login, isLoginLoading } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();

  const form = useForm<AdminLoginFormData>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: 'admin@silkroute.com',
      password: 'admin123',
    },
  });

  const onSubmit = async (data: AdminLoginFormData) => {
    try {
      await login(data);
      toast({
        title: "Admin login successful",
        description: "Welcome to the admin dashboard.",
      });
      // Redirect to admin dashboard after successful login
      setTimeout(() => {
        setLocation('/admin/dashboard');
      }, 500);
    } catch (error: any) {
      toast({
        title: "Admin login failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"></div>
      
      {/* Animated Background Elements */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-red-500/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-red-500/3 to-blue-500/3 rounded-full blur-3xl animate-spin" style={{ animationDuration: '20s' }}></div>
      
      <Card className="w-full max-w-md relative bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl hover:shadow-red-500/20 transition-all duration-500 rounded-3xl overflow-hidden group">
        {/* Admin Badge */}
        <div className="absolute top-4 right-4 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
          ADMIN
        </div>
        
        {/* Security indicators */}
        <div className="absolute top-6 left-6 flex space-x-1">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
          <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
        </div>
        
        <CardHeader className="text-center relative z-10 pt-12 pb-8">
          <div className="flex items-center justify-center space-x-4 mb-8 group-hover:scale-105 transition-transform duration-300">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-blue-500 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity duration-300"></div>
              <div className="relative bg-gradient-to-r from-gray-800 to-gray-900 p-3 rounded-2xl border border-white/20">
                <img 
                  src={logoImage} 
                  alt="Silk Route Logo" 
                  className="w-12 h-12 object-contain drop-shadow-xl"
                />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-white via-red-200 to-blue-200 bg-clip-text text-transparent tracking-wide">SILK ROUTE</span>
              <span className="text-xs text-red-300 -mt-1 font-semibold">ADMIN CONTROL PANEL</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent rounded-full"></div>
              <div className="mx-4 p-2 bg-red-500/20 rounded-full">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              </div>
              <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent rounded-full"></div>
            </div>
            
            <CardTitle className="text-2xl font-bold text-white mb-2">Administrator Access</CardTitle>
            <p className="text-sm text-gray-300 font-medium">Secure login to dashboard</p>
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
                    <FormLabel className="text-sm font-semibold text-gray-200 flex items-center space-x-2">
                      <span>Admin Email</span>
                      <div className="w-1 h-1 bg-red-400 rounded-full"></div>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter admin email"
                        className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-gray-400 focus:border-red-500 focus:ring-red-500/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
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
                    <FormLabel className="text-sm font-semibold text-gray-200 flex items-center space-x-2">
                      <span>Password</span>
                      <div className="w-1 h-1 bg-red-400 rounded-full"></div>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter admin password"
                        className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-gray-400 focus:border-red-500 focus:ring-red-500/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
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
                  className="w-full bg-gradient-to-r from-red-600 via-red-700 to-red-600 hover:from-red-500 hover:via-red-600 hover:to-red-500 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl hover:shadow-red-500/40 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group border-0"
                  disabled={isLoginLoading}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 group-hover:animate-pulse"></div>
                  <span className="relative z-10 flex items-center justify-center space-x-2">
                    {isLoginLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Authenticating...</span>
                      </>
                    ) : (
                      <>
                        <span>ACCESS ADMIN PANEL</span>
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      </>
                    )}
                  </span>
                </Button>
              </div>
            </form>
          </Form>
          
          <div className="mt-8 pt-6 border-t border-white/10 text-center relative">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-0.5 bg-gradient-to-r from-transparent via-red-400 to-transparent"></div>
            
            <p className="text-sm text-gray-300 font-medium mb-6">
              Need customer access?{' '}
              <Link 
                href="/login" 
                className="text-blue-400 hover:text-blue-300 font-semibold transition-colors duration-300 relative group"
              >
                <span className="relative z-10">Customer Login</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-400 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </p>

            <div className="p-4 bg-gradient-to-r from-red-500/10 to-blue-500/10 rounded-xl border border-white/10 backdrop-blur-sm">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs text-green-300 font-semibold">DEFAULT CREDENTIALS</span>
              </div>
              <div className="text-xs text-gray-300 space-y-1">
                <div><span className="text-red-300 font-semibold">Email:</span> admin@silkroute.com</div>
                <div><span className="text-red-300 font-semibold">Password:</span> admin123</div>
              </div>
            </div>
            
            {/* Security badges */}
            <div className="mt-6 flex items-center justify-center space-x-4 text-xs text-gray-400">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                <span>Encrypted</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <span>Monitored</span>
              </div>
              <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                <span>Secured</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
