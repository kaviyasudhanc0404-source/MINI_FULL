import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import {
  Settings,
  Globe,
  Shield,
  Bell,
  Mail,
  CreditCard,
  Bot,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Users,
  Calendar,
  Database
} from 'lucide-react';

interface SystemSettings {
  // General
  siteName: string;
  siteUrl: string;
  supportEmail: string;
  supportPhone: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  
  // Registration
  allowUserRegistration: boolean;
  allowDoctorRegistration: boolean;
  requireEmailVerification: boolean;
  autoApproveDoctors: boolean;
  doctorVerificationDays: number;
  
  // Appointments
  maxAppointmentsPerPatientPerDay: number;
  maxDoctorsPerPatient: number;
  appointmentCancellationHours: number;
  enableAppointmentRating: boolean;
  
  // Notifications
  emailNotifications: boolean;
  appointmentReminderEnabled: boolean;
  appointmentReminderHours: number;
  doctorApprovalNotifications: boolean;
  patientNotifications: boolean;
  
  // Email Config
  emailHost: string;
  emailPort: number;
  emailSecure: boolean;
  emailUser: string;
  emailPassword: string;
  emailFrom: string;
  
  // Security
  sessionTimeoutMinutes: number;
  maxLoginAttempts: number;
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSymbols: boolean;
  twoFactorAuthEnabled: boolean;
  
  // AI Settings
  geminiApiKey: string;
  groqApiKey: string;
  aiChatbotEnabled: boolean;
  skinPredictionEnabled: boolean;
  maxChatHistoryMessages: number;
  
  // Payment
  paymentGatewayEnabled: boolean;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  platformFeePercentage: number;
  currencyCode: string;
  
  // File Upload
  maxFileUploadSizeMB: number;
  allowedFileTypes: string[];
  maxImagesPerUpload: number;
  
  // Platform
  termsAndConditionsUrl: string;
  privacyPolicyUrl: string;
  auditLogRetentionDays: number;
  enablePlatformReviews: boolean;
}

