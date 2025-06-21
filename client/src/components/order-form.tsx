import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency, calculateOrderTotal } from '@/lib/utils';
import { BoltIcon } from '@/components/ui/icons';
import { useAuth } from '@/hooks/useAuth';
import Wallet from '@/components/wallet';

const orderSchema = z.object({
  serviceId: z.number().min(1, 'Please select a service'),
  url: z.string().url('Please enter a valid URL'),
  quantity: z.number().min(1, 'Please enter quantity'),
});

type OrderFormData = z.infer<typeof orderSchema>;

export default function OrderForm() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [totalCharge, setTotalCharge] = useState<number>(0);
  const [showAddFunds, setShowAddFunds] = useState<boolean>(false);
  const [formKey, setFormKey] = useState<number>(0); // Force form re-render
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      serviceId: 0,
      url: '',
      quantity: 0,
    },
    mode: 'onChange',
  });

  // Fetch platforms
  const { data: platforms = [] } = useQuery({
    queryKey: ['/api/platforms'],
  });

  // Fetch service categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/service-categories'],
  });

  // Fetch services for selected category
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services', selectedCategoryId],
    queryFn: async () => {
      if (!selectedCategoryId) return [];
      const response = await fetch(`/api/services?categoryId=${selectedCategoryId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to fetch services');
      }
      return response.json();
    },
    enabled: !!selectedCategoryId,
  });

  // Get selected service details
  const { data: selectedService } = useQuery({
    queryKey: ['/api/services', selectedServiceId],
    enabled: !!selectedServiceId,
  });

  // Find service from services array for immediate access
  const currentService = selectedServiceId 
    ? (services as any[]).find(s => s.id === selectedServiceId)
    : null;

  // Ensure service has all required properties with defaults
  const safeService = currentService || selectedService;
  const serviceWithDefaults = safeService ? {
    ...safeService,
    minQuantity: safeService.minQuantity || 100,
    maxQuantity: safeService.maxQuantity || 10000,
    pricePerThousand: safeService.pricePerThousand || "0",
    description: safeService.description || "",
    isInstantStart: safeService.isInstantStart || false
  } : null;

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: OrderFormData) => {
      await apiRequest('POST', '/api/orders', orderData);
    },
    onSuccess: () => {
      // Invalidate queries without awaiting to prevent promise rejection
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      // Refetch immediately in background
      queryClient.refetchQueries({ queryKey: ['/api/orders'] }).catch(() => {});
      queryClient.refetchQueries({ queryKey: ['/api/auth/me'] }).catch(() => {});
      
      toast({
        title: "Order placed successfully!",
        description: "Your order has been submitted and will be processed shortly.",
      });
      
      // Complete form reset - clear all state first
      setSelectedCategoryId(null);
      setSelectedServiceId(null);
      setTotalCharge(0);
      
      // Force form re-render with a new key
      setFormKey(prev => prev + 1);
      
      // Reset form with fresh default values
      form.reset({
        serviceId: 0,
        url: '',
        quantity: 0,
      });
      
      // Force clear all form fields individually
      form.setValue('serviceId', 0);
      form.setValue('url', '');
      form.setValue('quantity', 0);
      
      // Clear any form errors and validation state
      form.clearErrors();
      
      // Use setTimeout to avoid potential timing issues with form.trigger
      setTimeout(() => {
        form.trigger();
      }, 0);
    },
    onError: (error: any) => {
      toast({
        title: "Order failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Keep quantity as 0 when service changes - don't auto-set minimum
  useEffect(() => {
    if (serviceWithDefaults) {
      // Don't auto-set quantity, keep it as user entered
      // Validation will happen on form submit
    }
  }, [serviceWithDefaults, form]);

  // Calculate total charge when quantity or service changes
  useEffect(() => {
    const quantity = form.watch('quantity');
    if (serviceWithDefaults && quantity && quantity > 0 && serviceWithDefaults.pricePerThousand) {
      const priceStr = String(serviceWithDefaults.pricePerThousand);
      if (priceStr && !isNaN(parseFloat(priceStr))) {
        const total = calculateOrderTotal(quantity, priceStr);
        setTotalCharge(total);
      } else {
        setTotalCharge(0);
      }
    } else {
      setTotalCharge(0);
    }
  }, [form.watch('quantity'), serviceWithDefaults]);

  const onSubmit = async (data: OrderFormData) => {
    if (!serviceWithDefaults) {
      toast({
        title: "Please select a service",
        description: "You must select a service before placing an order.",
        variant: "destructive",
      });
      return;
    }

    // Check user balance before proceeding
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to place an order.",
        variant: "destructive",
      });
      return;
    }

    const userBalance = parseFloat(user.balance || "0");
    if (userBalance <= 0 || totalCharge > userBalance) {
      toast({
        title: "Insufficient balance",
        description: `You need ${formatCurrency(totalCharge)} but only have ${formatCurrency(userBalance)}. Please add funds to your account first.`,
        variant: "destructive",
      });
      return;
    }

    // Ensure all data is properly formatted
    const orderData = {
      serviceId: data.serviceId,
      url: data.url.trim(),
      quantity: Number(data.quantity),
    };

    // Validate quantity is within service limits
    const minQty = serviceWithDefaults.minQuantity;
    const maxQty = serviceWithDefaults.maxQuantity;
    
    if (orderData.quantity < minQty) {
      toast({
        title: "Minimum quantity required",
        description: `Please enter minimum ${minQty.toLocaleString()} quantity for this service`,
        variant: "destructive",
      });
      return;
    }

    if (orderData.quantity > maxQty) {
      toast({
        title: "Maximum quantity exceeded",
        description: `Maximum allowed quantity is ${maxQty.toLocaleString()}`,
        variant: "destructive",
      });
      return;
    }

    await createOrderMutation.mutateAsync(orderData);
  };

  const handleCategoryChange = (categoryId: string) => {
    const id = parseInt(categoryId);
    setSelectedCategoryId(id);
    setSelectedServiceId(null);
    form.setValue('serviceId', 0);
    form.setValue('quantity', 0);
    setTotalCharge(0);
  };

  const handleServiceChange = (serviceId: string) => {
    const id = parseInt(serviceId);
    setSelectedServiceId(id);
    form.setValue('serviceId', id);
    // Keep quantity as 0 when service changes
    form.setValue('quantity', 0);
    setTotalCharge(0);
  };

  return (
    <section id="order-form" className="py-8 md:py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8">
        <Card className="shadow-2xl border-0 bg-white hover:shadow-purple-500/20 transition-all duration-500 rounded-xl md:rounded-2xl relative overflow-hidden">
          {/* 3D Border Effect */}
          <div className="absolute inset-0 rounded-xl md:rounded-2xl bg-gradient-to-r from-purple-500/20 via-blue-500/20 to-cyan-500/20 p-[1px]">
            <div className="absolute inset-[1px] rounded-xl md:rounded-2xl bg-white"></div>
          </div>
          <CardContent className="relative z-10 p-3 md:p-8">
            <h3 className="text-base md:text-2xl font-bold text-black mb-3 md:mb-8">Enter New Order Details</h3>
            
            <Form {...form}>
              <form key={formKey} onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
                {/* Category Selection */}
                <div className="space-y-1 md:space-y-2">
                  <label className="text-xs md:text-sm font-medium text-gray-600">Category</label>
                  <Select 
                    value={selectedCategoryId ? selectedCategoryId.toString() : ""} 
                    onValueChange={handleCategoryChange}
                  >
                    <SelectTrigger className="w-full bg-white border border-purple-200 rounded-lg md:rounded-xl px-2 md:px-4 py-2 md:py-3 shadow-lg hover:shadow-purple-500/30 transition-all duration-300 text-xs md:text-base h-9 md:h-auto">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px] md:max-h-[300px]">
                      {(categories as any[]).map((category: any) => {
                        const platform = (platforms as any[])?.find((p: any) => p.id === category.platformId);
                        return (
                          <SelectItem key={category.id} value={category.id.toString()} className="py-1 md:py-2">
                            <div className="flex items-center gap-1 md:gap-2">
                              {platform && (
                                <div className={`w-3 h-3 md:w-5 md:h-5 rounded flex items-center justify-center ${platform.color}`}>
                                  <i className={`${platform.icon} text-white text-[8px] md:text-xs`}></i>
                                </div>
                              )}
                              <span className="text-xs md:text-sm">{category.name}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>

                {/* Service Selection */}
                {selectedCategoryId && (
                  <div className="space-y-1 md:space-y-2">
                    <label className="text-xs md:text-sm font-medium text-gray-600">Service</label>
                    <Select 
                      value={selectedServiceId ? selectedServiceId.toString() : ""} 
                      onValueChange={handleServiceChange}
                    >
                      <SelectTrigger className="w-full bg-white border border-purple-200 rounded-lg md:rounded-xl px-2 md:px-4 py-2 md:py-3 shadow-lg hover:shadow-purple-500/30 transition-all duration-300 text-xs md:text-base h-9 md:h-auto">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px] md:max-h-[300px]">
                        {(services as any[]).map((service: any) => {
                          const category = (categories as any[])?.find((c: any) => c.id === service.categoryId);
                          const platform = (platforms as any[])?.find((p: any) => p.id === category?.platformId);
                          return (
                            <SelectItem key={service.id} value={service.id.toString()} className="py-1 md:py-2">
                              <div className="flex justify-between items-center w-full min-w-0">
                                <div className="flex items-center gap-1 md:gap-2 min-w-0 flex-1">
                                  {platform && (
                                    <div className={`w-3 h-3 md:w-5 md:h-5 rounded flex items-center justify-center flex-shrink-0 ${platform.color}`}>
                                      <i className={`${platform.icon} text-white text-[8px] md:text-xs`}></i>
                                    </div>
                                  )}
                                  <span className="text-xs md:text-sm truncate">{service.name}</span>
                                </div>
                                <span className="text-[10px] md:text-sm text-gray-500 ml-1 md:ml-2 flex-shrink-0">
                                  {formatCurrency(parseFloat(service?.pricePerThousand || "0"))}/1k
                                </span>
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Service Description */}
                {serviceWithDefaults && serviceWithDefaults.description && (
                  <Card className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border-0 shadow-lg hover:shadow-purple-200/60 transition-all duration-500 group">
                    {/* Glass Effect Overlay */}
                    <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
                    
                    <CardContent className="relative p-2 md:p-6 z-10">
                      <div className="flex items-center justify-between mb-2 md:mb-4">
                        <h4 className="text-sm md:text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent transition-all duration-300">
                          Service Description
                        </h4>
                        {serviceWithDefaults.isInstantStart && (
                          <div className="relative">
                            <div className="flex items-center text-xs md:text-sm text-green-700 bg-gradient-to-r from-green-100 to-emerald-100 px-2 md:px-4 py-1 md:py-2 rounded-full border border-green-200 shadow-lg hover:shadow-green-200/60 transition-all duration-300">
                              <BoltIcon className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2 text-green-600" />
                              <span className="font-semibold">Instant</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="relative">
                        {/* Card Inner Container */}
                        <div className="bg-white/80 backdrop-blur-lg rounded-lg md:rounded-2xl p-2 md:p-6 border border-white/30 shadow-inner transition-all duration-500 hover:shadow-blue-200/40 group-hover:bg-white/90">
                          {/* Content Highlight Border */}
                          <div className="absolute inset-0 rounded-lg md:rounded-2xl bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          
                          {/* Text with Color Effect */}
                          <div className="relative z-10">
                            <p className="text-xs md:text-base text-gray-800 leading-relaxed font-medium group-hover:text-gray-900 transition-colors duration-300">
                              {serviceWithDefaults.description}
                            </p>
                          </div>
                          
                          {/* Decorative Corner Elements */}
                          <div className="absolute top-2 left-2 w-3 h-3 border-l-2 border-t-2 border-blue-300 opacity-50 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <div className="absolute bottom-2 right-2 w-3 h-3 border-r-2 border-b-2 border-purple-300 opacity-50 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>
                      </div>
                    </CardContent>
                    
                    {/* Border Glow Effect */}
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-sm -z-10"></div>
                  </Card>
                )}

                {/* URL Input */}
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem className="space-y-1 md:space-y-2">
                      <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Link</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://instagram.com/p/your-post-link"
                          className="bg-white border border-purple-200 rounded-lg md:rounded-xl px-2 md:px-4 py-2 md:py-3 shadow-lg hover:shadow-purple-500/30 transition-all duration-300 text-xs md:text-base h-9 md:h-auto"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                {/* Quantity Input */}
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem className="space-y-1 md:space-y-2">
                      <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Quantity</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type="number"
                            placeholder={serviceWithDefaults ? `Min: ${serviceWithDefaults.minQuantity.toLocaleString()}` : "Enter quantity"}
                            className="bg-white border border-purple-200 rounded-lg md:rounded-xl px-2 md:px-4 py-2 md:py-3 pr-12 md:pr-20 shadow-lg hover:shadow-purple-500/30 transition-all duration-300 text-xs md:text-base h-9 md:h-auto"
                            min={serviceWithDefaults ? serviceWithDefaults.minQuantity : 1}
                            max={serviceWithDefaults ? serviceWithDefaults.maxQuantity : 10000}
                            value={field.value || ''}
                            onChange={(e) => {
                              const value = e.target.value === '' ? 0 : parseInt(e.target.value) || 0;
                              field.onChange(value);
                            }}
                          />
                          {serviceWithDefaults && totalCharge > 0 && (
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm font-medium text-blue-600">
                              {formatCurrency(totalCharge)}
                            </div>
                          )}
                        </div>
                      </FormControl>
                      {serviceWithDefaults && (
                        <div className="bg-gradient-to-r from-gray-50 to-white rounded-xl p-3 md:p-4 border border-purple-100 shadow-lg space-y-2 md:space-y-3">
                          <div className="flex flex-col md:flex-row justify-between md:items-center text-xs md:text-sm gap-2">
                            <div className="flex items-center space-x-2 md:space-x-4">
                              <span className="text-green-600 font-medium">
                                Min: {serviceWithDefaults.minQuantity.toLocaleString()}
                              </span>
                              <span className="text-red-600 font-medium">
                                Max: {serviceWithDefaults.maxQuantity.toLocaleString()}
                              </span>
                            </div>
                            <div className="text-blue-600 font-medium">
                              {totalCharge > 0 ? (
                                <>Charges: {formatCurrency(totalCharge)}</>
                              ) : (
                                <>Rate: {formatCurrency(parseFloat(serviceWithDefaults.pricePerThousand))} for 1000</>
                              )}
                            </div>
                          </div>
                          
                          {totalCharge > 0 && (
                            <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-xl p-3 md:p-4 border border-green-200 shadow-lg hover:shadow-green-500/20 transition-all duration-300">
                              <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                                <div>
                                  <div className="text-xs md:text-sm text-gray-600">Total Charges</div>
                                  <div className="text-lg md:text-xl font-bold text-green-600">
                                    {formatCurrency(totalCharge)}
                                  </div>
                                </div>
                                <div className="text-left md:text-right">
                                  <div className="text-xs text-gray-500">
                                    {(form.watch('quantity') || 0).toLocaleString()} × {formatCurrency(parseFloat(serviceWithDefaults?.pricePerThousand || "0"))} per 1000
                                  </div>
                                  {user && (
                                    <div className="text-xs md:text-sm font-medium text-purple-600">
                                      Your Balance: {formatCurrency(parseFloat(user.balance || "0"))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Insufficient Balance Warning */}
                {user && totalCharge > 0 && totalCharge > parseFloat(user.balance || "0") && (
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-3 md:p-4 border border-red-200 shadow-lg hover:shadow-red-500/20 transition-all duration-300">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-2">
                      <div className="text-red-700 text-xs md:text-sm font-medium">
                        ⚠️ Insufficient balance! You need {formatCurrency(totalCharge - parseFloat(user.balance || "0"))} more to place this order.
                      </div>
                      <Button
                        type="button"
                        onClick={() => setShowAddFunds(true)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 md:px-4 md:py-2 text-xs md:text-sm shadow-lg hover:shadow-green-500/30 transition-all duration-300"
                      >
                        Add Funds
                      </Button>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-3 md:py-4 text-base md:text-lg font-semibold text-white shadow-lg hover:shadow-purple-500/30 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none rounded-xl transition-all duration-300"
                  disabled={
                    createOrderMutation.isPending || 
                    !selectedService || 
                    !form.formState.isValid ||
                    (user && totalCharge > 0 && totalCharge > parseFloat(user.balance || "0"))
                  }
                >
                  {createOrderMutation.isPending 
                    ? "Processing..." 
                    : (user && totalCharge > 0 && totalCharge > parseFloat(user.balance || "0"))
                      ? "Insufficient Balance"
                      : "Submit Order"
                  }
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Add Funds Modal */}
        {showAddFunds && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold">Add Funds to Your Account</h3>
                <Button
                  type="button"
                  onClick={() => setShowAddFunds(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-1"
                >
                  ×
                </Button>
              </div>
              <div className="p-4">
                <Wallet />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
