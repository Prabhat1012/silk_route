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

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm your password'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function Register() {
  const { register, isRegisterLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await register({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      });
      toast({
        title: "Account created successfully!",
        description: "Welcome to Silk Route. Start boosting your social media now.",
      });
      // Redirect to home page after successful registration
      setTimeout(() => {
        setLocation('/');
      }, 1000);
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[conic-gradient(at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-purple-900/10 to-pink-900/20"></div>
      <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      
      <Card className="w-full max-w-md relative bg-white/5 backdrop-blur-2xl border border-white/10 shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 rounded-3xl overflow-hidden group">
        {/* Glassmorphism border effect */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 p-[1px]">
          <div className="absolute inset-[1px] rounded-3xl bg-slate-900/90 backdrop-blur-2xl"></div>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-6 right-6 w-2 h-2 bg-indigo-400 rounded-full animate-bounce opacity-70"></div>
        <div className="absolute bottom-8 left-8 w-1 h-1 bg-pink-400 rounded-full animate-ping opacity-80"></div>
        <div className="absolute top-1/2 right-4 w-1 h-1 bg-purple-400 rounded-full animate-pulse"></div>
        
        <CardHeader className="text-center relative z-10 pb-6 pt-8">
          <div className="flex items-center justify-center space-x-4 mb-6 group-hover:scale-105 transition-transform duration-300">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 rounded-2xl blur-xl opacity-60 group-hover:opacity-80 transition-opacity duration-300"></div>
              <div className="relative bg-gradient-to-r from-slate-800 to-slate-900 p-3 rounded-2xl border border-white/20">
                <img 
                  src={logoImage} 
                  alt="Silk Route Logo" 
                  className="w-12 h-12 object-contain drop-shadow-2xl"
                />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent tracking-wide">SILK ROUTE</span>
              <span className="text-xs text-purple-300 -mt-1">Social Media Services</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <CardTitle className="text-2xl font-bold text-white mb-2">Join Our Community</CardTitle>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full"></div>
              <p className="text-sm text-purple-200 font-medium">Start your social media journey</p>
              <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent rounded-full"></div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="relative z-10 px-8 pb-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-semibold text-purple-200">First Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="First name"
                          className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-semibold text-purple-200">Last Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Last name"
                          className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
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
                        className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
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
                        placeholder="Create a password"
                        className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel className="text-sm font-semibold text-purple-200">Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Confirm your password"
                        className="bg-white/5 border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-purple-300 focus:border-purple-400 focus:ring-purple-400/30 transition-all duration-300 hover:bg-white/10 backdrop-blur-sm"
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
                  className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl hover:shadow-purple-500/40 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group border-0"
                  disabled={isRegisterLoading}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 group-hover:animate-pulse"></div>
                  <span className="relative z-10">
                    {isRegisterLoading ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Creating account...</span>
                      </div>
                    ) : (
                      "Create Account"
                    )}
                  </span>
                </Button>
              </div>
            </form>
          </Form>
          
          <div className="mt-6 pt-6 border-t border-white/10 text-center relative">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-0.5 bg-gradient-to-r from-transparent via-purple-400 to-transparent"></div>
            
            <p className="text-sm text-purple-200 font-medium mb-4">
              Already have an account?{' '}
              <Link 
                href="/login" 
                className="text-pink-400 hover:text-pink-300 font-semibold transition-colors duration-300 relative group"
              >
                <span className="relative z-10">Sign in here</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-pink-400 to-purple-400 transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </p>
            
            {/* Trust Indicators */}
            <div className="mt-4 flex items-center justify-center space-x-4 text-xs text-purple-300">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Secure Registration</span>
              </div>
              <div className="w-1 h-1 bg-purple-300 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <span>Instant Access</span>
              </div>
              <div className="w-1 h-1 bg-purple-300 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
                <span>24/7 Support</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
