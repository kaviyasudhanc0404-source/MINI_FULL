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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { 
  FileText, 
  ArrowLeft, 
  Search, 
  Filter,
  Clock,
  MessageSquare,
  Eye,
  Download,
  Calendar,
  Star,
  User,
  Video,
  RefreshCw,
  X,
  ChevronRight,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  Play,
  Timer,
  Users,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DoctorSidebar from '@/components/doctor/DoctorSidebar';
import NotificationDropdown from '@/components/NotificationDropdown';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';

interface VideoLog {
  _id: string;
  jitsiRoomName: string;
  scheduledStartTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  duration?: number;
  maxDuration: number;
  status: string;
  doctorJoined: boolean;
  patientJoined: boolean;
  chatMessages: {
    sender: string;
    senderName: string;
    message: string;
    timestamp: string;
  }[];
  notes?: string;
  appointment: {
    _id: string;
    patientName: string;
    patientEmail?: string;
    preferredDate: string;
    preferredTime: string;
    consultationType: string;
    symptoms?: string;
    patient?: {
      _id: string;
      name: string;
      email: string;
      avatar?: string;
    };
  };
}

const VideoConsultationLogs: React.FC = () => {
  const navigate = useNavigate();
  const [logs, setLogs] = useState<VideoLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<VideoLog | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  useEffect(() => {
    fetchVideoLogs();
  }, []);

  const fetchVideoLogs = async () => {
    try {
      setLoading(true);
      const response = await apiFetch<{ sessions: VideoLog[] }>('/api/video-consultation/logs/doctor');
      setLogs(response.sessions || []);
    } catch (error: any) {
      console.error('Error fetching video consultation logs:', error);
      toast.error('Failed to load video consultation logs');
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.appointment?.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.jitsiRoomName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: logs.length,
    completed: logs.filter(l => l.status === 'completed').length,
    noShow: logs.filter(l => l.status === 'no-show').length,
    cancelled: logs.filter(l => l.status === 'cancelled').length,
    avgDuration: logs.filter(l => l.duration).reduce((acc, l) => acc + (l.duration || 0), 0) / 
                 (logs.filter(l => l.duration).length || 1)
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'in-progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'scheduled': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'no-show': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'in-progress': return Play;
      case 'scheduled': return Clock;
      case 'cancelled': return XCircle;
      case 'no-show': return AlertCircle;
      default: return Clock;
    }
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A';
    if (minutes < 1) return '< 1 min';
    return `${Math.round(minutes)} min`;
  };

  const handleViewDetails = (log: VideoLog) => {
    setSelectedLog(log);
    setIsDetailOpen(true);
  };

  const handleExport = (log: VideoLog) => {
    // Create export data
    const exportData = {
      consultation: {
        roomName: log.jitsiRoomName,
        date: log.appointment?.preferredDate,
        time: log.appointment?.preferredTime,
        duration: log.duration,
        status: log.status
      },
      patient: {
        name: log.appointment?.patientName,
        email: log.appointment?.patientEmail
      },
      chatHistory: log.chatMessages
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `consultation-${log._id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('Consultation log exported successfully!');
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
      <DoctorSidebar />
      
      <div className="flex-1 lg:ml-64 transition-all duration-300">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {/* Notification Icon */}
          <div className="flex justify-end mb-4">
            <NotificationDropdown />
          </div>
          
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 sm:mb-8"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/doctor/dashboard')}
              className="mb-4 flex items-center gap-2 hover:gap-3 transition-all text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Button>
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 bg-clip-text text-transparent flex items-center gap-3">
                  <Video className="h-8 w-8 sm:h-10 sm:w-10 text-primary" />
                  Video Consultation Logs
                </h1>
                <p className="text-slate-600 mt-1 text-sm sm:text-base">View history of all video consultations and chat records</p>
              </div>
              
              <Button 
                onClick={fetchVideoLogs}
                variant="outline"
                size="sm"
                className="self-start sm:self-auto border-primary text-primary hover:bg-primary/5"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8"
          >
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Total Sessions</p>
                    <p className="text-2xl font-bold text-primary">{stats.total}</p>
                  </div>
                  <div className="p-2 bg-primary/10 rounded-xl">
                    <Video className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-xl">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">No-Show</p>
                    <p className="text-2xl font-bold text-gray-600">{stats.noShow}</p>
                  </div>
                  <div className="p-2 bg-gray-100 rounded-xl">
                    <AlertCircle className="h-5 w-5 text-gray-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Cancelled</p>
                    <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
                  </div>
                  <div className="p-2 bg-red-100 rounded-xl">
                    <XCircle className="h-5 w-5 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-all rounded-2xl overflow-hidden col-span-2 sm:col-span-1">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Avg Duration</p>
                    <p className="text-2xl font-bold text-purple-600">{formatDuration(stats.avgDuration)}</p>
                  </div>
                  <div className="p-2 bg-purple-100 rounded-xl">
                    <Timer className="h-5 w-5 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <Card className="border-slate-200 shadow-sm rounded-2xl">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Label className="text-sm font-medium text-slate-700 mb-2 block">Search</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        placeholder="Search by patient name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 rounded-xl border-slate-200"
                      />
                    </div>
                  </div>
                  
                  <div className="sm:w-48">
                    <Label className="text-sm font-medium text-slate-700 mb-2 block">Status</Label>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="rounded-xl border-slate-200">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="no-show">No-Show</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Logs List */}
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-slate-600">Loading consultation logs...</p>
              </div>
            </div>
          ) : filteredLogs.length === 0 ? (
            <Card className="border-slate-200 shadow-sm rounded-2xl">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Video className="h-10 w-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-slate-900">No consultation logs found</h3>
                <p className="text-slate-600">
                  {searchTerm || statusFilter !== 'all'
                    ? 'Try adjusting your filters to see more results.'
                    : 'Completed video consultations will appear here.'}
                </p>
              </CardContent>
            </Card>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <AnimatePresence mode="popLayout">
                {filteredLogs.map((log, index) => {
                  const StatusIcon = getStatusIcon(log.status);
                  
                  return (
                    <motion.div
                      key={log._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <Card className="border-slate-200 shadow-sm hover:shadow-lg transition-all rounded-2xl overflow-hidden group">
                        <CardContent className="p-4 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                            {/* Avatar */}
                            <div className="flex items-center gap-3 sm:gap-4">
                              <Avatar className="h-12 w-12 sm:h-14 sm:w-14 ring-2 ring-slate-100">
                                <AvatarImage 
                                  src={log.appointment?.patient?.avatar || 
                                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${log.appointment?.patientName}`} 
                                />
                                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                                  {log.appointment?.patientName?.charAt(0) || 'P'}
                                </AvatarFallback>
                              </Avatar>
                              
                              <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-slate-900 text-lg truncate">
                                  {log.appointment?.patientName || 'Unknown Patient'}
                                </h3>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Badge className={`${getStatusColor(log.status)} border text-xs`}>
                                    <StatusIcon className="h-3 w-3 mr-1" />
                                    {log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                                  </Badge>
                                  {log.chatMessages?.length > 0 && (
                                    <Badge variant="outline" className="text-xs">
                                      <MessageSquare className="h-3 w-3 mr-1" />
                                      {log.chatMessages.length} messages
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            {/* Details */}
                            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-4">
                              <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-50 rounded-lg">
                                  <Calendar className="h-4 w-4 text-blue-600" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500">Date</p>
                                  <p className="text-sm font-medium text-slate-900">
                                    {log.appointment?.preferredDate}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <div className="p-2 bg-purple-50 rounded-lg">
                                  <Clock className="h-4 w-4 text-purple-600" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500">Time</p>
                                  <p className="text-sm font-medium text-slate-900">
                                    {log.appointment?.preferredTime}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2">
                                <div className="p-2 bg-green-50 rounded-lg">
                                  <Timer className="h-4 w-4 text-green-600" />
                                </div>
                                <div>
                                  <p className="text-xs text-slate-500">Duration</p>
                                  <p className="text-sm font-medium text-slate-900">
                                    {formatDuration(log.duration)}
                                  </p>
                                </div>
                              </div>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                              <Button
                                size="sm"
                                onClick={() => handleViewDetails(log)}
                                className="flex-1 sm:flex-none bg-primary hover:bg-primary/90"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View Details
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleExport(log)}
                                className="flex-1 sm:flex-none"
                              >
                                <Download className="h-4 w-4 mr-1" />
                                Export
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" />
              Consultation Details
            </DialogTitle>
            <DialogDescription>
              View full details of this video consultation
            </DialogDescription>
          </DialogHeader>
          
          {selectedLog && (
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-6">
                {/* Patient Info */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                  <Avatar className="h-16 w-16 ring-2 ring-slate-100">
                    <AvatarImage 
                      src={selectedLog.appointment?.patient?.avatar || 
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedLog.appointment?.patientName}`} 
                    />
                    <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xl">
                      {selectedLog.appointment?.patientName?.charAt(0) || 'P'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold text-lg">{selectedLog.appointment?.patientName}</h3>
                    <p className="text-sm text-slate-600">{selectedLog.appointment?.patientEmail}</p>
                    <Badge className={`${getStatusColor(selectedLog.status)} mt-2`}>
                      {selectedLog.status}
                    </Badge>
                  </div>
                </div>
                
                {/* Session Details */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    Session Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Scheduled Date</p>
                      <p className="font-medium">{selectedLog.appointment?.preferredDate}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Scheduled Time</p>
                      <p className="font-medium">{selectedLog.appointment?.preferredTime}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Actual Duration</p>
                      <p className="font-medium">{formatDuration(selectedLog.duration)}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-lg">
                      <p className="text-xs text-slate-500">Max Duration</p>
                      <p className="font-medium">{selectedLog.maxDuration} minutes</p>
                    </div>
                  </div>
                </div>
                
                {/* Participants */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Participants
                  </h4>
                  <div className="flex gap-4">
                    <div className={`flex-1 p-3 rounded-lg ${selectedLog.doctorJoined ? 'bg-green-50' : 'bg-red-50'}`}>
                      <p className="text-xs text-slate-500">Doctor</p>
                      <p className="font-medium flex items-center gap-1">
                        {selectedLog.doctorJoined ? (
                          <><CheckCircle className="h-4 w-4 text-green-600" /> Joined</>
                        ) : (
                          <><XCircle className="h-4 w-4 text-red-600" /> Did not join</>
                        )}
                      </p>
                    </div>
                    <div className={`flex-1 p-3 rounded-lg ${selectedLog.patientJoined ? 'bg-green-50' : 'bg-red-50'}`}>
                      <p className="text-xs text-slate-500">Patient</p>
                      <p className="font-medium flex items-center gap-1">
                        {selectedLog.patientJoined ? (
                          <><CheckCircle className="h-4 w-4 text-green-600" /> Joined</>
                        ) : (
                          <><XCircle className="h-4 w-4 text-red-600" /> Did not join</>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Symptoms */}
                {selectedLog.appointment?.symptoms && (
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-primary" />
                      Patient Symptoms
                    </h4>
                    <p className="p-3 bg-amber-50 text-amber-900 rounded-lg text-sm">
                      {selectedLog.appointment.symptoms}
                    </p>
                  </div>
                )}
                
                {/* Chat History */}
                {selectedLog.chatMessages && selectedLog.chatMessages.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      Chat History ({selectedLog.chatMessages.length} messages)
                    </h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto p-3 bg-slate-50 rounded-lg">
                      {selectedLog.chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`p-2 rounded-lg ${
                            msg.sender === 'doctor' 
                              ? 'bg-primary text-white ml-8' 
                              : 'bg-white border mr-8'
                          }`}
                        >
                          <p className="text-xs opacity-75 mb-1">
                            {msg.senderName} • {new Date(msg.timestamp).toLocaleTimeString()}
                          </p>
                          <p className="text-sm">{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Notes */}
                {selectedLog.notes && (
                  <div>
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      Notes
                    </h4>
                    <p className="p-3 bg-blue-50 text-blue-900 rounded-lg text-sm">
                      {selectedLog.notes}
                    </p>
                  </div>
                )}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VideoConsultationLogs;
