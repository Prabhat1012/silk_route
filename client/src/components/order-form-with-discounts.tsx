import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ShoppingCart, Percent, Clock, Gift, AlertCircle } from "lucide-react";
import type { Service, ServiceDiscount } from "@shared/schema";

const orderFormSchema = z.object({
  serviceId: z.number().min(1, "Please select a service"),
  url: z.string().url("Please enter a valid URL"),
  quantity: z.number().min(0, "Quantity cannot be negative"),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

interface OrderFormWithDiscountsProps {
  selectedService?: Service;
  onOrderSuccess?: () => void;
}

export function OrderFormWithDiscounts({ selectedService, onOrderSuccess }: OrderFormWithDiscountsProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [calculatedAmount, setCalculatedAmount] = useState(0);
  const [discountApplied, setDiscountApplied] = useState<ServiceDiscount | null>(null);
  const [originalAmount, setOriginalAmount] = useState(0);

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      serviceId: selectedService?.id || 0,
      url: "",
      quantity: undefined,
    },
  });

  const { data: services = [] } = useQuery({
    queryKey: ["/api/services"],
  });

  const { data: applicableDiscounts = [] } = useQuery({
    queryKey: ["/api/services", form.watch("serviceId"), "applicable-discounts", form.watch("quantity")],
    enabled: !!form.watch("serviceId") && form.watch("quantity") > 0,
    queryFn: () => {
      const serviceId = form.watch("serviceId");
      const quantity = form.watch("quantity");
      return fetch(`/api/services/${serviceId}/applicable-discounts?quantity=${quantity}`)
        .then(res => res.json());
    },
  });

  const createOrderMutation = useMutation({
    mutationFn: (data: OrderFormData & { totalAmount: number; discountApplied?: number; discountPercentage?: number }) =>
      apiRequest("POST", "/api/orders", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({
        title: "Success",
        description: "Order placed successfully!",
      });
      form.reset({
        serviceId: 0,
        url: "",
        quantity: undefined,
      });
      setCalculatedAmount(0);
      setDiscountApplied(null);
      setOriginalAmount(0);
      onOrderSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to place order",
        variant: "destructive",
      });
    },
  });

  // Calculate amount and apply discounts when service or quantity changes
  useEffect(() => {
    const serviceId = form.watch("serviceId");
    const quantity = form.watch("quantity");
    
    if (!serviceId || !quantity) {
      setCalculatedAmount(0);
      setOriginalAmount(0);
      setDiscountApplied(null);
      return;
    }

    const service = services.find((s: Service) => s.id === serviceId);
    if (!service) return;

    const baseAmount = (parseFloat(service.pricePerThousand) * quantity) / 1000;
    setOriginalAmount(baseAmount);

    // Find the best discount
    const bestDiscount = applicableDiscounts.length > 0 ? applicableDiscounts[0] : null;
    
    if (bestDiscount) {
      const discountAmount = (baseAmount * parseFloat(bestDiscount.discountPercentage)) / 100;
      const finalAmount = baseAmount - discountAmount;
      setCalculatedAmount(finalAmount);
      setDiscountApplied(bestDiscount);
    } else {
      setCalculatedAmount(baseAmount);
      setDiscountApplied(null);
    }
  }, [form.watch("serviceId"), form.watch("quantity"), services, applicableDiscounts]);

  const onSubmit = (data: OrderFormData) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to place an order",
        variant: "destructive",
      });
      return;
    }

    if (calculatedAmount > parseFloat(user.balance)) {
      toast({
        title: "Insufficient Balance",
        description: "Please add funds to your wallet before placing this order",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      ...data,
      totalAmount: calculatedAmount,
      discountApplied: discountApplied ? originalAmount - calculatedAmount : 0,
      discountPercentage: discountApplied ? parseFloat(discountApplied.discountPercentage) : 0,
    };

    createOrderMutation.mutate(orderData);
  };

  const selectedServiceData = services.find((s: Service) => s.id === form.watch("serviceId"));

  const getDiscountBadgeVariant = (discount: ServiceDiscount) => {
    if (discount.discountType === "promotional") {
      const now = new Date();
      const end = discount.endDate ? new Date(discount.endDate) : null;
      if (end && now > end) return "outline";
      return "secondary";
    }
    return "default";
  };

  const getDiscountStatusText = (discount: ServiceDiscount) => {
    if (discount.discountType === "promotional") {
      const now = new Date();
      const end = discount.endDate ? new Date(discount.endDate) : null;
      if (end) {
        const timeLeft = end.getTime() - now.getTime();
        const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
        if (daysLeft > 0) {
          return `Ends in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`;
        }
      }
    }
    return null;
  };

  return (
    <Card className="w-full max-w-2xl mx-auto rounded-xl md:rounded-2xl shadow-2xl border-0">
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="flex items-center gap-2 text-base md:text-xl">
          <ShoppingCart className="w-4 h-4 md:w-5 md:h-5" />
          Place Order
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Service</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(parseInt(value));
                      // Keep quantity field blank when service changes
                      form.setValue('quantity', undefined);
                    }}
                    value={field.value?.toString() || ""}
                  >
                    <FormControl>
                      <SelectTrigger className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[200px] md:max-h-[300px] min-w-[280px] md:min-w-[400px]">
                      {services.map((service: Service) => (
                        <SelectItem key={service.id} value={service.id.toString()} className="py-1 md:py-2">
                          <div className="flex justify-between items-center w-full min-w-0">
                            <span className="text-xs md:text-sm truncate" title={service.name}>{service.name}</span>
                            <span className="text-[10px] md:text-xs text-gray-500 ml-1 flex-shrink-0">
                              ₹{service.pricePerThousand}/1K
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Target URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/your-content"
                      {...field}
                      className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3"
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">
                    Quantity
                    {selectedServiceData && (
                      <span className="text-[10px] md:text-sm text-gray-500 ml-1 md:ml-2">
                        (Min: {selectedServiceData.minQuantity.toLocaleString()}, 
                        Max: {selectedServiceData.maxQuantity.toLocaleString()})
                      </span>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter quantity"
                      {...field}
                      value={field.value || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        field.onChange(value === "" ? undefined : parseInt(value) || undefined);
                      }}
                      className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3"
                    />
                  </FormControl>
                  {selectedServiceData && field.value && field.value < selectedServiceData.minQuantity && (
                    <div className="flex items-center gap-1 md:gap-2 text-xs md:text-sm text-amber-600 bg-amber-50 p-1 md:p-2 rounded border border-amber-200">
                      <AlertCircle className="w-3 h-3 md:w-4 md:h-4" />
                      <span>Minimum quantity required: {selectedServiceData.minQuantity.toLocaleString()}</span>
                    </div>
                  )}
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            {/* Discount Information - Mobile Optimized */}
            {applicableDiscounts.length > 0 && (
              <div className="space-y-2 md:space-y-3">
                <h4 className="text-sm md:text-base font-medium flex items-center gap-1 md:gap-2">
                  <Gift className="w-3 h-3 md:w-4 md:h-4" />
                  Available Offers
                </h4>
                <div className="space-y-1 md:space-y-2">
                  {applicableDiscounts.map((discount: ServiceDiscount, index: number) => (
                    <div
                      key={discount.id}
                      className={`p-2 md:p-3 border rounded-lg ${
                        index === 0 ? "border-green-500 bg-green-50" : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant={getDiscountBadgeVariant(discount)}>
                            <Percent className="w-3 h-3 mr-1" />
                            {discount.discountPercentage}% OFF
                          </Badge>
                          <span className="font-medium">{discount.title}</span>
                          {index === 0 && (
                            <Badge variant="default" className="bg-green-600">
                              Applied
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          {discount.discountType === "promotional" ? (
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {getDiscountStatusText(discount) || "Limited Time"}
                            </div>
                          ) : (
                            <div>
                              Bulk discount for {discount.minQuantity?.toLocaleString()}+ items
                            </div>
                          )}
                        </div>
                      </div>
                      {discount.description && (
                        <p className="text-sm text-gray-600 mt-1">{discount.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Order Summary */}
            {calculatedAmount > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    {discountApplied && (
                      <>
                        <div className="flex justify-between">
                          <span>Original Amount:</span>
                          <span className="line-through text-gray-500">₹{originalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-green-600">
                          <span>{discountApplied.title} ({discountApplied.discountPercentage}% off):</span>
                          <span>-₹{(originalAmount - calculatedAmount).toFixed(2)}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between font-bold">
                      <span>Total Amount:</span>
                      <span>₹{calculatedAmount.toFixed(2)}</span>
                    </div>
                    {user && (
                      <div className="flex justify-between text-sm">
                        <span>Your Balance:</span>
                        <span className={parseFloat(user.balance) >= calculatedAmount ? "text-green-600" : "text-red-600"}>
                          ₹{parseFloat(user.balance).toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={
                createOrderMutation.isPending || 
                !calculatedAmount || 
                (user && parseFloat(user.balance) < calculatedAmount)
              }
            >
              {createOrderMutation.isPending ? "Placing Order..." : "Place Order"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}