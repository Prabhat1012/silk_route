import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  Eye, 
  User, 
  Calendar, 
  Hash,
  Send,
  FileText,
  ShieldCheck,
  Filter
} from "lucide-react";

interface SupportTicket {
  id: number;
  userId: number;
  category: string;
  subject: string;
  description: string;
  orderId?: number;
  priority: string;
  status: string;
  screenshots?: string[];
  adminNotes?: string;
  assignedAdminId?: number;
  createdAt: string;
  updatedAt: string;
}

interface TicketMessage {
  id: number;
  ticketId: number;
  userId: number;
  message: string;
  isAdmin: boolean;
  attachments?: string[];
  createdAt: string;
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

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return 'bg-red-100 text-red-800';
    case 'high':
      return 'bg-orange-100 text-orange-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'low':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

function TicketDetailDialog({ ticket, onClose }: { ticket: SupportTicket; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newMessage, setNewMessage] = useState("");
  const [adminNotes, setAdminNotes] = useState(ticket.adminNotes || "");
  const [selectedStatus, setSelectedStatus] = useState(ticket.status);

  const { data: ticketDetail } = useQuery({
    queryKey: [`/api/support/tickets/${ticket.id}`],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async (data: { status: string; adminNotes?: string }) => {
      return apiRequest(`/api/admin/support/tickets/${ticket.id}/status`, "PATCH", data);
    },
    onSuccess: () => {
      toast({ title: "Ticket status updated successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      queryClient.invalidateQueries({ queryKey: [`/api/support/tickets/${ticket.id}`] });
    },
    onError: () => {
      toast({ title: "Failed to update ticket status", variant: "destructive" });
    },
  });

  const addMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      return apiRequest(`/api/support/tickets/${ticket.id}/messages`, "POST", { message });
    },
    onSuccess: () => {
      toast({ title: "Message sent successfully" });
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: [`/api/support/tickets/${ticket.id}`] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
    },
    onError: () => {
      toast({ title: "Failed to send message", variant: "destructive" });
    },
  });

  const handleStatusUpdate = () => {
    updateStatusMutation.mutate({
      status: selectedStatus,
      adminNotes: adminNotes,
    });
  };

  const handleAddMessage = () => {
    if (newMessage.trim()) {
      addMessageMutation.mutate(newMessage);
    }
  };

  const { ticket: fullTicket, messages } = (ticketDetail as any) || { ticket: ticket, messages: [] };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Hash className="h-5 w-5" />
            Ticket #{ticket.id}: {ticket.subject}
          </DialogTitle>
          <DialogDescription>
            Manage and respond to support ticket
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Ticket Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ticket Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Category</label>
                  <Badge className={getCategoryColor(ticket.category)}>
                    {ticket.category.charAt(0).toUpperCase() + ticket.category.slice(1)}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Priority</label>
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <Badge className={getStatusColor(ticket.status)}>
                    {getStatusIcon(ticket.status)}
                    {ticket.status.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Created</label>
                  <p className="text-sm">{formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-500">Description</label>
                <p className="text-sm mt-1 whitespace-pre-wrap">{ticket.description}</p>
              </div>

              {ticket.orderId && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Related Order</label>
                  <p className="text-sm mt-1">Order #{ticket.orderId}</p>
                </div>
              )}

              {fullTicket?.screenshots && fullTicket.screenshots.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Screenshots</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                    {fullTicket.screenshots.map((screenshot: string, index: number) => (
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
            </CardContent>
          </Card>

          {/* Admin Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Admin Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Update Status</label>
                  <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="waiting_user">Waiting for User</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button onClick={handleStatusUpdate} disabled={updateStatusMutation.isPending}>
                    {updateStatusMutation.isPending ? "Updating..." : "Update Status"}
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Admin Notes (Internal)</label>
                <Textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add internal notes about this ticket..."
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Conversation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Conversation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64 w-full pr-4">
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
                            {message.isAdmin ? 'Admin' : 'Customer'} • {' '}
                            {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>

              <Separator className="my-4" />

              {/* Add Message */}
              {selectedStatus !== 'closed' && (
                <div className="space-y-4">
                  <Textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your response to the customer..."
                    className="resize-none"
                    rows={3}
                  />
                  <div className="flex justify-end">
                    <Button
                      onClick={handleAddMessage}
                      disabled={!newMessage.trim() || addMessageMutation.isPending}
                      className="flex items-center gap-2"
                    >
                      <Send className="h-4 w-4" />
                      {addMessageMutation.isPending ? "Sending..." : "Send Message"}
                    </Button>
                  </div>
                </div>
              )}

              {selectedStatus === 'closed' && (
                <div className="text-center text-muted-foreground py-4 bg-gray-50 rounded-lg">
                  This ticket has been closed. No new messages can be added.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function SupportTicketManagement() {
  const { toast } = useToast();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['/api/admin/support/tickets'],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  const filteredTickets = (tickets as any[])?.filter((ticket: SupportTicket) => 
    statusFilter === "all" || ticket.status === statusFilter
  ) || [];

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

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-6 w-6" />
            Support Ticket Management
          </CardTitle>
          <CardDescription>
            Manage and respond to customer support tickets
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filter by status:</span>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tickets</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="waiting_user">Waiting for User</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tickets List */}
          <div className="space-y-4">
            {filteredTickets.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 mb-2">No support tickets found</p>
                <p className="text-sm text-gray-400">
                  {statusFilter === "all" ? "No tickets have been created yet" : `No ${statusFilter.replace('_', ' ')} tickets`}
                </p>
              </div>
            ) : (
              filteredTickets.map((ticket: SupportTicket) => (
                <div
                  key={ticket.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Badge className={getCategoryColor(ticket.category)}>
                        {ticket.category}
                      </Badge>
                      <Badge className={getPriorityColor(ticket.priority)}>
                        {ticket.priority}
                      </Badge>
                      <Badge className={getStatusColor(ticket.status)}>
                        {getStatusIcon(ticket.status)}
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-500">
                      #{ticket.id}
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-2">
                    {ticket.subject}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {ticket.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDistanceToNow(new Date(ticket.createdAt), { addSuffix: true })}
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        User #{ticket.userId}
                      </div>
                      {ticket.orderId && (
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          Order #{ticket.orderId}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Manage
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Ticket Detail Dialog */}
      {selectedTicket && (
        <TicketDetailDialog
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}