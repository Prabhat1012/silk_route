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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 via-purple-400/5 to-pink-400/5"></div>
      <div className="absolute top-20 left-20 w-32 h-32 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-40 h-40 bg-purple-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      
      <Card className="w-full max-w-md relative shadow-2xl border-0 bg-white/80 backdrop-blur-lg hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl overflow-hidden group">
        {/* 3D Border Effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
          <div className="absolute inset-[1px] rounded-2xl bg-white/90 backdrop-blur-lg"></div>
        </div>
        
        {/* Floating Elements */}
        <div className="absolute top-4 right-4 w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-bounce opacity-60"></div>
        <div className="absolute bottom-6 left-6 w-1 h-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full animate-ping"></div>
        
        <CardHeader className="text-center relative z-10 pb-6">
          <div className="flex items-center justify-center space-x-3 mb-6 group-hover:scale-105 transition-transform duration-300">
            <div className="relative">
              {/* Glow Effect for Logo */}
              <div className="absolute inset-0 bg-gradient-to-r from-silk-blue to-silk-purple rounded-xl blur-md opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
              <img 
                src={logoImage} 
                alt="Silk Route Logo" 
                className="w-12 h-12 object-contain relative z-10 drop-shadow-lg"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold bg-gradient-to-r from-silk-blue via-silk-purple to-silk-red bg-clip-text text-transparent tracking-wide">SILK ROUTE</span>
              <span className="text-xs text-gray-500 -mt-1">Social Media Services</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 bg-clip-text text-transparent">Create Account</CardTitle>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-8 h-0.5 bg-gradient-to-r from-transparent via-silk-purple to-transparent rounded-full"></div>
              <p className="text-sm text-gray-600 font-medium">Join thousands of satisfied customers</p>
              <div className="w-8 h-0.5 bg-gradient-to-r from-transparent via-silk-purple to-transparent rounded-full"></div>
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
                      <FormLabel className="text-sm font-semibold text-gray-700">First Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="First name"
                          className="border-gray-200 rounded-xl px-4 py-3 bg-white/80 backdrop-blur-sm focus:border-silk-purple focus:ring-silk-purple/20 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10"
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
                      <FormLabel className="text-sm font-semibold text-gray-700">Last Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Last name"
                          className="border-gray-200 rounded-xl px-4 py-3 bg-white/80 backdrop-blur-sm focus:border-silk-purple focus:ring-silk-purple/20 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10"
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
                    <FormLabel className="text-sm font-semibold text-gray-700">Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        className="border-gray-200 rounded-xl px-4 py-3 bg-white/80 backdrop-blur-sm focus:border-silk-purple focus:ring-silk-purple/20 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10"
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
                    <FormLabel className="text-sm font-semibold text-gray-700">Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Create a password"
                        className="border-gray-200 rounded-xl px-4 py-3 bg-white/80 backdrop-blur-sm focus:border-silk-purple focus:ring-silk-purple/20 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10"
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
                    <FormLabel className="text-sm font-semibold text-gray-700">Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Confirm your password"
                        className="border-gray-200 rounded-xl px-4 py-3 bg-white/80 backdrop-blur-sm focus:border-silk-purple focus:ring-silk-purple/20 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-silk-red via-pink-500 to-silk-red hover:from-silk-red/90 hover:via-pink-500/90 hover:to-silk-red/90 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl hover:shadow-pink-500/25 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] relative overflow-hidden group"
                  disabled={isRegisterLoading}
                >
                  {/* Button Shine Effect */}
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
          
          <div className="mt-6 pt-6 border-t border-gray-200/50 text-center relative">
            {/* Decorative Elements */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-0.5 bg-gradient-to-r from-transparent via-silk-purple to-transparent"></div>
            
            <p className="text-sm text-gray-600 font-medium">
              Already have an account?{' '}
              <Link 
                href="/login" 
                className="text-silk-blue hover:text-silk-purple font-semibold transition-colors duration-300 relative group"
              >
                <span className="relative z-10">Sign in here</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-silk-blue to-silk-purple transition-all duration-300 group-hover:w-full"></span>
              </Link>
            </p>
            
            {/* Trust Indicators */}
            <div className="mt-4 flex items-center justify-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>Secure Registration</span>
              </div>
              <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                <span>Instant Access</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
