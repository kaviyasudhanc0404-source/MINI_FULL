import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { 
  FileText, 
  ArrowLeft, 
  Search, 
  Filter,
  Clock,
  MessageSquare,
  Brain,
  Eye,
  Download,
  Calendar,
  Star,
  User,
  Activity,
  Stethoscope,
  AlertCircle,
  CheckCircle,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DoctorSidebar from '@/components/doctor/DoctorSidebar';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

const ConsultationLogs: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [consultationLogs, setConsultationLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchConsultationLogs();
  }, []);

  const fetchConsultationLogs = async () => {
    try {
      setLoading(true);
      const response = await apiFetch<{ requests: any[] }>('/api/appointments/doctor/requests');
      
      // Filter only completed appointments and format them as consultation logs
      const completedAppointments = (response.requests || [])
        .filter((apt: any) => apt.status === 'completed')
        .map((apt: any) => ({
          id: apt._id,
          patientName: apt.patientName || apt.patient?.name || 'Unknown Patient',
          patientId: apt.patient?._id || 'N/A',
          age: apt.patientAge || 0,
          gender: 'Not specified',
          consultationDate: apt.preferredDate,
          consultationTime: apt.preferredTime,
          duration: 30,
          type: apt.consultationType === 'video' ? 'Video Consultation' : 
                apt.consultationType === 'in-person' ? 'In-Person Visit' : 'Phone Consultation',
          status: 'completed',
          consultationType: apt.consultationType,
          chiefComplaint: apt.symptoms || 'General consultation',
          symptoms: apt.symptoms ? apt.symptoms.split(',').map((s: string) => s.trim()) : [],
          aiChatSummary: apt.notes || 'No additional notes provided',
          diagnosis: 'Consultation completed',
          prescriptions: [],
          followUpNotes: apt.notes || '',
          patientRating: 0,
          avatar: apt.patient?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.patientName}`,
          nextAppointment: null
        }));
      
      setConsultationLogs(completedAppointments);
    } catch (error: any) {
      console.error('Error fetching consultation logs:', error);
      toast.error('Failed to load consultation logs');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = consultationLogs.filter(log => {
    const matchesSearch = log.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    const matchesType = typeFilter === 'all' || log.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const handleExportLog = (logId: string) => {
    toast.success('Consultation log exported successfully!');
  };

  const handleViewFullLog = (logId: string) => {
    setSelectedLog(logId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'in-progress': return 'secondary';
      case 'cancelled': return 'destructive';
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

  const logStats = {
    total: consultationLogs.length,
    thisWeek: consultationLogs.filter(l => {
      const logDate = new Date(l.consultationDate);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return logDate >= weekAgo;
    }).length,
    completed: consultationLogs.filter(l => l.status === 'completed').length,
    avgRating: consultationLogs.reduce((acc, l) => acc + (l.patientRating || 0), 0) / consultationLogs.length,
    totalHours: consultationLogs.reduce((acc, l) => acc + l.duration, 0) / 60
  };

  const selectedLogData = selectedLog ? consultationLogs.find(l => l.id === selectedLog) : null;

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
                <h1 className="text-3xl font-bold">Consultation Logs</h1>
                <p className="text-muted-foreground">Patient consultation history and AI chatbot interactions</p>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-5 gap-6 mb-8"
          >
            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Logs</p>
                    <p className="text-3xl font-bold text-foreground">
                      {loading ? '...' : logStats.total}
                    </p>
                  </div>
                  <FileText className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">This Week</p>
                    <p className="text-3xl font-bold text-primary">{logStats.thisWeek}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Completed</p>
                    <p className="text-3xl font-bold text-success">{logStats.completed}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Avg Rating</p>
                    <p className="text-3xl font-bold text-warning">{logStats.avgRating.toFixed(1)}</p>
                  </div>
                  <Star className="h-8 w-8 text-warning" />
                </div>
              </CardContent>
            </Card>

            <Card className="medical-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Hours</p>
                    <p className="text-3xl font-bold text-accent">{logStats.totalHours.toFixed(1)}</p>
                  </div>
                  <Clock className="h-8 w-8 text-accent" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Logs List */}
            <div className="lg:col-span-2 space-y-6">
              {/* Filters */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="medical-card">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <Label htmlFor="search">Search Logs</Label>
                        <div className="relative">
                          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="search"
                            placeholder="Search by patient, diagnosis, or complaint..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      
                      <div className="md:w-40">
                        <Label>Status</Label>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="md:w-40">
                        <Label>Type</Label>
                        <Select value={typeFilter} onValueChange={setTypeFilter}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Types</SelectItem>
                            <SelectItem value="Initial Consultation">Initial</SelectItem>
                            <SelectItem value="Follow-up">Follow-up</SelectItem>
                            <SelectItem value="Check-up">Check-up</SelectItem>
                            <SelectItem value="Emergency">Emergency</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Consultation Logs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-4"
              >
                {filteredLogs.map((log, index) => (
                  <Card 
                    key={log.id} 
                    className={`medical-card hover:shadow-medical-medium transition-medical cursor-pointer ${
                      selectedLog === log.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleViewFullLog(log.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={log.avatar} />
                            <AvatarFallback>{log.patientName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold">{log.patientName}</h3>
                            <p className="text-sm text-muted-foreground">
                              ID: {log.patientId} • {log.gender}, {log.age} years
                            </p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant={getStatusColor(log.status) as any}>
                                {log.status}
                              </Badge>
                              <Badge variant={getTypeColor(log.type) as any}>
                                {log.type}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex items-center space-x-2 mb-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{format(new Date(log.consultationDate), 'MMM dd, yyyy')}</span>
                          </div>
                          <div className="flex items-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{log.consultationTime} ({log.duration} min)</span>
                          </div>
                          {log.patientRating && (
                            <div className="flex items-center space-x-1">
                              <Star className="h-4 w-4 text-warning" />
                              <span className="text-sm">{log.patientRating}/5</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <Label className="text-sm font-medium">Chief Complaint</Label>
                          <p className="text-sm text-muted-foreground">{log.chiefComplaint}</p>
                        </div>

                        <div>
                          <Label className="text-sm font-medium">Diagnosis</Label>
                          <p className="text-sm text-muted-foreground">{log.diagnosis}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t">
                          <div className="flex items-center space-x-2">
                            <Brain className="h-4 w-4 text-primary" />
                            <span className="text-sm">AI Chat Summary Available</span>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExportLog(log.id);
                            }}
                            className="flex items-center space-x-2"
                          >
                            <Download className="h-4 w-4" />
                            <span>Export</span>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredLogs.length === 0 && (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No consultation logs found</h3>
                    <p className="text-muted-foreground">
                      {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                        ? 'Try adjusting your filters to see more results.'
                        : 'Consultation logs will appear here after patient interactions.'}
                    </p>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Detailed Log View */}
            <div className="space-y-6">
              {selectedLogData ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="medical-card">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Eye className="h-5 w-5 text-primary" />
                        <span>Consultation Details</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ScrollArea className="h-96">
                        <div className="space-y-4 pr-4">
                          <div>
                            <Label className="font-medium">Patient Information</Label>
                            <div className="bg-muted/50 p-3 rounded-lg mt-2">
                              <p className="font-medium">{selectedLogData.patientName}</p>
                              <p className="text-sm text-muted-foreground">
                                {selectedLogData.gender}, {selectedLogData.age} years
                              </p>
                              <p className="text-sm text-muted-foreground">ID: {selectedLogData.patientId}</p>
                            </div>
                          </div>

                          <Separator />

                          <div>
                            <Label className="font-medium">Symptoms</Label>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {selectedLogData.symptoms.map((symptom, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {symptom}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label className="font-medium">AI Chat Summary</Label>
                            <div className="bg-primary/5 p-3 rounded-lg mt-2">
                              <div className="flex items-start space-x-2">
                                <Brain className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                                <p className="text-sm">{selectedLogData.aiChatSummary}</p>
                              </div>
                            </div>
                          </div>

                          <div>
                            <Label className="font-medium">Diagnosis</Label>
                            <p className="text-sm bg-muted/50 p-3 rounded-lg mt-2">{selectedLogData.diagnosis}</p>
                          </div>

                          <div>
                            <Label className="font-medium">Prescriptions</Label>
                            <div className="space-y-2 mt-2">
                              {selectedLogData.prescriptions.map((prescription, idx) => (
                                <div key={idx} className="bg-muted/50 p-3 rounded-lg">
                                  <p className="font-medium text-sm">{prescription.medication}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {prescription.dosage} • {prescription.duration}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <Label className="font-medium">Follow-up Notes</Label>
                            <p className="text-sm bg-muted/50 p-3 rounded-lg mt-2">{selectedLogData.followUpNotes}</p>
                          </div>

                          {selectedLogData.nextAppointment && (
                            <div>
                              <Label className="font-medium">Next Appointment</Label>
                              <div className="flex items-center space-x-2 mt-2">
                                <Calendar className="h-4 w-4 text-primary" />
                                <span className="text-sm">{format(new Date(selectedLogData.nextAppointment), 'MMM dd, yyyy')}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <Card className="medical-card">
                  <CardContent className="p-6 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">Select a Consultation Log</h3>
                    <p className="text-sm text-muted-foreground">
                      Click on any consultation log to view detailed information and AI chat summaries.
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsultationLogs;