# Doctor Account Auto-Deletion System

## Overview
This system automatically deletes doctor accounts that haven't completed their profile and availability settings within 2 days (48 hours) of registration. This ensures the platform maintains high quality and only active, serious doctors remain in the system.

## Features

### 1. **Countdown Timer Warning Box**
- Displays on doctor dashboard when profile is incomplete
- Shows real-time countdown of remaining time
- Changes from orange (normal) to red (urgent) when less than 24 hours remain
- Includes progress bar showing time remaining percentage
- Two action buttons: "Complete Profile Now" and "Set Availability"

### 2. **Auto-Deletion Policy**
Accounts are automatically deleted if:
- Profile is not completed within 48 hours of registration
- Availability is not set within 48 hours of registration
- Account is not yet approved by admin

### 3. **Scheduled Jobs**
Two scheduled jobs run daily:

#### Warning Job (9:00 AM daily)
- Identifies doctors with 18-24 hours remaining
- Sends warning notifications
- Prevents duplicate warnings

#### Deletion Job (2:00 AM daily)
- Finds accounts older than 48 hours with incomplete profiles
- Deletes related data (appointments, notifications)
- Removes doctor and user records
- Logs all deletion activity

## Technical Implementation

### Frontend Changes

#### DoctorApprovalStatus.tsx
```tsx
- Added countdown timer using date-fns
- Real-time updates every minute
- Urgency indicator when < 24 hours remain
- Enhanced visual design with gradients
- Auto-deletion policy warning box
- Progress bar showing completion percentage
```

#### DoctorProfile.tsx
```tsx
- Added createdAt to profile state
- Passes createdAt to DoctorApprovalStatus component
```

### Backend Changes

#### Doctor Routes (`/api/doctors/profile`)
```typescript
- Now returns createdAt timestamp
- Allows frontend to calculate remaining time
```

#### Auto-Deletion Job (`backend/src/jobs/autoDeleteIncompleteDoctors.ts`)
```typescript
Functions:
1. autoDeleteIncompleteDoctors()
   - Finds doctors > 48 hours old with incomplete profiles
   - Deletes appointments, notifications, doctor record, user account
   - Returns deletion results and errors

2. sendDeletionWarnings()
   - Finds doctors 30-36 hours old with incomplete profiles
   - Sends warning notifications (once per doctor)
   - Helps doctors avoid deletion
```

#### Scheduler Service (`backend/src/services/scheduler.ts`)
```typescript
- Initializes cron jobs on server startup
- Deletion job: Daily at 2:00 AM
- Warning job: Daily at 9:00 AM
- Optional development mode initial check
```

#### Server Initialization (`backend/src/index.ts`)
```typescript
- Imports and calls initializeScheduler()
- Runs after MongoDB connection established
```

### Dependencies Added

#### Backend (`package.json`)
```json
{
  "dependencies": {
    "node-cron": "^3.0.3"
  },
  "devDependencies": {
    "@types/node-cron": "^3.0.11"
  }
}
```

#### Frontend
```json
- date-fns (already installed)
- Used for countdown calculations and formatting
```

## Installation

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Restart Backend Server
```bash
npm run dev
```

The scheduler will automatically initialize on server start.

## Configuration

### Cron Schedule Customization
Edit `backend/src/services/scheduler.ts`:

```typescript
// Current schedule
'0 2 * * *' // 2:00 AM daily - Deletion job
'0 9 * * *' // 9:00 AM daily - Warning job

// Cron format: minute hour day month day-of-week
// Examples:
'0 */6 * * *'  // Every 6 hours
'30 1 * * *'   // 1:30 AM daily
'0 0 * * 0'    // Midnight every Sunday
```

### Development Mode Testing
The scheduler runs an initial check 5 seconds after server start in development mode. To disable:

```typescript
// Comment out in scheduler.ts
if (process.env.NODE_ENV === 'development') {
  // ... testing code
}
```

## User Experience Flow

### Day 0 (Registration)
1. Doctor registers account
2. Sees orange warning box: "Complete Your Profile"
3. Timer shows "2 days remaining"

### Day 1 (24-30 hours)
1. Warning notification sent via system
2. Warning box turns orange with emphasis
3. Timer shows "1 day and X hours remaining"

### Day 2 (< 24 hours)
1. Warning box turns RED
2. Urgent messaging: "URGENT: Account Deletion Warning"
3. Pulsing trash icon animation
4. Timer shows "X hours remaining"

