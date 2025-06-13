import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency } from '@/lib/utils';
import { QRCodeIcon } from '@/components/ui/icons';

const addFundsSchema = z.object({
  amount: z.number().min(10, 'Minimum amount is ₹10').max(100000, 'Maximum amount is ₹1,00,000'),
  referenceNumber: z.string().min(5, 'Please enter a valid reference number').max(50, 'Reference number too long'),
});

type AddFundsFormData = z.infer<typeof addFundsSchema>;

export default function AddFunds() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AddFundsFormData>({
    resolver: zodResolver(addFundsSchema),
    defaultValues: {
      amount: 0,
      referenceNumber: '',
    },
  });

  // Fetch payment settings
  const { data: paymentSettings } = useQuery({
    queryKey: ['/api/payment-settings'],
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
      queryClient.invalidateQueries({ queryKey: ['/api/funds/transactions'] });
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

  const quickAmounts = [500, 1000, 2000, 5000, 10000, 20000];

  const handleQuickAmountSelect = (amount: number) => {
    setSelectedAmount(amount);
    form.setValue('amount', amount);
  };

  const onSubmit = async (data: AddFundsFormData) => {
    await fundRequestMutation.mutateAsync(data);
  };

  return (
    <section id="add-funds" className="py-16 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Add Funds</h2>
          <p className="text-gray-600 text-lg">Quick and secure payment methods</p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* QR Code Payment */}
          <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border border-gray-200">
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">UPI Payment</h3>
              <div className="bg-white rounded-xl p-6 text-center shadow-sm">
                <div className="w-48 h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl mx-auto mb-4 flex items-center justify-center overflow-hidden">
                  {(paymentSettings as any)?.qrCodeImage ? (
                    <img
                      src={(paymentSettings as any).qrCodeImage}
                      alt="Payment QR Code"
                      className="w-full h-full object-cover rounded-xl"
                    />
                  ) : (
                    <QRCodeIcon className="w-16 h-16 text-gray-400" />
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">Scan QR code to pay</p>
                <p className="text-xs text-gray-500">
                  UPI ID: {(paymentSettings as any)?.upiId || 'silk.route@paytm'}
                </p>
              </div>
              {(paymentSettings as any)?.paymentInstructions && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-700">
                    <strong>Instructions:</strong><br />
                    {(paymentSettings as any).paymentInstructions}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Manual Entry */}
          <Card className="bg-gradient-to-br from-red-50 to-orange-50 border border-gray-200">
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Add Amount</h3>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (₹)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="500"
                            min="10"
                            max="100000"
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3"
                            {...field}
                            onChange={(e) => {
                              const value = parseInt(e.target.value) || 0;
                              field.onChange(value);
                              setSelectedAmount(value);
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
                          className={`py-2 text-sm font-medium transition-colors ${
                            selectedAmount === amount
                              ? "bg-silk-blue text-white"
                              : "bg-white hover:bg-gray-50 border-gray-300"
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
                        <FormLabel>Payment Reference/UTR Number</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="Enter UTR or transaction reference number"
                            className="bg-white border border-gray-300 rounded-lg px-4 py-3"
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
                    className="w-full bg-silk-red hover:bg-silk-red/90 py-3 font-semibold"
                    disabled={fundRequestMutation.isPending || !form.watch('amount') || form.watch('amount') < 10}
                  >
                    {fundRequestMutation.isPending ? "Processing..." : "Submit Request"}
                  </Button>
                </form>
              </Form>

              {/* Simulated payment notice */}
              <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-xs text-yellow-700">
                  <strong>Demo Notice:</strong> This is a demonstration. In production, this would integrate with a real payment gateway.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
