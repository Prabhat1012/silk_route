import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Search, DollarSign, Shield, Users, Settings, Eye, EyeOff, History, CreditCard, Plus, Minus } from 'lucide-react';

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  balance: string;
  isAdmin: boolean;
  createdAt: string;
  password?: string;
  adminNotes?: string;
}

interface Transaction {
  id: number;
  userId: number;
  amount: string;
  type: string;
  description: string;
  createdAt: string;
}

export default function UserManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [operationType, setOperationType] = useState<'add' | 'subtract' | 'set'>('add');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [showTransactionDialog, setShowTransactionDialog] = useState(false);
  const [showPasswords, setShowPasswords] = useState<Record<number, boolean>>({});
  const [newPassword, setNewPassword] = useState('');
  const [showPasswordResetDialog, setShowPasswordResetDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  const { data: userTransactions = [] } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/user-transactions', selectedUser?.id],
    queryFn: async () => {
      if (!selectedUser?.id) return [];
      const response = await fetch(`/api/admin/user-transactions/${selectedUser.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch user transactions');
      }
      return response.json();
    },
    enabled: !!selectedUser?.id,
  });

  const balanceOperationMutation = useMutation({
    mutationFn: async ({ userId, operation, amount, description, adminNotes }: { 
      userId: number; 
      operation: 'add' | 'subtract' | 'set'; 
      amount: string; 
      description: string; 
      adminNotes?: string;
    }) => {
      return apiRequest('POST', `/api/admin/users/${userId}/balance-operation`, { 
        operation, 
        amount, 
        description,
        adminNotes
      });
    },
    onSuccess: () => {
      toast({
        title: "Balance operation successful",
        description: "User balance has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/user-transactions', selectedUser?.id] });
      setAmount('');
      setDescription('');
      setAdminNotes('');
    },
    onError: () => {
      toast({
        title: "Balance operation failed",
        description: "Failed to update user balance.",
        variant: "destructive",
      });
    },
  });

  const toggleAdminMutation = useMutation({
    mutationFn: async ({ userId, isAdmin }: { userId: number; isAdmin: boolean }) => {
      return apiRequest('PATCH', `/api/admin/users/${userId}/admin-status`, { isAdmin });
    },
    onSuccess: () => {
      toast({
        title: "Admin status updated",
        description: "User admin status has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: () => {
      toast({
        title: "Admin status update failed",
        description: "Failed to update user admin status.",
        variant: "destructive",
      });
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ userId, newPassword }: { userId: number; newPassword: string }) => {
      return apiRequest('PATCH', `/api/admin/users/${userId}/password`, { password: newPassword });
    },
    onSuccess: () => {
      toast({
        title: "Password reset successful",
        description: "User password has been reset successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setNewPassword('');
      setShowPasswordResetDialog(false);
    },
    onError: () => {
      toast({
        title: "Password reset failed",
        description: "Failed to reset user password.",
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId: number) => {
      return apiRequest('DELETE', `/api/admin/users/${userId}`);
    },
    onSuccess: () => {
      toast({
        title: "User deleted successfully",
        description: "User account has been permanently deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      setShowDeleteDialog(false);
      setUserToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "User deletion failed",
        description: error.message || "Failed to delete user account.",
        variant: "destructive",
      });
    },
  });

  const handleBalanceOperation = () => {
    if (!selectedUser || !amount || !description) return;
    
    balanceOperationMutation.mutate({
      userId: selectedUser.id,
      operation: operationType,
      amount,
      description,
      adminNotes,
    });
  };

  const getOperationIcon = (type: string) => {
    switch (type) {
      case 'add':
        return <Plus className="w-4 h-4 text-green-500" />;
      case 'subtract':
        return <Minus className="w-4 h-4 text-red-500" />;
      case 'refund':
        return <CreditCard className="w-4 h-4 text-blue-500" />;
      default:
        return <CreditCard className="w-4 h-4 text-gray-500" />;
    }
  };

  const togglePasswordVisibility = (userId: number) => {
    setShowPasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const handleToggleAdmin = (user: User) => {
    toggleAdminMutation.mutate({
      userId: user.id,
      isAdmin: !user.isAdmin,
    });
  };

  const handlePasswordReset = () => {
    if (!selectedUser || !newPassword) return;
    
    resetPasswordMutation.mutate({
      userId: selectedUser.id,
      newPassword,
    });
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(password);
  };

  const handleDeleteUser = () => {
    if (!userToDelete) return;
    deleteUserMutation.mutate(userToDelete.id);
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="animate-pulse">Loading users...</div>
        </CardContent>
      </Card>
    );
  }

  const filteredUsers = users.filter((user: User) =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.firstName && user.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.lastName && user.lastName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Users className="w-5 h-5" />
          User Management
        </CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-gray-700 border-gray-600 text-white"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-gray-300">User</TableHead>
                <TableHead className="text-gray-300">Email</TableHead>
                <TableHead className="text-gray-300">Password</TableHead>
                <TableHead className="text-gray-300">Balance</TableHead>
                <TableHead className="text-gray-300">Role</TableHead>
                <TableHead className="text-gray-300">Joined</TableHead>
                <TableHead className="text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedUsers.map((user: User) => (
                <TableRow key={user.id} className="border-gray-700">
                  <TableCell className="text-white">
                    <div>
                      <div className="font-medium">{user.firstName} {user.lastName}</div>
                      <div className="text-sm text-gray-400">ID: {user.id}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-300">{user.email}</TableCell>
                  <TableCell className="text-white">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-gray-400">
                        {user.password && user.password.startsWith('$2b$') ? 'Encrypted' : (user.password || 'Not set')}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => togglePasswordVisibility(user.id)}
                        className="h-6 w-6 p-0"
                        title="View password details"
                      >
                        <Eye className="w-3 h-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-white">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-500" />
                      <span className="font-bold">₹{parseFloat(user.balance).toFixed(2)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      variant={user.isAdmin ? "default" : "secondary"}
                      className={user.isAdmin ? "bg-yellow-600" : "bg-gray-600"}
                    >
                      {user.isAdmin ? "Admin" : "User"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-300">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Dialog open={showTransactionDialog && selectedUser?.id === user.id} onOpenChange={setShowTransactionDialog}>
                        <DialogTrigger asChild>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => setSelectedUser(user)}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            <Settings className="w-4 h-4 mr-1" />
                            Operations
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="bg-gray-800 border-gray-700 max-w-4xl">
                          <DialogHeader>
                            <DialogTitle className="text-white">
                              User Operations - {user.firstName} {user.lastName}
                            </DialogTitle>
                          </DialogHeader>
                          
                          <Tabs defaultValue="operations" className="w-full">
                            <TabsList className="grid w-full grid-cols-3 bg-gray-700">
                              <TabsTrigger value="operations" className="text-white">Balance Operations</TabsTrigger>
                              <TabsTrigger value="history" className="text-white">Transaction History</TabsTrigger>
                              <TabsTrigger value="profile" className="text-white">Profile & Admin</TabsTrigger>
                            </TabsList>
                            
                            <TabsContent value="operations" className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label className="text-gray-300">Current Balance</Label>
                                  <div className="text-2xl font-bold text-green-400">
                                    ₹{parseFloat(user.balance).toFixed(2)}
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-gray-300">User Email</Label>
                                  <div className="text-sm text-gray-400">{user.email}</div>
                                </div>
                              </div>

                              <div className="space-y-4">
                                <div>
                                  <Label htmlFor="operation" className="text-gray-300">Operation Type</Label>
                                  <Select value={operationType} onValueChange={(value: 'add' | 'subtract' | 'set') => setOperationType(value)}>
                                    <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-gray-700 border-gray-600">
                                      <SelectItem value="add">Add Funds</SelectItem>
                                      <SelectItem value="subtract">Subtract Funds</SelectItem>
                                      <SelectItem value="set">Set Balance</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div>
                                  <Label htmlFor="amount" className="text-gray-300">Amount (₹)</Label>
                                  <Input
                                    id="amount"
                                    type="number"
                                    placeholder="Enter amount"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="bg-gray-700 border-gray-600 text-white"
                                  />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div>
                                    <Label htmlFor="description" className="text-gray-300">Customer Notes (Visible to user)</Label>
                                    <Textarea
                                      id="description"
                                      placeholder="Reason for balance change (shown to customer)"
                                      value={description}
                                      onChange={(e) => setDescription(e.target.value)}
                                      className="bg-gray-700 border-gray-600 text-white"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="adminNotes" className="text-gray-300">Admin Notes (Internal only)</Label>
                                    <Textarea
                                      id="adminNotes"
                                      placeholder="Internal admin notes (not shown to customer)"
                                      value={adminNotes}
                                      onChange={(e) => setAdminNotes(e.target.value)}
                                      className="bg-gray-700 border-gray-600 text-white"
                                    />
                                  </div>
                                </div>

                                <div className="flex gap-2">
                                  <Button 
                                    onClick={handleBalanceOperation}
                                    disabled={balanceOperationMutation.isPending || !amount || !description}
                                    className="flex-1"
                                  >
                                    {balanceOperationMutation.isPending ? "Processing..." : "Execute Operation"}
                                  </Button>
                                </div>
                              </div>
                            </TabsContent>
                            
                            <TabsContent value="history" className="space-y-4">
                              <div className="max-h-64 overflow-y-auto">
                                {userTransactions.length > 0 ? (
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead className="text-gray-300">Type</TableHead>
                                        <TableHead className="text-gray-300">Amount</TableHead>
                                        <TableHead className="text-gray-300">Description</TableHead>
                                        <TableHead className="text-gray-300">Date</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {userTransactions.map((transaction: Transaction) => (
                                        <TableRow key={transaction.id} className="border-gray-700">
                                          <TableCell className="flex items-center gap-2">
                                            {getOperationIcon(transaction.type)}
                                            <span className="text-white capitalize">{transaction.type}</span>
                                          </TableCell>
                                          <TableCell className={
                                            transaction.type === 'add' ? 'text-green-400' : 
                                            transaction.type === 'subtract' ? 'text-red-400' : 'text-white'
                                          }>
                                            {transaction.type === 'subtract' ? '-' : '+'}₹{Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                                          </TableCell>
                                          <TableCell className="text-gray-300">{transaction.description}</TableCell>
                                          <TableCell className="text-gray-400 text-sm">
                                            {new Date(transaction.createdAt).toLocaleString()}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                ) : (
                                  <div className="text-center text-gray-400 py-8">
                                    <History className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                    <p>No transaction history available</p>
                                  </div>
                                )}
                              </div>
                            </TabsContent>
                            
                            <TabsContent value="profile" className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                  <h3 className="text-lg font-semibold text-white">User Information</h3>
                                  <div className="space-y-3 bg-gray-700 p-4 rounded-lg">
                                    <div>
                                      <Label className="text-gray-300">Full Name</Label>
                                      <div className="text-white">{user.firstName} {user.lastName}</div>
                                    </div>
                                    <div>
                                      <Label className="text-gray-300">Email</Label>
                                      <div className="text-white">{user.email}</div>
                                    </div>
                                    <div>
                                      <Label className="text-gray-300">Password</Label>
                                      <div className="flex items-center gap-2">
                                        <Input
                                          type="text"
                                          value={user.password && user.password.startsWith('$2b$') ? 
                                            `Encrypted (Hash: ${user.password.substring(0, 20)}...)` : 
                                            (user.password || "Not set")}
                                          readOnly
                                          className="bg-gray-600 border-gray-500 text-white flex-1 text-xs"
                                        />
                                        <Button
                                          type="button"
                                          variant="outline"
                                          size="sm"
                                          onClick={() => setShowPasswordResetDialog(true)}
                                          className="text-blue-400 border-blue-400 hover:bg-blue-400 hover:text-white"
                                        >
                                          Reset
                                        </Button>
                                      </div>
                                      <div className="text-xs text-gray-400 mt-1">
                                        Password is securely encrypted using bcrypt
                                      </div>
                                    </div>
                                    <div>
                                      <Label className="text-gray-300">Account Created</Label>
                                      <div className="text-white">{new Date(user.createdAt).toLocaleDateString()}</div>
                                    </div>
                                    <div>
                                      <Label className="text-gray-300">Current Balance</Label>
                                      <div className="text-2xl font-bold text-green-400">₹{parseFloat(user.balance).toFixed(2)}</div>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="space-y-4">
                                  <h3 className="text-lg font-semibold text-white">Admin Controls</h3>
                                  <div className="space-y-3 bg-gray-700 p-4 rounded-lg">
                                    <div>
                                      <Label className="text-gray-300">Current Role</Label>
                                      <Badge 
                                        variant={user.isAdmin ? "default" : "secondary"}
                                        className={user.isAdmin ? "bg-yellow-600" : "bg-gray-600"}
                                      >
                                        {user.isAdmin ? "Administrator" : "Regular User"}
                                      </Badge>
                                    </div>
                                    
                                    <div>
                                      <Label className="text-gray-300">Admin Notes</Label>
                                      <div className="text-gray-400 text-sm bg-gray-600 p-2 rounded">
                                        {user.adminNotes || "No admin notes"}
                                      </div>
                                    </div>
                                    
                                    <div className="pt-2">
                                      <div className="flex gap-2">
                                        <Button
                                          size="sm"
                                          variant={user.isAdmin ? "destructive" : "default"}
                                          onClick={() => handleToggleAdmin(user)}
                                          disabled={toggleAdminMutation.isPending}
                                          className="flex-1"
                                        >
                                          {toggleAdminMutation.isPending ? "Updating..." : (
                                            user.isAdmin ? "Remove Admin" : "Grant Admin"
                                          )}
                                        </Button>
                                        {!user.isAdmin && (
                                          <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => {
                                              setUserToDelete(user);
                                              setShowDeleteDialog(true);
                                            }}
                                            className="px-3"
                                          >
                                            Delete
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </TabsContent>
                          </Tabs>
                        </DialogContent>
                      </Dialog>

                      {/* Password Reset Dialog */}
                      <Dialog open={showPasswordResetDialog} onOpenChange={setShowPasswordResetDialog}>
                        <DialogContent className="bg-gray-800 border-gray-700">
                          <DialogHeader>
                            <DialogTitle className="text-white">
                              Reset Password - {selectedUser?.firstName} {selectedUser?.lastName}
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label className="text-gray-300">New Password</Label>
                              <div className="flex gap-2">
                                <Input
                                  type="text"
                                  placeholder="Enter new password"
                                  value={newPassword}
                                  onChange={(e) => setNewPassword(e.target.value)}
                                  className="bg-gray-700 border-gray-600 text-white flex-1"
                                />
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={generateRandomPassword}
                                  className="text-blue-400 border-blue-400 hover:bg-blue-400 hover:text-white"
                                >
                                  Generate
                                </Button>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                onClick={handlePasswordReset}
                                disabled={resetPasswordMutation.isPending || !newPassword}
                                className="flex-1"
                              >
                                {resetPasswordMutation.isPending ? "Resetting..." : "Reset Password"}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setShowPasswordResetDialog(false);
                                  setNewPassword('');
                                }}
                                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* Delete User Dialog */}
                      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                        <DialogContent className="bg-gray-800 border-gray-700">
                          <DialogHeader>
                            <DialogTitle className="text-white">
                              Delete User Account
                            </DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="text-gray-300">
                              Are you sure you want to permanently delete the account for{' '}
                              <span className="font-semibold text-white">
                                {userToDelete?.firstName} {userToDelete?.lastName}
                              </span>{' '}
                              ({userToDelete?.email})?
                            </div>
                            <div className="bg-red-900/20 border border-red-600 rounded p-3 text-red-300 text-sm">
                              <strong>Warning:</strong> This action cannot be undone. All user data, transactions, and order history will be permanently deleted.
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="destructive"
                                onClick={handleDeleteUser}
                                disabled={deleteUserMutation.isPending}
                                className="flex-1"
                              >
                                {deleteUserMutation.isPending ? "Deleting..." : "Delete User"}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setShowDeleteDialog(false);
                                  setUserToDelete(null);
                                }}
                                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600 flex-1"
                              >
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-400">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredUsers.length)} of {filteredUsers.length} users
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              >
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let page;
                  if (totalPages <= 5) {
                    page = i + 1;
                  } else if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={currentPage === page 
                        ? "bg-blue-600 text-white" 
                        : "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                      }
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}