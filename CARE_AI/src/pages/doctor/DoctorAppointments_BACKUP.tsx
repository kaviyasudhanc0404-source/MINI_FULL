import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { 
  Calendar as CalendarIcon, 
  ArrowLeft, 
  Search, 
  Filter,
  Clock,
  Video,
  Phone,
  MapPin,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Users,
  Shield,
  Mail,
  MessageSquare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DoctorSidebar from '@/components/doctor/DoctorSidebar';
import AppointmentChat from '@/components/AppointmentChat';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

const DoctorAppointments: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<Date | undefined>(undefined);
  const [selectedAppointment, setSelectedAppointment] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'cancelled' | 'completed'>('upcoming');
  
  // OTP verification state
  const [isOtpDialogOpen, setIsOtpDialogOpen] = useState(false);
  const [currentVerifyingAppointment, setCurrentVerifyingAppointment] = useState<any>(null);
  const [otpValue, setOtpValue] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState('');

  // Reschedule dialog state
  const [isRescheduleDialogOpen, setIsRescheduleDialogOpen] = useState(false);
  const [rescheduleAppointment, setRescheduleAppointment] = useState<any>(null);
  const [newDate, setNewDate] = useState<Date | undefined>(undefined);
  const [newTime, setNewTime] = useState('');

  // Chat state
  const [appointmentChatOpen, setAppointmentChatOpen] = useState(false);
  const [chatAppointmentId, setChatAppointmentId] = useState<string | null>(null);
  const [chatPatientName, setChatPatientName] = useState<string>('');
  const [unreadCounts, setUnreadCounts] = useState<{ [key: string]: number }>({});

  // Check if doctor is approved to work (mock - in real app this would come from API)
  const isApprovedToWork = true; // This would be fetched from user profile or API

  useEffect(() => {
    fetchAppointments();
    fetchUnreadCounts();
    // Poll for unread counts every 5 seconds
    const interval = setInterval(fetchUnreadCounts, 5000);
    return () => clearInterval(interval);
  }, []);

  // Helper function to check if appointment time has passed
  const isAppointmentExpired = (date: string, time: string): boolean => {
    const appointmentDateTime = new Date(`${date}T${time}:00`);
    const now = new Date();
    return now > appointmentDateTime;
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      // Fetch only confirmed and completed appointments (not pending)
      const response = await apiFetch<{ appointments: any[] }>('/api/appointments/doctor/requests');
      console.log('Raw appointments response:', response);
      
      const formattedAppointments = (response.appointments || response.requests || [])
        .filter((apt: any) => apt.status === 'confirmed' || apt.status === 'completed' || apt.status === 'cancelled')
        .map((apt: any) => {
          console.log('Processing appointment:', apt);
          
          // Check if appointment time has passed and auto-cancel if still confirmed
          let appointmentStatus = apt.status;
          if (apt.status === 'confirmed' && isAppointmentExpired(apt.preferredDate, apt.preferredTime)) {
            appointmentStatus = 'cancelled';
          }
          
          return {
            id: apt._id,
            patientName: apt.patient?.name || apt.patientName || 'Unknown',
            patientEmail: apt.patient?.email || apt.patientEmail || '',
            patientPhone: apt.patientPhone || apt.patient?.phone || 'Not provided',
            age: apt.patientAge || 25,
            gender: 'Not specified',
            date: apt.preferredDate,
            time: apt.preferredTime,
            duration: 30,
            type: apt.consultationType === 'video' ? 'Video Consultation' : apt.consultationType === 'in-person' ? 'In-Person Visit' : 'Phone Consultation',
            status: appointmentStatus,
            consultationType: apt.consultationType,
            notes: apt.notes || '',
            symptoms: apt.symptoms || '',
            avatar: apt.patient?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.patient?.name || apt.patientName || 'user'}`,
            lastVisit: null,
            declineReason: isAppointmentExpired(apt.preferredDate, apt.preferredTime) && apt.status === 'confirmed' ? 'Appointment time expired' : apt.declineReason
          };
        });
      
      console.log('Formatted appointments:', formattedAppointments);
      setAppointments(formattedAppointments);
    } catch (error: any) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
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

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = appointment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = !dateFilter || appointment.date === format(dateFilter, 'yyyy-MM-dd');
    
    return matchesSearch && matchesDate;
  });

  const handleConfirmAppointment = async (appointmentId: string) => {
    try {
      await apiFetch(`/api/appointments/${appointmentId}/accept`, { method: 'PUT' });
      toast.success('Appointment confirmed successfully!');
      fetchAppointments(); // Refresh list
    } catch (error) {
      toast.error('Failed to confirm appointment');
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      await apiFetch(`/api/appointments/${appointmentId}/cancel`, { method: 'PUT' });
      toast.error('Appointment cancelled.');
      fetchAppointments(); // Refresh list
    } catch (error) {
      toast.error('Failed to cancel appointment');
    }
  };

  const handleCompleteAppointment = async (appointment: any) => {
    setCurrentVerifyingAppointment(appointment);
    setIsOtpDialogOpen(true);
    setOtpSent(false);
    setOtpValue('');
  };

  const handleSendOTP = async () => {
    if (!currentVerifyingAppointment) return;
    
    try {
      const response = await apiFetch<{ 
        message: string; 
        email: string; 
        otp?: string;
        emailSent?: boolean;
        emailError?: string;
      }>(
        `/api/appointments/${currentVerifyingAppointment.id}/generate-otp`,
        { method: 'POST' }
      );
      setMaskedEmail(response.email);
      setOtpSent(true);
      
      // Check if email was sent successfully
      if (response.emailSent) {
        // Email sent successfully
        toast.success(`📧 ${response.message}`, { duration: 5000 });
      } else {
        // Email not sent - show OTP for testing
        if (response.otp) {
          console.log('🔐 OTP Generated:', response.otp);
          toast.warning(
            `OTP: ${response.otp} (Email not configured)`,
            { duration: 15000 }
          );
          // Show in alert for visibility
          setTimeout(() => {
            alert(`📧 OTP for Testing: ${response.otp}\n\n${response.message}\n\nEmail: ${response.email}\n\nNote: Configure Gmail to send actual emails.\nSee backend/.env for setup.`);
          }, 500);
        }
        
        if (response.emailError) {
          toast.error(`Email Error: ${response.emailError}`);
        }
      }
    } catch (error: any) {
      console.error('Error sending OTP:', error);
      toast.error(error.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    if (!currentVerifyingAppointment || !otpValue) {
      toast.error('Please enter the OTP');
      return;
    }

    try {
      const response = await apiFetch(
        `/api/appointments/${currentVerifyingAppointment.id}/verify-otp`,
        {
          method: 'POST',
          body: JSON.stringify({ otp: otpValue })
        }
      );
      
      toast.success('Appointment verified and completed successfully!');
      setIsOtpDialogOpen(false);
      setCurrentVerifyingAppointment(null);
      setOtpValue('');
      setOtpSent(false);
      fetchAppointments(); // Refresh list
    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      toast.error(error.message || 'Invalid OTP. Please try again.');
    }
  };

  const handleRescheduleAppointment = (appointmentId: string) => {
    const appointment = appointments.find(apt => apt.id === appointmentId);
    if (appointment) {
      setRescheduleAppointment(appointment);
      setNewDate(appointment.date ? new Date(appointment.date) : undefined);
      setNewTime(appointment.time || '');
      setIsRescheduleDialogOpen(true);
    }
  };

  const handleSaveReschedule = async () => {
    if (!rescheduleAppointment || !newDate || !newTime) {
      toast.error('Please select both date and time');
      return;
    }

    try {
      await apiFetch(`/api/appointments/${rescheduleAppointment.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          preferredDate: format(newDate, 'yyyy-MM-dd'),
          preferredTime: newTime
        })
      });

      toast.success('Appointment rescheduled successfully');
      setIsRescheduleDialogOpen(false);
      setRescheduleAppointment(null);
      fetchAppointments();
    } catch (error: any) {
      toast.error(error.message || 'Failed to reschedule appointment');
    }
  };

  const handleMessagePatient = (appointment: any) => {
    setChatAppointmentId(appointment.id);
    setChatPatientName(appointment.patientName);
    setAppointmentChatOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'pending': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'completed': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Initial Consultation': return 'default';
      case 'Follow-up': return 'secondary';
      case 'Check-up': return 'outline';
      case 'Emergency': return 'destructive';
      default: return 'outline';
    }
  };

  const appointmentStats = {
    total: appointments.filter(a => a.status === 'confirmed' || a.status === 'completed').length,
    today: appointments.filter(a => (a.status === 'confirmed' || a.status === 'completed') && a.date === format(new Date(), 'yyyy-MM-dd')).length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    pending: 0, // Pending appointments are now in Patient Requests
    cancelled: appointments.filter(a => a.status === 'cancelled').length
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
                <h1 className="text-3xl font-bold">Appointments</h1>
                <p className="text-muted-foreground">Manage your appointment schedule and consultations</p>
              </div>
            </div>
            <Button className="flex items-center space-x-2">
              <Plus className="h-4 w-4" />
              <span>New Appointment</span>
            </Button>
          </motion.div>

          {/* Approval Status Check */}
          {!isApprovedToWork && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8"
            >
              <Card className="medical-card border-warning/20 bg-warning/10">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <AlertCircle className="h-12 w-12 text-warning" />
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-warning mb-2">Account Pending Approval</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Your certifications are being reviewed by our admin team. You'll be able to manage appointments once your profile is approved.
                      </p>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => navigate('/doctor/profile')}
                        className="border-warning text-warning hover:bg-warning hover:text-white"
                      >
                        View Profile Status
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`grid md:grid-cols-5 gap-6 mb-8 ${!isApprovedToWork ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total</p>
                    <p className="text-3xl font-bold text-foreground">{appointmentStats.total}</p>
                  </div>
                  <CalendarIcon className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Today</p>
                    <p className="text-3xl font-bold text-primary">{appointmentStats.today}</p>
                  </div>
                  <Clock className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Confirmed</p>
                    <p className="text-3xl font-bold text-success">{appointmentStats.confirmed}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Pending</p>
                    <p className="text-3xl font-bold text-warning">{appointmentStats.pending}</p>
                  </div>
                  <AlertCircle className="h-8 w-8 text-warning" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Cancelled</p>
                    <p className="text-3xl font-bold text-destructive">{appointmentStats.cancelled}</p>
                  </div>
                  <XCircle className="h-8 w-8 text-destructive" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs for Appointment Categories */}
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'upcoming' | 'cancelled' | 'completed')} className="mb-6">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>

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
                    <Label htmlFor="search">Search Appointments</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder="Search by patient name or type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="md:w-48">
                    <Label>Date Filter</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {dateFilter ? format(dateFilter, "MMM dd, yyyy") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={dateFilter}
                          onSelect={setDateFilter}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Upcoming Appointments Tab */}
          <TabsContent value="upcoming">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            {filteredAppointments.filter(a => a.status === 'confirmed').map((appointment, index) => (
              <Card key={appointment.id} className="medical-card hover:shadow-medical-medium transition-medical">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={appointment.avatar} />
                        <AvatarFallback>{appointment.patientName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-lg font-semibold">{appointment.patientName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {appointment.gender}, {appointment.age} years
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={getStatusColor(appointment.status) as any}>
                            {appointment.status}
                          </Badge>
                          <Badge variant={getTypeColor(appointment.type) as any}>
                            {appointment.type}
                          </Badge>
                          {appointment.lastVisit && (
                            <Badge variant="outline" className="text-xs">
                              Last visit: {format(new Date(appointment.lastVisit), 'MMM dd')}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-2">
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{format(new Date(appointment.date), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{appointment.time} ({appointment.duration} min)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {appointment.consultationType === 'video' && <Video className="h-4 w-4 text-primary" />}
                        {appointment.consultationType === 'phone' && <Phone className="h-4 w-4 text-secondary" />}
                        <span className="text-sm capitalize">{appointment.consultationType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Contact Information</Label>
                      <div className="text-sm text-muted-foreground mt-1">
                        <p>{appointment.patientEmail}</p>
                        <p>{appointment.patientPhone}</p>
                      </div>
                    </div>

                    {appointment.symptoms && appointment.symptoms.length > 0 && (
                      <div>
                        <Label className="text-sm font-medium">Symptoms/Concerns</Label>
                        <p className="text-sm text-muted-foreground mt-1">{appointment.symptoms}</p>
                      </div>
                    )}

                    {appointment.notes && (
                      <div>
                        <Label className="text-sm font-medium">Notes</Label>
                        <p className="text-sm text-muted-foreground mt-1">{appointment.notes}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-3 pt-4 border-t flex-wrap gap-2">
                      {appointment.status === 'confirmed' && (
                        <>
                          {appointment.consultationType === 'in-person' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleMessagePatient(appointment)}
                              className="flex items-center space-x-2 relative"
                            >
                              <MessageSquare className="h-4 w-4" />
                              <span>Message</span>
                              {unreadCounts[appointment.id] > 0 && (
                                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-semibold">
                                  {unreadCounts[appointment.id]}
                                </span>
                              )}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              className="flex items-center space-x-2"
                            >
                              {appointment.consultationType === 'video' ? <Video className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                              <span>Start Consultation</span>
                            </Button>
                          )}
                          
                          {/* Verify button for in-person visits */}
                          {appointment.consultationType === 'in-person' && (
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() => handleCompleteAppointment(appointment)}
                              className="flex items-center space-x-2 bg-green-600 hover:bg-green-700"
                            >
                              <Shield className="h-4 w-4" />
                              <span>Verify Completed</span>
                            </Button>
                          )}
                          
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRescheduleAppointment(appointment.id)}
                            className="flex items-center space-x-2"
                          >
                            <Edit className="h-4 w-4" />
                            <span>Reschedule</span>
                          </Button>
                          
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleCancelAppointment(appointment.id)}
                            className="flex items-center space-x-2 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Cancel</span>
                          </Button>
                        </>
                      )}
                      
                      {appointment.status === 'completed' && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed & Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {filteredAppointments.filter(a => a.status === 'confirmed').length === 0 && (
              <div className="text-center py-12">
                <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No upcoming appointments</h3>
                <p className="text-muted-foreground">
                  {searchTerm || dateFilter
                    ? 'Try adjusting your filters to see more results.'
                    : 'Confirmed appointments will appear here. Check Patient Requests to accept new appointments.'}
                </p>
              </div>
            )}
          </motion.div>
          </TabsContent>

          {/* Cancelled Appointments Tab */}
          <TabsContent value="cancelled">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            {filteredAppointments.filter(a => a.status === 'cancelled' || a.status === 'declined').map((appointment) => (
              <Card key={appointment.id} className="medical-card hover:shadow-medical-medium transition-medical opacity-75">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={appointment.avatar} />
                        <AvatarFallback>{appointment.patientName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-lg font-semibold">{appointment.patientName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {appointment.gender}, {appointment.age} years
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="destructive">
                            {appointment.status}
                          </Badge>
                          <Badge variant={getTypeColor(appointment.type) as any}>
                            {appointment.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-2">
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{format(new Date(appointment.date), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{appointment.time} ({appointment.duration} min)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {appointment.consultationType === 'video' && <Video className="h-4 w-4 text-muted-foreground" />}
                        {appointment.consultationType === 'phone' && <Phone className="h-4 w-4 text-muted-foreground" />}
                        {appointment.consultationType === 'in-person' && <MapPin className="h-4 w-4 text-muted-foreground" />}
                        <span className="text-sm capitalize text-muted-foreground">{appointment.consultationType}</span>
                      </div>
                    </div>
                  </div>

                  {appointment.symptoms && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <h4 className="text-sm font-semibold mb-2 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-2 text-muted-foreground" />
                          Symptoms
                        </h4>
                        <p className="text-sm text-muted-foreground">{appointment.symptoms}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
            
            {filteredAppointments.filter(a => a.status === 'cancelled' || a.status === 'declined').length === 0 && (
              <div className="text-center py-12">
                <XCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No cancelled appointments</h3>
                <p className="text-muted-foreground">
                  Cancelled appointments will appear here.
                </p>
              </div>
            )}
          </motion.div>
          </TabsContent>

          {/* Completed Appointments Tab */}
          <TabsContent value="completed">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            {filteredAppointments.filter(a => a.status === 'completed').map((appointment) => (
              <Card key={appointment.id} className="medical-card hover:shadow-medical-medium transition-medical border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={appointment.avatar} />
                        <AvatarFallback>{appointment.patientName.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-lg font-semibold">{appointment.patientName}</h3>
                        <p className="text-sm text-muted-foreground">
                          {appointment.gender}, {appointment.age} years
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Completed & Verified
                          </Badge>
                          <Badge variant={getTypeColor(appointment.type) as any}>
                            {appointment.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="flex items-center space-x-2 mb-2">
                        <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{format(new Date(appointment.date), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{appointment.time} ({appointment.duration} min)</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        {appointment.consultationType === 'video' && <Video className="h-4 w-4 text-primary" />}
                        {appointment.consultationType === 'phone' && <Phone className="h-4 w-4 text-primary" />}
                        {appointment.consultationType === 'in-person' && <MapPin className="h-4 w-4 text-primary" />}
                        <span className="text-sm capitalize">{appointment.consultationType}</span>
                      </div>
                    </div>
                  </div>

                  {appointment.symptoms && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <h4 className="text-sm font-semibold mb-2 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-2 text-primary" />
                          Symptoms
                        </h4>
                        <p className="text-sm text-muted-foreground">{appointment.symptoms}</p>
                      </div>
                    </>
                  )}

                  {appointment.notes && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Consultation Notes</h4>
                        <p className="text-sm text-muted-foreground">{appointment.notes}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
            
            {filteredAppointments.filter(a => a.status === 'completed').length === 0 && (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No completed appointments</h3>
                <p className="text-muted-foreground">
                  Completed appointments will appear here.
                </p>
              </div>
            )}
          </motion.div>
          </TabsContent>

          </Tabs>
        </div>
      </div>

      {/* OTP Verification Dialog */}
      <Dialog open={isOtpDialogOpen} onOpenChange={setIsOtpDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              Verify Appointment Completion
            </DialogTitle>
            <DialogDescription>
              {!otpSent 
                ? 'An OTP will be sent to the patient\'s registered email address for verification.'
                : `OTP has been sent to ${maskedEmail}. Please ask the patient for the OTP.`
              }
            </DialogDescription>
          </DialogHeader>

          {currentVerifyingAppointment && (
            <div className="space-y-4 py-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={currentVerifyingAppointment.avatar} />
                    <AvatarFallback>{currentVerifyingAppointment.patientName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{currentVerifyingAppointment.patientName}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(currentVerifyingAppointment.date), 'MMM dd, yyyy')} at {currentVerifyingAppointment.time}
                    </p>
                  </div>
                </div>
              </div>

              {!otpSent ? (
                <Button 
                  onClick={handleSendOTP} 
                  className="w-full"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Send OTP via Email
                </Button>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="otp">Enter OTP</Label>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      className="text-center text-lg tracking-widest"
                    />
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handleSendOTP}
                      className="flex-1"
                    >
                      Resend OTP
                    </Button>
                    <Button
                      onClick={handleVerifyOTP}
                      disabled={otpValue.length !== 6}
                      className="flex-1"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Verify & Complete
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="sm:justify-start">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setIsOtpDialogOpen(false);
                setOtpValue('');
                setOtpSent(false);
                setCurrentVerifyingAppointment(null);
              }}
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Dialog */}
      <Dialog open={isRescheduleDialogOpen} onOpenChange={setIsRescheduleDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              Reschedule Appointment
            </DialogTitle>
            <DialogDescription>
              Select a new date and time for this appointment
            </DialogDescription>
          </DialogHeader>

          {rescheduleAppointment && (
            <div className="space-y-4 py-4">
              <div className="bg-muted/50 p-4 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={rescheduleAppointment.avatar} />
                    <AvatarFallback>{rescheduleAppointment.patientName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold">{rescheduleAppointment.patientName}</p>
                    <p className="text-sm text-muted-foreground">
                      Current: {format(new Date(rescheduleAppointment.date), 'MMM dd, yyyy')} at {rescheduleAppointment.time}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label>New Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {newDate ? format(newDate, 'PPP') : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={newDate}
                        onSelect={setNewDate}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label htmlFor="newTime">New Time</Label>
                  <Input
                    id="newTime"
                    type="time"
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsRescheduleDialogOpen(false);
                setRescheduleAppointment(null);
                setNewDate(undefined);
                setNewTime('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveReschedule}
              disabled={!newDate || !newTime}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Save Changes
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

export default DoctorAppointments;