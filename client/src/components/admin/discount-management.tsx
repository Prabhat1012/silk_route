import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit, Trash2, Percent, Calendar, Users, Clock, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { ServiceDiscount, InsertServiceDiscount, Service } from "@shared/schema";

const discountFormSchema = z.object({
  serviceId: z.number().nullable().optional(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  discountType: z.enum(["quantity", "promotional"]),
  discountPercentage: z.string().min(1, "Discount percentage is required"),
  minQuantity: z.number().min(0).optional(),
  maxQuantity: z.number().min(0).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  isActive: z.boolean().default(true),
  priority: z.number().min(1).max(10).default(1),
}).refine((data) => {
  if (data.discountType === "quantity") {
    return data.minQuantity !== undefined;
  }
  if (data.discountType === "promotional") {
    return data.startDate && data.endDate;
  }
  return true;
}, {
  message: "Quantity discounts need min quantity, promotional discounts need start and end dates",
  path: ["discountType"],
});

type DiscountFormData = z.infer<typeof discountFormSchema>;

export function DiscountManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<ServiceDiscount | null>(null);
  const [filterType, setFilterType] = useState<"all" | "quantity" | "promotional">("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: discounts = [], isLoading } = useQuery<ServiceDiscount[]>({
    queryKey: ["/api/service-discounts"],
  });

  const { data: services = [] } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  const createMutation = useMutation({
    mutationFn: (data: InsertServiceDiscount) => apiRequest("POST", "/api/service-discounts", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-discounts"] });
      setIsDialogOpen(false);
      toast({ title: "Success", description: "Discount created successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to create discount", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<InsertServiceDiscount> }) => 
      apiRequest("PUT", `/api/service-discounts/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-discounts"] });
      setIsDialogOpen(false);
      setEditingDiscount(null);
      toast({ title: "Success", description: "Discount updated successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update discount", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/service-discounts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-discounts"] });
      toast({ title: "Success", description: "Discount deleted successfully" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete discount", variant: "destructive" });
    },
  });

  const form = useForm<DiscountFormData>({
    resolver: zodResolver(discountFormSchema),
    defaultValues: {
      title: "",
      description: "",
      discountType: "quantity",
      discountPercentage: "",
      isActive: true,
      priority: 1,
    },
  });

  useEffect(() => {
    if (editingDiscount) {
      form.reset({
        serviceId: editingDiscount.serviceId,
        title: editingDiscount.title,
        description: editingDiscount.description || "",
        discountType: editingDiscount.discountType as "quantity" | "promotional",
        discountPercentage: editingDiscount.discountPercentage.toString(),
        minQuantity: editingDiscount.minQuantity || undefined,
        maxQuantity: editingDiscount.maxQuantity || undefined,
        startDate: editingDiscount.startDate ? new Date(editingDiscount.startDate).toISOString().split('T')[0] : "",
        endDate: editingDiscount.endDate ? new Date(editingDiscount.endDate).toISOString().split('T')[0] : "",
        isActive: editingDiscount.isActive !== null ? editingDiscount.isActive : true,
        priority: editingDiscount.priority !== null ? editingDiscount.priority : 1,
      });
    } else {
      form.reset({
        title: "",
        description: "",
        discountType: "quantity",
        discountPercentage: "",
        isActive: true,
        priority: 1,
      });
    }
  }, [editingDiscount, form]);

  const onSubmit = (data: DiscountFormData) => {
    const submitData: InsertServiceDiscount = {
      serviceId: data.serviceId || null,
      title: data.title,
      description: data.description || null,
      discountType: data.discountType,
      discountPercentage: data.discountPercentage,
      minQuantity: data.minQuantity || null,
      maxQuantity: data.maxQuantity || null,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      isActive: data.isActive,
      priority: data.priority,
    };

    if (editingDiscount) {
      updateMutation.mutate({ id: editingDiscount.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (discount: ServiceDiscount) => {
    setEditingDiscount(discount);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this discount?")) {
      deleteMutation.mutate(id);
    }
  };

  const filteredDiscounts = discounts.filter((discount: ServiceDiscount) => {
    if (filterType === "all") return true;
    return discount.discountType === filterType;
  });

  const getDiscountStatus = (discount: ServiceDiscount) => {
    if (!discount.isActive) return { status: "inactive", color: "bg-gray-500" };
    
    if (discount.discountType === "promotional") {
      const now = new Date();
      const start = discount.startDate ? new Date(discount.startDate) : null;
      const end = discount.endDate ? new Date(discount.endDate) : null;
      
      if (start && now < start) return { status: "upcoming", color: "bg-blue-500" };
      if (end && now > end) return { status: "expired", color: "bg-red-500" };
      return { status: "active", color: "bg-green-500" };
    }
    
    return { status: "active", color: "bg-green-500" };
  };

  const getServiceName = (serviceId: number | null) => {
    if (!serviceId) return "All Services";
    const service = services.find((s: Service) => s.id === serviceId);
    return service ? service.name : "Unknown Service";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Discount Management</h2>
          <p className="text-gray-600">Manage quantity-based and promotional discounts</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingDiscount(null)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Discount
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingDiscount ? "Edit Discount" : "Create New Discount"}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Bulk Discount, Diwali Special" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="discountType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Discount Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="quantity">Quantity-Based</SelectItem>
                            <SelectItem value="promotional">Time-Limited Promotion</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="serviceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Apply To Service</FormLabel>
                      <Select onValueChange={(value) => field.onChange(value === "all" ? null : parseInt(value))} value={field.value?.toString() || "all"}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select service" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="all">All Services</SelectItem>
                          {services.map((service: Service) => (
                            <SelectItem key={service.id} value={service.id.toString()}>
                              {service.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Additional details about the discount" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="discountPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Discount Percentage</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="10" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority (1-10)</FormLabel>
                        <FormControl>
                          <Input type="number" min="1" max="10" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel>Active</FormLabel>
                        </div>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                {form.watch("discountType") === "quantity" && (
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="minQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Minimum Quantity</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="1000" {...field} onChange={(e) => field.onChange(parseInt(e.target.value))} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxQuantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maximum Quantity (Optional)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="10000" {...field} onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                {form.watch("discountType") === "promotional" && (
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                    {editingDiscount ? "Update" : "Create"} Discount
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex space-x-2">
        <Button 
          variant={filterType === "all" ? "default" : "outline"} 
          onClick={() => setFilterType("all")}
        >
          All Discounts
        </Button>
        <Button 
          variant={filterType === "quantity" ? "default" : "outline"} 
          onClick={() => setFilterType("quantity")}
        >
          <Users className="mr-2 h-4 w-4" />
          Quantity-Based
        </Button>
        <Button 
          variant={filterType === "promotional" ? "default" : "outline"} 
          onClick={() => setFilterType("promotional")}
        >
          <Calendar className="mr-2 h-4 w-4" />
          Promotional
        </Button>
      </div>

      <div className="grid gap-4">
        {filteredDiscounts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No discounts found</h3>
              <p className="text-gray-600">Create your first discount to get started.</p>
            </CardContent>
          </Card>
        ) : (
          filteredDiscounts.map((discount: ServiceDiscount) => {
            const status = getDiscountStatus(discount);
            return (
              <Card key={discount.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${status.color}`} />
                      <div>
                        <CardTitle className="text-lg">{discount.title}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">
                          {getServiceName(discount.serviceId)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={discount.discountType === "quantity" ? "default" : "secondary"}>
                        {discount.discountType === "quantity" ? (
                          <><Users className="mr-1 h-3 w-3" /> Quantity</>
                        ) : (
                          <><Calendar className="mr-1 h-3 w-3" /> Promotional</>
                        )}
                      </Badge>
                      <Badge variant="outline">
                        <Percent className="mr-1 h-3 w-3" />
                        {discount.discountPercentage}% OFF
                      </Badge>
                      <Badge variant="outline">
                        Priority {discount.priority}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-2">Details</h4>
                      {discount.discountType === "quantity" ? (
                        <div className="text-sm text-gray-600">
                          <p>Min Quantity: {discount.minQuantity?.toLocaleString() || "None"}</p>
                          <p>Max Quantity: {discount.maxQuantity?.toLocaleString() || "No limit"}</p>
                        </div>
                      ) : (
                        <div className="text-sm text-gray-600">
                          <p>Start: {discount.startDate ? new Date(discount.startDate).toLocaleDateString() : "Not set"}</p>
                          <p>End: {discount.endDate ? new Date(discount.endDate).toLocaleDateString() : "Not set"}</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-2">Status</h4>
                      <Badge variant="outline" className="capitalize">
                        <Clock className="mr-1 h-3 w-3" />
                        {status.status}
                      </Badge>
                    </div>
                  </div>
                  
                  {discount.description && (
                    <p className="text-sm text-gray-600 mb-4">{discount.description}</p>
                  )}
                  
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleEdit(discount)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(discount.id)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}