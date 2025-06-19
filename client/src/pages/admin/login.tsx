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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border border-gray-200 bg-white/95 backdrop-blur-sm rounded-xl">
        <div className="absolute top-4 right-4 bg-gray-700 text-white text-xs px-2 py-1 rounded shadow-sm">
          ADMIN
        </div>
        
        <CardHeader className="text-center pt-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="p-2 bg-gray-50 rounded-lg shadow-sm">
              <img 
                src={logoImage} 
                alt="Silk Route Logo" 
                className="w-8 h-8 object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-medium text-gray-800">Silk Route</span>
              <span className="text-xs text-gray-500 -mt-1">Admin Panel</span>
            </div>
          </div>
          
          <CardTitle className="text-xl text-gray-800 mb-1">Admin Login</CardTitle>
          <p className="text-sm text-gray-600">Access the admin dashboard</p>
        </CardHeader>
        
        <CardContent className="px-6 pb-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm text-gray-700">Admin Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter admin email"
                        className="border-gray-300 shadow-sm focus:shadow-md transition-shadow"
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
                  <FormItem>
                    <FormLabel className="text-sm text-gray-700">Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Enter admin password"
                        className="border-gray-300 shadow-sm focus:shadow-md transition-shadow"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button
                type="submit"
                className="w-full bg-gray-800 hover:bg-gray-900 text-white shadow-lg hover:shadow-xl transition-shadow"
                disabled={isLoginLoading}
              >
                {isLoginLoading ? "Signing in..." : "Admin Sign In"}
              </Button>
            </form>
          </Form>
          
          <div className="mt-6 pt-4 border-t border-gray-200 text-center">
            <p className="text-sm text-gray-600 mb-4">
              Customer login?{' '}
              <Link href="/login" className="text-gray-800 hover:underline">
                Go here
              </Link>
            </p>

            <div className="p-3 bg-gray-100 rounded-lg shadow-sm">
              <p className="text-xs text-gray-700">
                <strong>Default Admin:</strong><br />
                Email: admin@silkroute.com<br />
                Password: admin123
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
