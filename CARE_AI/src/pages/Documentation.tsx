import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

export default function Documentation() {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedSection(section);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedSection(null), 2000);
    });
  };

  const patientModuleContent = `PATIENT MODULE - DETAILED INFORMATION

Dashboard Overview:
- Comprehensive patient dashboard with quick access to all features
- View upcoming appointments with doctor details and countdown timers
- Recent consultations history with status indicators
- Health metrics tracking and visualization
- Quick action buttons for common tasks

Find Doctors Feature:
- Advanced search and filtering system
- Search by: Specialization, Location, Availability, Rating, Experience, Consultation Fee
- Real-time doctor availability status
- Doctor profiles with detailed information:
  * Specialization and qualifications
  * Years of experience
  * Patient ratings and reviews
  * Consultation fees
  * Available time slots
  * Hospital/clinic affiliations
- Interactive map view for location-based search
- Filter by online/in-person consultation options

Book Appointment System:
- User-friendly booking interface with step-by-step process
- Patient Information Form:
  * Full name (required)
  * Email address (required)
  * Phone number (required)
  * Age (required)
  * Medical history (optional)
- Appointment Details:
  * Select preferred date from calendar
  * Choose available time slots
  * Select consultation type (Online/In-person)
  * Describe symptoms and reason for visit
  * Add additional notes for doctor
- Instant confirmation with appointment details
- Email and SMS notifications
- Add to calendar functionality

Appointments Management:
- View all appointments in chronological order
- Filter by status:
  * Pending - Awaiting doctor confirmation
  * Confirmed - Doctor approved, scheduled
  * Completed - Consultation finished
  * Cancelled - Appointment cancelled
  * Declined - Doctor declined with reason
- Real-time status updates
- Appointment details include:
  * Doctor information and photo
  * Date, time, and consultation type
  * Symptoms and notes submitted
  * Status badge with color coding
  * Decline reason (if applicable)
  * Referral to another doctor (if referred)

Chat with Doctor:
- In-app messaging system for each appointment
- Real-time chat interface
- Message history preserved
- Send questions and receive responses
- Share additional information or documents
- Professional communication channel

Profile Management:
- Personal information update
- Contact details management
- Medical history recording
- Profile photo upload
- Emergency contact information
- Insurance details (if applicable)

Key Features:
✓ Intuitive and user-friendly interface
✓ Real-time updates and notifications
✓ Secure data handling
✓ Mobile responsive design
✓ 24/7 access to appointment information
✓ Search and filter capabilities
✓ Direct communication with doctors`;

  const doctorModuleContent = `DOCTOR MODULE - DETAILED INFORMATION

Dashboard Overview:
- Professional doctor dashboard with comprehensive analytics
- Today's appointment schedule with patient details
- Quick stats: Total patients, appointments today, pending requests
- Revenue tracking and consultation statistics
- Patient request notifications
- Quick access to all features

Patient Requests (Core Feature):
- Dedicated section for incoming appointment requests
- Real-time notification system for new requests
- Comprehensive request information display:
  * Patient personal details (name, email, phone, age)
  * Preferred appointment date and time
  * Consultation type preference (online/in-person)
  * Symptoms and health concerns
  * Additional notes from patient
  * Request timestamp
  * Patient contact information

Request Management Actions:
1. Accept Request:
   - One-click acceptance
   - Automatically confirms appointment
   - Updates status to "Confirmed"
   - Sends confirmation notification to patient
   - Adds to doctor's schedule

2. Decline Request:
   - Professional decline dialog
   - Mandatory reason field for transparency
   - Predefined decline reasons:
     * Schedule conflict
     * Not in area of expertise
     * Unavailable on requested date
     * Patient needs urgent care
     * Other (custom reason)
   - Updates status to "Declined"
   - Sends notification with reason to patient

3. Refer to Another Doctor:
   - Referral dialog with specialist selection
   - Specify recommended specialist type
   - Add referral notes
   - Maintains professional care continuity
   - Patient receives referral information

4. View Details:
   - Comprehensive patient information modal
   - Full medical history (if provided)
   - Previous consultations (if returning patient)
   - Contact information
   - Emergency contact details
   - Insurance information

5. Chat with Patient:
   - In-app messaging for each request
   - Pre-consultation communication
   - Answer patient questions
   - Request additional information
   - Clarify symptoms or concerns
   - Message history preserved
   - Real-time messaging interface

Request Filtering & Search:
- Filter by status: Pending, Confirmed, Declined
- Filter by consultation type: Online, In-person
- Search by patient name or symptoms
- Sort by date: Newest first, Oldest first, Urgent
- Date range selection

Profile & Availability Management:
- Professional profile with photo
- Specialization and qualifications
- Years of experience
- Consultation fee settings
- Available time slots configuration
- Hospital/clinic information
- Bio and credentials
- Patient rating and reviews display

Appointment Schedule:
- Calendar view of all appointments
- Daily, weekly, monthly views
- Color-coded by status
- Patient details on click
- Reschedule functionality
- Cancel with notification

Consultation Management:
- Mark appointments as completed
- Add consultation notes
- Prescriptions management
- Follow-up appointment scheduling
- Medical records upload

Analytics & Reports:
- Patient statistics
- Revenue tracking
- Appointment trends
- Performance metrics
- Patient satisfaction ratings

Key Features:
✓ Efficient request management workflow
✓ Professional communication tools
✓ Comprehensive patient information access
✓ Flexible accept/decline/refer options
✓ Real-time notifications
✓ Integrated chat system
✓ Calendar and schedule management
✓ Analytics and reporting
✓ Mobile responsive interface`;

  const adminModuleContent = `ADMIN MODULE - DETAILED INFORMATION

Dashboard Overview:
- Comprehensive administrative control panel
- Real-time statistics and analytics
- Quick stats cards:
  * Total Doctors (with breakdown)
  * Total Patients (active/blocked)
  * Total Appointments (today/total)
  * Platform revenue
- System health monitoring
- Recent activity feed
- Quick action buttons

Doctor Management (Comprehensive):
Doctor Listing View:
- Complete list of all registered doctors
- Flattened data structure for performance
- Display information:
  * Profile photo/avatar
  * Full name
  * Email address
  * Specialization
  * Years of experience
  * Consultation fee
  * Patient rating
  * Registration date
  * Approval status
  * Block status

Search & Filter System:
- Real-time search by:
  * Doctor name
  * Email address
  * Specialization
- Filter tabs:
  * All Doctors
  * Approved (verified and active)
  * Pending Approval (new registrations)
  * Blocked (suspended accounts)
- Cache-busting for real-time data (?t=timestamp)

Statistics Cards:
- Total Doctors: Overall count
- Approved: Active verified doctors
- Pending: Awaiting approval
- Blocked: Suspended accounts

Doctor Actions:

1. View Details:
   - Comprehensive information modal
   - Doctor profile with avatar
   - Personal information:
     * Full name
     * Email address
     * Specialization
     * Years of experience
     * Consultation fee
     * Patient rating
   - Account status:
     * Registration date
     * Approval status (Approved/Pending)
     * Block status (Active/Blocked)
   - Credentials and qualifications
   - Hospital/clinic affiliations

2. Approve Doctor:
   - For pending/new registrations
   - Verify credentials before approval
   - One-click approval process
   - Updates doctor status to "Approved"
   - Enables doctor to accept appointments
   - Sends approval notification
   - Makes doctor visible to patients

3. Block/Unblock Doctor:
   - Toggle blocking status
   - Updates both Doctor AND User models
   - Blocked doctors:
     * Cannot login to system
     * Cannot accept new appointments
     * Existing appointments handled gracefully
     * Return 403 error with message on login
   - Unblock restores full access
   - Real-time UI update with cache-busting
   - Button toggles between Block/Unblock
   - Status badge updates immediately
   - Toast notification confirms action

4. Remove Doctor:
   - Permanent deletion with confirmation
   - Warning dialog before removal
   - Deletes both User and Doctor records
   - Cancels all pending appointments
   - Irreversible action
   - Success notification

Status Indicators:
- Blocked: Red badge, priority indicator
- Pending Approval: Yellow badge, requires action
- Approved: Green badge, default status
- Proper default handling for edge cases

Patient Management:
Patient Listing View:
- Complete list of all registered patients
- Display information:
  * Profile photo/avatar
  * Full name
  * Email address
  * Phone number
  * Registration date
  * Block status
  * Number of appointments

Search & Filter:
- Real-time search by name or email
- Filter tabs:
  * All Patients
  * Active (not blocked)
  * Blocked (suspended)

Statistics:
- Total Patients: Overall count
- Active: Non-blocked patients
- Blocked: Suspended accounts

Patient Actions:

1. View Details:
   - Patient profile information
   - Personal details
   - Contact information
   - Medical history (if available)
   - Appointment history
   - Account status

2. Block/Unblock Patient:
   - Toggle blocking status
   - Updates User.isBlocked field
   - Blocked patients cannot login
   - 403 error with message on login attempt
   - Real-time UI update
   - Toast notification

3. Remove Patient:
   - Permanent deletion with confirmation
   - Deletes User record
   - Cancels pending appointments
   - Irreversible action

Appointments Overview:
- View all appointments across platform
- Filter by status, date, doctor, patient
- Appointment details and management
- Cancel or reschedule appointments
- Monitor consultation completion rates

System Features:
- Authentication-level blocking (prevents login)
- Dual model updates (User + Doctor/Patient)
- Real-time data refresh with cache-busting
- Error message propagation to UI
- Toast notifications for all actions
- Confirmation dialogs for destructive actions
- Responsive design for all screen sizes

Security & Data Integrity:
- Role-based access control (admin only)
- JWT authentication required
- Secure API endpoints (/api/admin/*)
- Database transaction safety
- Proper error handling
- Audit trail for admin actions

Key Features:
✓ Complete CRUD operations
✓ Real-time data updates
✓ Advanced search and filtering
✓ Authentication-level blocking
✓ Dual model update for doctors
✓ Comprehensive view dialogs
✓ Approval workflow for doctors
✓ Professional UI/UX
✓ Toast notifications
✓ Confirmation dialogs
✓ Status badges with color coding
✓ Cache-busting for fresh data
✓ Mobile responsive design
✓ Statistics and analytics
✓ Error handling and validation

Technical Implementation:
- Frontend: React + TypeScript
- API: RESTful with /api/admin/* routes
- Database: MongoDB with Mongoose
- Cache Strategy: Timestamp query parameters
- State Management: React hooks
- Notifications: Sonner toast library
- UI Components: shadcn/ui
- Styling: Tailwind CSS with teal theme`;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">CareAI Platform Documentation</h1>
        <p className="text-muted-foreground mb-6">Comprehensive module information for presentation</p>

        <Tabs defaultValue="patient" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="patient">Patient Module</TabsTrigger>
            <TabsTrigger value="doctor">Doctor Module</TabsTrigger>
            <TabsTrigger value="admin">Admin Module</TabsTrigger>
          </TabsList>

          <TabsContent value="patient">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Patient Module</CardTitle>
                    <CardDescription>Complete patient-side features and functionality</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(patientModuleContent, 'patient')}
                  >
                    {copiedSection === 'patient' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy All
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-lg overflow-auto max-h-[600px]">
                  {patientModuleContent}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="doctor">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Doctor Module</CardTitle>
                    <CardDescription>Complete doctor-side features and functionality</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(doctorModuleContent, 'doctor')}
                  >
                    {copiedSection === 'doctor' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy All
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-lg overflow-auto max-h-[600px]">
                  {doctorModuleContent}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admin">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Admin Module</CardTitle>
                    <CardDescription>Complete admin-side features and functionality</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(adminModuleContent, 'admin')}
                  >
                    {copiedSection === 'admin' ? (
                      <>
                        <Check className="h-4 w-4 mr-2" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy All
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-lg overflow-auto max-h-[600px]">
                  {adminModuleContent}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Usage Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>• Click the tabs above to switch between different modules</p>
            <p>• Click "Copy All" button to copy the entire module content to clipboard</p>
            <p>• Use the scrollable text area to read through all features</p>
            <p>• Paste the copied content directly into your PowerPoint presentation</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
