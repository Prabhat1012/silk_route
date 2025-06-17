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
import { Search, UserCheck, DollarSign, RefreshCw, Plus, Minus, History, CreditCard } from 'lucide-react';

interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  balance: string;
  isAdmin: boolean;
  createdAt: string;
}

interface Transaction {
  id: number;
  userId: number;
  amount: string;
  type: string;
  description: string;
  createdAt: string;
}

export default function EnhancedUserManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [operationType, setOperationType] = useState<'add' | 'subtract' | 'set'>('add');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [showTransactionDialog, setShowTransactionDialog] = useState(false);

  const { data: users = [], isLoading } = useQuery<User[]>({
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
    mutationFn: async ({ userId, operation, amount, description }: { 
      userId: number; 
      operation: 'add' | 'subtract' | 'set'; 
      amount: string; 
      description: string; 
    }) => {
      return apiRequest('POST', `/api/admin/users/${userId}/balance-operation`, { 
        operation, 
        amount, 
        description 
      });
    },
    onSuccess: () => {
      toast({
        title: "Balance operation successful",
        description: "User balance has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/user-transactions', selectedUser?.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/user-transactions'] });
      setAmount('');
      setDescription('');
    },
    onError: () => {
      toast({
        title: "Balance operation failed",
        description: "Failed to update user balance.",
        variant: "destructive",
      });
    },
  });

  const refundOrderMutation = useMutation({
    mutationFn: async ({ orderId, userId, amount }: { orderId: number; userId: number; amount: string }) => {
      return apiRequest('POST', `/api/admin/orders/${orderId}/refund`, { userId, amount });
    },
    onSuccess: () => {
      toast({
        title: "Refund processed successfully",
        description: "Order has been refunded and balance updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
    },
    onError: () => {
      toast({
        title: "Refund failed",
        description: "Failed to process refund.",
        variant: "destructive",
      });
    },
  });

  const filteredUsers = users.filter((user: User) =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
    });
  };

  const getOperationIcon = (type: string) => {
    switch (type) {
      case 'add':
        return <Plus className="w-4 h-4 text-green-500" />;
      case 'subtract':
        return <Minus className="w-4 h-4 text-red-500" />;
      case 'refund':
        return <RefreshCw className="w-4 h-4 text-blue-500" />;
      default:
        return <CreditCard className="w-4 h-4 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="animate-pulse text-white">Loading users...</div>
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
            Enhanced User Balance Management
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
                  <TableHead className="text-gray-300">Current Balance</TableHead>
                  <TableHead className="text-gray-300">Status</TableHead>
                  <TableHead className="text-gray-300">Joined</TableHead>
                  <TableHead className="text-gray-300">Actions</TableHead>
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
                            >
                              <DollarSign className="w-4 h-4 mr-1" />
                              Manage Balance
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl">
                            <DialogHeader>
                              <DialogTitle className="text-white">
                                Balance Management - {user.firstName} {user.lastName}
                              </DialogTitle>
                            </DialogHeader>
                            
                            <Tabs defaultValue="operations" className="w-full">
                              <TabsList className="grid w-full grid-cols-2 bg-gray-700">
                                <TabsTrigger value="operations" className="text-white">Balance Operations</TabsTrigger>
                                <TabsTrigger value="history" className="text-white">Transaction History</TabsTrigger>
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

                                  <div>
                                    <Label htmlFor="description" className="text-gray-300">Description</Label>
                                    <Input
                                      id="description"
                                      placeholder="Reason for balance change..."
                                      value={description}
                                      onChange={(e) => setDescription(e.target.value)}
                                      className="bg-gray-700 border-gray-600 text-white"
                                    />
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
        </CardContent>
      </Card>
    </div>
  );
}