import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { MessageCircle, Upload, X, Info } from "lucide-react";

const supportTicketSchema = z.object({
  category: z.string().min(1, "Please select a category"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  orderId: z.string().optional(),
  screenshots: z.array(z.string()).optional(),
});

type SupportTicketFormData = z.infer<typeof supportTicketSchema>;

const TICKET_CATEGORIES = [
  { value: "refill", label: "Refill Issues", description: "Service not delivered or incomplete" },
  { value: "refund", label: "Refund Request", description: "Request money back for unsatisfactory service" },
  { value: "payment", label: "Payment Issues", description: "Problems with payments or billing" },
  { value: "technical", label: "Technical Problems", description: "Website or service technical issues" },
  { value: "other", label: "Other", description: "General questions or other concerns" },
];

export default function SupportTicketForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  // Fetch user's recent orders to help with Order ID selection
  const { data: orders = [] } = useQuery({
    queryKey: ['/api/orders'],
  });

  const form = useForm<SupportTicketFormData>({
    resolver: zodResolver(supportTicketSchema),
    defaultValues: {
      category: "",
      subject: "",
      description: "",
      orderId: "",
      screenshots: [],
    },
  });

  const createTicketMutation = useMutation({
    mutationFn: async (data: SupportTicketFormData) => {
      return apiRequest("POST", "/api/support/tickets", data);
    },
    onSuccess: () => {
      toast({
        title: "Support ticket created successfully",
        description: "We'll respond to your ticket as soon as possible.",
      });
      form.reset();
      setUploadedFiles([]);
      queryClient.invalidateQueries({ queryKey: ['/api/support/tickets'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create support ticket",
        description: error.message || "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    // For now, we'll simulate file upload by storing base64 data
    // In production, you'd upload to a file storage service
    Array.from(files).forEach(file => {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File too large",
          description: `${file.name} exceeds 5MB limit`,
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setUploadedFiles(prev => [...prev, base64]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: SupportTicketFormData) => {
    const ticketData: any = {
      category: data.category,
      subject: data.subject,
      description: data.description,
      screenshots: uploadedFiles,
    };
    
    if (data.orderId) {
      ticketData.orderId = parseInt(data.orderId);
    }
    
    createTicketMutation.mutate(ticketData);
  };

  return (
    <Card className="max-w-2xl mx-auto rounded-xl md:rounded-2xl shadow-2xl border-0">
      <CardHeader className="p-3 md:p-6">
        <CardTitle className="flex items-center gap-2 text-base md:text-xl">
          <MessageCircle className="w-4 h-4 md:w-5 md:h-5" />
          Create Support Ticket
        </CardTitle>
        <CardDescription className="text-xs md:text-sm text-gray-600">
          Need help? Submit a support ticket and our team will assist you promptly.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-3 md:p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 md:space-y-6">
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Problem Category *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3">
                        <SelectValue placeholder="Select the type of issue" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="max-h-[200px] md:max-h-[300px]">
                      {TICKET_CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value} className="py-2 md:py-3">
                          <div className="flex flex-col">
                            <span className="font-medium text-xs md:text-sm">{category.label}</span>
                            <span className="text-[10px] md:text-xs text-muted-foreground">{category.description}</span>
                          </div>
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
              name="orderId"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Order ID (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3"
                      placeholder="Enter order ID if this relates to a specific order" 
                      {...field} 
                    />
                  </FormControl>
                  {(orders as any[]).length > 0 && (
                    <div className="mt-2 p-2 md:p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2">
                        <Info className="w-3 h-3 md:w-4 md:h-4 text-blue-500" />
                        <span className="text-xs md:text-sm font-medium text-blue-700">Your Recent Orders:</span>
                      </div>
                      <div className="space-y-1">
                        {(orders as any[]).slice(0, 5).map((order: any) => (
                          <div key={order.id} className="text-[10px] md:text-xs text-blue-600">
                            Order #{order.id} - {order.service?.name || 'Service'} - {order.status}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Subject *</FormLabel>
                  <FormControl>
                    <Input 
                      className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3"
                      placeholder="Brief description of your issue" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="space-y-1 md:space-y-2">
                  <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Description *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Please provide detailed information about your issue. Include steps to reproduce if it's a technical problem."
                      className="min-h-[100px] md:min-h-[120px] text-xs md:text-sm rounded-lg md:rounded-xl px-2 md:px-3 py-2 md:py-3"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2 md:space-y-4">
              <FormLabel className="text-xs md:text-sm font-medium text-gray-600">Screenshots (Optional)</FormLabel>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-3 md:p-6">
                <div className="text-center">
                  <Upload className="mx-auto w-8 h-8 md:w-12 md:h-12 text-muted-foreground/50" />
                  <div className="mt-2 md:mt-4">
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer rounded-md bg-primary px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      Upload Screenshots
                      <input
                        id="file-upload"
                        type="file"
                        multiple
                        accept="image/*"
                        className="sr-only"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </div>
                  <p className="mt-1 md:mt-2 text-[10px] md:text-xs text-muted-foreground">
                    PNG, JPG, GIF up to 5MB each
                  </p>
                </div>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Uploaded Files:</p>
                  <div className="flex flex-wrap gap-2">
                    {uploadedFiles.map((file, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="flex items-center gap-2 pr-1"
                      >
                        Screenshot {index + 1}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-4 w-4 p-0"
                          onClick={() => removeFile(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col md:flex-row justify-end space-y-2 md:space-y-0 md:space-x-4">
              <Button
                type="button"
                variant="outline"
                className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-3 md:px-4 py-2 md:py-3"
                onClick={() => {
                  form.reset();
                  setUploadedFiles([]);
                }}
              >
                Clear Form
              </Button>
              <Button
                type="submit"
                className="h-9 md:h-auto text-xs md:text-sm rounded-lg md:rounded-xl px-3 md:px-4 py-2 md:py-3"
                disabled={createTicketMutation.isPending}
              >
                {createTicketMutation.isPending ? "Creating..." : "Create Ticket"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}