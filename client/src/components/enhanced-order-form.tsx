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
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { formatCurrency, calculateOrderTotal } from '@/lib/utils';
import { BoltIcon } from '@/components/ui/icons';
import { useAuth } from '@/hooks/useAuth';
import Wallet from '@/components/wallet';
import { Gift, Percent, Sparkles, ShoppingCart, TrendingUp } from 'lucide-react';

const orderSchema = z.object({
  serviceId: z.number().min(1, 'Please select a service'),
  url: z.string().url('Please enter a valid URL'),
  quantity: z.number().min(1, 'Please enter quantity'),
});

type OrderFormData = z.infer<typeof orderSchema>;

export default function EnhancedOrderForm() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [totalCharge, setTotalCharge] = useState<number>(0);
  const [showAddFunds, setShowAddFunds] = useState<boolean>(false);
  const [formKey, setFormKey] = useState<number>(0);
  const [applicableDiscounts, setApplicableDiscounts] = useState<any[]>([]);
  const [bestDiscount, setBestDiscount] = useState<any>(null);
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

  // Fetch data
  const { data: platforms = [] } = useQuery({ queryKey: ['/api/platforms'] });
  const { data: categories = [] } = useQuery({ queryKey: ['/api/service-categories'] });
  
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services', selectedCategoryId],
    queryFn: async () => {
      if (!selectedCategoryId) return [];
      const response = await fetch(`/api/services?categoryId=${selectedCategoryId}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('auth_token')}` },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to fetch services');
      return response.json();
    },
    enabled: !!selectedCategoryId,
  });

  // Fetch all service discounts to check which services have offers
  const { data: allServiceDiscounts = [] } = useQuery({
    queryKey: ['/api/service-discounts'],
    queryFn: async () => {
      const response = await fetch('/api/service-discounts');
      if (!response.ok) return [];
      return response.json();
    },
  });

  // Fetch discounts for selected service
  const { data: serviceDiscounts = [] } = useQuery({
    queryKey: ['/api/services', selectedServiceId, 'discounts'],
    queryFn: async () => {
      if (!selectedServiceId) return [];
      const response = await fetch(`/api/services/${selectedServiceId}/discounts`);
      if (!response.ok) return [];
      return response.json();
    },
    enabled: !!selectedServiceId,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: OrderFormData) => {
      await apiRequest('POST', '/api/orders', orderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      queryClient.invalidateQueries({ queryKey: ['/api/auth/me'] });
      
      toast({
        title: "Order placed successfully!",
        description: "Your order has been submitted and will be processed shortly.",
      });
      
      // Reset form
      setSelectedCategoryId(null);
      setSelectedServiceId(null);
      setTotalCharge(0);
      setFormKey(prev => prev + 1);
      form.reset({ serviceId: 0, url: '', quantity: 0 });
    },
    onError: (error: any) => {
      toast({
        title: "Order failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const currentService = selectedServiceId 
    ? services.find((s: any) => s.id === selectedServiceId)
    : null;

  const serviceWithDefaults = currentService ? {
    ...currentService,
    minQuantity: currentService.minQuantity || 100,
    maxQuantity: currentService.maxQuantity || 10000,
    pricePerThousand: currentService.pricePerThousand || "0",
    description: currentService.description || "",
    isInstantStart: currentService.isInstantStart || false
  } : null;

  // Check if service has bulk discounts or special offers
  const hasBulkDiscounts = serviceDiscounts.some((d: any) => d.discountType === 'quantity');
  const hasSpecialOffers = serviceDiscounts.some((d: any) => d.discountType === 'promotional');
  const isEnhancedService = hasBulkDiscounts || hasSpecialOffers;

  // Calculate applicable discounts
  useEffect(() => {
    if (!serviceWithDefaults || !form.watch('quantity')) {
      setApplicableDiscounts([]);
      setBestDiscount(null);
      return;
    }

    const quantity = form.watch('quantity');
    const applicable = serviceDiscounts.filter((discount: any) => {
      if (discount.discountType === 'quantity') {
        return quantity >= (discount.minQuantity || 0) && 
               (!discount.maxQuantity || quantity <= discount.maxQuantity);
      }
      if (discount.discountType === 'promotional') {
        const now = new Date();
        const start = discount.startDate ? new Date(discount.startDate) : null;
        const end = discount.endDate ? new Date(discount.endDate) : null;
        return (!start || now >= start) && (!end || now <= end);
      }
      return false;
    });

    setApplicableDiscounts(applicable);
    setBestDiscount(applicable.length > 0 ? applicable[0] : null);
  }, [serviceDiscounts, form.watch('quantity'), serviceWithDefaults]);

  // Calculate total charge
  useEffect(() => {
    const quantity = form.watch('quantity');
    if (serviceWithDefaults && quantity && quantity > 0) {
      const baseAmount = calculateOrderTotal(quantity, serviceWithDefaults.pricePerThousand);
      
      if (bestDiscount) {
        const discountAmount = (baseAmount * parseFloat(bestDiscount.discountPercentage)) / 100;
        setTotalCharge(baseAmount - discountAmount);
      } else {
        setTotalCharge(baseAmount);
      }
    } else {
      setTotalCharge(0);
    }
  }, [form.watch('quantity'), serviceWithDefaults, bestDiscount]);

  const onSubmit = async (data: OrderFormData) => {
    if (!serviceWithDefaults) {
      toast({
        title: "Please select a service",
        description: "You must select a service before placing an order.",
        variant: "destructive",
      });
      return;
    }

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

    const orderData = {
      serviceId: data.serviceId,
      url: data.url.trim(),
      quantity: Number(data.quantity),
    };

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
    form.setValue('quantity', 0);
    setTotalCharge(0);
  };

  return (
    <section id="order-form" className="py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className={`shadow-2xl border-0 rounded-2xl relative overflow-hidden transition-all duration-500 ${
          isEnhancedService 
            ? 'bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 hover:shadow-purple-500/30' 
            : 'bg-white hover:shadow-purple-500/20'
        }`}>
          {/* Enhanced Border for Special Services */}
          {isEnhancedService && (
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/30 via-pink-500/30 to-orange-500/30 p-[2px]">
              <div className="absolute inset-[2px] rounded-2xl bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50"></div>
            </div>
          )}
          
          <CardContent className="relative z-10 p-8">
            {/* Header with conditional styling */}
            <div className="flex items-center gap-3 mb-8">
              {isEnhancedService ? (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Special Offer</h3>
                  {hasSpecialOffers && (
                    <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
                      <Gift className="w-3 h-3 mr-1" />
                      Special Offer
                    </Badge>
                  )}
                  {hasBulkDiscounts && (
                    <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                      <Percent className="w-3 h-3 mr-1" />
                      Bulk Discount
                    </Badge>
                  )}
                </div>
              ) : (
                <>
                  <ShoppingCart className="w-6 h-6 text-gray-600" />
                  <h3 className="text-2xl font-bold text-gray-800">Enter New Order Details</h3>
                </>
              )}
            </div>
            
            <Form {...form}>
              <form key={formKey} onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Category Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">Category</label>
                  {selectedCategoryId ? (
                    <div className={`w-full rounded-xl px-4 py-3 shadow-lg transition-all duration-300 border ${
                      isEnhancedService 
                        ? 'bg-white/80 border-purple-300' 
                        : 'bg-white border-purple-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const selectedCategory = categories.find((c: any) => c.id === selectedCategoryId);
                            const platform = platforms.find((p: any) => p.id === selectedCategory?.platformId);
                            const categoryServices = services.filter((s: any) => s.categoryId === selectedCategoryId);
                            const hasDiscounts = categoryServices.some((service: any) => 
                              allServiceDiscounts.some((discount: any) => discount.serviceId === service.id)
                            );
                            
                            return (
                              <>
                                {platform && (
                                  <div className={`w-4 h-4 rounded flex items-center justify-center ${platform.color}`}>
                                    <i className={`${platform.icon} text-white text-xs`}></i>
                                  </div>
                                )}
                                <span className={`font-medium ${hasDiscounts ? 'text-orange-800' : 'text-gray-800'}`}>
                                  {selectedCategory?.name}
                                </span>
                                {hasDiscounts && (
                                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full animate-pulse">
                                    🔥 OFFERS
                                  </span>
                                )}
                              </>
                            );
                          })()}
                        </div>
                        <button 
                          type="button"
                          onClick={() => {
                            setSelectedCategoryId(null);
                            setSelectedServiceId(null);
                            form.reset();
                          }}
                          className="text-gray-400 hover:text-gray-600 text-sm"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  ) : (
                    <Select value={selectedCategoryId ? selectedCategoryId.toString() : ""} onValueChange={handleCategoryChange}>
                      <SelectTrigger className={`w-full rounded-xl px-4 py-3 shadow-lg transition-all duration-300 ${
                        isEnhancedService 
                          ? 'bg-white/80 border-purple-300 hover:shadow-purple-500/30' 
                          : 'bg-white border-purple-200 hover:shadow-purple-500/30'
                      }`}>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px] overflow-y-auto">
                        {categories.map((category: any) => {
                          const platform = platforms.find((p: any) => p.id === category.platformId);
                          // Check if any services in this category have discounts
                          const categoryServices = services.filter((s: any) => s.categoryId === category.id);
                          const hasDiscounts = categoryServices.some((service: any) => 
                            allServiceDiscounts.some((discount: any) => discount.serviceId === service.id)
                          );
                          
                          return (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              <div className={`flex items-center justify-between w-full p-2 rounded transition-all duration-300 ${
                                hasDiscounts ? 'bg-gradient-to-r from-orange-50 to-pink-50 border border-orange-200' : ''
                              }`}>
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  {platform && (
                                    <div className={`w-4 h-4 rounded flex items-center justify-center ${platform.color} flex-shrink-0`}>
                                      <i className={`${platform.icon} text-white text-xs`}></i>
                                    </div>
                                  )}
                                  <span className={`truncate ${hasDiscounts ? 'font-medium text-orange-800' : ''}`}>{category.name}</span>
                                </div>
                                {hasDiscounts && (
                                  <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                    <span className="bg-red-500 text-white text-xs px-1 py-0.5 rounded-full animate-pulse">🔥</span>
                                    <span className="text-xs text-orange-600 font-bold">OFFERS</span>
                                  </div>
                                )}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Service Selection */}
                {selectedCategoryId && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-600">Service</label>
                    {selectedServiceId ? (
                      <div className={`w-full rounded-xl px-4 py-3 shadow-lg transition-all duration-300 border ${
                        isEnhancedService 
                          ? 'bg-white/80 border-purple-300' 
                          : 'bg-white border-purple-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {(() => {
                              const selectedService = services.find((s: any) => s.id === selectedServiceId);
                              const category = categories.find((c: any) => c.id === selectedService?.categoryId);
                              const platform = platforms.find((p: any) => p.id === category?.platformId);
                              const serviceDiscounts = allServiceDiscounts.filter((discount: any) => discount.serviceId === selectedServiceId);
                              const hasBulkDiscount = serviceDiscounts.some((d: any) => d.discountType === 'quantity');
                              const hasSpecialOffer = serviceDiscounts.some((d: any) => d.discountType === 'promotional');
                              const hasAnyDiscount = serviceDiscounts.length > 0;
                              
                              return (
                                <>
                                  {platform && (
                                    <div className={`w-4 h-4 rounded flex items-center justify-center ${platform.color}`}>
                                      <i className={`${platform.icon} text-white text-xs`}></i>
                                    </div>
                                  )}
                                  <div className="flex flex-col">
                                    <span className={`font-medium ${hasAnyDiscount ? 'text-purple-800' : 'text-gray-800'}`}>
                                      {selectedService?.name}
                                    </span>
                                    {hasAnyDiscount && (
                                      <div className="flex gap-1 mt-1">
                                        {hasSpecialOffer && (
                                          <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                                            🎉 SPECIAL
                                          </span>
                                        )}
                                        {hasBulkDiscount && (
                                          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-2 py-0.5 rounded-full">
                                            💯 BULK
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                          <button 
                            type="button"
                            onClick={() => {
                              setSelectedServiceId(null);
                              form.reset();
                            }}
                            className="text-gray-400 hover:text-gray-600 text-sm"
                          >
                            Change
                          </button>
                        </div>
                      </div>
                    ) : (
                      <Select value={selectedServiceId ? selectedServiceId.toString() : ""} onValueChange={handleServiceChange}>
                        <SelectTrigger className={`w-full rounded-xl px-4 py-3 shadow-lg transition-all duration-300 ${
                          isEnhancedService 
                            ? 'bg-white/80 border-purple-300 hover:shadow-purple-500/30' 
                            : 'bg-white border-purple-200 hover:shadow-purple-500/30'
                        }`}>
                          <SelectValue placeholder="Select a service" />
                        </SelectTrigger>
                      <SelectContent className="max-h-[300px] overflow-y-auto">
                        {services.map((service: any) => {
                          const category = categories.find((c: any) => c.id === service.categoryId);
                          const platform = platforms.find((p: any) => p.id === category?.platformId);
                          
                          // Check if this service has discounts
                          const serviceDiscounts = allServiceDiscounts.filter((discount: any) => discount.serviceId === service.id);
                          const hasBulkDiscount = serviceDiscounts.some((d: any) => d.discountType === 'quantity');
                          const hasSpecialOffer = serviceDiscounts.some((d: any) => d.discountType === 'promotional');
                          const hasAnyDiscount = serviceDiscounts.length > 0;
                          
                          return (
                            <SelectItem key={service.id} value={service.id.toString()}>
                              <div className={`flex justify-between items-center w-full p-2 rounded transition-all duration-300 ${
                                hasAnyDiscount 
                                  ? 'bg-gradient-to-r from-purple-50 via-pink-50 to-orange-50 border border-purple-200' 
                                  : ''
                              }`}>
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  {platform && (
                                    <div className={`w-4 h-4 rounded flex items-center justify-center ${platform.color} flex-shrink-0`}>
                                      <i className={`${platform.icon} text-white text-xs`}></i>
                                    </div>
                                  )}
                                  <div className="flex flex-col flex-1 min-w-0">
                                    <span className={`truncate ${hasAnyDiscount ? 'font-medium text-purple-800' : ''}`}>{service.name}</span>
                                    {hasAnyDiscount && (
                                      <div className="flex gap-1 mt-1 flex-wrap">
                                        {hasSpecialOffer && (
                                          <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs px-1 py-0.5 rounded-full animate-pulse">
                                            🎉 SPECIAL
                                          </span>
                                        )}
                                        {hasBulkDiscount && (
                                          <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-xs px-1 py-0.5 rounded-full">
                                            💯 BULK
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <div className="text-right flex-shrink-0 ml-2">
                                  <div className={`text-sm ${hasAnyDiscount ? 'font-medium text-purple-600' : 'text-gray-500'}`}>
                                    {formatCurrency(parseFloat(service?.pricePerThousand || "0"))} for 1000
                                  </div>
                                  {hasAnyDiscount && (
                                    <div className="text-xs text-green-600 font-bold animate-bounce">
                                      💰 Discounts Available!
                                    </div>
                                  )}
                                </div>
                              </div>
                            </SelectItem>
                          );
                        })}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                )}

                {/* Service Description */}
                {serviceWithDefaults && serviceWithDefaults.description && (
                  <Card className={`relative overflow-hidden border-0 shadow-lg transition-all duration-500 ${
                    isEnhancedService 
                      ? 'bg-gradient-to-br from-white/90 via-purple-50/50 to-pink-50/50 hover:shadow-purple-200/60' 
                      : 'bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 hover:shadow-purple-200/60'
                  }`}>
                    <div className="absolute inset-0 bg-white/20 backdrop-blur-sm"></div>
                    <CardContent className="relative p-6 z-10">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className={`text-xl font-bold transition-all duration-300 ${
                          isEnhancedService 
                            ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent'
                            : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent'
                        }`}>
                          Service Description
                        </h4>
                        {serviceWithDefaults.isInstantStart && (
                          <div className="flex items-center text-sm text-green-700 bg-gradient-to-r from-green-100 to-emerald-100 px-4 py-2 rounded-full border border-green-200 shadow-lg">
                            <BoltIcon className="w-4 h-4 mr-2 text-green-600" />
                            <span className="font-semibold">Instant Start</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/30 shadow-inner">
                        <p className="text-gray-700 leading-relaxed">{serviceWithDefaults.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* URL Input */}
                {selectedServiceId && (
                  <FormField
                    control={form.control}
                    name="url"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target URL</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter the URL for your order"
                            className={`rounded-xl px-4 py-3 shadow-lg transition-all duration-300 ${
                              isEnhancedService 
                                ? 'bg-white/80 border-purple-300 hover:shadow-purple-500/30' 
                                : 'bg-white border-purple-200 hover:shadow-purple-500/30'
                            }`}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Quantity Input with Conditional Enhancement */}
                {selectedServiceId && (
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <div className="space-y-4">
                            {/* Enhanced UI for Bulk Discount Services */}
                            {hasBulkDiscounts ? (
                              <div className="space-y-4">
                                {/* Slider for Bulk Discount Services */}
                                <div className="space-y-3">
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm text-purple-600 font-medium">
                                      Quantity: {(field.value || serviceWithDefaults.minQuantity).toLocaleString()}
                                    </span>
                                    {totalCharge > 0 && (
                                      <span className="text-lg font-bold text-purple-600">
                                        {formatCurrency(totalCharge)}
                                      </span>
                                    )}
                                  </div>
                                  
                                  <Slider
                                    value={[field.value || serviceWithDefaults.minQuantity]}
                                    onValueChange={(value) => field.onChange(value[0])}
                                    min={serviceWithDefaults.minQuantity}
                                    max={serviceWithDefaults.maxQuantity}
                                    step={Math.max(1, Math.floor(serviceWithDefaults.minQuantity / 10))}
                                    className="w-full"
                                  />
                                  
                                  <div className="flex justify-between text-xs text-gray-500">
                                    <span>Min: {serviceWithDefaults.minQuantity.toLocaleString()}</span>
                                    <span>Max: {serviceWithDefaults.maxQuantity.toLocaleString()}</span>
                                  </div>
                                </div>
                                
                                {/* Bulk Discount Tiers */}
                                <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl p-4 border border-purple-200 shadow-lg">
                                  <div className="flex items-center gap-2 mb-3">
                                    <TrendingUp className="w-4 h-4 text-purple-600" />
                                    <span className="font-semibold text-purple-800">Bulk Discount Tiers</span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                    {serviceDiscounts
                                      .filter((d: any) => d.discountType === 'quantity')
                                      .map((discount: any, index: number) => (
                                        <div 
                                          key={index}
                                          className={`text-xs p-2 rounded-lg border transition-all duration-300 ${
                                            form.watch('quantity') >= (discount.minQuantity || 0) && 
                                            (!discount.maxQuantity || form.watch('quantity') <= discount.maxQuantity)
                                              ? 'bg-green-100 border-green-300 text-green-800 shadow-lg animate-pulse'
                                              : 'bg-white border-gray-200 text-gray-600'
                                          }`}
                                        >
                                          <div className="font-medium">
                                            {discount.minQuantity?.toLocaleString()}{discount.maxQuantity ? `-${discount.maxQuantity.toLocaleString()}` : '+'}
                                          </div>
                                          <div>{discount.discountPercentage}% OFF</div>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              /* Slider for Normal Services */
                              <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-blue-600 font-medium">
                                    Quantity: {(field.value || serviceWithDefaults.minQuantity).toLocaleString()}
                                  </span>
                                  {totalCharge > 0 && (
                                    <span className="text-lg font-bold text-blue-600">
                                      {formatCurrency(totalCharge)}
                                    </span>
                                  )}
                                </div>
                                
                                <Slider
                                  value={[field.value || serviceWithDefaults.minQuantity]}
                                  onValueChange={(value) => field.onChange(value[0])}
                                  min={serviceWithDefaults.minQuantity}
                                  max={serviceWithDefaults.maxQuantity}
                                  step={Math.max(1, Math.floor(serviceWithDefaults.minQuantity / 10))}
                                  className="w-full"
                                />
                                
                                <div className="flex justify-between text-xs text-gray-500">
                                  <span>Min: {serviceWithDefaults.minQuantity.toLocaleString()}</span>
                                  <span>Max: {serviceWithDefaults.maxQuantity.toLocaleString()}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        
                        {/* Service Info */}
                        {serviceWithDefaults && (
                          <div className={`rounded-xl p-4 border shadow-lg space-y-3 ${
                            isEnhancedService 
                              ? 'bg-gradient-to-r from-white/90 to-purple-50/50 border-purple-100' 
                              : 'bg-gradient-to-r from-gray-50 to-white border-purple-100'
                          }`}>
                            <div className="flex justify-between items-center text-sm">
                              <div className="flex items-center space-x-4">
                                <span className="text-green-600 font-medium">
                                  Min: {serviceWithDefaults.minQuantity.toLocaleString()}
                                </span>
                                <span className="text-red-600 font-medium">
                                  Max: {serviceWithDefaults.maxQuantity.toLocaleString()}
                                </span>
                              </div>
                              <div className="text-blue-600 font-medium">
                                Rate: {formatCurrency(parseFloat(serviceWithDefaults.pricePerThousand))} for 1000
                              </div>
                            </div>
                            
                            {/* Special Offer Badge */}
                            {hasSpecialOffers && (
                              <div className="bg-gradient-to-r from-orange-100 to-red-100 rounded-xl p-4 border border-orange-200 relative overflow-hidden">
                                {/* Animated Background */}
                                <div className="absolute inset-0 bg-gradient-to-r from-orange-200/20 to-red-200/20 animate-pulse"></div>
                                <div className="relative z-10">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                      <Gift className="w-5 h-5 text-orange-600 animate-bounce" />
                                      <span className="text-orange-800 font-bold text-lg animate-pulse">
                                        🎉 SPECIAL OFFER 🎉
                                      </span>
                                    </div>
                                    <div className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold animate-pulse">
                                      LIMITED TIME
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                                      <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
                                      NO MINIMUM QUANTITY REQUIRED
                                    </div>
                                    
                                    {serviceDiscounts
                                      .filter((d: any) => d.discountType === 'promotional')
                                      .map((offer: any, index: number) => {
                                        const endDate = offer.endDate ? new Date(offer.endDate) : null;
                                        const timeLeft = endDate ? Math.max(0, endDate.getTime() - Date.now()) : null;
                                        const hoursLeft = timeLeft ? Math.floor(timeLeft / (1000 * 60 * 60)) : null;
                                        
                                        return (
                                          <div key={index} className="space-y-1">
                                            <div className="text-lg font-bold text-orange-800">
                                              <span className="animate-pulse">{offer.title}</span>: 
                                              <span className="text-red-600 ml-1 text-xl animate-bounce">
                                                {offer.discountPercentage}% OFF
                                              </span>
                                            </div>
                                            {hoursLeft !== null && (
                                              <div className="text-sm text-red-700 font-medium">
                                                ⏰ Ends in: {hoursLeft}h remaining
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                  </div>
                                </div>
                              </div>
                            )}
                            
                            {/* Price Breakdown with Animation */}
                            {totalCharge > 0 && (
                              <div className={`rounded-xl p-4 border shadow-lg transition-all duration-500 transform hover:scale-[1.02] ${
                                bestDiscount 
                                  ? 'bg-gradient-to-r from-green-100 to-emerald-100 border-green-200 hover:shadow-green-500/20 animate-pulse' 
                                  : 'bg-gradient-to-r from-blue-100 to-cyan-100 border-blue-200 hover:shadow-blue-500/20'
                              }`}>
                                {/* Animated sparkles for discounted prices */}
                                {bestDiscount && (
                                  <div className="absolute -top-1 -right-1 text-yellow-400 animate-bounce text-xl">
                                    ✨
                                  </div>
                                )}
                                
                                <div className="flex justify-between items-center">
                                  <div className="space-y-1">
                                    <div className="text-sm text-gray-600">Total Charges</div>
                                    <div className={`text-2xl font-bold transition-all duration-300 ${
                                      bestDiscount ? 'text-green-600 animate-pulse' : 'text-blue-600'
                                    }`}>
                                      {formatCurrency(totalCharge)}
                                    </div>
                                    {bestDiscount && (
                                      <div className="text-lg font-bold text-green-700 animate-bounce">
                                        💰 Saved: {formatCurrency(calculateOrderTotal(form.watch('quantity'), serviceWithDefaults.pricePerThousand) - totalCharge)}
                                      </div>
                                    )}
                                  </div>
                                  <div className="text-right space-y-1">
                                    <div className="text-xs text-gray-500">
                                      {(form.watch('quantity') || 0).toLocaleString()} × {formatCurrency(parseFloat(serviceWithDefaults?.pricePerThousand || "0"))} per 1000
                                    </div>
                                    {bestDiscount && (
                                      <div className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full animate-pulse">
                                        🎉 {bestDiscount.discountPercentage}% OFF Applied!
                                      </div>
                                    )}
                                    {user && (
                                      <div className="text-sm font-medium text-purple-600">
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
                )}

                {/* Insufficient Balance Warning */}
                {user && totalCharge > 0 && totalCharge > parseFloat(user.balance || "0") && (
                  <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-4 border border-red-200 shadow-lg hover:shadow-red-500/20 transition-all duration-300">
                    <div className="flex justify-between items-center">
                      <div className="text-red-700 text-sm font-medium">
                        ⚠️ Insufficient balance! You need {formatCurrency(totalCharge - parseFloat(user.balance || "0"))} more to place this order.
                      </div>
                      <Button
                        type="button"
                        onClick={() => setShowAddFunds(true)}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 text-sm shadow-lg hover:shadow-green-500/30 transition-all duration-300"
                      >
                        Add Funds
                      </Button>
                    </div>
                  </div>
                )}

                {/* Submit Button with Conditional Styling */}
                <Button
                  type="submit"
                  className={`w-full py-4 text-lg font-semibold text-white shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none rounded-xl transition-all duration-300 ${
                    isEnhancedService 
                      ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 hover:from-purple-700 hover:via-pink-700 hover:to-orange-700 hover:shadow-purple-500/30' 
                      : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 hover:shadow-purple-500/30'
                  }`}
                  disabled={
                    createOrderMutation.isPending || 
                    !selectedServiceId || 
                    !form.formState.isValid ||
                    (user && totalCharge > 0 && totalCharge > parseFloat(user.balance || "0"))
                  }
                >
                  {createOrderMutation.isPending 
                    ? "Processing..." 
                    : (user && totalCharge > 0 && totalCharge > parseFloat(user.balance || "0"))
                      ? "Insufficient Balance"
                      : isEnhancedService
                        ? "Place Special Order"
                        : "Submit Order"
                  }
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Add Funds Modal */}
        {showAddFunds && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
              <Wallet />
              <Button
                onClick={() => setShowAddFunds(false)}
                className="mt-4 w-full"
                variant="outline"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}