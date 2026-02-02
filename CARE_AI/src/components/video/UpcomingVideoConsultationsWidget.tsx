import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Video, 
  Calendar, 
  Clock, 
  User, 
  AlertCircle,
  ArrowRight,
  Loader2
} from 'lucide-react';
import useVideoConsultations from '@/hooks/useVideoConsultations';

interface UpcomingVideoConsultationsWidgetProps {
  isDoctor?: boolean;
  maxItems?: number;
}

const UpcomingVideoConsultationsWidget: React.FC<UpcomingVideoConsultationsWidgetProps> = ({ 
  isDoctor = false,
  maxItems = 3 
}) => {
  const navigate = useNavigate();
  const { upcomingConsultations, loading, canJoinConsultation } = useVideoConsultations();

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    }
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getTimeUntil = (scheduledTime: string) => {
    const scheduled = new Date(scheduledTime);
    const now = new Date();
    const diff = scheduled.getTime() - now.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes <= 0) return 'Starting now!';
    if (minutes < 60) return `In ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `In ${hours} hour${hours > 1 ? 's' : ''}`;
    const days = Math.floor(hours / 24);
    return `In ${days} day${days > 1 ? 's' : ''}`;
  };

  if (loading) {
    return (
      <Card className="border-slate-200 shadow-sm rounded-2xl">
        <CardContent className="p-6 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading consultations...</p>
        </CardContent>
      </Card>
    );
  }

  if (upcomingConsultations.length === 0) {
    return (
      <Card className="border-slate-200 shadow-sm rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            Upcoming Video Consultations
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-2">
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Video className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-sm text-muted-foreground">No upcoming video consultations</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayItems = upcomingConsultations.slice(0, maxItems);

  return (
    <Card className="border-slate-200 shadow-sm rounded-2xl overflow-hidden">
      <CardHeader className="pb-2 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/30">
        <CardTitle className="text-lg font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            Upcoming Video Consultations
          </span>
          <Badge variant="secondary" className="text-xs">
            {upcomingConsultations.length} scheduled
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-3">
          {displayItems.map((session, idx) => {
            const canJoin = canJoinConsultation(session);
            
            return (
              <div key={session._id}>
                <div className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                  canJoin 
                    ? 'bg-green-50 dark:bg-green-950/30 border border-green-200' 
                    : 'bg-slate-50 dark:bg-slate-800'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    canJoin ? 'bg-green-500' : 'bg-primary/10'
                  }`}>
                    <Video className={`h-5 w-5 ${canJoin ? 'text-white' : 'text-primary'}`} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm truncate">
                        {isDoctor 
                          ? session.appointment.patientName
                          : `Dr. ${session.appointment.doctor.user.name}`
                        }
                      </span>
                      {canJoin && (
                        <Badge className="bg-green-500 text-white text-xs animate-pulse">
                          Ready
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(session.appointment.preferredDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatTime(session.appointment.preferredTime)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0">
                    {canJoin ? (
                      <Button 
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => navigate(`/video-consultation/${session.appointment._id}`)}
                      >
                        Join Now
                      </Button>
                    ) : (
                      <span className="text-xs font-medium text-muted-foreground">
                        {getTimeUntil(session.scheduledStartTime)}
                      </span>
                    )}
                  </div>
                </div>
                
                {idx < displayItems.length - 1 && <Separator className="my-2" />}
              </div>
            );
          })}
        </div>
        
        {upcomingConsultations.length > maxItems && (
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full mt-3"
            onClick={() => navigate(isDoctor ? '/doctor/appointments' : '/patient/appointments')}
          >
            View all {upcomingConsultations.length} consultations
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default UpcomingVideoConsultationsWidget;
