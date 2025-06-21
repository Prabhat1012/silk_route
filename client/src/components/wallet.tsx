import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency } from '@/lib/utils';
import { QRCodeIcon } from '@/components/ui/icons';
import { CheckCircle, Clock, XCircle, Copy, RefreshCw, History, Plus, Minus, CreditCard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const addFundsSchema = z.object({
  amount: z.number().min(10, 'Minimum amount is ₹10').max(100000, 'Maximum amount is ₹1,00,000'),
  referenceNumber: z.string().min(5, 'Please enter a valid reference number').max(50, 'Reference number too long'),
});

type AddFundsFormData = z.infer<typeof addFundsSchema>;

interface Transaction {
  id: number;
  userId: number;
  amount: string;
  type: string;
  description: string;
  createdAt: string;
}

// Animated Counter Component
const AnimatedBalance = ({ value, duration = 1000 }: { value: string; duration?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number>();

  const numericValue = parseFloat(value) || 0;

  useEffect(() => {
    setIsAnimating(true);
    const startTime = Date.now();
    const startValue = displayValue;
    const endValue = numericValue;
    const change = endValue - startValue;

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (change * easeOutQuart);

      setDisplayValue(currentValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [numericValue, duration]);

  return (
    <span className={`transition-all duration-300 ${isAnimating ? 'text-green-600' : ''}`}>
      {formatCurrency(displayValue.toFixed(2))}
    </span>
  );
};

export default function Wallet() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const form = useForm<AddFundsFormData>({
    resolver: zodResolver(addFundsSchema),
    defaultValues: {
      amount: undefined,
      referenceNumber: '',
    },
  });

  // Fetch payment settings
  const { data: paymentSettings } = useQuery({
    queryKey: ['/api/payment-settings'],
  });

  // Fetch user's fund requests
  const { data: userFundRequests = [], refetch: refetchFundRequests } = useQuery({
    queryKey: ['/api/funds/requests', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch(`/api/funds/requests`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch fund requests');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Fetch user's transaction history
  const { data: userTransactions = [], refetch: refetchTransactions } = useQuery<Transaction[]>({
    queryKey: ['/api/funds/transactions', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const response = await fetch(`/api/funds/transactions`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch transactions');
      return response.json();
    },
    enabled: !!user?.id,
  });

  // Fund request mutation
  const fundRequestMutation = useMutation({
    mutationFn: async (data: AddFundsFormData) => {
      await apiRequest('POST', '/api/funds/request', {
        amount: data.amount.toString(),
        referenceNumber: data.referenceNumber
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/funds/requests'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      refetchFundRequests();
      toast({
        title: "Fund request submitted!",
        description: "Your request is under review. You will be notified once it's approved.",
      });
      form.reset();
      setSelectedAmount(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to submit request",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const quickAmounts = [10, 20, 50, 100, 500, 1000];

  const handleQuickAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    form.setValue('amount', amount);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'add':
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'subtract':
        return <Minus className="w-4 h-4 text-red-600" />;
      case 'deduct':
        return <CreditCard className="w-4 h-4 text-red-600" />;
      case 'refund':
        return <RefreshCw className="w-4 h-4 text-blue-600" />;
      default:
        return <CreditCard className="w-4 h-4 text-gray-600" />;
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: `${text} has been copied to your clipboard`,
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, text: 'Pending' },
      approved: { color: 'bg-green-100 text-green-800', icon: CheckCircle, text: 'Approved' },
      rejected: { color: 'bg-red-100 text-red-800', icon: XCircle, text: 'Rejected' },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;
    return (
      <Badge className={`flex items-center gap-1 ${config.color}`}>
        <Icon className="w-3 h-3" />
        {config.text}
      </Badge>
    );
  };

  const onSubmit = async (data: AddFundsFormData) => {
    await fundRequestMutation.mutateAsync(data);
  };

  return (
    <section id="wallet" className="py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Wallet</h2>
          <p className="text-gray-600 text-lg">Manage your funds and view transaction history</p>
          {user && (
            <div className="mt-4 flex justify-center items-center gap-4">
              <div className="bg-gradient-to-r from-green-100 to-blue-100 px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 border border-green-200">
                <span className="text-sm text-gray-600">Current Balance: </span>
                <span className="font-bold text-xl">
                  <AnimatedBalance value={user.balance || "0"} duration={1500} />
                </span>
              </div>
            </div>
          )}
        </div>

        <Tabs defaultValue="add-funds" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="add-funds" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Funds
            </TabsTrigger>
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <History className="w-4 h-4" />
              Transaction History
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Fund Requests
            </TabsTrigger>
          </TabsList>

          {/* Add Funds Tab */}
          <TabsContent value="add-funds">
            <div className="grid md:grid-cols-2 gap-8">
              {/* QR Code Payment */}
              <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
                {/* 3D Border Effect */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
                  <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
                </div>
                <CardHeader className="relative z-10">
                  <CardTitle className="tracking-tight flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-[black]">
                    <QRCodeIcon className="w-5 h-5 text-purple-600" />
                    UPI Payment
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 relative z-10">
                  <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 text-center shadow-lg hover:shadow-purple-500/20 transition-all duration-300 border border-purple-200">
                    <div className="w-48 h-48 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl mx-auto mb-4 flex items-center justify-center overflow-hidden shadow-lg hover:shadow-purple-500/30 transition-all duration-300">
                      {(paymentSettings as any)?.qrCodeImage ? (
                        <img
                          src={(paymentSettings as any).qrCodeImage}
                          alt="Payment QR Code"
                          className="w-full h-full object-cover rounded-2xl"
                        />
                      ) : (
                        <QRCodeIcon className="w-16 h-16 text-purple-500" />
                      )}
                    </div>
                    <div className="space-y-3">
                      <p className="text-sm text-purple-700 font-medium">Scan QR code to pay instantly</p>
                      
                      {/* Payment Apps Section */}
                      <div className="mb-4">
                        <p className="text-xs text-purple-600 font-medium mb-2 text-center">Pay with any UPI app</p>
                        <div className="flex justify-center items-center gap-3 flex-wrap">
                          {/* Google Pay */}
                          <div className="flex flex-col items-center group">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center group-hover:scale-110 transition-transform duration-200 border border-gray-200">
                              <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">G</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-600 mt-1">GPay</span>
                          </div>
                          
                          {/* PhonePe */}
                          <div className="flex flex-col items-center group">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center group-hover:scale-110 transition-transform duration-200 border border-gray-200">
                              <div className="w-6 h-6 bg-purple-600 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">Pe</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-600 mt-1">PhonePe</span>
                          </div>
                          
                          {/* Paytm */}
                          <div className="flex flex-col items-center group">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center group-hover:scale-110 transition-transform duration-200 border border-gray-200">
                              <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">P</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-600 mt-1">Paytm</span>
                          </div>
                          
                          {/* BHIM */}
                          <div className="flex flex-col items-center group">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center group-hover:scale-110 transition-transform duration-200 border border-gray-200">
                              <div className="w-6 h-6 bg-orange-500 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">B</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-600 mt-1">BHIM</span>
                          </div>
                          
                          {/* Amazon Pay */}
                          <div className="flex flex-col items-center group">
                            <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center group-hover:scale-110 transition-transform duration-200 border border-gray-200">
                              <div className="w-6 h-6 bg-orange-400 rounded-lg flex items-center justify-center">
                                <span className="text-white text-xs font-bold">A</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-600 mt-1">Amazon</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-center gap-2 bg-white rounded-xl p-3 shadow-md border border-purple-200">
                        <span className="text-xs text-purple-600 font-medium">UPI ID:</span>
                        <code className="text-sm font-mono text-purple-800 bg-purple-50 px-2 py-1 rounded-lg">
                          {(paymentSettings as any)?.upiId || 'silk.route@paytm'}
                        </code>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard((paymentSettings as any)?.upiId || 'silk.route@paytm')}
                          className="p-1 h-auto hover:bg-purple-50 rounded-lg"
                        >
                          <Copy className="w-3 h-3 text-purple-600" />
                        </Button>
                      </div>
                    </div>
                  </div>
                  {(paymentSettings as any)?.paymentInstructions && (
                    <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-purple-200 shadow-lg">
                      <p className="text-xs text-purple-700">
                        <strong className="text-purple-800">Payment Instructions:</strong><br />
                        {(paymentSettings as any).paymentInstructions}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Manual Entry */}
              <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
                {/* 3D Border Effect */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
                  <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
                </div>
                <CardHeader className="relative z-10">
                  <CardTitle className="tracking-tight text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-[black]">Add Amount</CardTitle>
                </CardHeader>
                <CardContent className="relative z-10 p-6">
                  {/* Payment Instructions */}
                  <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-purple-200">
                    <h4 className="font-semibold text-purple-800 mb-2">Payment Instructions:</h4>
                    <ul className="text-sm text-purple-700 space-y-1">
                      <li>1. Scan the QR code above and make payment</li>
                      <li>2. Enter the exact amount you paid</li>
                      <li>3. Enter your UTR transaction number from your payment app</li>
                      <li>4. Submit the request for verification</li>
                    </ul>
                  </div>
                  
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount (₹) - Enter the amount you paid to the QR code</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="500"
                                min="10"
                                max="100000"
                                className="bg-white border border-purple-200 rounded-xl px-4 py-3 shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
                                {...field}
                                onChange={(e) => {
                                  const value = e.target.value === '' ? undefined : parseInt(e.target.value);
                                  field.onChange(value);
                                  setSelectedAmount(value || null);
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      {/* Quick Amount Buttons */}
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-600">Quick Select</label>
                        <div className="grid grid-cols-3 gap-2">
                          {quickAmounts.map((amount) => (
                            <Button
                              key={amount}
                              type="button"
                              variant={selectedAmount === amount ? "default" : "outline"}
                              className={`py-2 text-sm font-medium rounded-xl shadow-lg hover:shadow-purple-500/30 transition-all duration-300 ${
                                selectedAmount === amount
                                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white border-0"
                                  : "bg-white hover:bg-gray-50 border-purple-200"
                              }`}
                              onClick={() => handleQuickAmountSelect(amount)}
                            >
                              {formatCurrency(amount)}
                            </Button>
                          ))}
                        </div>
                      </div>

                      {/* Reference Number Input */}
                      <FormField
                        control={form.control}
                        name="referenceNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>UTR Transaction Number - Enter your payment transaction ID</FormLabel>
                            <FormControl>
                              <Input
                                type="text"
                                placeholder="UTR number from your payment app"
                                className="bg-white border border-purple-200 rounded-xl px-4 py-3 shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                            <div className="text-xs text-gray-500">
                              Enter the UTR or reference number from your payment transaction
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      <Button
                        type="submit"
                        className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-3 font-semibold text-white shadow-lg hover:shadow-purple-500/30 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none rounded-xl transition-all duration-300"
                        disabled={fundRequestMutation.isPending || !form.watch('amount') || form.watch('amount') < 10}
                      >
                        {fundRequestMutation.isPending ? "Processing..." : "Submit Request"}
                      </Button>
                    </form>
                  </Form>

                  {/* Processing notice */}
                  <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-xs text-yellow-700">
                      <strong>Processing Time:</strong> Fund requests are typically processed within 24 hours during business days.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Transaction History Tab */}
          <TabsContent value="transactions">
            <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
              {/* 3D Border Effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
                <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
              </div>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    <History className="w-5 h-5 text-purple-600" />
                    Transaction History
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchTransactions()}
                    className="flex items-center gap-2 bg-white hover:bg-purple-50 border-purple-200 hover:border-purple-300 rounded-xl shadow-lg hover:shadow-purple-500/20 transition-all duration-300"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                {userTransactions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <History className="w-8 h-8 text-purple-500" />
                    </div>
                    <p className="text-lg font-medium bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">No transactions found</p>
                    <p className="text-sm mt-2 text-purple-700">Your transaction history will appear here once you have activity.</p>
                  </div>
                ) : (
                  <div className="space-y-2 md:space-y-0">
                    {/* Mobile View */}
                    <div className="block md:hidden space-y-3">
                      {userTransactions.map((transaction: Transaction) => (
                        <div key={transaction.id} className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {getTransactionIcon(transaction.type)}
                              <span className="text-xs font-medium capitalize text-gray-700">{transaction.type}</span>
                            </div>
                            <span className={`text-sm font-bold ${
                              transaction.type === 'add' ? 'text-green-600' : 
                              (transaction.type === 'subtract' || transaction.type === 'deduct') ? 'text-red-600' : 'text-gray-700'
                            }`}>
                              {(transaction.type === 'subtract' || transaction.type === 'deduct') ? '-' : '+'}
                              {formatCurrency(Math.abs(parseFloat(transaction.amount)))}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mb-1 line-clamp-2">{transaction.description}</p>
                          <p className="text-[10px] text-gray-400">
                            {new Date(transaction.createdAt).toLocaleString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Desktop View */}
                    <div className="hidden md:block overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Type</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Date</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {userTransactions.map((transaction: Transaction) => (
                            <TableRow key={transaction.id}>
                              <TableCell className="flex items-center gap-2">
                                {getTransactionIcon(transaction.type)}
                                <span className="capitalize">{transaction.type}</span>
                              </TableCell>
                              <TableCell className={
                                transaction.type === 'add' ? 'text-green-600 font-medium' : 
                                (transaction.type === 'subtract' || transaction.type === 'deduct') ? 'text-red-600 font-medium' : 'font-medium'
                              }>
                                {(transaction.type === 'subtract' || transaction.type === 'deduct') ? '-' : '+'}
                                {formatCurrency(Math.abs(parseFloat(transaction.amount)))}
                              </TableCell>
                              <TableCell className="text-gray-700">{transaction.description}</TableCell>
                              <TableCell className="text-gray-500 text-sm">
                                {new Date(transaction.createdAt).toLocaleString('en-IN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Fund Requests Tab */}
          <TabsContent value="requests">
            <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-2xl relative overflow-hidden">
              {/* 3D Border Effect */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
                <div className="absolute inset-[1px] rounded-2xl bg-white"></div>
              </div>
              <CardHeader className="relative z-10">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent">
                    <RefreshCw className="w-5 h-5 text-purple-600" />
                    My Fund Requests
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchFundRequests()}
                    className="flex items-center gap-2 bg-white hover:bg-purple-50 border-purple-200 hover:border-purple-300 rounded-xl shadow-lg hover:shadow-purple-500/20 transition-all duration-300"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Refresh
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                {userFundRequests.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <RefreshCw className="w-8 h-8 text-purple-500" />
                    </div>
                    <p className="text-lg font-medium bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">No fund requests found</p>
                    <p className="text-sm mt-2 text-purple-700">Submit your first fund request using the "Add Funds" tab.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(userFundRequests as any[]).map((request: any) => (
                      <div key={request.id} className="bg-white rounded-xl border-0 shadow-lg hover:shadow-purple-500/20 transition-all duration-300 p-4 relative overflow-hidden">
                        {/* 3D Border Effect */}
                        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 p-[1px]">
                          <div className="absolute inset-[1px] rounded-xl bg-white"></div>
                        </div>
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <span className="text-lg font-semibold text-gray-900">
                                {formatCurrency(request.amount)}
                              </span>
                              {getStatusBadge(request.status)}
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(request.createdAt).toLocaleDateString('en-IN', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-600">Reference Number:</span>
                              <div className="flex items-center gap-2 mt-1">
                                <code className="text-gray-800 bg-gray-100 px-2 py-1 rounded font-mono text-xs">
                                  {request.referenceNumber}
                                </code>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => copyToClipboard(request.referenceNumber)}
                                  className="p-1 h-auto"
                                >
                                  <Copy className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            {request.adminNotes && (
                              <div>
                                <span className="text-gray-600">Admin Notes:</span>
                                <p className="text-gray-800 mt-1">{request.adminNotes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}