# Doctor Approval System - Visual UI Guide

## 🎨 Visual Overview of All States

### 1. New Doctor Registration - Profile Incomplete State

#### Doctor Dashboard View
```
┌─────────────────────────────────────────────────────────────────┐
│  🏥 CareAI - Doctor Dashboard                    🔔 Notifications │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ⚠️  COMPLETE YOUR PROFILE                                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  🟠  Complete Your Profile                                 │  │
│  │                                                            │  │
│  │  Your profile is incomplete. Please fill in all required  │  │
│  │  information including your specialization, experience,   │  │
│  │  consultation fee, bio, phone, address, and education to  │  │
│  │  submit your profile for admin approval.                  │  │
│  │                                                            │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │  Required Information:                               │  │  │
│  │  │  • Specialization                                    │  │  │
│  │  │  • Years of Experience                               │  │  │
│  │  │  • Consultation Fee                                  │  │  │
│  │  │  • Professional Bio                                  │  │  │
│  │  │  • Phone Number                                      │  │  │
│  │  │  • Address                                           │  │  │
│  │  │  • Education Details                                 │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  [Complete Profile →]                                      │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  Overview                                                         │
│  ┌────────────┬────────────┬────────────┬────────────┐          │
│  │ 👥 Patients│ 📅 Appts   │ ⏰ Time    │ 💰 Revenue │          │
│  │ 0          │ 0          │ 0h         │ ₹0         │          │
│  └────────────┴────────────┴────────────┴────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

#### Doctor Profile Page View
```
┌─────────────────────────────────────────────────────────────────┐
│  ← Back to Dashboard                                              │
│  Doctor Profile                                                   │
│  Manage your professional profile and availability                │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ⚠️  COMPLETE YOUR PROFILE (Same banner as dashboard)           │
│                                                                   │
│  Profile Information                                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  👤  Dr. John Doe              🟠 Profile Incomplete       │  │
│  │  Specialization: [Empty]                                   │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │  📧 Email: john@example.com                                │  │
│  │  📱 Phone: [Empty - Required]                              │  │
│  │  📍 Address: [Empty - Required]                            │  │
│  │  💰 Fee: [Empty - Required]                                │  │
│  │  📖 Bio: [Empty - Required]                                │  │
│  │  🎓 Education: [Empty - Required]                          │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  [Save Profile] (button active)                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

### 2. Profile Complete - Pending Approval State

#### Doctor Dashboard View
```
┌─────────────────────────────────────────────────────────────────┐
│  🏥 CareAI - Doctor Dashboard                    🔔 Notifications │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ⏳  PENDING ADMIN APPROVAL                                      │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  🟡  Pending Admin Approval                                │  │
│  │                                                            │  │
│  │  Thank you for completing your profile! Your application  │  │
│  │  is currently under review by our admin team. You will    │  │
│  │  receive an email notification once your profile is       │  │
│  │  approved.                                                 │  │
│  │                                                            │  │
│  │  ┌─────────────────────────────────────────────────────┐  │  │
│  │  │  ✓ Profile Submitted Successfully                    │  │  │
│  │  │                                                       │  │  │
│  │  │  Our team typically reviews profiles within 24       │  │  │
│  │  │  hours. Once approved, you'll be visible to patients │  │  │
│  │  │  and can start accepting appointments.               │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  What happens next?                                        │  │
│  │  • Admin reviews your credentials                          │  │
│  │  • You receive approval email                              │  │
│  │  • Profile becomes visible to patients                     │  │
│  │  • You can start accepting appointments                    │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  Overview (stats still show 0 until approved)                    │
└─────────────────────────────────────────────────────────────────┘
```

---

### 3. Admin View - Doctor Management