const AdminSettings: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setIsFetching(true);
      const response = await apiFetch<{ settings: SystemSettings }>('/api/admin/settings');
      setSettings(response.settings);
    } catch (error: any) {
      toast.error('Failed to load settings', {
        description: error.message || 'Please try refreshing the page'
      });
    } finally {
      setIsFetching(false);
    }
  };

  const handleSettingChange = (field: string, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
    setHasChanges(true);
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    
    setIsLoading(true);
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      
      toast.success('Settings saved successfully!', {
        description: 'All changes have been applied'
      });
      setHasChanges(false);
      fetchSettings(); // Refresh to get masked passwords
    } catch (error: any) {
      toast.error('Failed to save settings', {
        description: error.message || 'Please try again'
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isFetching || !settings) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <RefreshCw className="h-12 w-12 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
        >
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-xl" style={{ backgroundColor: '#30C4D8' }}>
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold">System Settings</h1>
              <p className="text-muted-foreground">Manage your healthcare platform configuration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <Badge variant="secondary" className="gap-1">
                <AlertCircle className="h-3 w-3" />
                Unsaved Changes
              </Badge>
            )}
            <Badge variant="secondary" className="w-fit gap-1">
              <Shield className="h-3 w-3" />
              Admin Access
            </Badge>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-xl font-bold">
                    {settings.maintenanceMode ? 'Maintenance' : 'Active'}
                  </p>
                </div>
                <div className="p-2 rounded-lg" style={{ backgroundColor: settings.maintenanceMode ? '#fef2f2' : '#f0fdf4' }}>
                  {settings.maintenanceMode ? 
                    <AlertCircle className="h-5 w-5 text-red-600" /> :
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                  }
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Registrations</p>
                  <p className="text-xl font-bold">
                    {settings.allowUserRegistration ? 'Open' : 'Closed'}
                  </p>
                </div>
                <Users className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">AI Features</p>
                  <p className="text-xl font-bold">
                    {settings.aiChatbotEnabled ? 'Enabled' : 'Disabled'}
                  </p>
                </div>
                <Bot className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Payments</p>
                  <p className="text-xl font-bold">
                    {settings.paymentGatewayEnabled ? 'Active' : 'Inactive'}
                  </p>
                </div>
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Settings Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="general" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-7 h-auto p-1 gap-1">
              <TabsTrigger value="general" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Globe className="h-4 w-4" />
                <span className="hidden sm:inline">General</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Users</span>
              </TabsTrigger>
              <TabsTrigger value="appointments" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Appointments</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Bell className="h-4 w-4" />
                <span className="hidden sm:inline">Notifications</span>
              </TabsTrigger>
              <TabsTrigger value="email" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Mail className="h-4 w-4" />
                <span className="hidden sm:inline">Email</span>
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Security</span>
              </TabsTrigger>
              <TabsTrigger value="advanced" className="flex items-center gap-2 p-2 text-xs md:text-sm">
                <Database className="h-4 w-4" />
                <span className="hidden sm:inline">Advanced</span>
              </TabsTrigger>
            </TabsList>

            {/* General Settings Tab */}
            <TabsContent value="general" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Site Configuration</CardTitle>
                  <CardDescription>Basic website settings and information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="siteName">Site Name</Label>
                      <Input
                        id="siteName"
                        value={settings.siteName}
                        onChange={(e) => handleSettingChange('siteName', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="siteUrl">Site URL</Label>
                      <Input
                        id="siteUrl"
                        type="url"
                        value={settings.siteUrl}
                        onChange={(e) => handleSettingChange('siteUrl', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="supportEmail">Support Email</Label>
                      <Input
                        id="supportEmail"
                        type="email"
                        value={settings.supportEmail}
                        onChange={(e) => handleSettingChange('supportEmail', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supportPhone">Support Phone</Label>
                      <Input
                        id="supportPhone"
                        type="tel"
                        value={settings.supportPhone}
                        onChange={(e) => handleSettingChange('supportPhone', e.target.value)}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Maintenance Mode</Label>
                        <p className="text-sm text-muted-foreground">
                          Temporarily disable access to the platform
                        </p>
                      </div>
                      <Switch
                        checked={settings.maintenanceMode}
                        onCheckedChange={(checked) => handleSettingChange('maintenanceMode', checked)}
                      />
                    </div>

                    {settings.maintenanceMode && (
                      <div className="space-y-2">
                        <Label htmlFor="maintenanceMessage">Maintenance Message</Label>
                        <Textarea
                          id="maintenanceMessage"
                          rows={3}
                          value={settings.maintenanceMessage}
                          onChange={(e) => handleSettingChange('maintenanceMessage', e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Legal & Compliance</CardTitle>
                  <CardDescription>Terms, privacy policy, and data retention</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="termsUrl">Terms & Conditions URL</Label>
                      <Input
                        id="termsUrl"
                        type="url"
                        placeholder="https://example.com/terms"
                        value={settings.termsAndConditionsUrl}
                        onChange={(e) => handleSettingChange('termsAndConditionsUrl', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="privacyUrl">Privacy Policy URL</Label>
                      <Input
                        id="privacyUrl"
                        type="url"
                        placeholder="https://example.com/privacy"
                        value={settings.privacyPolicyUrl}
                        onChange={(e) => handleSettingChange('privacyPolicyUrl', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="auditRetention">Audit Log Retention (days)</Label>
                    <Input
                      id="auditRetention"
                      type="number"
                      min="30"
                      max="365"
                      value={settings.auditLogRetentionDays}
                      onChange={(e) => handleSettingChange('auditLogRetentionDays', parseInt(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      How long to keep system audit logs (recommended: 90 days)
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users & Registration Tab */}
            <TabsContent value="users" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Registration Settings</CardTitle>
                  <CardDescription>Control user and doctor registration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Allow User Registration</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow new patients to register accounts
                        </p>
                      </div>
                      <Switch
                        checked={settings.allowUserRegistration}
                        onCheckedChange={(checked) => handleSettingChange('allowUserRegistration', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Allow Doctor Registration</Label>
                        <p className="text-sm text-muted-foreground">
                          Allow new doctors to apply for accounts
                        </p>
                      </div>
                      <Switch
                        checked={settings.allowDoctorRegistration}
                        onCheckedChange={(checked) => handleSettingChange('allowDoctorRegistration', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Require Email Verification</Label>
                        <p className="text-sm text-muted-foreground">
                          Users must verify email before accessing platform
                        </p>
                      </div>
                      <Switch
                        checked={settings.requireEmailVerification}
                        onCheckedChange={(checked) => handleSettingChange('requireEmailVerification', checked)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Doctor Approval Settings</CardTitle>
                  <CardDescription>Configure doctor verification process</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Auto-Approve Doctors</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically approve doctor registrations without manual review
                      </p>
                    </div>
                    <Switch
                      checked={settings.autoApproveDoctors}
                      onCheckedChange={(checked) => handleSettingChange('autoApproveDoctors', checked)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="verificationDays">Doctor Verification Period (days)</Label>
                    <Input
                      id="verificationDays"
                      type="number"
                      min="1"
                      max="30"
                      value={settings.doctorVerificationDays}
                      onChange={(e) => handleSettingChange('doctorVerificationDays', parseInt(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Period for sending profile completion reminders to doctors
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Appointments Tab */}
            <TabsContent value="appointments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Appointment Settings</CardTitle>
                  <CardDescription>Configure appointment booking rules</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxAppointmentsPerDay">Max Appointments Per Patient/Day</Label>
                      <Input
                        id="maxAppointmentsPerDay"
                        type="number"
                        min="1"
                        max="10"
                        value={settings.maxAppointmentsPerPatientPerDay}
                        onChange={(e) => handleSettingChange('maxAppointmentsPerPatientPerDay', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="maxDoctors">Max Active Doctors Per Patient</Label>
                      <Input
                        id="maxDoctors"
                        type="number"
                        min="1"
                        max="20"
                        value={settings.maxDoctorsPerPatient}
                        onChange={(e) => handleSettingChange('maxDoctorsPerPatient', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cancellationHours">Cancellation Deadline (hours before)</Label>
                    <Input
                      id="cancellationHours"
                      type="number"
                      min="1"
                      max="72"
                      value={settings.appointmentCancellationHours}
                      onChange={(e) => handleSettingChange('appointmentCancellationHours', parseInt(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Patients can't cancel appointments within this time window
                    </p>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Appointment Ratings</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow patients to rate and review appointments
                      </p>
                    </div>
                    <Switch
                      checked={settings.enableAppointmentRating}
                      onCheckedChange={(checked) => handleSettingChange('enableAppointmentRating', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Platform Reviews</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow users to leave reviews about the platform
                      </p>
                    </div>
                    <Switch
                      checked={settings.enablePlatformReviews}
                      onCheckedChange={(checked) => handleSettingChange('enablePlatformReviews', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Notifications Tab */}
            <TabsContent value="notifications" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                  <CardDescription>Configure notification preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Email Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Enable email notifications globally
                        </p>
                      </div>
                      <Switch
                        checked={settings.emailNotifications}
                        onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Appointment Reminders</Label>
                        <p className="text-sm text-muted-foreground">
                          Send reminders before appointments
                        </p>
                      </div>
                      <Switch
                        checked={settings.appointmentReminderEnabled}
                        onCheckedChange={(checked) => handleSettingChange('appointmentReminderEnabled', checked)}
                      />
                    </div>

                    {settings.appointmentReminderEnabled && (
                      <div className="space-y-2 ml-6">
                        <Label htmlFor="reminderHours">Reminder Time (hours before)</Label>
                        <Select
                          value={settings.appointmentReminderHours.toString()}
                          onValueChange={(value) => handleSettingChange('appointmentReminderHours', parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1">1 hour</SelectItem>
                            <SelectItem value="2">2 hours</SelectItem>
                            <SelectItem value="6">6 hours</SelectItem>
                            <SelectItem value="12">12 hours</SelectItem>
                            <SelectItem value="24">24 hours</SelectItem>
                            <SelectItem value="48">48 hours</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Doctor Approval Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Notify doctors when their account is approved
                        </p>
                      </div>
                      <Switch
                        checked={settings.doctorApprovalNotifications}
                        onCheckedChange={(checked) => handleSettingChange('doctorApprovalNotifications', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Patient Notifications</Label>
                        <p className="text-sm text-muted-foreground">
                          Send notifications to patients for important updates
                        </p>
                      </div>
                      <Switch
                        checked={settings.patientNotifications}
                        onCheckedChange={(checked) => handleSettingChange('patientNotifications', checked)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Email Configuration Tab */}
            <TabsContent value="email" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>SMTP Configuration</CardTitle>
                  <CardDescription>Configure email server settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="emailHost">SMTP Host</Label>
                      <Input
                        id="emailHost"
                        placeholder="smtp.gmail.com"
                        value={settings.emailHost}
                        onChange={(e) => handleSettingChange('emailHost', e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="emailPort">SMTP Port</Label>
                      <Input
                        id="emailPort"
                        type="number"
                        placeholder="587"
                        value={settings.emailPort}
                        onChange={(e) => handleSettingChange('emailPort', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emailUser">SMTP Username/Email</Label>
                    <Input
                      id="emailUser"
                      type="email"
                      placeholder="your-email@gmail.com"
                      value={settings.emailUser}
                      onChange={(e) => handleSettingChange('emailUser', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emailPassword">SMTP Password/App Password</Label>
                    <Input
                      id="emailPassword"
                      type="password"
                      placeholder="Enter new password to change"
                      value={settings.emailPassword}
                      onChange={(e) => handleSettingChange('emailPassword', e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      For Gmail, use an App Password. Leave as ******** to keep current password.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="emailFrom">From Email Address</Label>
                    <Input
                      id="emailFrom"
                      type="email"
                      placeholder="noreply@careai-health.com"
                      value={settings.emailFrom}
                      onChange={(e) => handleSettingChange('emailFrom', e.target.value)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Use SSL/TLS</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable secure connection (recommended)
                      </p>
                    </div>
                    <Switch
                      checked={settings.emailSecure}
                      onCheckedChange={(checked) => handleSettingChange('emailSecure', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Security Tab */}
            <TabsContent value="security" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Configure authentication and access controls</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                      <Input
                        id="sessionTimeout"
                        type="number"
                        min="15"
                        max="480"
                        value={settings.sessionTimeoutMinutes}
                        onChange={(e) => handleSettingChange('sessionTimeoutMinutes', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                      <Input
                        id="maxLoginAttempts"
                        type="number"
                        min="3"
                        max="10"
                        value={settings.maxLoginAttempts}
                        onChange={(e) => handleSettingChange('maxLoginAttempts', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-4">
                    <h4 className="font-medium">Password Requirements</h4>
                    
                    <div className="space-y-2">
                      <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
                      <Input
                        id="passwordMinLength"
                        type="number"
                        min="6"
                        max="32"
                        value={settings.passwordMinLength}
                        onChange={(e) => handleSettingChange('passwordMinLength', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Require Uppercase Letters</Label>
                      <Switch
                        checked={settings.passwordRequireUppercase}
                        onCheckedChange={(checked) => handleSettingChange('passwordRequireUppercase', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Require Numbers</Label>
                      <Switch
                        checked={settings.passwordRequireNumbers}
                        onCheckedChange={(checked) => handleSettingChange('passwordRequireNumbers', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label>Require Symbols</Label>
                      <Switch
                        checked={settings.passwordRequireSymbols}
                        onCheckedChange={(checked) => handleSettingChange('passwordRequireSymbols', checked)}
                      />
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Two-Factor Authentication (2FA)</Label>
                      <p className="text-sm text-muted-foreground">
                        Require 2FA for admin accounts
                      </p>
                    </div>
                    <Switch
                      checked={settings.twoFactorAuthEnabled}
                      onCheckedChange={(checked) => handleSettingChange('twoFactorAuthEnabled', checked)}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Advanced Tab */}
            <TabsContent value="advanced" className="space-y-6">
              {/* AI Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle>AI & Chatbot Settings</CardTitle>
                  <CardDescription>Configure AI features and API keys</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable AI Chatbot</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable AI-powered health assistant
                      </p>
                    </div>
                    <Switch
                      checked={settings.aiChatbotEnabled}
                      onCheckedChange={(checked) => handleSettingChange('aiChatbotEnabled', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Skin Disease Prediction</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable ML-based skin disease diagnosis
                      </p>
                    </div>
                    <Switch
                      checked={settings.skinPredictionEnabled}
                      onCheckedChange={(checked) => handleSettingChange('skinPredictionEnabled', checked)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="geminiKey">Gemini API Key</Label>
                    <Input
                      id="geminiKey"
                      type="password"
                      placeholder="Enter new key to change"
                      value={settings.geminiApiKey}
                      onChange={(e) => handleSettingChange('geminiApiKey', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="groqKey">GROQ API Key</Label>
                    <Input
                      id="groqKey"
                      type="password"
                      placeholder="Enter new key to change"
                      value={settings.groqApiKey}
                      onChange={(e) => handleSettingChange('groqApiKey', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxChatHistory">Max Chat History Messages</Label>
                    <Input
                      id="maxChatHistory"
                      type="number"
                      min="10"
                      max="200"
                      value={settings.maxChatHistoryMessages}
                      onChange={(e) => handleSettingChange('maxChatHistoryMessages', parseInt(e.target.value))}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle>Payment Gateway Settings</CardTitle>
                  <CardDescription>Configure Razorpay payment integration</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Payment Gateway</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable online payments for appointments
                      </p>
                    </div>
                    <Switch
                      checked={settings.paymentGatewayEnabled}
                      onCheckedChange={(checked) => handleSettingChange('paymentGatewayEnabled', checked)}
                    />
                  </div>

                  {settings.paymentGatewayEnabled && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="razorpayKey">Razorpay Key ID</Label>
                        <Input
                          id="razorpayKey"
                          placeholder="rzp_test_xxxxx"
                          value={settings.razorpayKeyId}
                          onChange={(e) => handleSettingChange('razorpayKeyId', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="razorpaySecret">Razorpay Key Secret</Label>
                        <Input
                          id="razorpaySecret"
                          type="password"
                          placeholder="Enter new secret to change"
                          value={settings.razorpayKeySecret}
                          onChange={(e) => handleSettingChange('razorpayKeySecret', e.target.value)}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="platformFee">Platform Fee (%)</Label>
                          <Input
                            id="platformFee"
                            type="number"
                            min="0"
                            max="50"
                            step="0.1"
                            value={settings.platformFeePercentage}
                            onChange={(e) => handleSettingChange('platformFeePercentage', parseFloat(e.target.value))}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="currency">Currency Code</Label>
                          <Select
                            value={settings.currencyCode}
                            onValueChange={(value) => handleSettingChange('currencyCode', value)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                              <SelectItem value="USD">USD - US Dollar</SelectItem>
                              <SelectItem value="EUR">EUR - Euro</SelectItem>
                              <SelectItem value="GBP">GBP - British Pound</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              {/* File Upload Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>File Upload Settings</CardTitle>
                  <CardDescription>Configure file upload limits and types</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="maxFileSize">Max File Size (MB)</Label>
                      <Input
                        id="maxFileSize"
                        type="number"
                        min="1"
                        max="50"
                        value={settings.maxFileUploadSizeMB}
                        onChange={(e) => handleSettingChange('maxFileUploadSizeMB', parseInt(e.target.value))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="maxImages">Max Images Per Upload</Label>
                      <Input
                        id="maxImages"
                        type="number"
                        min="1"
                        max="20"
                        value={settings.maxImagesPerUpload}
                        onChange={(e) => handleSettingChange('maxImagesPerUpload', parseInt(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Allowed File Types</Label>
                    <div className="text-sm text-muted-foreground space-y-1">
                      {settings.allowedFileTypes.map((type, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                          <span>{type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Fixed Save Button */}
          <div className="sticky bottom-0 bg-background border-t pt-4 pb-2">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {hasChanges ? 'You have unsaved changes' : 'All changes saved'}
              </div>
              <Button
                size="lg"
                onClick={handleSaveSettings}
                disabled={isLoading || !hasChanges}
                style={{ backgroundColor: hasChanges ? '#30C4D8' : undefined }}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save All Changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminSettings;
