import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import Landing from "@/pages/Landing";
import Login from "@/pages/auth/Login";
import Signup from "@/pages/auth/Signup";
import About from "@/pages/About";
import Features from "@/pages/Features";
import Doctors from "@/pages/Doctors";
import DoctorProfilePublic from "@/pages/DoctorProfilePublic";
import Contact from "@/pages/Contact";
import PatientDashboard from "@/pages/patient/PatientDashboard";
import SymptomChecker from "@/pages/patient/SymptomChecker";
import PatientDoctors from "@/pages/patient/PatientDoctors";
import SkinPrediction from "@/pages/patient/SkinPrediction";
import PatientAppointments from "@/pages/patient/PatientAppointments";
import HealthLog from "@/pages/patient/HealthLog";
import PatientProfile from "@/pages/patient/PatientProfile";
import DoctorDashboard from "@/pages/doctor/DoctorDashboard";
import DoctorProfile from "@/pages/doctor/DoctorProfile";
import DoctorAvailability from "@/pages/doctor/DoctorAvailability";
import PatientRequests from "@/pages/doctor/PatientRequests";
import DoctorAppointments from "@/pages/doctor/DoctorAppointments";
import ConsultationLogs from "@/pages/doctor/ConsultationLogs";
import VideoConsultationLogs from "@/pages/doctor/VideoConsultationLogs";
import DoctorSymptomChecker from "@/pages/doctor/DoctorSymptomChecker";
import DoctorRAGClinicalAssistant from "@/pages/doctor/DoctorRAGClinicalAssistant";
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import DoctorManagement from '@/pages/admin/DoctorManagement';
import PatientManagement from '@/pages/admin/PatientManagement';
import AppointmentManagement from '@/pages/admin/AppointmentManagement';
import AdminRatings from '@/pages/admin/AdminRatings';
import NotificationCenter from '@/pages/admin/NotificationCenter';
import ReportsAnalytics from '@/pages/admin/ReportsAnalytics';
import AdminSettings from '@/pages/admin/AdminSettings';
import AdminCreation from '@/pages/admin/AdminCreation';
import AdminProfile from '@/pages/admin/AdminProfile';
import NotFound from "@/pages/NotFound";
import { VideoConsultationRoom, VideoConsultationSummary } from "@/components/video";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Landing />} />
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<Signup />} />
              <Route path="about" element={<About />} />
              <Route path="features" element={<Features />} />
              <Route path="doctors" element={<Doctors />} />
              <Route path="doctor-profile/:id" element={<DoctorProfilePublic />} />
              <Route path="contact" element={<Contact />} />
              
              {/* Patient Routes */}
              <Route path="patient/dashboard" element={<PatientDashboard />} />
              <Route path="patient/symptom-checker" element={<SymptomChecker />} />
              <Route path="patient/doctors" element={<PatientDoctors />} />
              <Route path="patient/doctor-profile/:id" element={<DoctorProfilePublic />} />
              <Route path="patient/skin-prediction" element={<SkinPrediction />} />
              <Route path="patient/appointments" element={<PatientAppointments />} />
              <Route path="patient/health-log" element={<HealthLog />} />
              <Route path="patient/profile" element={<PatientProfile />} />
              
              {/* Doctor Routes */}
              <Route path="doctor/dashboard" element={<DoctorDashboard />} />
              <Route path="doctor/profile" element={<DoctorProfile />} />
              <Route path="doctor/availability" element={<DoctorAvailability />} />
              <Route path="doctor/patients" element={<PatientRequests />} />
              <Route path="doctor/appointments" element={<DoctorAppointments />} />
              <Route path="doctor/consultation-logs" element={<ConsultationLogs />} />
              <Route path="doctor/video-logs" element={<VideoConsultationLogs />} />
              <Route path="doctor/symptom-checker" element={<DoctorRAGClinicalAssistant />} />
              <Route path="doctor/clinical-assistant" element={<DoctorRAGClinicalAssistant />} />
              
              {/* Video Consultation Routes */}
              <Route path="video-consultation/:appointmentId" element={<VideoConsultationRoom />} />
              <Route path="video-consultation/summary/:appointmentId" element={<VideoConsultationSummary />} />
              
              {/* Admin Routes */}
              <Route path="admin/*" element={<AdminLayout />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="doctors" element={<DoctorManagement />} />
                <Route path="patients" element={<PatientManagement />} />
                <Route path="appointments" element={<AppointmentManagement />} />
                <Route path="ratings" element={<AdminRatings />} />
                <Route path="notifications" element={<NotificationCenter />} />
                <Route path="reports" element={<ReportsAnalytics />} />
                <Route path="profile" element={<AdminProfile />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="create-admin" element={<AdminCreation />} />
              </Route>
              
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
