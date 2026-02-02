import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Video, 
  Clock, 
  Calendar, 
  User,
  AlertCircle
} from 'lucide-react';

interface UpcomingConsultation {
  _id: string;
  scheduledStartTime: string;
  status: string;
  appointment: {
    _id: string;
    preferredDate: string;
    preferredTime: string;
    patientName: string;
    doctor: {
      _id: string;
      specialization: string;
      user: {
        name: string;
      };
    };
    patient: {
      _id: string;
      name: string;
    };
  };
}

interface VideoConsultationCardProps {
  consultation: UpcomingConsultation;
  isDoctor?: boolean;
}

const VideoConsultationCard: React.FC<VideoConsultationCardProps> = ({ 
  consultation, 
  isDoctor = false 
}) => {
  const navigate = useNavigate();
  
  const scheduledTime = new Date(consultation.scheduledStartTime);
  const now = new Date();
  const timeDiff = scheduledTime.getTime() - now.getTime();
  const minutesUntil = Math.floor(timeDiff / 60000);
  
  // Can join 5 minutes before scheduled time
  const canJoinNow = minutesUntil <= 5 && minutesUntil >= -15;
  const isSoon = minutesUntil > 0 && minutesUntil <= 30;
  const isOverdue = minutesUntil < 0 && minutesUntil >= -15;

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

  const getTimeStatus = () => {
    if (canJoinNow) {
      return {
        text: isOverdue ? 'Started' : 'Ready to Join',
        color: 'text-green-500 bg-green-500/10'
      };
    }
    if (isSoon) {
      return {
        text: `In ${minutesUntil} min`,
        color: 'text-yellow-500 bg-yellow-500/10'
      };
    }
    return {
      text: formatTime(consultation.appointment.preferredTime),
      color: 'text-slate-500 bg-slate-500/10'
    };
  };

  const timeStatus = getTimeStatus();

  return (
    <Card className={`overflow-hidden transition-all hover:shadow-md ${
      canJoinNow ? 'border-green-500/50 bg-green-50/50 dark:bg-green-950/20' : ''
    }`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <Video className="h-4 w-4 text-primary flex-shrink-0" />
              <span className="text-sm font-medium text-primary">Video Consultation</span>
              <Badge variant="secondary" className={`text-xs ${timeStatus.color}`}>
                {timeStatus.text}
              </Badge>
            </div>
            
            <h3 className="font-semibold text-base truncate">
              {isDoctor 
                ? consultation.appointment.patientName
                : `Dr. ${consultation.appointment.doctor.user.name}`
              }
            </h3>
            
            <p className="text-sm text-muted-foreground">
              {consultation.appointment.doctor.specialization}
            </p>
            
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(consultation.appointment.preferredDate)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatTime(consultation.appointment.preferredTime)}
              </span>
            </div>
          </div>
          
          {/* Action */}
          <div className="flex-shrink-0">
            {canJoinNow ? (
              <Button 
                size="sm"
                className="bg-green-600 hover:bg-green-700"
                onClick={() => navigate(`/video-consultation/${consultation.appointment._id}`)}
              >
                <Video className="h-4 w-4 mr-1" />
                Join Now
              </Button>
            ) : (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate(`/video-consultation/${consultation.appointment._id}`)}
              >
                View Details
              </Button>
            )}
          </div>
        </div>
        
        {/* Warning for almost starting */}
        {isSoon && !canJoinNow && (
          <div className="mt-3 flex items-center gap-2 text-sm text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 rounded-md px-3 py-2">
            <AlertCircle className="h-4 w-4" />
            <span>Starting soon! Make sure you're ready to join.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default VideoConsultationCard;
