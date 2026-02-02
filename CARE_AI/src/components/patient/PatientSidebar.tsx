import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { isPatientProfileComplete, getProfileCompletionPercentage } from '@/lib/profileHelper';
import { apiFetch } from '@/lib/api';
import { 
  MessageSquare, 
  Users, 
  Camera, 
  Calendar, 
  Heart,
  User,
  LogOut,
  Home,
  Menu,
  X,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const PatientSidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pendingRatingsCount, setPendingRatingsCount] = useState(0);
  const [patientProfile, setPatientProfile] = useState<any>(null);
  const [profileComplete, setProfileComplete] = useState(true);

  const navigation = [
    { name: 'Dashboard', href: '/patient/dashboard', icon: Home },
    { name: 'Symptom Checker', href: '/patient/symptom-checker', icon: MessageSquare },
    { name: 'Find Doctors', href: '/patient/doctors', icon: Users },
    { name: 'Skin Prediction', href: '/patient/skin-prediction', icon: Camera },
    { name: 'Appointments', href: '/patient/appointments', icon: Calendar, badge: pendingRatingsCount },
    { name: 'Health Log', href: '/patient/health-log', icon: Heart },
    { name: 'Profile', href: '/patient/profile', icon: User, showAlert: !profileComplete },
  ];

  React.useEffect(() => {
    const fetchPendingRatings = async () => {
      try {
        const response = await apiFetch<{ appointments: any[] }>('/api/appointments/me');
        if (response.appointments && Array.isArray(response.appointments)) {
          const pending = response.appointments.filter((a: any) => 
            a.status === 'completed' && !a.hasRating
          ).length;
          setPendingRatingsCount(pending);
        }
      } catch (error) {
        console.error('Error fetching pending ratings:', error);
        setPendingRatingsCount(0);
      }
    };

    const fetchPatientProfile = async () => {
      try {
        const response = await apiFetch<{ user: any }>('/api/auth/me');
        if (response.user) {
          setPatientProfile(response.user);
          setProfileComplete(isPatientProfileComplete(response.user));
        }
      } catch (error) {
        console.error('Error fetching patient profile:', error);
      }
    };

    fetchPendingRatings();
    fetchPatientProfile();
    
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchPendingRatings();
      fetchPatientProfile();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const isActive = (path: string) => location.pathname === path;

  const [hasAnimated, setHasAnimated] = React.useState(false);

  React.useEffect(() => {
    setHasAnimated(true);
  }, []);

  const containerVariants = {
    hidden: { x: -280 },
    visible: {
      x: 0,
      transition: {
        type: "tween",
        duration: 0.3,
        ease: "easeOut",
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: { 
      x: 0, 
      opacity: 1,
      transition: {
        type: "tween",
        duration: 0.2,
        ease: "easeOut"
      }
    }
  };

  const SidebarContent = () => (
    <>
      {/* Header */}
      <motion.div variants={itemVariants} className="p-4 sm:p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <motion.div 
            className="bg-gradient-hero p-2 rounded-xl shadow-lg"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "tween", duration: 0.2 }}
          >
            <Heart className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </motion.div>
          <div>
            <h2 className="font-bold text-base sm:text-lg bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">CareAI</h2>
            <p className="text-xs text-muted-foreground">Patient Portal</p>
          </div>
        </div>
      </motion.div>

      {/* Navigation */}
      <nav className="flex-1 p-3 sm:p-4 space-y-2 overflow-y-auto">
        {navigation.map((item, index) => (
          <motion.div
            key={item.name}
            variants={itemVariants}
            custom={index}
          >
            <NavLink
              to={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                  isActive
                    ? 'bg-gradient-primary text-primary-foreground shadow-lg shadow-primary/30'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground hover:shadow-md'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.div
                      layoutId="patientActiveNav"
                      className="absolute inset-0 bg-gradient-primary rounded-xl"
                      initial={false}
                      transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
                    />
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  
                  <div className="flex items-center space-x-3 relative z-10">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: "tween", duration: 0.2 }}
                    >
                      <item.icon className="h-5 w-5" />
                    </motion.div>
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 relative z-10">
                    {item.badge > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="px-2 py-0.5 text-xs font-bold rounded-full bg-yellow-500 text-white shadow-lg"
                      >
                        {item.badge}
                      </motion.span>
                    )}
                    {item.showAlert && (
                      <motion.div
                        className="flex items-center gap-1"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 15 }}
                      >
                        <motion.div
                          className="w-2 h-2 bg-orange-500 rounded-full shadow-lg"
                          animate={{
                            scale: [1, 1.3, 1],
                            opacity: [1, 0.7, 1]
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                          }}
                        />
                        <span className="px-1.5 py-0.5 text-[10px] font-bold text-white bg-orange-500 rounded-full shadow-md">!</span>
                      </motion.div>
                    )}
                  </div>
                </>
              )}
            </NavLink>
          </motion.div>
        ))}
      </nav>

      {/* User Info & Logout Section */}
      <motion.div 
        variants={itemVariants}
        className="p-3 sm:p-4 border-t border-border mt-auto"
      >
        {/* User Info */}
        {user && (
          <motion.div 
            className="flex items-center space-x-3 p-2 mb-3 rounded-xl transition-colors hover:bg-muted/50 cursor-pointer"
            whileHover={{ x: 4 }}
            transition={{ type: "tween", duration: 0.2 }}
            onClick={() => {
              navigate('/patient/profile');
              setIsMobileMenuOpen(false);
            }}
          >
            <motion.div 
              className="w-10 h-10 rounded-full bg-gradient-hero flex items-center justify-center shadow-md flex-shrink-0"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "tween", duration: 0.2 }}
            >
              <User className="h-5 w-5 text-white" />
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </motion.div>
        )}

        {/* Sign Out Button */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          transition={{ type: "tween", duration: 0.2 }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              setIsMobileMenuOpen(false);
            }}
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 group"
          >
            <LogOut className="h-4 w-4 mr-2 group-hover:translate-x-[-2px] transition-transform" />
            Sign Out
          </Button>
        </motion.div>
      </motion.div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button - Fixed Position */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed top-4 left-4 z-50 md:hidden bg-card/95 backdrop-blur-sm shadow-lg border border-border"
      >
        {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
            className="fixed left-0 top-0 h-full w-64 bg-card/98 backdrop-blur-md border-r border-border z-50 flex flex-col shadow-2xl md:hidden"
          >
            <SidebarContent />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.div
        initial={hasAnimated ? false : "hidden"}
        animate="visible"
        variants={containerVariants}
        className="hidden md:flex fixed left-0 top-0 h-full w-64 bg-card/95 backdrop-blur-sm border-r border-border z-40 flex-col shadow-xl"
      >
        <SidebarContent />
      </motion.div>
    </>
  );
};

export default PatientSidebar;