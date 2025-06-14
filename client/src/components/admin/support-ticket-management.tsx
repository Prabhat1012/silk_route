import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { getQueryFn, apiRequest } from "@/lib/queryClient";
import { formatDate } from "@/lib/utils";
import { MessageCircle, Clock, CheckCircle, AlertCircle, Eye, User, Calendar, Hash } from "lucide-react";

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

interface TicketDetail {
  ticket: SupportTicket;
  messages: TicketMessage[];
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
      toast({ title: "Message added successfully" });
      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: [`/api/support/tickets/${ticket.id}`] });
    },
    onError: () => {
      toast({ title: "Failed to add message", variant: "destructive" });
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

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Ticket #{ticket.id} - {ticket.subject}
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
                    {ticket.priority.toUpperCase()}
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <Badge className={getStatusColor(ticket.status)}>
                    <div className="flex items-center gap-1">
                      {getStatusIcon(ticket.status)}
                      {ticket.status.replace('_', ' ').toUpperCase()}
                    </div>
                  </Badge>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Created</label>
                  <p className="text-sm">{formatDate(ticket.createdAt)}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Description</label>
                <p className="text-sm mt-1 p-3 bg-gray-50 rounded-lg">{ticket.description}</p>
              </div>

              {ticket.orderId && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Related Order</label>
                  <p className="text-sm mt-1">Order #{ticket.orderId}</p>
                </div>
              )}

              {ticket.screenshots && ticket.screenshots.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Screenshots</label>
                  <p className="text-sm text-gray-600">{ticket.screenshots.length} screenshot(s) attached</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Messages */}
          {ticketDetail && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Conversation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-64 overflow-y-auto">
                  {ticketDetail.messages.map((message: TicketMessage) => (
                    <div
                      key={message.id}
                      className={`p-3 rounded-lg ${
                        message.isAdmin
                          ? 'bg-blue-50 border-l-4 border-blue-500 ml-8'
                          : 'bg-gray-50 border-l-4 border-gray-300 mr-8'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <User className="h-4 w-4" />
                        <span className="font-medium">
                          {message.isAdmin ? 'Admin' : 'Customer'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm">{message.message}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-3">
                  <Textarea
                    placeholder="Type your response..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="min-h-[80px]"
                  />
                  <Button
                    onClick={handleAddMessage}
                    disabled={!newMessage.trim() || addMessageMutation.isPending}
                    className="w-full"
                  >
                    {addMessageMutation.isPending ? "Sending..." : "Send Response"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Admin Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Admin Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Update Status
                  </label>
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
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Admin Notes
                  </label>
                  <Textarea
                    placeholder="Internal notes..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="min-h-[80px]"
                  />
                </div>
              </div>
              
              <Button
                onClick={handleStatusUpdate}
                disabled={updateStatusMutation.isPending}
                className="w-full"
              >
                {updateStatusMutation.isPending ? "Updating..." : "Update Ticket"}
              </Button>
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

  const filteredTickets = tickets?.filter((ticket: SupportTicket) => 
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
            <MessageCircle className="h-5 w-5" />
            Support Ticket Management
          </CardTitle>
          <CardDescription>
            Manage and respond to customer support tickets
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by status" />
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
            <div className="text-sm text-gray-500 sm:self-center">
              Total: {filteredTickets.length} ticket(s)
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No support tickets found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((ticket: SupportTicket) => (
                <div
                  key={ticket.id}
                  className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Badge className={getCategoryColor(ticket.category)}>
                        {ticket.category.charAt(0).toUpperCase() + ticket.category.slice(1)}
                      </Badge>
                      <Badge 
                        variant="outline" 
                        className={getStatusColor(ticket.status)}
                      >
                        <div className="flex items-center gap-1">
                          {getStatusIcon(ticket.status)}
                          {ticket.status.replace('_', ' ').toUpperCase()}
                        </div>
                      </Badge>
                      {ticket.priority !== 'medium' && (
                        <Badge className={getPriorityColor(ticket.priority)}>
                          {ticket.priority.toUpperCase()}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      Ticket #{ticket.id}
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-2">
                    {ticket.subject}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                    {ticket.description}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        User ID: {ticket.userId}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(ticket.createdAt)}
                      </div>
                      {ticket.orderId && (
                        <div className="flex items-center gap-1">
                          <Hash className="h-4 w-4" />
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
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedTicket && (
        <TicketDetailDialog
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}