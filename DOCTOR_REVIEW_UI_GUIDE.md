# 🎨 Doctor Review Modal - Visual UI Guide

## Modal Layout Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│ 🔷 Review Doctor Profile                                      [✕]   │
│ Dr. John Smith • john.smith@email.com                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│ ⚠️ Incomplete Profile                                              │
│ Some required fields are missing. Profile cannot be approved       │
│ until all required information is provided.                        │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 👤 Specialization *Required                              ✅ │   │
│ │ Cardiology                                                   │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 🏆 Experience *Required                                   ✅ │   │
│ │ 5 years                                                      │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 💰 Consultation Fee *Required                             ✅ │   │
│ │ ₹500                                                         │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 📄 Professional Bio *Required                             ✅ │   │
│ │ Experienced cardiologist specializing in preventive care...  │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 📞 Phone *Required                                        ✅ │   │
│ │ +91 98765 43210                                             │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 📍 Address *Required                                      ✅ │   │
│ │ 123 Medical Center, Mumbai, Maharashtra 400001              │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 🎓 Education *Required                                    ✅ │   │
│ │ MBBS - University of Mumbai, MD Cardiology - AIIMS Delhi    │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ ✓ Certifications *Required                                ❌ │   │
│ │ Not provided                                                 │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 🗣️ Languages *Required                                    ✅ │   │
│ │ English, Hindi, Marathi                                      │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│ ──────────────────────────────────────────────────────────────    │
│                                                                     │
│ Admin Decision                                                      │
│                                                                     │
│ ┌─────────────────────────┐  ┌──────────────────────────────┐    │
│ │   ✓ Approve Profile     │  │   ✗ Disapprove Profile       │    │
│ │      (disabled)         │  │         (active)             │    │
│ └─────────────────────────┘  └──────────────────────────────┘    │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                                           [Cancel] [Select Decision]│
└─────────────────────────────────────────────────────────────────────┘
```

---

## State 1: Profile Incomplete (Approve Disabled)

```
┌─────────────────────────────────────────────────────────────────────┐
│ Admin Decision                                                      │
│                                                                     │
│ ┌─────────────────────────┐  ┌──────────────────────────────┐    │
│ │   ✓ Approve Profile     │  │   ✗ Disapprove Profile       │    │
│ │   [DISABLED - GRAY]     │  │    [ACTIVE - RED BG]         │    │
│ └─────────────────────────┘  └──────────────────────────────┘    │
│                                                                     │
│ ⚠️ Cannot approve: Certifications field is missing                │
└─────────────────────────────────────────────────────────────────────┘
```

---

## State 2: Profile Complete - Approval Selected

```
┌─────────────────────────────────────────────────────────────────────┐
│ Admin Decision                                                      │
│                                                                     │
│ ┌─────────────────────────┐  ┌──────────────────────────────┐    │
│ │   ✓ Approve Profile     │  │   ✗ Disapprove Profile       │    │
│ │   [SELECTED - GREEN]    │  │    [UNSELECTED - LIGHT]      │    │
│ └─────────────────────────┘  └──────────────────────────────┘    │
│                                                                     │
│ Message to Doctor (Optional)                                        │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ Welcome to CareAI! We're excited to have you on our         │   │
│ │ platform. Your profile looks excellent.                      │   │
│ │                                                              │   │
│ │                                                              │   │
│ └─────────────────────────────────────────────────────────────┘   │
│ 47 / 500 characters                                                │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 📧 Email & Notification Preview:                             │   │
│ │                                                              │   │
│ │ ✅ Congratulations! Your Doctor Profile Has Been Approved    │   │
│ │                                                              │   │
│ │ Your CareAI doctor profile has been approved! You can now    │   │
│ │ receive appointments and provide consultations.              │   │
│ │                                                              │   │
│ │ Admin Note:                                                  │   │
│ │ Welcome to CareAI! We're excited to have you on our          │   │
│ │ platform. Your profile looks excellent.                      │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                           [Cancel] [✓ Confirm Approval - GREEN]    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## State 3: Disapproval Selected

