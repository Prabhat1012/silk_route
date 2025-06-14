import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  User, 
  Calendar, 
  Hash,
  Send,
  FileText,
  ShieldCheck
} from "lucide-react";

const messageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty"),
});

type MessageFormData = z.infer<typeof messageSchema>;

interface SupportTicketDetailProps {
  ticketId: number;
  onClose?: () => void;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'open':
      return <AlertCircle className="h-4 w-4" />;
    case 'in_progress':
      return <Clock className="h-4 w-4" />;
    case 'waiting_user':
      return <MessageCircle className="h-4 w-4" />;
    case 'resolved':
    case 'closed':
      return <CheckCircle className="h-4 w-4" />;
    default:
      return <MessageCircle className="h-4 w-4" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'open':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'waiting_user':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'resolved':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'closed':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'refill':
      return 'bg-orange-100 text-orange-800';
    case 'refund':
      return 'bg-purple-100 text-purple-800';
    case 'payment':
      return 'bg-blue-100 text-blue-800';
    case 'technical':
      return 'bg-red-100 text-red-800';
    case 'other':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function SupportTicketDetail({ ticketId, onClose }: SupportTicketDetailProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      message: "",
    },
  });

  const { data: ticketDetail, isLoading } = useQuery({
    queryKey: [`/api/support/tickets/${ticketId}`],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const addMessageMutation = useMutation({
    mutationFn: async (data: MessageFormData) => {
      return apiRequest(`/api/support/tickets/${ticketId}/messages`, 'POST', data);
    },
    onSuccess: () => {
      toast({ title: "Message sent successfully" });
      form.reset();
      queryClient.invalidateQueries({ queryKey: [`/api/support/tickets/${ticketId}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/support/tickets'] });
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  const onSubmit = async (data: MessageFormData) => {
    setIsSubmitting(true);
    try {
      await addMessageMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!ticketDetail) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            Ticket not found
          </div>
        </CardContent>
      </Card>
    );
  }

  const { ticket, messages } = ticketDetail as any || { ticket: null, messages: [] };

  return (
    <div className="space-y-6">
      {/* Ticket Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="flex items-center gap-2">
                <Hash className="h-5 w-5" />
                Ticket #{ticket.id}: {ticket.subject}
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Created {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                </div>
                {ticket.orderId && (
                  <div className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    Order #{ticket.orderId}
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={getCategoryColor(ticket.category)}>
                {ticket.category}
              </Badge>
              <Badge className={getStatusColor(ticket.status)}>
                {getStatusIcon(ticket.status)}
                {ticket.status.replace('_', ' ')}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Description</h4>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>
            
            {ticket.screenshots && ticket.screenshots.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Screenshots</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {ticket.screenshots.map((screenshot: string, index: number) => (
                    <img
                      key={index}
                      src={screenshot}
                      alt={`Screenshot ${index + 1}`}
                      className="rounded border max-h-32 object-cover cursor-pointer hover:opacity-80"
                      onClick={() => window.open(screenshot, '_blank')}
                    />
                  ))}
                </div>
              </div>
            )}

            {ticket.adminNotes && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  Admin Notes
                </h4>
                <p className="text-sm whitespace-pre-wrap">
                  {ticket.adminNotes}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Messages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Conversation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full pr-4">
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">
                  No messages yet. Start the conversation below.
                </div>
              ) : (
                messages.map((message: any) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      message.isAdmin ? 'flex-row' : 'flex-row-reverse'
                    }`}
                  >
                    <div className={`
                      flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                      ${message.isAdmin 
                        ? 'bg-blue-100 text-blue-600' 
                        : 'bg-gray-100 text-gray-600'
                      }
                    `}>
                      {message.isAdmin ? (
                        <ShieldCheck className="h-4 w-4" />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </div>
                    
                    <div className={`
                      flex-1 max-w-[70%] space-y-1
                      ${message.isAdmin ? 'text-left' : 'text-right'}
                    `}>
                      <div className={`
                        inline-block px-4 py-2 rounded-lg text-sm
                        ${message.isAdmin 
                          ? 'bg-blue-100 text-blue-900' 
                          : 'bg-gray-100 text-gray-900'
                        }
                      `}>
                        <p className="whitespace-pre-wrap">{message.message}</p>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {message.isAdmin ? 'Admin' : 'You'} • {' '}
                        {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>

          <Separator className="my-4" />

          {/* Message Form */}
          {ticket.status !== 'closed' && (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          placeholder="Type your message here..."
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={isSubmitting || addMessageMutation.isPending}
                    className="flex items-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    {isSubmitting ? "Sending..." : "Send Message"}
                  </Button>
                </div>
              </form>
            </Form>
          )}

          {ticket.status === 'closed' && (
            <div className="text-center text-muted-foreground py-4 bg-gray-50 rounded-lg">
              This ticket has been closed. No new messages can be added.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}