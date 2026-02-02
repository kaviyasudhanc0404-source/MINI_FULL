# Doctor Auto-Deletion System - Visual Guide

## 🎨 UI States

### 1. Normal Warning (> 24 hours remaining)
```
┌─────────────────────────────────────────────────────────────┐
│ ⏰ Profile Completion Deadline                              │
│ Complete your profile within 2 days to avoid account        │
│ deletion                                Time Remaining       │
│                                         ┌──────────────┐    │
│                                         │ 1 day and    │    │
│                                         │ 15 hours     │    │
│                                         └──────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ ℹ️  Complete Your Profile                                    │
│                                                              │
│ Your profile is incomplete. Please fill in all required     │
│ information...                                               │
│                                                              │
│ ⚠️ Auto-Deletion Policy                                      │
│ You have 1 day and 15 hours remaining to complete your      │
│ profile and set your availability. Accounts that remain     │
│ incomplete after 2 days (48 hours) will be automatically    │
│ deleted to maintain platform quality.                        │
│                                                              │
│ Completion Progress                                    31%   │
│ ████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░                  │
│                                                              │
│ Required Information:                                        │
│ • Specialization                                             │
│ • Years of Experience                                        │
│ • Consultation Fee                                           │
│ • Professional Bio                                           │
│ • Phone Number                                               │
│ • Address                                                    │
│ • Education Details                                          │
│ • At least one Certification                                 │
│ • At least one Language                                      │
│                                                              │
│ ┌──────────────────────┐  ┌─────────────────────┐          │
│ │ Complete Profile Now │  │  Set Availability   │          │
│ └──────────────────────┘  └─────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

**Color Scheme:**
- Banner: Orange gradient (from-orange-600 to-amber-600)
- Background: Light orange (orange-50)
- Border: Orange (border-orange-500)
- Text: Dark orange (text-orange-700/800)
- Progress Bar: Orange gradient

---

### 2. Urgent Warning (< 24 hours remaining)
```
┌─────────────────────────────────────────────────────────────┐
│ 🗑️  ⚠️ URGENT: Account Deletion Warning                     │
│ Your account will be permanently deleted if not              │
│ completed soon!                          Time Remaining      │
│                                         ┌──────────────┐    │
│                                         │   8 hours    │    │
│                                         │              │    │
│                                         └──────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ ℹ️  Complete Your Profile                                    │
│                                                              │
│ Your profile is incomplete. Please fill in all required     │
│ information...                                               │
│                                                              │
│ ⚠️ Auto-Deletion Policy                                      │
│ Your account will be automatically deleted in 8 hours if    │
│ you don't complete your profile and set your availability.  │
│ This action is irreversible!                                 │
│                                                              │
│ Completion Progress                                    17%   │
│ ████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░        │
│                                                              │
│ Required Information:                                        │
│ • Specialization                                             │
│ • Years of Experience                                        │
│ • Consultation Fee                                           │
│ • Professional Bio                                           │
│ • Phone Number                                               │
│ • Address                                                    │
│ • Education Details                                          │
│ • At least one Certification                                 │
│ • At least one Language                                      │
│                                                              │
│ ┌──────────────────────┐  ┌─────────────────────┐          │
│ │ Complete Profile Now │  │  Set Availability   │          │
│ └──────────────────────┘  └─────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

**Color Scheme:**
- Banner: RED gradient (from-red-600 to-red-700)
- Background: Light red (red-50)
- Border: Red (border-red-500)
- Text: Dark red (text-red-700/800)
- Progress Bar: Red gradient
- Trash Icon: PULSING animation

---

## 📊 Workflow Diagram

```
┌─────────────────┐
│ Doctor Registers│
│   (Day 0)       │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ Orange Warning Box Appears              │
│ Timer: "2 days remaining"               │
│ Progress: 100%                          │
└────────┬────────────────────────────────┘
         │
         ├─────────────► Complete Profile ──────► ┌──────────────┐
         │               & Availability            │ Pending      │
         │                                         │ Admin        │
         │                                         │ Approval     │
         ▼                                         └──────────────┘
┌─────────────────┐
│   Wait 30h      │
│   (Day 1+)      │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ Warning Notification Sent               │
│ "Complete profile within 18 hours"      │
└────────┬────────────────────────────────┘
         │
         ├─────────────► Complete Profile ──────► ┌──────────────┐
         │               & Availability            │ Account      │
         │                                         │ Saved!       │
         │                                         └──────────────┘
         ▼
┌─────────────────┐
│   Wait to 42h   │
│   (Day 2)       │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ RED Warning Box (URGENT)                │
│ Timer: "6 hours remaining"              │
│ Progress: 12%                           │
│ Trash icon pulsing                      │
└────────┬────────────────────────────────┘
         │
         ├─────────────► Complete Profile ──────► ┌──────────────┐
         │               & Availability            │ Account      │
         │                                         │ Saved!       │
         │                                         └──────────────┘
         ▼
┌─────────────────┐
│  Wait to 48h+   │
│  (Day 2+)       │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────┐
│ Auto-Deletion Job (2 AM Daily)          │
│ Account & All Data Deleted              │
│ ❌ PERMANENT - NO RECOVERY              │
└─────────────────────────────────────────┘
```

---

## 🔄 Backend Job Schedule

```
┌─────────────────────────────────────────────────────────┐
│                    Daily Schedule                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  2:00 AM ───────► Auto-Deletion Job                     │
│                   • Find accounts > 48h old             │
│                   • Delete appointments                 │
│                   • Delete notifications                │
│                   • Delete doctor record                │
│                   • Delete user account                 │
│                   • Log results                         │
│                                                          │
│  9:00 AM ───────► Warning Job                           │
│                   • Find accounts 30-36h old            │
│                   • Send warning notifications          │
│                   • Prevent duplicates                  │
│                   • Log warnings sent                   │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## 💾 Database Operations

### Deletion Order (maintains referential integrity)

```
1. Delete Appointments
   ┌────────────────────────────┐
   │ Appointment.deleteMany()   │
   │ { doctor: doctorId }       │
   └────────────────────────────┘
              │
              ▼
