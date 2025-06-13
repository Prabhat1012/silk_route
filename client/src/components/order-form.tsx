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

const orderSchema = z.object({
  serviceId: z.number().min(1, 'Please select a service'),
  url: z.string().url('Please enter a valid URL'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
});

type OrderFormData = z.infer<typeof orderSchema>;

export default function OrderForm() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [totalCharge, setTotalCharge] = useState<number>(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      serviceId: 0,
      url: '',
      quantity: 100,
    },
    mode: 'onChange',
  });

  // Fetch service categories
  const { data: categories = [] } = useQuery({
    queryKey: ['/api/service-categories'],
  });

  // Fetch services for selected category
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services', selectedCategoryId],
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

  // Create order mutation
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
      form.reset();
      setSelectedCategoryId(null);
      setSelectedServiceId(null);
      setTotalCharge(0);
    },
    onError: (error: any) => {
      toast({
        title: "Order failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Update quantity validation and calculate total charge when service changes
  useEffect(() => {
    const service = currentService || selectedService;
    if (service) {
      // Update quantity field with service-specific validation
      const currentQuantity = form.getValues('quantity');
      const minQty = (service as any).minQuantity || 100;
      const maxQty = (service as any).maxQuantity || 10000;
      
      // If current quantity is outside service limits, adjust it
      if (currentQuantity < minQty) {
        form.setValue('quantity', minQty);
      } else if (currentQuantity > maxQty) {
        form.setValue('quantity', maxQty);
      }
    }
  }, [currentService, selectedService, form]);

  // Calculate total charge when quantity or service changes
  useEffect(() => {
    const quantity = form.watch('quantity');
    const service = currentService || selectedService;
    if (service && quantity && quantity > 0) {
      const total = calculateOrderTotal(quantity, (service as any).pricePerThousand || "0");
      setTotalCharge(total);
    } else {
      setTotalCharge(0);
    }
  }, [form.watch('quantity'), currentService, selectedService]);

  const onSubmit = async (data: OrderFormData) => {
    const service = currentService || selectedService;
    if (!service) {
      toast({
        title: "Please select a service",
        description: "You must select a service before placing an order.",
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
    const minQty = (service as any).minQuantity || 100;
    const maxQty = (service as any).maxQuantity || 10000;
    
    if (orderData.quantity < minQty) {
      toast({
        title: "Invalid quantity",
        description: `Minimum quantity is ${minQty}`,
        variant: "destructive",
      });
      return;
    }

    if (orderData.quantity > maxQty) {
      toast({
        title: "Invalid quantity",
        description: `Maximum quantity is ${maxQty}`,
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
  };

  const handleServiceChange = (serviceId: string) => {
    const id = parseInt(serviceId);
    setSelectedServiceId(id);
    form.setValue('serviceId', id);
  };

  return (
    <section id="order-form" className="py-16 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-xl border border-gray-200">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-8">Enter New Order Details</h3>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Category Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">Category</label>
                  <Select onValueChange={handleCategoryChange}>
                    <SelectTrigger className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-3">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {(categories as any[]).map((category: any) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Service Selection */}
                {selectedCategoryId && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-600">Service</label>
                    <Select onValueChange={handleServiceChange}>
                      <SelectTrigger className="w-full bg-gray-100 border border-gray-300 rounded-lg px-4 py-3">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {(services as any[]).map((service: any) => (
                          <SelectItem key={service.id} value={service.id.toString()}>
                            <div className="flex justify-between items-center w-full">
                              <span>{service.name}</span>
                              <span className="text-sm text-gray-500 ml-2">
                                {formatCurrency(parseFloat(service.pricePerThousand))} for 1000
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Service Description */}
                {selectedService && (selectedService as any).description && (
                  <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-lg font-semibold text-gray-900">Service Description</h4>
                        {(selectedService as any).isInstantStart && (
                          <div className="flex items-center text-sm text-green-600 bg-green-100 px-3 py-1 rounded-full">
                            <BoltIcon className="w-4 h-4 mr-1" />
                            <span className="font-medium">Instant Start</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <p className="text-gray-700">
                          {(selectedService as any).description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* URL Input */}
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Link</FormLabel>
                      <FormControl>
                        <Input
                          type="url"
                          placeholder="https://instagram.com/p/your-post-link"
                          className="bg-gray-100 border border-gray-300 rounded-lg px-4 py-3"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Quantity Input */}
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type="number"
                            placeholder={selectedService ? `${((selectedService as any).minQuantity || 100).toLocaleString()}` : "100"}
                            className="bg-gray-100 border border-gray-300 rounded-lg px-4 py-3 pr-20"
                            min={selectedService ? ((selectedService as any).minQuantity || 100) : 100}
                            max={selectedService ? ((selectedService as any).maxQuantity || 10000) : 10000}
                            {...field}
                            onChange={(e) => {
                              const value = parseInt(e.target.value) || 0;
                              field.onChange(value);
                            }}
                          />
                          {selectedService && totalCharge > 0 && (
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm font-medium text-blue-600">
                              {formatCurrency(totalCharge)}
                            </div>
                          )}
                        </div>
                      </FormControl>
                      {selectedService && (
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
                          <div className="flex justify-between items-center text-sm">
                            <div className="flex items-center space-x-4">
                              <span className="text-green-600 font-medium">
                                Min: {((selectedService as any).minQuantity || 100).toLocaleString()}
                              </span>
                              <span className="text-red-600 font-medium">
                                Max: {((selectedService as any).maxQuantity || 10000).toLocaleString()}
                              </span>
                            </div>
                            <div className="text-blue-600 font-medium">
                              {totalCharge > 0 ? (
                                <>Charges: {formatCurrency(totalCharge)}</>
                              ) : (
                                <>Rate: {formatCurrency(parseFloat((selectedService as any).pricePerThousand || "0"))} for 1000</>
                              )}
                            </div>
                          </div>
                          
                          {totalCharge > 0 && (
                            <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-3 border border-green-200">
                              <div className="flex justify-between items-center">
                                <div>
                                  <div className="text-sm text-gray-600">Total Charge</div>
                                  <div className="text-xl font-bold text-green-600">
                                    {formatCurrency(totalCharge)}
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-xs text-gray-500">
                                    {(form.watch('quantity') || 0).toLocaleString()} × {formatCurrency(parseFloat((selectedService as any).pricePerThousand))} for 1000
                                  </div>
                                  <div className="text-sm font-medium text-gray-700">
                                    = {formatCurrency(totalCharge)}
                                  </div>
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

                {/* Charge Display */}
                {selectedService && totalCharge > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-600">Total Charge</label>
                    <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-3xl font-bold text-green-600 mb-1">
                              {formatCurrency(totalCharge)}
                            </div>
                            <div className="text-sm text-gray-600">
                              {(form.watch('quantity') || 0).toLocaleString()} items × {formatCurrency(parseFloat((selectedService as any).pricePerThousand))} for 1000
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500 mb-1">You'll pay</div>
                            <div className="text-lg font-semibold text-gray-800">
                              {formatCurrency(totalCharge)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Processing starts:</span>
                            <span className="font-medium text-green-600">
                              {(selectedService as any).isInstantStart ? 'Instantly' : 'Within 24 hours'}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full bg-silk-red hover:bg-silk-red/90 py-4 text-lg font-semibold"
                  disabled={createOrderMutation.isPending || !selectedService || !form.formState.isValid}
                >
                  {createOrderMutation.isPending ? "Processing..." : "Submit Order"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
