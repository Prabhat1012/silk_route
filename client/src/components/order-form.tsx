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
  quantity: z.number().min(100, 'Minimum quantity is 100').max(10000, 'Maximum quantity is 10,000'),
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

  // Calculate total charge when quantity or service changes
  useEffect(() => {
    const quantity = form.watch('quantity');
    if (selectedService && quantity && quantity > 0) {
      const total = calculateOrderTotal(quantity, selectedService.pricePerThousand);
      setTotalCharge(total);
    } else {
      setTotalCharge(0);
    }
  }, [form.watch('quantity'), selectedService]);

  const onSubmit = async (data: OrderFormData) => {
    if (!selectedService) {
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
    if (orderData.quantity < (selectedService.minQuantity || 100)) {
      toast({
        title: "Invalid quantity",
        description: `Minimum quantity is ${selectedService.minQuantity || 100}`,
        variant: "destructive",
      });
      return;
    }

    if (orderData.quantity > (selectedService.maxQuantity || 10000)) {
      toast({
        title: "Invalid quantity",
        description: `Maximum quantity is ${selectedService.maxQuantity || 10000}`,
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
                      {categories.map((category: any) => (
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
                        {services.map((service: any) => (
                          <SelectItem key={service.id} value={service.id.toString()}>
                            {service.name} - ≈ {formatCurrency(parseFloat(service.pricePerThousand))} per 1000
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Service Description */}
                {selectedService && (
                  <Card className="bg-gray-50 border-l-4 border-silk-blue">
                    <CardContent className="p-4">
                      <h4 className="font-semibold text-gray-800 mb-2">Description</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        {selectedService.description}
                      </p>
                      {selectedService.isInstantStart && (
                        <div className="flex items-center text-sm text-gray-600">
                          <BoltIcon className="w-4 h-4 text-yellow-500 mr-2" />
                          <span className="font-medium">Instant start</span>
                        </div>
                      )}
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
                        <Input
                          type="number"
                          placeholder="100"
                          className="bg-gray-100 border border-gray-300 rounded-lg px-4 py-3"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      </FormControl>
                      {selectedService && (
                        <div className="flex justify-between text-sm">
                          <span className="text-red-500">Min: {(selectedService.minQuantity || 0).toLocaleString()}</span>
                          <span className="text-red-500">Max: {(selectedService.maxQuantity || 0).toLocaleString()}</span>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Charge Display */}
                {selectedService && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-600">Charge</label>
                    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold text-gray-900">
                          {formatCurrency(totalCharge)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {(form.watch('quantity') || 0).toLocaleString()} × {formatCurrency(parseFloat(selectedService.pricePerThousand))} per 1000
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
