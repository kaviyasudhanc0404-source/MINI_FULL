import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import AppointmentChat from '@/components/AppointmentChat';
import { 
  Users, 
  ArrowLeft, 
  Search, 
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle,
  Eye,
  MessageSquare,
  Calendar,
  Phone,
  Video,
  Star,
  XCircle,
  UserCheck,
  Mail,
  Send
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DoctorSidebar from '@/components/doctor/DoctorSidebar';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

interface PatientRequest {
  _id: string;
  patient: {
    name: string;
    email: string;
    avatar?: string;
  };
  patientName: string;
  patientEmail: string;
  patientPhone?: string;
  patientAge?: number;
  preferredDate: string;
  preferredTime: string;
  consultationType: 'video' | 'in-person' | 'phone';
  symptoms?: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'declined';
  declineReason?: string;
  referredTo?: string;
  chatMessages?: Array<{
    sender: 'doctor' | 'patient';
    message: string;
    timestamp: Date;
  }>;
  createdAt: string;
}

const PatientRequests: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [patientRequests, setPatientRequests] = useState<PatientRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<PatientRequest | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isChatDialogOpen, setIsChatDialogOpen] = useState(false);
  const [isDeclineDialogOpen, setIsDeclineDialogOpen] = useState(false);
  const [isReferDialogOpen, setIsReferDialogOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [declineReason, setDeclineReason] = useState('');
  const [referTo, setReferTo] = useState('');
  const [appointmentChatOpen, setAppointmentChatOpen] = useState(false);
  const [chatAppointmentId, setChatAppointmentId] = useState<string | null>(null);
  const [chatPatientName, setChatPatientName] = useState<string>('');
  const [unreadCounts, setUnreadCounts] = useState<{ [key: string]: number }>({});

  useEffect(() => {
    fetchRequests();
    fetchUnreadCounts();
    // Poll for unread counts every 5 seconds
    const interval = setInterval(fetchUnreadCounts, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await apiFetch<{ requests: PatientRequest[] }>('/api/appointments/doctor/requests');
      setPatientRequests(response.requests || []);
    } catch (error) {
      toast.error('Failed to fetch patient requests');
      setPatientRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCounts = async () => {
    try {
      const response = await apiFetch<{ unreadCounts: { [key: string]: number } }>('/api/messages/unread-per-appointment');
      setUnreadCounts(response.unreadCounts || {});
    } catch (error) {
      console.error('Failed to fetch unread counts:', error);
    }
  };

  const handleVerifyCompleted = async (requestId: string) => {
    try {
      await apiFetch(`/api/appointments/${requestId}/complete`, { method: 'PUT' });
      toast.success('Appointment marked as completed');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to mark appointment as completed');
    }
  };

  // Calculate stats
  const requestStats = {
    total: patientRequests.length,
    pending: patientRequests.filter(r => r.status === 'pending').length,
    accepted: patientRequests.filter(r => r.status === 'confirmed').length,
    completed: patientRequests.filter(r => r.status === 'completed').length,
    declined: patientRequests.filter(r => r.status === 'declined').length,
  };

  // Filter requests based on active tab
  const getTabRequests = () => {
    if (activeTab === 'pending') {
      return patientRequests.filter(r => r.status === 'pending');
    } else if (activeTab === 'declined') {
      return patientRequests.filter(r => r.status === 'declined');
    }
    return patientRequests;
  };

  // Filter requests
  const filteredRequests = getTabRequests().filter(request => {
    const matchesSearch = request.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.symptoms?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'accepted' && request.status === 'confirmed') ||
                         request.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return { variant: 'secondary' as const, text: 'Pending' };
      case 'confirmed': return { variant: 'default' as const, text: 'Confirmed' };
      case 'completed': return { variant: 'outline' as const, text: 'Completed' };
      case 'declined': return { variant: 'destructive' as const, text: 'Declined' };
      default: return { variant: 'secondary' as const, text: status };
    }
  };

  const getConsultationIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      await apiFetch(`/api/appointments/${requestId}/accept`, { method: 'PUT' });
      toast.success('Appointment confirmed successfully');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to accept appointment');
    }
  };

  const handleDecline = async () => {
    if (!selectedRequest || !declineReason) return;
    try {
      await apiFetch(`/api/appointments/${selectedRequest._id}/decline`, {
        method: 'PUT',
        body: JSON.stringify({ reason: declineReason })
      });
      toast.success('Appointment declined');
      setIsDeclineDialogOpen(false);
      setDeclineReason('');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to decline appointment');
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DoctorSidebar />
      
      <div className="flex-1 ml-64">
        <div className="p-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/doctor/dashboard')}
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </Button>
              <div>
                <h1 className="text-3xl font-bold">Patient Requests</h1>
                <p className="text-muted-foreground">Manage appointment requests</p>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-4 gap-6 mb-8"
          >
            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Requests</p>
                    <p className="text-3xl font-bold text-foreground">{requestStats.total}</p>
                  </div>
                  <Users className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Pending</p>
                    <p className="text-3xl font-bold text-warning">{requestStats.pending}</p>
                  </div>
                  <Clock className="h-8 w-8 text-warning" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Accepted</p>
                    <p className="text-3xl font-bold text-primary">{requestStats.accepted}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Completed</p>
                    <p className="text-3xl font-bold text-success">{requestStats.completed}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Declined</p>
                    <p className="text-3xl font-bold text-destructive">{requestStats.declined}</p>
                  </div>
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs for Pending and Declined */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="pending" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Pending ({requestStats.pending})
                </TabsTrigger>
                <TabsTrigger value="declined" className="flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  Declined ({requestStats.declined})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </motion.div>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <Label htmlFor="search">Search Patients</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder="Search by name or symptoms..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  
                  <div className="md:w-48">
                    <Label>Status Filter</Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="declined">Declined</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Patient Requests List */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <Card className="medical-card">
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No patient requests</h3>
                <p className="text-muted-foreground">New appointment requests will appear here</p>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-4"
            >
              {filteredRequests.map((request) => {
                const statusBadge = getStatusBadge(request.status);
                return (
                  <Card key={request._id} className="medical-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={request.patient?.avatar} />
                            <AvatarFallback>{request.patientName?.charAt(0) || 'P'}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="text-lg font-semibold">{request.patientName}</h3>
                            <p className="text-sm text-muted-foreground">
                              {request.patientAge ? `${request.patientAge} years • ` : ''}
                              {new Date(request.createdAt).toLocaleDateString()}
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant={statusBadge.variant}>{statusBadge.text}</Badge>
                              <Badge variant="outline" className="flex items-center gap-1">
                                {getConsultationIcon(request.consultationType)}
                                {request.consultationType}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <Label className="text-sm font-medium">Appointment Details</Label>
                          <p className="text-sm text-muted-foreground mt-1">
                            <Calendar className="inline h-3 w-3 mr-1" />
                            {request.preferredDate} at {request.preferredTime}
                          </p>
                        </div>

                        {request.symptoms && (
                          <div>
                            <Label className="text-sm font-medium">Symptoms</Label>
                            <p className="text-sm text-muted-foreground mt-1">{request.symptoms}</p>
                          </div>
                        )}

                        {request.notes && (
                          <div>
                            <Label className="text-sm font-medium">Additional Notes</Label>
                            <p className="text-sm text-muted-foreground mt-1">{request.notes}</p>
                          </div>
                        )}

                        {request.declineReason && (
                          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3">
                            <Label className="text-sm font-medium text-destructive">Decline Reason</Label>
                            <p className="text-sm text-muted-foreground mt-1">{request.declineReason}</p>
                          </div>
                        )}

                      </div>

                      {request.status === 'pending' && (
                        <div className="flex items-center gap-2 pt-4 border-t flex-wrap">
                          <Button
                            size="sm"
                            onClick={() => handleAccept(request._id)}
                            className="flex items-center gap-2"
                          >
                            <CheckCircle className="h-4 w-4" />
                            <span>Accept</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedRequest(request);
                              setIsDeclineDialogOpen(true);
                            }}
                            className="flex items-center gap-2"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Decline</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedRequest(request);
                              setIsViewDialogOpen(true);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            <span>View Details</span>
                          </Button>
                        </div>
                      )}
                      
                      {request.status === 'confirmed' && (
                        <div className="flex items-center gap-2 pt-4 border-t flex-wrap">
                          <Button
                            size="sm"
                            variant="medical-outline"
                            onClick={() => {
                              setChatAppointmentId(request._id);
                              setChatPatientName(request.patientName);
                              setAppointmentChatOpen(true);
                            }}
                            className="flex items-center gap-2 relative"
                          >
                            <MessageSquare className="h-4 w-4" />
                            <span>Message</span>
                            {unreadCounts[request._id] > 0 && (
                              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                                {unreadCounts[request._id]}
                              </span>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleVerifyCompleted(request._id)}
                            className="flex items-center gap-2"
                          >
                            <UserCheck className="h-4 w-4" />
                            <span>Verify Completed</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedRequest(request);
                              setIsViewDialogOpen(true);
                            }}
                            className="flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            <span>View Details</span>
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>

      {/* View Details Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Patient Request Details</DialogTitle>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedRequest.patient?.avatar} />
                  <AvatarFallback>{selectedRequest.patientName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedRequest.patientName}</h3>
                  <p className="text-sm text-muted-foreground">{selectedRequest.patientEmail}</p>
                  {selectedRequest.patientPhone && (
                    <p className="text-sm text-muted-foreground">{selectedRequest.patientPhone}</p>
                  )}
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Age</Label>
                  <p className="text-sm">{selectedRequest.patientAge || 'Not provided'}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Consultation Type</Label>
                  <p className="text-sm capitalize">{selectedRequest.consultationType}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Preferred Date</Label>
                  <p className="text-sm">{selectedRequest.preferredDate}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Preferred Time</Label>
                  <p className="text-sm">{selectedRequest.preferredTime}</p>
                </div>
              </div>
              
              {selectedRequest.symptoms && (
                <div>
                  <Label className="text-sm font-medium">Symptoms</Label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedRequest.symptoms}</p>
                </div>
              )}
              
              {selectedRequest.notes && (
                <div>
                  <Label className="text-sm font-medium">Additional Notes</Label>
                  <p className="text-sm text-muted-foreground mt-1">{selectedRequest.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Decline Dialog */}
      <Dialog open={isDeclineDialogOpen} onOpenChange={setIsDeclineDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline Appointment Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="decline-reason">Reason for Declining *</Label>
              <Textarea
                id="decline-reason"
                placeholder="Please provide a reason..."
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeclineDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleDecline} disabled={!declineReason}>
              Decline Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Appointment Chat Dialog */}
      {chatAppointmentId && (
        <AppointmentChat
          isOpen={appointmentChatOpen}
          onClose={() => {
            setAppointmentChatOpen(false);
            setChatAppointmentId(null);
            setChatPatientName('');
            fetchUnreadCounts(); // Refresh unread counts when chat closes
          }}
          appointmentId={chatAppointmentId}
          patientName={chatPatientName}
        />
      )}
    </div>
  );
};

export default PatientRequests;