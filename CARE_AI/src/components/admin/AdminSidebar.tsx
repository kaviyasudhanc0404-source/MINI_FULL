import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/api';
import { 
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  Bell,
  BarChart3,
  Settings,
  Shield,
  LogOut,
  Menu,
  X,
  User,
  Star
} from 'lucide-react';

const AdminSidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [badgeCounts, setBadgeCounts] = useState({
    pendingDoctors: 0,
    newPatients: 0,
    todayAppointments: 0,
    newRatings: 0
  });

  useEffect(() => {
    fetchBadgeCounts();
    // Refresh counts every 30 seconds
    const interval = setInterval(fetchBadgeCounts, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchBadgeCounts = async () => {
    try {
      // Get last viewed timestamps from localStorage
      const lastViewedDoctors = localStorage.getItem('admin_lastViewed_doctors') || new Date(0).toISOString();
      const lastViewedPatients = localStorage.getItem('admin_lastViewed_patients') || new Date(0).toISOString();
      const lastViewedAppointments = localStorage.getItem('admin_lastViewed_appointments') || new Date(0).toISOString();
      const lastViewedRatings = localStorage.getItem('admin_lastViewed_ratings') || new Date(0).toISOString();
      
      const params = new URLSearchParams({
        lastViewedDoctors,
        lastViewedPatients,
        lastViewedAppointments,
        lastViewedRatings,
        t: Date.now().toString()
      });
      
      const response = await apiFetch<{
        pendingDoctors: number;
        newPatients: number;
        todayAppointments: number;
        newRatings: number;
      }>(`/api/admin/sidebar-badges?${params}`);
      
      setBadgeCounts({
        pendingDoctors: response.pendingDoctors || 0,
        newPatients: response.newPatients || 0,
        todayAppointments: response.todayAppointments || 0,
        newRatings: response.newRatings || 0
      });
    } catch (error) {
      console.error('Failed to fetch badge counts:', error);
    }
  };

  const navigation = [
    { name: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard, badge: null },
    { 
      name: 'Doctors', 
      href: '/admin/doctors', 
      icon: Users, 
      badge: badgeCounts.pendingDoctors > 0 ? badgeCounts.pendingDoctors : null 
    },
    { 
      name: 'Patients', 
      href: '/admin/patients', 
      icon: UserCheck, 
      badge: badgeCounts.newPatients > 0 ? badgeCounts.newPatients : null 
    },
    { 
      name: 'Appointments', 
      href: '/admin/appointments', 
      icon: Calendar, 
      badge: badgeCounts.todayAppointments > 0 ? badgeCounts.todayAppointments : null 
    },
    { 
      name: 'Ratings & Reviews', 
      href: '/admin/ratings', 
      icon: Star, 
      badge: badgeCounts.newRatings > 0 ? badgeCounts.newRatings : null 
    },
    ...(user?.superAdmin ? [{ name: 'Admin Users', href: '/admin/create-admin', icon: Shield, badge: null }] : []),
    { name: 'Notifications', href: '/admin/notifications', icon: Bell, badge: null },
    { name: 'Reports', href: '/admin/reports', icon: BarChart3, badge: null },
    { name: 'Profile', href: '/admin/profile', icon: User, badge: null },
    { name: 'Settings', href: '/admin/settings', icon: Settings, badge: null },
  ];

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
        type: "tween" as const,
        duration: 0.3,
        ease: "easeOut" as const,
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
        type: "tween" as const,
        duration: 0.2,
        ease: "easeOut" as const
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
            <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
          </motion.div>
          <div>
            <h2 className="font-bold text-base sm:text-lg bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Admin Panel</h2>
            <p className="text-xs text-muted-foreground">Healthcare Management</p>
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
                      layoutId="adminActiveNav"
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
                  
                  {item.badge && (
                    <Badge 
                      variant="destructive" 
                      className="text-xs relative z-10"
                    >
                      {item.badge}
                    </Badge>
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
              className="w-10 h-10 rounded-full bg-gradient-hero flex items-center justify-center shadow-md flex-shrink-0"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "tween", duration: 0.2 }}
            >
              <User className="h-5 w-5 text-white" />
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">Administrator</p>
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

export default AdminSidebar;