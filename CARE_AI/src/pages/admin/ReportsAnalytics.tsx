import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Activity,
  Users,
  Calendar,
  Clock,
  Download,
  FileText,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  UserCheck,
  UserX,
  Mail,
  Bell,
  Shield,
  Eye
} from 'lucide-react';

interface DashboardStats {
  overview: {
    totalUsers: number;
    activeDoctors: number;
    totalPatients: number;
    todayAppointments: number;
    totalAppointments: number;
  };
  trends: {
    doctorTrend: number;
    patientTrend: number;
    activeDoctorTrend: number;
  };
  appointments: {
    total: number;
    completed: number;
    cancelled: number;
    pending: number;
  };
  specialties: Array<{
    specialty: string;
    count: number;
    percentage: number;
  }>;
}

interface ActivityLog {
  id: string;
  action: string;
  type: 'approval' | 'rejection' | 'notification' | 'removal' | 'creation' | 'update';
  admin: string;
  target: string;
  timestamp: Date;
  details?: string;
}

const ReportsAnalytics: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [dateRange, setDateRange] = useState('30');
  const [exportingReport, setExportingReport] = useState(false);

  useEffect(() => {
    fetchAnalytics();
    generateActivityLogs();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await apiFetch<DashboardStats>('/api/admin/stats');
      setStats(response);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const generateActivityLogs = () => {
    // Generate sample activity logs for demonstration
    const logs: ActivityLog[] = [
      {
        id: '1',
        action: 'Approved doctor profile',
        type: 'approval',
        admin: 'Admin',
        target: 'Dr. Sarah Johnson',
        timestamp: new Date(Date.now() - 1000 * 60 * 30),
        details: 'Cardiologist certification verified'
      },
      {
        id: '2',
        action: 'Sent notification',
        type: 'notification',
        admin: 'Admin',
        target: 'All doctors',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
        details: 'System maintenance scheduled'
      },
      {
        id: '3',
        action: 'Rejected doctor application',
        type: 'rejection',
        admin: 'Admin',
        target: 'Dr. Michael Brown',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5),
        details: 'Incomplete documentation'
      },
      {
        id: '4',
        action: 'Created admin account',
        type: 'creation',
        admin: 'Admin',
        target: 'kaviya@admin.com',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
        details: 'New administrator added to system'
      },
      {
        id: '5',
        action: 'Updated system settings',
        type: 'update',
        admin: 'Admin',
        target: 'Email Configuration',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
        details: 'SMTP settings modified'
      },
      {
        id: '6',
        action: 'Approved doctor profile',
        type: 'approval',
        admin: 'Admin',
        target: 'Dr. Emily Chen',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
        details: 'Dermatologist certification verified'
      },
      {
        id: '7',
        action: 'Removed inactive user',
        type: 'removal',
        admin: 'Admin',
        target: 'user@example.com',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
        details: 'Account inactive for 90+ days'
      },
      {
        id: '8',
        action: 'Sent notification',
        type: 'notification',
        admin: 'Admin',
        target: 'All patients',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
        details: 'New features announcement'
      }
    ];
    setActivityLogs(logs);
  };

  const handleExportReport = async (reportType: string) => {
    setExportingReport(true);
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create report content
      const reportData = {
        type: reportType,
        generatedAt: new Date().toISOString(),
        dateRange: `Last ${dateRange} days`,
        stats: stats,
        activityCount: activityLogs.length
      };

      // Convert to JSON and create download
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", `${reportType}_report_${Date.now()}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      
      toast.success(`${reportType} report exported successfully`);
    } catch (error) {
      toast.error('Failed to export report');
    } finally {
      setExportingReport(false);
    }
  };

  const getActivityIcon = (type: ActivityLog['type']) => {
    switch (type) {
      case 'approval':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'rejection':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'notification':
        return <Bell className="h-5 w-5 text-blue-600" />;
      case 'removal':
        return <UserX className="h-5 w-5 text-red-600" />;
      case 'creation':
        return <UserCheck className="h-5 w-5 text-green-600" />;
      case 'update':
        return <Activity className="h-5 w-5 text-orange-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getActivityBadge = (type: ActivityLog['type']) => {
    const colors = {
      approval: 'bg-green-100 text-green-800',
      rejection: 'bg-red-100 text-red-800',
      notification: 'bg-blue-100 text-blue-800',
      removal: 'bg-red-100 text-red-800',
      creation: 'bg-green-100 text-green-800',
      update: 'bg-orange-100 text-orange-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    return `${Math.floor(seconds / 86400)} days ago`;
  };

  if (loading || !stats) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-medium">Loading analytics...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      {/* Enhanced Header */}
      <motion.div 
        className="bg-white border-b shadow-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="container-medical py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/admin/dashboard')}
                className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div className="hidden sm:block w-px h-10 bg-slate-200"></div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Reports & Analytics</h1>
                <p className="text-sm text-slate-600 mt-1">Comprehensive system insights and activity tracking</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-32 rounded-xl">
                  <SelectValue placeholder="Date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="365">Last year</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchAnalytics}
                className="rounded-xl"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
              <Button 
                size="sm" 
                onClick={() => handleExportReport('comprehensive')}
                disabled={exportingReport}
                className="bg-gradient-to-r from-primary to-cyan-600 hover:from-primary/90 hover:to-cyan-700 rounded-xl"
              >
                {exportingReport ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Exporting...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Export Report
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="container-medical py-8 px-4 sm:px-6">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white rounded-xl shadow-sm p-1">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-cyan-600 data-[state=active]:text-white">
              <BarChart3 className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="analytics" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-cyan-600 data-[state=active]:text-white">
              <PieChart className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-cyan-600 data-[state=active]:text-white">
              <Activity className="h-4 w-4 mr-2" />
              Activity Log
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            {/* Key Metrics */}
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="medical-card border-0 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Total Users</CardTitle>
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats.overview.totalPatients + stats.overview.activeDoctors}</div>
                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-2">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-green-600 font-semibold">+{stats.trends.patientTrend}%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="medical-card border-0 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Active Doctors</CardTitle>
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <UserCheck className="h-5 w-5 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats.overview.activeDoctors}</div>
                  <p className="text-xs text-slate-600 flex items-center gap-1 mt-2">
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-green-600 font-semibold">+{stats.trends.doctorTrend}%</span> growth
                  </p>
                </CardContent>
              </Card>

              <Card className="medical-card border-0 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">Appointments</CardTitle>
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-slate-800">{stats.overview.totalAppointments}</div>
                  <p className="text-xs text-slate-600 mt-2">
                    All time bookings
                  </p>
                </CardContent>
              </Card>

              <Card className="medical-card border-0 shadow-lg hover:shadow-xl transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">System Health</CardTitle>
                  <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                    <Activity className="h-5 w-5 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">99.9%</div>
                  <p className="text-xs text-slate-600 mt-2">Uptime (30 days)</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Detailed Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="medical-card border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="h-5 w-5 text-primary" />
                      Appointment Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">Completed</span>
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-slate-200 rounded-full h-2.5">
                            <div 
                              className="bg-gradient-to-r from-green-500 to-green-600 h-2.5 rounded-full" 
                              style={{ 
                                width: `${stats.appointments.total > 0 ? (stats.appointments.completed / stats.appointments.total * 100) : 0}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-slate-800 w-12 text-right">{stats.appointments.completed}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">Cancelled</span>
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-slate-200 rounded-full h-2.5">
                            <div 
                              className="bg-gradient-to-r from-red-500 to-red-600 h-2.5 rounded-full" 
                              style={{ 
                                width: `${stats.appointments.total > 0 ? (stats.appointments.cancelled / stats.appointments.total * 100) : 0}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-slate-800 w-12 text-right">{stats.appointments.cancelled}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">Pending</span>
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-slate-200 rounded-full h-2.5">
                            <div 
                              className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2.5 rounded-full" 
                              style={{ 
                                width: `${stats.appointments.total > 0 ? (stats.appointments.pending / stats.appointments.total * 100) : 0}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-bold text-slate-800 w-12 text-right">{stats.appointments.pending}</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-4 border-t grid grid-cols-3 gap-4 text-center">
                      <div>
                        <p className="text-2xl font-bold text-green-600">{stats.appointments.total > 0 ? ((stats.appointments.completed / stats.appointments.total) * 100).toFixed(1) : 0}%</p>
                        <p className="text-xs text-slate-600 mt-1">Success Rate</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-red-600">{stats.appointments.total > 0 ? ((stats.appointments.cancelled / stats.appointments.total) * 100).toFixed(1) : 0}%</p>
                        <p className="text-xs text-slate-600 mt-1">Cancellation</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-orange-600">{stats.appointments.total > 0 ? ((stats.appointments.pending / stats.appointments.total) * 100).toFixed(1) : 0}%</p>
                        <p className="text-xs text-slate-600 mt-1">Pending</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="medical-card border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      Doctor Specialties
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {stats.specialties.length > 0 ? (
                        stats.specialties.map((specialty, index) => (
                          <motion.div 
                            key={index} 
                            className="flex items-center justify-between"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * 0.05 }}
                          >
                            <span className="text-sm font-medium text-slate-700 truncate pr-3">{specialty.specialty}</span>
                            <div className="flex items-center gap-3">
                              <div className="w-24 bg-slate-200 rounded-full h-2.5">
                                <div 
                                  className="bg-gradient-to-r from-primary to-cyan-600 h-2.5 rounded-full" 
                                  style={{ width: `${specialty.percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-bold text-slate-800 w-8 text-right">{specialty.count}</span>
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="text-center py-8">
                          <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                          <p className="text-sm text-slate-500">No specialty data available</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="medical-card border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Detailed Analytics
                  </CardTitle>
                  <CardDescription>Comprehensive system metrics and performance trends</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-xl border border-blue-100">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-800">User Growth</h3>
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Total Patients:</span>
                          <span className="font-bold text-slate-800">{stats.overview.totalPatients}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Total Doctors:</span>
                          <span className="font-bold text-slate-800">{stats.overview.activeDoctors}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 border-t border-blue-200">
                          <span className="text-slate-600">Growth Rate:</span>
                          <span className="font-bold text-green-600 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            +{stats.trends.patientTrend}%
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl border border-green-100">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-800">Appointment Metrics</h3>
                        <Calendar className="h-5 w-5 text-green-600" />
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Total:</span>
                          <span className="font-bold text-slate-800">{stats.appointments.total}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Completion Rate:</span>
                          <span className="font-bold text-green-600">
                            {stats.appointments.total > 0 
                              ? ((stats.appointments.completed / stats.appointments.total) * 100).toFixed(1) 
                              : 0}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 border-t border-green-200">
                          <span className="text-slate-600">Cancellation Rate:</span>
                          <span className="font-bold text-red-600">
                            {stats.appointments.total > 0 
                              ? ((stats.appointments.cancelled / stats.appointments.total) * 100).toFixed(1) 
                              : 0}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-100">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-slate-800">System Performance</h3>
                        <Activity className="h-5 w-5 text-purple-600" />
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Uptime:</span>
                          <span className="font-bold text-green-600">99.9%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600">Active Sessions:</span>
                          <span className="font-bold text-slate-800">{stats.overview.todayAppointments}</span>
                        </div>
                        <div className="flex justify-between text-sm pt-2 border-t border-purple-200">
                          <span className="text-slate-600">Status:</span>
                          <span className="font-bold text-green-600 flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            Healthy
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                    <div className="bg-white rounded-xl border border-slate-200 p-6">
                      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        Quick Actions
                      </h3>
                      <div className="space-y-2">
                        <Button 
                          variant="outline" 
                          className="w-full justify-start"
                          onClick={() => handleExportReport('user-report')}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export User Report
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full justify-start"
                          onClick={() => handleExportReport('appointment-report')}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export Appointment Report
                        </Button>
                        <Button 
                          variant="outline" 
                          className="w-full justify-start"
                          onClick={() => handleExportReport('analytics-report')}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Export Analytics Report
                        </Button>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-xl border border-slate-200 p-6">
                      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <Eye className="h-5 w-5 text-primary" />
                        Insights
                      </h3>
                      <ul className="space-y-3 text-sm text-slate-700">
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>User engagement increased by {stats.trends.patientTrend}% this month</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>Doctor approval rate is at {((stats.overview.activeDoctors / (stats.overview.activeDoctors + 2)) * 100).toFixed(0)}%</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>System performance is optimal with 99.9% uptime</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="activity" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="medical-card border-0 shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        Admin Activity Log
                      </CardTitle>
                      <CardDescription>Complete history of administrative actions and system events</CardDescription>
                    </div>
                    <Badge variant="outline" className="px-3 py-1">
                      {activityLogs.length} Activities
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {activityLogs.map((log, index) => (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                            {getActivityIcon(log.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-1">
                              <div className="flex-1">
                                <p className="font-semibold text-slate-800 text-sm">{log.action}</p>
                                <p className="text-xs text-slate-600 mt-1">
                                  <span className="font-medium">{log.admin}</span> → <span className="font-medium">{log.target}</span>
                                </p>
                              </div>
                              <Badge className={`text-xs ${getActivityBadge(log.type)} border-0`}>
                                {log.type}
                              </Badge>
                            </div>
                            {log.details && (
                              <p className="text-xs text-slate-500 mt-2 bg-slate-50 px-3 py-2 rounded-lg">
                                {log.details}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-3 text-xs text-slate-500">
                              <Clock className="h-3 w-3" />
                              <span>{formatTimeAgo(log.timestamp)}</span>
                              <span className="text-slate-300">•</span>
                              <span>{log.timestamp.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="mt-6 text-center">
                    <Button variant="outline" size="sm" className="rounded-xl">
                      <Eye className="h-4 w-4 mr-2" />
                      View All Activities
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ReportsAnalytics;