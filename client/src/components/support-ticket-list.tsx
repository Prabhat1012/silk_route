import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getQueryFn } from "@/lib/queryClient";
import { formatDistanceToNow, format } from "date-fns";
import { MessageCircle, Clock, CheckCircle, AlertCircle, Eye } from "lucide-react";
import SupportTicketDetail from "./support-ticket-detail";

interface SupportTicket {
  id: number;
  category: string;
  subject: string;
  description: string;
  orderId?: number;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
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

export default function SupportTicketList() {
  const [selectedTicket, setSelectedTicket] = useState<number | null>(null);
  
  const { data: tickets, isLoading } = useQuery({
    queryKey: ['/api/support/tickets'],
    queryFn: getQueryFn({ on401: "throw" }),
  });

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

  if (!tickets || (tickets as any[]).length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Your Support Tickets
          </CardTitle>
          <CardDescription>
            View and track all your support requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No support tickets found</p>
            <p className="text-sm text-gray-400">
              Create a support ticket if you need help with any issues
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Your Support Tickets ({(tickets as any[])?.length || 0})
        </CardTitle>
        <CardDescription>
          View and track all your support requests
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {(tickets as any[])?.map((ticket: SupportTicket) => (
            <div
              key={ticket.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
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
                    <Badge variant="secondary">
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
                <div className="flex items-center gap-4">
                  <span>Created: {format(new Date(ticket.createdAt), 'MMM dd, yyyy')}</span>
                  {ticket.orderId && (
                    <span>Order ID: #{ticket.orderId}</span>
                  )}
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedTicket(ticket.id)}>
                  <Eye className="h-4 w-4 mr-1" />
                  View Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      {/* Ticket Detail Dialog */}
      <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Support Ticket Details</DialogTitle>
          </DialogHeader>
          {selectedTicket && (
            <SupportTicketDetail 
              ticketId={selectedTicket} 
              onClose={() => setSelectedTicket(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}