```
┌─────────────────────────────────────────────────────────────────────┐
│ Admin Decision                                                      │
│                                                                     │
│ ┌─────────────────────────┐  ┌──────────────────────────────┐    │
│ │   ✓ Approve Profile     │  │   ✗ Disapprove Profile       │    │
│ │   [UNSELECTED - LIGHT]  │  │    [SELECTED - RED]          │    │
│ └─────────────────────────┘  └──────────────────────────────┘    │
│                                                                     │
│ Reason for Disapproval *                                           │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ Your certifications need to be more specific. Please add     │   │
│ │ official certification names and issuing bodies. Also,       │   │
│ │ please verify your contact information is current.           │   │
│ │                                                              │   │
│ └─────────────────────────────────────────────────────────────┘   │
│ 157 / 500 characters (minimum 20 required)                         │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────┐   │
│ │ 📧 Email & Notification Preview:                             │   │
│ │                                                              │   │
│ │ ⚠️ Profile Approval Update - Action Required                 │   │
│ │                                                              │   │
│ │ Your profile needs revision.                                 │   │
│ │                                                              │   │
│ │ Reason:                                                      │   │
│ │ Your certifications need to be more specific. Please add     │   │
│ │ official certification names and issuing bodies. Also,       │   │
│ │ please verify your contact information is current.           │   │
│ │                                                              │   │
│ │ Please update your profile and resubmit for review.          │   │
│ └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
├─────────────────────────────────────────────────────────────────────┤
│                           [Cancel] [✗ Confirm Disapproval - RED]   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Field Status Visual Indicators

### ✅ Complete Field (Green)
```
┌─────────────────────────────────────────────────────────────────┐
│ 🎓 Education *Required                                      ✅  │
│ MBBS - University of Mumbai, MD Cardiology - AIIMS Delhi        │
└─────────────────────────────────────────────────────────────────┘
  └─ Green border         └─ Field value displayed    └─ Checkmark
```

### ❌ Missing Field (Red)
```
┌─────────────────────────────────────────────────────────────────┐
│ ✓ Certifications *Required                                  ❌  │
│ Not provided                                                    │
└─────────────────────────────────────────────────────────────────┘
  └─ Red border          └─ "Not provided" in red     └─ X mark
```

---

## Button States

### Approve Button
```
ENABLED (Profile Complete):
┌─────────────────────────┐
│   ✓ Approve Profile     │  Gradient Green → Emerald
│   [Hover: Brighter]     │  White text
└─────────────────────────┘

DISABLED (Profile Incomplete):
┌─────────────────────────┐
│   ✓ Approve Profile     │  Gray background
│   [Cursor: Not-allowed] │  Light gray text
└─────────────────────────┘

SELECTED:
┌─────────────────────────┐
│   ✓ Approve Profile     │  Solid Green
│   [Shadow + Scale 105%] │  White text
└─────────────────────────┘
```

### Disapprove Button
```
UNSELECTED:
┌──────────────────────────┐
│  ✗ Disapprove Profile    │  Light red background
│  [Hover: Darker]         │  Red text
└──────────────────────────┘

SELECTED:
┌──────────────────────────┐
│  ✗ Disapprove Profile    │  Solid Red
│  [Shadow + Scale 105%]   │  White text
└──────────────────────────┘
```

---

## Color Palette

### Status Colors
- 🟢 **Green** `#16a34a` - Approved, Complete
- 🔴 **Red** `#dc2626` - Disapproved, Missing
- 🟡 **Yellow** `#eab308` - Pending
- 🔵 **Blue** `#2563eb` - Info, Primary
- 🟣 **Purple** `#9333ea` - Accent

### Background Colors
- Complete Field: `bg-green-50/50` border `border-green-200`
- Missing Field: `bg-red-50/50` border `border-red-200`
- Preview Box (Approve): `bg-green-50` border `border-green-200`
- Preview Box (Disapprove): `bg-red-50` border `border-red-200`

---

## Animations

### Modal Entry
```
initial: { opacity: 0, scale: 0.95 }
animate: { opacity: 1, scale: 1 }
exit: { opacity: 0, scale: 0.95 }
duration: 200ms
```

### Message Input Expansion
```
initial: { opacity: 0, height: 0 }
animate: { opacity: 1, height: 'auto' }
duration: 200ms
```

### Button Selection
```
scale: 1 → 1.05
shadow: none → shadow-lg
transition: 200ms ease-in-out
```

---

## Validation Messages

### Success
```
┌─────────────────────────────────────────────────────────────┐
│ ✅ Doctor approved successfully! Email and notification sent.│
└─────────────────────────────────────────────────────────────┘
```

### Error (Short Reason)
```
┌─────────────────────────────────────────────────────────────┐
│ ❌ Reason must be at least 20 characters                     │
└─────────────────────────────────────────────────────────────┘
```

### Warning (No Decision)
```
┌─────────────────────────────────────────────────────────────┐
│ ⚠️ Please select Approve or Disapprove before confirming     │
└─────────────────────────────────────────────────────────────┘
```

---

## Responsive Design

### Desktop (>768px)
- Modal: 4xl width (max-w-4xl)
- Two-column grid for buttons
- Full-width text areas
- Side-by-side decision buttons

### Mobile (<768px)
- Modal: Full width with padding
- Single column layout
- Stacked buttons
- Scrollable content area

---

## Accessibility Features

### Keyboard Navigation
- Tab through interactive elements
- Enter to submit
- Escape to close
- Focus indicators on buttons

### Screen Readers
- ARIA labels on all buttons
- Status indicators have descriptive text
- Field completion announced
- Error messages read aloud

### Color Contrast
- All text meets WCAG AA standards
- Red/green not only indicators (icons + text)
- Focus states clearly visible

---

**Design System:** Shadcn/ui + Tailwind CSS  
**Icons:** Lucide React  
**Animations:** Framer Motion
