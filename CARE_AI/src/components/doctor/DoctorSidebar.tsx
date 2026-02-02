import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  User, 
  UserCheck, 
  Calendar, 
  FileText, 
  LogOut,
  Stethoscope,
  Bot,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';

const DoctorSidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const [doctorProfile, setDoctorProfile] = useState<any>(null);
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const navigation = [
    { name: 'Dashboard', href: '/doctor/dashboard', icon: LayoutDashboard, badge: 0 },
    { name: 'Clinical AI Assistant', href: '/doctor/symptom-checker', icon: Bot, badge: 0 },
    { name: 'Patient Requests', href: '/doctor/patients', icon: UserCheck, badge: pendingRequestsCount },
    { name: 'Appointments', href: '/doctor/appointments', icon: Calendar, badge: 0 },
    { name: 'Consultation Logs', href: '/doctor/consultation-logs', icon: FileText, badge: 0 },
    { name: 'Availability', href: '/doctor/availability', icon: Calendar, badge: 0 },
    { name: 'Profile', href: '/doctor/profile', icon: User, badge: 0 },
  ];

  const isActive = (path: string) => location.pathname === path;

  const [hasAnimated, setHasAnimated] = React.useState(false);

  React.useEffect(() => {
    setHasAnimated(true);
    fetchDoctorProfile();
    fetchPendingRequestsCount();
    
    // Refresh pending requests count every 30 seconds
    const interval = setInterval(fetchPendingRequestsCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDoctorProfile = async () => {
    try {
      const response = await apiFetch<{ doctor: any }>('/api/doctors/profile');
      if (response.doctor) {
        setDoctorProfile(response.doctor);
      }
    } catch (error) {
      console.error('Error fetching doctor profile:', error);
    }
  };

  const fetchPendingRequestsCount = async () => {
    try {
      const response = await apiFetch<{ requests: any[] }>('/api/appointments/doctor/requests');
      if (response.requests) {
        const pendingCount = response.requests.filter(req => req.status === 'pending').length;
        setPendingRequestsCount(pendingCount);
      }
    } catch (error) {
      console.error('Error fetching pending requests count:', error);
    }
  };

  // Check if profile is incomplete
  const isProfileIncomplete = doctorProfile && !doctorProfile.profileCompleted;
  
  // Check if availability is not set (empty array or no availability)
  const isAvailabilityNotSet = doctorProfile && (!doctorProfile.availability || doctorProfile.availability.length === 0);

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
            <Stethoscope className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </motion.div>
          <div>
            <h2 className="font-bold text-base sm:text-lg bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">CareAI</h2>
            <p className="text-xs text-muted-foreground">Doctor Portal</p>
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
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all duration-300 group relative overflow-hidden ${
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
                      layoutId="doctorActiveNav"
                      className="absolute inset-0 bg-gradient-primary rounded-xl"
                      initial={false}
                      transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
                    />
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  
                  <motion.div
                    className="relative z-10"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "tween", duration: 0.2 }}
                  >
                    <item.icon className="h-5 w-5" />
                  </motion.div>
                  <span className="text-sm font-medium relative z-10 flex-1">{item.name}</span>
                  
                  {/* Badge for pending requests */}
                  {item.badge > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="relative z-10 px-2 py-0.5 text-xs font-bold rounded-full bg-orange-500 text-white shadow-lg"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                  
                  {/* Notification badge for Profile */}
                  {item.name === 'Profile' && isProfileIncomplete && (
                    <motion.div
                      className="relative z-10 flex items-center gap-1"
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
                  
                  {/* Notification badge for Availability */}
                  {item.name === 'Availability' && isAvailabilityNotSet && (
                    <motion.div
                      className="relative z-10 flex items-center gap-1"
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
          >
            <motion.div 
              className="w-10 h-10 rounded-full bg-gradient-hero flex items-center justify-center shadow-md flex-shrink-0 overflow-hidden"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "tween", duration: 0.2 }}
            >
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
              ) : (
                <User className="h-5 w-5 text-white" />
              )}
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Dr. {user.name}</p>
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

export default DoctorSidebar;