### Day 2+ (48 hours passed)
1. Auto-deletion job runs at 2:00 AM
2. Account and all related data deleted
3. Doctor cannot login anymore

## Required Profile Fields

For profile to be considered "complete":
- ✅ Specialization
- ✅ Years of Experience (can be 0)
- ✅ Consultation Fee (can be 0)
- ✅ Professional Bio
- ✅ Phone Number
- ✅ Address
- ✅ Education Details
- ✅ At least one Certification
- ✅ At least one Language
- ✅ At least one Availability slot

## Logging & Monitoring

### Console Logs
```
[Scheduler] Initializing scheduled jobs...
[Scheduler] All scheduled jobs initialized successfully
[Auto-Delete Job] Starting incomplete doctor account cleanup...
[Auto-Delete Job] Found X incomplete doctor accounts to delete
[Auto-Delete Job] Deleting doctor account: Dr. Name (email@example.com)
[Auto-Delete Job] Successfully deleted account for email@example.com
[Auto-Delete Job] Completed. Deleted: X, Errors: X
[Warning Job] Checking for doctors approaching deletion deadline...
[Warning Job] Found X doctors to warn
[Warning Job] Warning sent to doctor email@example.com
```

### Error Handling
- Individual deletion failures don't stop the job
- Errors are logged and tracked
- Job continues with remaining accounts
- Fatal errors are logged and thrown

## Database Operations

### Deletion Process (in order)
1. Delete all Appointments associated with doctor
2. Delete all Notifications for the user/doctor
3. Delete Doctor record
4. Delete User account

This order maintains referential integrity and prevents orphaned records.

## Security Considerations

1. **Data Cleanup**: All related data is properly deleted
2. **No Reversibility**: Deletions are permanent - no recovery
3. **Admin Bypass**: Approved doctors are never auto-deleted
4. **Grace Period**: 48-hour window is sufficient for serious users
5. **Notifications**: Multiple warnings before deletion

## Testing

### Manual Test (Development)
```typescript
// In backend/src/services/scheduler.ts
// The dev mode check runs 5 seconds after server start

// Or run directly:
import { autoDeleteIncompleteDoctors } from './jobs/autoDeleteIncompleteDoctors.js';
await autoDeleteIncompleteDoctors();
```

### Create Test Account
1. Register as doctor
2. Don't complete profile
3. Wait 48+ hours (or modify createdAt in MongoDB)
4. Run deletion job
5. Verify account is deleted

### Verify Frontend
1. Register as doctor
2. Login and view dashboard
3. Verify warning box appears
4. Check countdown timer updates
5. Verify color changes at 24 hours
6. Test "Complete Profile" button

## Maintenance

### Database Cleanup
The auto-deletion job handles cleanup automatically. No manual intervention needed.

### Job Status Check
Monitor console logs for:
- Job execution times
- Number of accounts deleted
- Any errors during deletion

### Adjusting Time Window
To change the 48-hour window, modify:

```typescript
// backend/src/jobs/autoDeleteIncompleteDoctors.ts
const twoDaysAgo = new Date();
twoDaysAgo.setDate(twoDaysAgo.getDate() - 2); // Change this number
```

## Future Enhancements

Potential improvements:
1. Email notifications before deletion
2. SMS reminders for urgent cases
3. Admin dashboard showing pending deletions
4. Configurable time window per deployment
5. Export deleted account data for audit trail
6. Soft delete with 7-day recovery period
7. Different timeframes for different specializations

## Support & Troubleshooting

### Jobs Not Running
1. Check server logs for scheduler initialization
2. Verify MongoDB connection is established
3. Check system time zone settings
4. Verify node-cron is installed

### Countdown Not Showing
1. Check if createdAt is being returned by API
2. Verify profile.createdAt is passed to component
3. Check browser console for errors
4. Ensure date-fns is installed

### Accounts Not Being Deleted
1. Check if jobs are running (see console logs)
2. Verify query conditions in autoDeleteIncompleteDoctors
3. Check if doctors match all deletion criteria
4. Look for errors in deletion logs

## Contact
For issues or questions about this system, check the implementation files:
- Frontend: `CARE_AI/src/components/DoctorApprovalStatus.tsx`
- Backend Jobs: `backend/src/jobs/autoDeleteIncompleteDoctors.ts`
- Scheduler: `backend/src/services/scheduler.ts`