```
┌─────────────────────────────────────────────────────────────────┐
│  Admin Panel - Healthcare Management          [All (3)] [Approved (0)] [Pending (2)] [Blocked (0)]  │
├─────────────────────────────────────────────────────────────────┤
│  🔍 Search by name, email, or specialization...                  │
│                                                                   │
│  Registered Doctors                                               │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  👨‍⚕️  Dr. John Smith         🟡 Pending Approval          │  │
│  │  📧 john.smith@email.com                                   │  │
│  │  🩺 Cardiology  •  ⭐ 5 years  •  ⭐ 4.5                   │  │
│  │                                                            │  │
│  │  [👁️ View] [✅ Approve] [🚫 Block] [🗑️ Remove]           │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  👨‍⚕️  Dr. Sarah Jones       🟠 Profile Incomplete        │  │
│  │  📧 sarah.jones@email.com                                  │  │
│  │  🩺 Dermatology  •  ⭐ 3 years  •  ⭐ 4.7                  │  │
│  │                                                            │  │
│  │  [👁️ View] [⚠️ Profile Incomplete] (disabled)             │  │
│  │                 [🚫 Block] [🗑️ Remove]                    │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  👨‍⚕️  Dr. Mike Brown         ✅ Approved                 │  │
│  │  📧 mike.brown@email.com                                   │  │
│  │  🩺 Neurology  •  ⭐ 10 years  •  ⭐ 4.8                   │  │
│  │                                                            │  │
│  │  [👁️ View] [🚫 Block] [🗑️ Remove]                        │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

#### Admin Approve Action
```
Click [✅ Approve] button
        ↓
┌────────────────────────────────────┐
│  ✅ Success                        │
│  Doctor approved successfully      │
│  and notification email sent       │
└────────────────────────────────────┘
        ↓
Badge changes: 🟡 Pending → ✅ Approved
Button disappears (already approved)
Doctor receives email
```

---

### 4. Approved State - Doctor Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  🏥 CareAI - Doctor Dashboard                    🔔 Notifications │
├─────────────────────────────────────────────────────────────────┤
│  Welcome back, Dr. John Smith                                     │
│                                                                   │
│  (No banner - approved doctors don't see status banners)          │
│                                                                   │
│  Overview                                                         │
│  ┌────────────┬────────────┬────────────┬────────────┐          │
│  │ 👥 Patients│ 📅 Appts   │ ⏰ Time    │ 💰 Revenue │          │
│  │ 15 ↑12%   │ 28         │ 14.5h      │ ₹42,000↑8% │          │
│  └────────────┴────────────┴────────────┴────────────┘          │
│                                                                   │
│  Today's Appointments                                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  09:00 AM - Patient A - Video Consultation                 │  │
│  │  10:30 AM - Patient B - In-person                          │  │
│  │  02:00 PM - Patient C - Video Consultation                 │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

### 5. Blocked State - Doctor Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  🏥 CareAI - Doctor Dashboard                    🔔 Notifications │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  🚫  ACCOUNT BLOCKED                                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  🔴  Account Blocked                                        │  │
│  │                                                            │  │
│  │  Your account has been blocked by the administrator.      │  │
│  │  You cannot accept appointments or provide consultations  │  │
│  │  at this time. Please contact support for more           │  │
│  │  information.                                             │  │
│  │                                                            │  │
│  │  [Contact Support]                                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  (Dashboard features disabled/grayed out)                         │
└─────────────────────────────────────────────────────────────────┘
```

---

### 6. Patient View - Doctor Listings

#### Unapproved Doctors (Not Visible)
```
Patient sees: NO DOCTORS SHOWN
(Doctors with incomplete profiles or pending approval are hidden)
```

