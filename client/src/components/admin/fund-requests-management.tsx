import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency, formatDate } from '@/lib/utils';
import { apiRequest } from '@/lib/queryClient';
import { 
  DollarSign, 
  Check, 
  X, 
  Eye, 
  Clock,
  CheckCircle,
  XCircle,
  Search,
  RefreshCw
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface FundRequest {
  id: number;
  userId: number;
  amount: string;
  referenceNumber: string;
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

export default function FundRequestsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedRequest, setSelectedRequest] = useState<FundRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Fetch fund requests
  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['/api/admin/fund-requests'],
  });

  // Approve fund request mutation
  const approveMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: number; notes: string }) => {
      await apiRequest('PUT', `/api/admin/fund-requests/${id}`, {
        status: 'approved',
        adminNotes: notes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fund-requests'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({ title: "Fund request approved successfully!" });
      setSelectedRequest(null);
      setAdminNotes('');
    },
    onError: () => {
      toast({ title: "Failed to approve fund request", variant: "destructive" });
    }
  });

  // Reject fund request mutation
  const rejectMutation = useMutation({
    mutationFn: async ({ id, notes }: { id: number; notes: string }) => {
      await apiRequest('PUT', `/api/admin/fund-requests/${id}`, {
        status: 'rejected',
        adminNotes: notes
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/fund-requests'] });
      toast({ title: "Fund request rejected" });
      setSelectedRequest(null);
      setAdminNotes('');
    },
    onError: () => {
      toast({ title: "Failed to reject fund request", variant: "destructive" });
    }
  });

  const handleApprove = (request: FundRequest) => {
    setSelectedRequest(request);
    setAdminNotes('');
  };

  const handleReject = (request: FundRequest) => {
    setSelectedRequest(request);
    setAdminNotes('');
  };

  const submitApproval = () => {
    if (!selectedRequest) return;
    approveMutation.mutate({ id: selectedRequest.id, notes: adminNotes });
  };

  const submitRejection = () => {
    if (!selectedRequest) return;
    rejectMutation.mutate({ id: selectedRequest.id, notes: adminNotes });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  const filteredRequests = (requests as FundRequest[]).filter((request: FundRequest) => {
    if (statusFilter === 'all') return true;
    return request.status === statusFilter;
  });

  const pendingCount = (requests as FundRequest[]).filter((r: FundRequest) => r.status === 'pending').length;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center">Loading fund requests...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Fund Requests Management
            </div>
            {pendingCount > 0 && (
              <Badge variant="destructive" className="flex items-center gap-1">
                {pendingCount} Pending
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Filter */}
          <div className="mb-6">
            <Label htmlFor="statusFilter" className="block mb-2">Filter by Status</Label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto rounded-md border border-gray-300 px-3 py-2 bg-white text-sm"
            >
              <option value="all">All Requests</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {/* Requests List */}
          <div className="space-y-4">
            {filteredRequests.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No fund requests found.
              </div>
            ) : (
              filteredRequests.map((request: FundRequest) => (
                <Card key={request.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">
                            {formatCurrency(request.amount)}
                          </h3>
                          <Badge className={`flex items-center gap-1 ${getStatusColor(request.status)}`}>
                            {getStatusIcon(request.status)}
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-4 text-sm text-gray-600">
                          <div>
                            <strong>User:</strong> {request.user?.email || 'Unknown'}
                            {request.user?.firstName && (
                              <span> ({request.user.firstName} {request.user.lastName})</span>
                            )}
                          </div>
                          <div>
                            <strong>UTR/Ref:</strong> {request.referenceNumber}
                          </div>
                          <div>
                            <strong>Date:</strong> {new Date(request.createdAt).toLocaleDateString()} {new Date(request.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                        {request.adminNotes && (
                          <div className="mt-3 p-2 bg-gray-50 rounded text-sm">
                            <strong>Admin Notes:</strong> {request.adminNotes}
                          </div>
                        )}
                      </div>
                      {/* Mobile-friendly action buttons */}
                      <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                        {request.status === 'pending' && (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <Button
                              onClick={() => handleApprove(request)}
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 min-w-[80px]"
                            >
                              <Check className="w-4 h-4 sm:mr-1" />
                              <span className="hidden sm:inline">Approve</span>
                            </Button>
                            <Button
                              onClick={() => handleReject(request)}
                              variant="destructive"
                              size="sm"
                              className="min-w-[80px]"
                            >
                              <X className="w-4 h-4 sm:mr-1" />
                              <span className="hidden sm:inline">Reject</span>
                            </Button>
                          </div>
                        )}
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="min-w-[60px]">
                              <Eye className="w-4 h-4 sm:mr-1" />
                              <span className="hidden sm:inline">View</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Fund Request Details</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Amount</Label>
                                  <div className="font-semibold text-lg">{formatCurrency(request.amount)}</div>
                                </div>
                                <div>
                                  <Label>Status</Label>
                                  <Badge className={`${getStatusColor(request.status)} ml-2`}>
                                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                                  </Badge>
                                </div>
                              </div>
                              <div>
                                <Label>User</Label>
                                <div>{request.user?.email}</div>
                                {request.user?.firstName && (
                                  <div className="text-sm text-gray-600">
                                    {request.user.firstName} {request.user.lastName}
                                  </div>
                                )}
                              </div>
                              <div>
                                <Label>Reference Number</Label>
                                <div className="font-mono text-sm bg-gray-100 p-2 rounded">
                                  {request.referenceNumber}
                                </div>
                              </div>
                              <div>
                                <Label>Created</Label>
                                <div>{new Date(request.createdAt).toLocaleDateString()} at {new Date(request.createdAt).toLocaleTimeString()}</div>
                              </div>
                              {request.adminNotes && (
                                <div>
                                  <Label>Admin Notes</Label>
                                  <div className="bg-gray-50 p-2 rounded text-sm">
                                    {request.adminNotes}
                                  </div>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Approval/Rejection Dialog */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedRequest && (
                <>
                  {approveMutation.variables ? 'Approve' : 'Reject'} Fund Request - {formatCurrency(selectedRequest.amount)}
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>User:</strong> {selectedRequest.user?.email}
                  </div>
                  <div>
                    <strong>Amount:</strong> {formatCurrency(selectedRequest.amount)}
                  </div>
                  <div>
                    <strong>Reference:</strong> {selectedRequest.referenceNumber}
                  </div>
                  <div>
                    <strong>Date:</strong> {formatDate(selectedRequest.createdAt)}
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
                <Textarea
                  id="adminNotes"
                  placeholder="Enter any notes for this decision..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedRequest(null)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={submitApproval}
                  disabled={approveMutation.isPending}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Check className="w-4 h-4 mr-2" />
                  {approveMutation.isPending ? 'Approving...' : 'Approve'}
                </Button>
                <Button
                  onClick={submitRejection}
                  disabled={rejectMutation.isPending}
                  variant="destructive"
                >
                  <X className="w-4 h-4 mr-2" />
                  {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}