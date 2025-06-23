import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { 
  MessageCircle, 
  Eye, 
  Search,
  RefreshCw,
  Clock,
  User,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';

interface SupportTicket {
  id: number;
  userId: number;
  category: string;
  subject: string;
  description: string;
  orderId?: number;
  priority: string;
  status: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    email: string;
    firstName?: string;
    lastName?: string;
  };
}

export default function EnhancedSupportTickets() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const itemsPerPage = 10;

  const { data: tickets = [], isLoading } = useQuery({
    queryKey: ['/api/admin/support/tickets'],
    refetchInterval: 15000,
  });

  const updateTicketMutation = useMutation({
    mutationFn: async ({ id, status, notes }: { id: number; status: string; notes?: string }) => {
      return apiRequest('PATCH', `/api/admin/support/tickets/${id}`, {
        status,
        adminNotes: notes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/support/tickets'] });
      toast({ title: "Ticket updated successfully" });
      setSelectedTicket(null);
      setAdminNotes('');
    },
    onError: () => {
      toast({ title: "Failed to update ticket", variant: "destructive" });
    }
  });

  const filteredTickets = (tickets as SupportTicket[]).filter((ticket: SupportTicket) => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${ticket.user?.firstName} ${ticket.user?.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || ticket.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedTickets = filteredTickets.slice(startIndex, endIndex);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'waiting_user': return 'bg-purple-100 text-purple-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'urgent': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <Clock className="w-4 h-4" />;
      case 'in_progress': return <RefreshCw className="w-4 h-4" />;
      case 'waiting_user': return <User className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'closed': return <XCircle className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardContent className="p-6">
          <div className="animate-pulse text-white">Loading support tickets...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Support Tickets Management
        </CardTitle>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search tickets by subject, user, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-700 border-gray-600 text-white"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="flex-1 sm:w-40 bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="waiting_user">Waiting User</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="flex-1 sm:w-40 bg-gray-700 border-gray-600 text-white">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Mobile Cards View */}
        <div className="block sm:hidden space-y-4">
          {paginatedTickets.map((ticket: SupportTicket) => (
            <Card key={ticket.id} className="bg-gray-700 border-gray-600">
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <div className="text-white font-semibold text-sm">{ticket.subject}</div>
                    <div className="text-gray-400 text-xs">{ticket.user?.email}</div>
                  </div>
                  <div className="flex flex-col gap-1 items-end">
                    <Badge className={getStatusColor(ticket.status)}>
                      {getStatusIcon(ticket.status)}
                      <span className="ml-1 text-xs">{ticket.status}</span>
                    </Badge>
                    <Badge className={getPriorityColor(ticket.priority)}>
                      <span className="text-xs">{ticket.priority}</span>
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Category:</span>
                    <span className="text-white">{ticket.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Date:</span>
                    <span className="text-white">{formatDate(ticket.createdAt)}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <Button
                    size="sm"
                    onClick={() => setSelectedTicket(ticket)}
                    className="w-full"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-gray-300">ID</TableHead>
                <TableHead className="text-gray-300">User</TableHead>
                <TableHead className="text-gray-300">Subject</TableHead>
                <TableHead className="text-gray-300">Category</TableHead>
                <TableHead className="text-gray-300">Priority</TableHead>
                <TableHead className="text-gray-300">Status</TableHead>
                <TableHead className="text-gray-300">Date</TableHead>
                <TableHead className="text-gray-300">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedTickets.map((ticket: SupportTicket) => (
                <TableRow key={ticket.id} className="border-gray-700">
                  <TableCell className="text-white font-mono">#{ticket.id}</TableCell>
                  <TableCell className="text-gray-300">
                    <div>
                      <div>{ticket.user?.firstName} {ticket.user?.lastName}</div>
                      <div className="text-xs text-gray-500">{ticket.user?.email}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-white max-w-xs truncate">{ticket.subject}</TableCell>
                  <TableCell className="text-gray-300">{ticket.category}</TableCell>
                  <TableCell>
                    <Badge className={getPriorityColor(ticket.priority)}>
                      {ticket.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(ticket.status)}>
                      {getStatusIcon(ticket.status)}
                      <span className="ml-1">{ticket.status}</span>
                    </Badge>
                  </TableCell>
                  <TableCell className="text-gray-300">{formatDate(ticket.createdAt)}</TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => setSelectedTicket(ticket)}
                      variant="outline"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 px-2 gap-4">
            <div className="text-sm text-gray-400">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredTickets.length)} of {filteredTickets.length} tickets
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              >
                Previous
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let page;
                  if (totalPages <= 5) {
                    page = i + 1;
                  } else if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    page = totalPages - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }
                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className={currentPage === page 
                        ? "bg-blue-600 text-white" 
                        : "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                      }
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>

      {/* Ticket Details Dialog */}
      {selectedTicket && (
        <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
          <DialogContent className="bg-gray-800 border-gray-700 max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-white">Support Ticket #{selectedTicket.id}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">User:</span>
                  <div className="text-white">{selectedTicket.user?.firstName} {selectedTicket.user?.lastName}</div>
                  <div className="text-gray-400">{selectedTicket.user?.email}</div>
                </div>
                <div>
                  <span className="text-gray-400">Category:</span>
                  <div className="text-white">{selectedTicket.category}</div>
                </div>
                <div>
                  <span className="text-gray-400">Priority:</span>
                  <Badge className={getPriorityColor(selectedTicket.priority)}>
                    {selectedTicket.priority}
                  </Badge>
                </div>
                <div>
                  <span className="text-gray-400">Status:</span>
                  <Badge className={getStatusColor(selectedTicket.status)}>
                    {getStatusIcon(selectedTicket.status)}
                    <span className="ml-1">{selectedTicket.status}</span>
                  </Badge>
                </div>
                <div>
                  <span className="text-gray-400">Created:</span>
                  <div className="text-white">{formatDate(selectedTicket.createdAt)}</div>
                </div>
                {selectedTicket.orderId && (
                  <div>
                    <span className="text-gray-400">Order ID:</span>
                    <div className="text-white">#{selectedTicket.orderId}</div>
                  </div>
                )}
              </div>
              
              <div>
                <span className="text-gray-400">Subject:</span>
                <div className="text-white font-semibold">{selectedTicket.subject}</div>
              </div>
              
              <div>
                <span className="text-gray-400">Description:</span>
                <div className="text-white bg-gray-700 p-3 rounded mt-1">
                  {selectedTicket.description}
                </div>
              </div>
              
              {selectedTicket.adminNotes && (
                <div>
                  <span className="text-gray-400">Admin Notes:</span>
                  <div className="text-white bg-gray-700 p-3 rounded mt-1">
                    {selectedTicket.adminNotes}
                  </div>
                </div>
              )}
              
              <div>
                <Label htmlFor="adminNotes" className="text-gray-300">Update Admin Notes</Label>
                <Textarea
                  id="adminNotes"
                  placeholder="Add notes for this ticket..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="bg-gray-700 border-gray-600 text-white"
                />
              </div>
              
              <div>
                <Label className="text-gray-300">Update Status</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Button
                    size="sm"
                    onClick={() => updateTicketMutation.mutate({ id: selectedTicket.id, status: 'in_progress', notes: adminNotes })}
                    disabled={updateTicketMutation.isPending}
                    className="bg-yellow-600 hover:bg-yellow-700"
                  >
                    Mark In Progress
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateTicketMutation.mutate({ id: selectedTicket.id, status: 'waiting_user', notes: adminNotes })}
                    disabled={updateTicketMutation.isPending}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    Waiting User
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateTicketMutation.mutate({ id: selectedTicket.id, status: 'resolved', notes: adminNotes })}
                    disabled={updateTicketMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Mark Resolved
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateTicketMutation.mutate({ id: selectedTicket.id, status: 'closed', notes: adminNotes })}
                    disabled={updateTicketMutation.isPending}
                    variant="outline"
                  >
                    Close Ticket
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}