#### Approved Doctors (Visible)
```
┌─────────────────────────────────────────────────────────────────┐
│  Find Your Doctor                       🔍 Search...             │
│  [All] [Cardiology] [Dermatology] [Neurology]                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  👨‍⚕️  Dr. Mike Brown              ✅ Available           │  │
│  │  🩺 Neurology  •  ⭐ 10 years  •  ⭐⭐⭐⭐⭐ 4.8          │  │
│  │  💰 ₹1,500 per consultation                                │  │
│  │                                                            │  │
│  │  [View Profile] [Book Appointment]                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  (Only approved doctors shown - quality assured!)                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Color Coding Reference

### Status Colors
- 🟢 **Green (#22C55E)**: Approved - Active and working
- 🟡 **Yellow (#EAB308)**: Pending - Under review
- 🟠 **Orange (#F97316)**: Incomplete - Action needed
- 🔴 **Red (#EF4444)**: Blocked - Access denied

### Component Colors
- **Banner Background**: Light tint of status color
- **Banner Border**: 2px solid status color
- **Icon Background**: Solid status color with white icon
- **Text**: Dark shade of status color

---

## Icon Reference

| Icon | Meaning | Used In |
|------|---------|---------|
| ⚠️ | Warning/Action Required | Profile incomplete |
| ⏳ | Waiting/Pending | Under review |
| 🚫 | Blocked/Denied | Account suspended |
| ✅ | Approved/Success | Active doctor |
| 🟠 | Alert | Missing info |
| 🟡 | Info | In progress |
| 🔴 | Error | Critical issue |
| 🟢 | Success | All good |
| 👁️ | View | See details |
| 📧 | Email | Contact info |
| 📱 | Phone | Phone number |
| 🩺 | Medical | Specialization |
| ⭐ | Rating/Experience | Quality indicator |
| 💰 | Money | Consultation fee |

---

## Button States

### Approve Button
```
Disabled State (Profile Incomplete):
┌────────────────────────────┐
│  ⚠️ Profile Incomplete     │  ← Grayed out, not clickable
└────────────────────────────┘

Enabled State (Profile Complete):
┌────────────────────────────┐
│  ✅ Approve               │  ← Green, clickable
└────────────────────────────┘

After Approval:
(Button disappears or changes to "Approved")
```

### Block/Remove Buttons
```
Normal State:
┌──────────┐  ┌──────────┐
│ 🚫 Block │  │ 🗑️ Remove │
└──────────┘  └──────────┘

On Click → Opens modal for reason input
```

---

## Email Preview

### Approval Email
```
┌─────────────────────────────────────────────────┐
│  From: CareAI Notifications                     │
│  To: doctor@example.com                         │
│  Subject: Congratulations! Profile Approved     │
├─────────────────────────────────────────────────┤
│                                                 │
│  🏥 CareAI Notification                         │
│  ═══════════════════════════════════════════    │
│                                                 │
│  Hello Dr. John Smith,                          │
│                                                 │
│  You have received a new notification from      │
│  CareAI Healthcare Management System:           │
│                                                 │
│  ┌───────────────────────────────────────────┐ │
│  │  ✅ Congratulations! Your Doctor Profile  │ │
│  │     Has Been Approved                     │ │
│  │                                           │ │
│  │  Great news! Your CareAI doctor profile  │ │
│  │  has been reviewed and approved by our    │ │
│  │  admin team.                              │ │
│  │                                           │ │
│  │  You can now:                             │ │
│  │  ✓ Be visible to patients                │ │
│  │  ✓ Receive appointment requests           │ │
│  │  ✓ Start providing consultations          │ │
│  │  ✓ Build your practice on CareAI          │ │
│  └───────────────────────────────────────────┘ │
│                                                 │
│  [View in Dashboard]                            │
│                                                 │
│  This is an automated notification from CareAI  │
│  ───────────────────────────────────────────    │
└─────────────────────────────────────────────────┘
```

---

## Mobile Responsive Views

### Profile Incomplete Banner (Mobile)
```
┌────────────────────────────┐
│  ⚠️ Complete Your Profile  │
│                            │
│  Your profile is           │
│  incomplete. Fill all      │
│  required fields.          │
│                            │
│  Required:                 │
│  • Specialization          │
│  • Experience              │
│  • Fee                     │
│  • Bio                     │
│  • Phone                   │
│  • Address                 │
│  • Education               │
│                            │
│  [Complete Profile →]      │
└────────────────────────────┘
```

---

## Animation Flow

### Banner Entrance
```
Initial: opacity 0, y: -20px
         ↓ (0.3s ease-out)
Final:   opacity 1, y: 0px
```

### Status Change
```
Incomplete (🟠)
    ↓ (fade transition)
Pending (🟡)
    ↓ (fade transition)
Approved (banner disappears with fade-out)
```

### Button Hover
```
Normal → Hover (scale: 1.02, shadow increases)
Click → Scale: 0.98 (tactile feedback)
```

---

**This visual guide helps understand the complete user experience across all states and roles in the doctor approval system!**
