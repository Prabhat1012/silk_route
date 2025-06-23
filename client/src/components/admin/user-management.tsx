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
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  const { data: userTransactions = [] } = useQuery<Transaction[]>({
    queryKey: ['/api/admin/user-transactions', selectedUser?.id],
    enabled: !!selectedUser?.id,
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
      return apiRequest('PATCH', `/api/admin/users/${userId}/admin`, { isAdmin });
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
        title: "Error updating admin status",
        description: "Failed to update user admin status.",
        variant: "destructive",
      });
    },
  });

  const filteredUsers = users.filter((user: User) =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  const handleBalanceOperation = () => {
    if (!selectedUser || !amount || !description) {
      toast({
        title: "Missing information",
        description: "Please fill all required fields.",
        variant: "destructive",
      });
      return;
    }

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

  const getOperationIcon = (type: string) => {
    switch (type) {
      case 'add':
        return <Plus className="w-4 h-4 text-green-500" />;
      case 'subtract':
        return <Minus className="w-4 h-4 text-red-500" />;
      case 'set':
        return <CreditCard className="w-4 h-4 text-blue-500" />;
      default:
        return <History className="w-4 h-4 text-gray-500" />;
    }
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

  return (
    <div className="space-y-6">
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5" />
            Enhanced User Management
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search users by email or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-700 border-gray-600 text-white"
              />
            </div>
            <Badge variant="outline" className="text-gray-300">
              {filteredUsers.length} users
            </Badge>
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
                  <TableHead className="text-gray-300">Current Balance</TableHead>
                  <TableHead className="text-gray-300">Status</TableHead>
                  <TableHead className="text-gray-300">Joined</TableHead>
                  <TableHead className="text-gray-300">Operations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user: User) => (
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
                        <span className="font-mono text-sm">
                          {showPasswords[user.id] ? user.password || '••••••••' : '••••••••'}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => togglePasswordVisibility(user.id)}
                          className="h-6 w-6 p-0"
                        >
                          {showPasswords[user.id] ? (
                            <EyeOff className="w-3 h-3" />
                          ) : (
                            <Eye className="w-3 h-3" />
                          )}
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
                                      <Label htmlFor="description" className="text-gray-300">Customer Notes (Visible to User)</Label>
                                      <Input
                                        id="description"
                                        placeholder="e.g., Bonus credit, Refund for order #123..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="bg-gray-700 border-gray-600 text-white"
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="adminNotes" className="text-gray-300">Admin Notes (Internal Only)</Label>
                                      <Input
                                        id="adminNotes"
                                        placeholder="Internal admin notes..."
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
                                            type={showPasswords[user.id] ? "text" : "password"}
                                            value={user.password || "Not available"}
                                            readOnly
                                            className="bg-gray-600 border-gray-500 text-white flex-1"
                                          />
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => setShowPasswords(prev => ({
                                              ...prev,
                                              [user.id]: !prev[user.id]
                                            }))}
                                            className="h-6 w-6 p-0"
                                          >
                                            {showPasswords[user.id] ? (
                                              <EyeOff className="w-3 h-3" />
                                            ) : (
                                              <Eye className="w-3 h-3" />
                                            )}
                                          </Button>
                                        </div>
                                      </div>
                                      <div>
                                        <Label className="text-gray-300">Account Created</Label>
                                        <div className="text-white">{new Date(user.createdAt).toLocaleDateString()}</div>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-white">Admin Controls</h3>
                                    <div className="space-y-3 bg-gray-700 p-4 rounded-lg">
                                      <div>
                                        <Label className="text-gray-300">Current Status</Label>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge 
                                            variant={user.isAdmin ? "default" : "secondary"}
                                            className={user.isAdmin ? "bg-yellow-600" : "bg-gray-600"}
                                          >
                                            {user.isAdmin ? "Admin" : "User"}
                                          </Badge>
                                        </div>
                                      </div>
                                      
                                      <div>
                                        <Label className="text-gray-300">Admin Notes</Label>
                                        <div className="text-gray-400 text-sm bg-gray-600 p-2 rounded">
                                          {user.adminNotes || "No admin notes"}
                                        </div>
                                      </div>
                                      
                                      <div className="pt-2">
                                        <Button
                                          size="sm"
                                          variant={user.isAdmin ? "destructive" : "default"}
                                          onClick={() => handleToggleAdmin(user)}
                                          disabled={toggleAdminMutation.isPending}
                                          className="w-full"
                                        >
                                          {toggleAdminMutation.isPending ? "Updating..." : (
                                            user.isAdmin ? "Remove Admin Access" : "Grant Admin Access"
                                          )}
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </TabsContent>
                            </Tabs>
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
          <div className="flex items-center justify-between mt-4 px-2">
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
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
                ))}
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