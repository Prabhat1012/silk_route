import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Link } from 'wouter';
import { 
  User, 
  Lock, 
  Activity, 
  Edit3, 
  Calendar, 
  Phone, 
  Mail, 
  DollarSign,
  Shield,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Clock,
  ArrowLeft
} from 'lucide-react';

interface UserProfile {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  dateOfBirth?: string;
  balance: string;
  isAdmin: boolean;
  createdAt: string;
  passwordChangeAttempts?: number;
  lastPasswordChangeAttempt?: string;
}

interface Transaction {
  id: number;
  amount: string;
  type: string;
  description: string;
  createdAt: string;
}

interface Order {
  id: number;
  totalAmount: string;
  status: string;
  createdAt: string;
  service?: {
    name: string;
  };
}

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Form states
  const [personalInfo, setPersonalInfo] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    dateOfBirth: ''
  });

  // Fetch user profile data
  const { data: profile } = useQuery<UserProfile>({
    queryKey: ['/api/user/profile'],
  });

  // Update form when profile data loads
  React.useEffect(() => {
    if (profile) {
      setPersonalInfo({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phone || '',
        dateOfBirth: profile.dateOfBirth || ''
      });
    }
  }, [profile]);
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // Fetch user transactions
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ['/api/user/transactions'],
  });

  // Fetch user orders
  const { data: orders = [] } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
  });

  // Update personal info mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof personalInfo) => {
      return apiRequest('PATCH', '/api/user/profile', data);
    },
    onSuccess: () => {
      toast({
        title: "Profile updated successfully",
        description: "Your personal information has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to update profile information.",
        variant: "destructive",
      });
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: typeof passwordForm) => {
      return apiRequest('PATCH', '/api/user/change-password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      });
    },
    onSuccess: () => {
      toast({
        title: "Password changed successfully",
        description: "Your password has been updated.",
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
    },
    onError: (error: any) => {
      toast({
        title: "Password change failed",
        description: error.message || "Failed to change password.",
        variant: "destructive",
      });
    },
  });

  const handlePersonalInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(personalInfo);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "New password and confirm password must match.",
        variant: "destructive",
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    changePasswordMutation.mutate(passwordForm);
  };

  const getPasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    if (strength <= 2) return { level: 'Weak', color: 'text-red-500' };
    if (strength <= 3) return { level: 'Medium', color: 'text-yellow-500' };
    return { level: 'Strong', color: 'text-green-500' };
  };

  const isPasswordChangeLocked = () => {
    if (!profile?.lastPasswordChangeAttempt || !profile?.passwordChangeAttempts) return false;
    
    const lastAttempt = new Date(profile.lastPasswordChangeAttempt);
    const now = new Date();
    const hoursSinceLastAttempt = (now.getTime() - lastAttempt.getTime()) / (1000 * 60 * 60);
    
    return profile.passwordChangeAttempts >= 3 && hoursSinceLastAttempt < 24;
  };

  const getRemainingLockTime = () => {
    if (!profile?.lastPasswordChangeAttempt) return '';
    
    const lastAttempt = new Date(profile.lastPasswordChangeAttempt);
    const unlockTime = new Date(lastAttempt.getTime() + 24 * 60 * 60 * 1000);
    const now = new Date();
    
    if (now >= unlockTime) return '';
    
    const remainingMs = unlockTime.getTime() - now.getTime();
    const remainingHours = Math.floor(remainingMs / (1000 * 60 * 60));
    const remainingMinutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${remainingHours}h ${remainingMinutes}m`;
  };

  const userInitials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <div className="flex justify-between items-center">
          <Link href="/home">
            <Button
              variant="ghost"
              className="text-white hover:bg-gray-800 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </Link>
        </div>
        {/* Profile Header */}
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src="" />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xl font-bold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <h1 className="text-2xl font-bold text-white">
                    {user?.firstName} {user?.lastName}
                  </h1>
                  {user?.isAdmin && (
                    <Badge className="bg-yellow-600 hover:bg-yellow-700">
                      <Shield className="w-3 h-3 mr-1" />
                      Admin
                    </Badge>
                  )}
                </div>
                <p className="text-gray-400 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {user?.email}
                </p>
                <p className="text-gray-400 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Member since {formatDate(user?.createdAt || '')}
                </p>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-green-400 flex items-center gap-2">
                  <DollarSign className="w-6 h-6" />
                  {formatCurrency(user?.balance || '0')}
                </div>
                <p className="text-sm text-gray-400">Current Balance</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Tabs */}
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-700">
                <TabsTrigger value="personal" className="text-white">Personal Info</TabsTrigger>
                <TabsTrigger value="security" className="text-white">Security</TabsTrigger>
                <TabsTrigger value="activity" className="text-white">Activity</TabsTrigger>
              </TabsList>
              
              {/* Personal Information Tab */}
              <TabsContent value="personal" className="space-y-4">
                <form onSubmit={handlePersonalInfoSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName" className="text-gray-300">First Name</Label>
                      <Input
                        id="firstName"
                        value={personalInfo.firstName}
                        onChange={(e) => setPersonalInfo({...personalInfo, firstName: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Enter first name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName" className="text-gray-300">Last Name</Label>
                      <Input
                        id="lastName"
                        value={personalInfo.lastName}
                        onChange={(e) => setPersonalInfo({...personalInfo, lastName: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Enter last name"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                    <Input
                      id="email"
                      value={user?.email || ''}
                      disabled
                      className="bg-gray-600 border-gray-500 text-gray-400"
                    />
                    <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="phone" className="text-gray-300">Phone Number</Label>
                      <Input
                        id="phone"
                        value={personalInfo.phone}
                        onChange={(e) => setPersonalInfo({...personalInfo, phone: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div>
                      <Label htmlFor="dateOfBirth" className="text-gray-300">Date of Birth</Label>
                      <Input
                        id="dateOfBirth"
                        type="date"
                        value={personalInfo.dateOfBirth}
                        onChange={(e) => setPersonalInfo({...personalInfo, dateOfBirth: e.target.value})}
                        className="bg-gray-700 border-gray-600 text-white"
                      />
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={updateProfileMutation.isPending}
                    className="w-full sm:w-auto"
                  >
                    {updateProfileMutation.isPending ? "Updating..." : "Save Changes"}
                  </Button>
                </form>
              </TabsContent>
              
              {/* Security Tab */}
              <TabsContent value="security" className="space-y-4">
                <div className="space-y-4">
                  <div className="bg-gray-700 p-4 rounded-lg">
                    <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Change Password
                    </h3>
                    
                    {isPasswordChangeLocked() && (
                      <div className="bg-red-900/20 border border-red-600 rounded p-3 mb-4">
                        <div className="flex items-center gap-2 text-red-300">
                          <Clock className="w-4 h-4" />
                          <span className="font-semibold">Password Change Temporarily Locked</span>
                        </div>
                        <p className="text-sm text-red-300 mt-1">
                          Too many failed password change attempts. Try again in {getRemainingLockTime()}.
                        </p>
                      </div>
                    )}
                    
                    {profile?.passwordChangeAttempts && profile.passwordChangeAttempts > 0 && !isPasswordChangeLocked() && (
                      <div className="bg-yellow-900/20 border border-yellow-600 rounded p-3 mb-4">
                        <p className="text-yellow-300 text-sm">
                          Failed password change attempts: {profile.passwordChangeAttempts}/3. 
                          Password change will be locked for 24 hours after 3 failed attempts.
                        </p>
                      </div>
                    )}
                    
                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="currentPassword" className="text-gray-300">Current Password</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showPasswords.current ? "text" : "password"}
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                            className="bg-gray-700 border-gray-600 text-white pr-10"
                            placeholder="Enter current password"
                            disabled={isPasswordChangeLocked()}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPasswords({...showPasswords, current: !showPasswords.current})}
                          >
                            {showPasswords.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                      </div>
                      
                      <div>
                        <Label htmlFor="newPassword" className="text-gray-300">New Password</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showPasswords.new ? "text" : "password"}
                            value={passwordForm.newPassword}
                            onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                            className="bg-gray-700 border-gray-600 text-white pr-10"
                            placeholder="Enter new password"
                            disabled={isPasswordChangeLocked()}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
                          >
                            {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        {passwordForm.newPassword && (
                          <div className="mt-2">
                            <p className={`text-sm ${getPasswordStrength(passwordForm.newPassword).color}`}>
                              Password strength: {getPasswordStrength(passwordForm.newPassword).level}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div>
                        <Label htmlFor="confirmPassword" className="text-gray-300">Confirm New Password</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showPasswords.confirm ? "text" : "password"}
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                            className="bg-gray-700 border-gray-600 text-white pr-10"
                            placeholder="Confirm new password"
                            disabled={isPasswordChangeLocked()}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
                          >
                            {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                        {passwordForm.confirmPassword && (
                          <div className="mt-2 flex items-center gap-2">
                            {passwordForm.newPassword === passwordForm.confirmPassword ? (
                              <div className="flex items-center gap-1 text-green-400">
                                <CheckCircle className="w-4 h-4" />
                                <span className="text-sm">Passwords match</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 text-red-400">
                                <XCircle className="w-4 h-4" />
                                <span className="text-sm">Passwords don't match</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <Button 
                        type="submit" 
                        disabled={changePasswordMutation.isPending || isPasswordChangeLocked() || !passwordForm.currentPassword || !passwordForm.newPassword || passwordForm.newPassword !== passwordForm.confirmPassword}
                        className="w-full sm:w-auto"
                      >
                        {changePasswordMutation.isPending ? "Changing..." : "Change Password"}
                      </Button>
                    </form>
                  </div>
                </div>
              </TabsContent>
              
              {/* Activity Tab */}
              <TabsContent value="activity" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Transactions */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Recent Transactions
                    </h3>
                    <div className="space-y-2">
                      {transactions.slice(0, 5).map((transaction) => (
                        <div key={transaction.id} className="bg-gray-700 p-3 rounded-lg flex items-center justify-between">
                          <div>
                            <p className="text-white font-medium">{transaction.description}</p>
                            <p className="text-sm text-gray-400">{formatDate(transaction.createdAt)}</p>
                          </div>
                          <div className={`text-right ${transaction.type === 'add' ? 'text-green-400' : 'text-red-400'}`}>
                            {transaction.type === 'add' ? '+' : '-'}{formatCurrency(transaction.amount)}
                          </div>
                        </div>
                      ))}
                      {transactions.length === 0 && (
                        <div className="text-center text-gray-400 py-8">
                          <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No transactions yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Recent Orders */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white">Recent Orders</h3>
                    <div className="space-y-2">
                      {orders.slice(0, 5).map((order) => (
                        <div key={order.id} className="bg-gray-700 p-3 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-white font-medium">Order #{order.id}</p>
                            <Badge variant={order.status === 'completed' ? 'default' : 'secondary'}>
                              {order.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-400 mb-1">{order.service?.name}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-400">{formatDate(order.createdAt)}</p>
                            <p className="text-white font-medium">{formatCurrency(order.totalAmount)}</p>
                          </div>
                        </div>
                      ))}
                      {orders.length === 0 && (
                        <div className="text-center text-gray-400 py-8">
                          <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No orders yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}