2. Delete Notifications
   ┌────────────────────────────┐
   │ Notification.deleteMany()  │
   │ { user: userId }           │
   │ { data.doctorId: doctorId }│
   └────────────────────────────┘
              │
              ▼
3. Delete Doctor Record
   ┌────────────────────────────┐
   │ Doctor.findByIdAndDelete() │
   │ (doctorId)                 │
   └────────────────────────────┘
              │
              ▼
4. Delete User Account
   ┌────────────────────────────┐
   │ User.findByIdAndDelete()   │
   │ (userId)                   │
   └────────────────────────────┘
              │
              ▼
          ✅ Complete
```

---

## 🎯 Timer Display Format

### Examples:

| Hours Remaining | Display                    |
|----------------|----------------------------|
| 48             | "2 days and 0 hours"       |
| 45             | "1 day and 21 hours"       |
| 30             | "1 day and 6 hours"        |
| 24             | "1 day and 0 hours"        |
| 18             | "18 hours"                 |
| 12             | "12 hours"                 |
| 6              | "6 hours"                  |
| 3              | "3 hours"                  |
| 1              | "1 hour"                   |
| 0              | "Expired"                  |

---

## 🎨 Progress Bar Animation

### Smooth countdown visualization

```
100% (48h) ████████████████████████████████████████████ Green zone
 75% (36h) ███████████████████████████████████░░░░░░░░░ Yellow zone
 50% (24h) ████████████████████████░░░░░░░░░░░░░░░░░░░ Orange → RED
 25% (12h) ████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ RED (urgent)
  0%  (0h) ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ Expired
```

**Animation:**
- Smooth width transition (1s ease-out)
- Color changes based on urgency
- Updates every minute

---

## 📝 Console Log Examples

### Successful Deletion
```
[Scheduler] Running auto-deletion job at 2024-01-15T02:00:00.000Z
[Auto-Delete Job] Starting incomplete doctor account cleanup...
[Auto-Delete Job] Found 3 incomplete doctor accounts to delete
[Auto-Delete Job] Deleting doctor account: Dr. John Smith (john@example.com)
[Auto-Delete Job] Successfully deleted account for john@example.com
[Auto-Delete Job] Deleting doctor account: Dr. Jane Doe (jane@example.com)
[Auto-Delete Job] Successfully deleted account for jane@example.com
[Auto-Delete Job] Deleting doctor account: Dr. Bob Wilson (bob@example.com)
[Auto-Delete Job] Successfully deleted account for bob@example.com
[Auto-Delete Job] Completed. Deleted: 3, Errors: 0
[Scheduler] Auto-deletion completed: { deleted: 3, errors: [] }
```

### Warning Job
```
[Scheduler] Running deletion warning job at 2024-01-15T09:00:00.000Z
[Warning Job] Checking for doctors approaching deletion deadline...
[Warning Job] Found 2 doctors to warn
[Warning Job] Warning sent to doctor john@example.com
[Warning Job] Warning sent to doctor jane@example.com
[Warning Job] Completed warning notification job
[Scheduler] Warning job completed
```

---

## 🔧 Quick Config Reference

### Change Time Window
```typescript
// backend/src/jobs/autoDeleteIncompleteDoctors.ts
const twoDaysAgo = new Date();
twoDaysAgo.setDate(twoDaysAgo.getDate() - 2); // ← Change this
```

### Change Job Times
```typescript
// backend/src/services/scheduler.ts
cron.schedule('0 2 * * *', ...);  // ← Deletion (2 AM)
cron.schedule('0 9 * * *', ...);  // ← Warning (9 AM)
```

### Cron Format
```
 ┌────────── minute (0-59)
 │ ┌──────── hour (0-23)
 │ │ ┌────── day of month (1-31)
 │ │ │ ┌──── month (1-12)
 │ │ │ │ ┌── day of week (0-6, Sunday=0)
 │ │ │ │ │
 * * * * *
```

---

## ✨ Animation Details

### Trash Icon Pulse (Urgent State)
```typescript
animate={{ scale: [1, 1.2, 1] }}
transition={{ repeat: Infinity, duration: 2 }}
```
Creates a breathing effect to draw attention.

### Card Entrance
```typescript
initial={{ opacity: 0, y: -20 }}
animate={{ opacity: 1, y: 0 }}
```
Smooth fade-in from top.

### Progress Bar Fill
```typescript
initial={{ width: 0 }}
animate={{ width: `${percentage}%` }}
transition={{ duration: 1, ease: 'easeOut' }}
```
Smooth width animation on load.

### Banner Height
```typescript
initial={{ height: 0 }}
animate={{ height: 'auto' }}
```
Reveals banner smoothly.

---

## 📱 Responsive Behavior

- Mobile: Single column, stacked buttons
- Tablet: Optimized spacing
- Desktop: Full layout with dual buttons

All text remains readable at any size.

---

## 🎯 User Actions Required

### Profile Completion (9 fields):
1. ✍️ Specialization
2. ✍️ Years of Experience
3. ✍️ Consultation Fee
4. ✍️ Professional Bio
5. ✍️ Phone Number
6. ✍️ Address
7. ✍️ Education Details
8. ✍️ At least one Certification
9. ✍️ At least one Language

### Availability Setup:
- ✍️ At least one day with time slots

**Both must be completed to avoid deletion.**

---

This visual guide provides a clear understanding of how the auto-deletion system looks and behaves from the user's perspective!
