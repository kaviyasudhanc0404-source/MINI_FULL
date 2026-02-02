# Quick Start Guide - Doctor Email Notification Feature

## How to Use the New Feature

### For Admins

#### Blocking a Doctor
1. Navigate to **Admin Dashboard** → **Doctors** section
2. Find the doctor you want to block
3. Click the **"Block"** button (yellow icon)
4. A modal will appear with:
   - Doctor's name and email
   - Warning about email notification
   - Text area for entering reason
5. Type a detailed reason (minimum 20 characters, maximum 500)
6. Watch the character counter and email preview update in real-time
7. Click **"Confirm Block"** button
8. Doctor receives email notification with your reason
9. Success message appears confirming action and email sent

#### Removing a Doctor
1. Navigate to **Admin Dashboard** → **Doctors** section
2. Find the doctor you want to remove
3. Click the **"Remove"** button (red trash icon)
4. A modal will appear with:
   - Doctor's name and email
   - Permanent deletion warning
   - Text area for entering reason
5. Type a detailed reason (minimum 20 characters, maximum 500)
6. Review the email preview
7. Click **"Confirm Remove"** button
8. Doctor receives email notification with your reason
9. Success message appears confirming action and email sent
10. Doctor's account is permanently deleted

#### Unblocking a Doctor
1. Navigate to **Admin Dashboard** → **Doctors** section
2. Find a blocked doctor (shows "Blocked" badge)
3. Click the **"Unblock"** button (green icon)
4. No modal appears - action is instant
5. Success message confirms doctor is unblocked
6. No email is sent for unblock action

### Modal Features Explained

#### Visual Elements
- **Color Coding**:
  - Block modal: Yellow theme (warning)
  - Remove modal: Red theme (danger)
  
- **Icons**:
  - Block: Ban icon (🚫)
  - Remove: Trash icon (🗑️)
  - Email: Mail icon (✉️)
  
- **Badges**:
  - Doctor info card with gradient background
  - Warning alert with colored borders
  - Email preview panel

#### Validation Indicators
- **Character Counter**:
  - Gray: Normal (under 450 chars)
  - Yellow: Warning (450-500 chars)
  - Red: Maximum reached (500 chars)
  
- **Validation Status**:
  - Red text: "Minimum 20 characters required" (when invalid)
  - Green checkmark: "✓ Reason is valid" (when valid)
  - Gray text: Shows how many more characters needed

#### Real-time Feedback
- Text area updates as you type
- Character count updates instantly
- Email preview appears when minimum characters reached
- Preview shows exactly what doctor will receive
- Button enables/disables based on validation

### Example Reasons

#### Good Block Reason Examples
```
Violation of professional conduct guidelines. Multiple patient complaints 
received regarding inappropriate communication and failure to follow up 
on scheduled appointments. Please contact support to discuss this matter.
```

```
Incomplete or fraudulent credentials submitted during registration. 
Medical license verification failed. Required certifications not provided 
within the 30-day grace period as per platform policy.
```

#### Good Remove Reason Examples
```
Serious professional misconduct including violation of patient privacy 
and HIPAA regulations. Multiple warnings issued. This decision is final 
per our Terms of Service Section 4.2. Contact legal@careai.com for inquiries.
```

```
Repeated violations of platform policies including unauthorized prescription 
practices, fake reviews, and patient harassment. Account has been under 
review for 60 days with no improvement. Removal is permanent and effective 
immediately.
```

### Email Preview Example

When you type a reason, you'll see a preview like this:

```
┌─────────────────────────────────────────┐
│ Email Preview                    ✉️     │
├─────────────────────────────────────────┤
│ To: doctor@example.com                  │
│ Subject: Important: Account Suspended   │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ [Your typed reason appears here]    │ │
│ │ with exact formatting and spacing   │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### Tips for Writing Good Reasons

✅ **DO**:
- Be specific and factual
- Reference policy violations clearly
- Include dates/incidents if applicable
- Provide contact information for appeals
- Use professional, respectful language
- Explain next steps if any

❌ **DON'T**:
- Use offensive or inflammatory language
- Be vague ("Bad behavior")
- Include personal attacks
- Use all caps (LOOKS AGGRESSIVE)
- Share patient information (privacy violation)
- Make threats or ultimatums

### Troubleshooting

**Q: Button is disabled even though I typed text**
- A: Make sure you have at least 20 characters
- Check the validation message below the text area

**Q: Email preview not showing**
- A: Preview only appears when reason is valid (20+ chars)
- Keep typing until you see the green checkmark

**Q: Modal won't close**
- A: Wait for action to complete (loading spinner)
- Don't close browser tab during processing

**Q: Doctor didn't receive email**
- A: Check spam/junk folder
- Verify email address is correct in admin panel
- Contact system administrator to check email logs

**Q: Action completed but email failed**
- A: The block/remove action still completes
- Email failure doesn't rollback the action
- Check backend logs for email service status

### Admin Responsibilities

When using this feature, admins should:

1. **Document Actions**: Keep records of why doctors were blocked/removed
2. **Follow Policy**: Ensure reasons align with platform policies
3. **Be Professional**: Remember these are official communications
4. **Review Carefully**: Double-check doctor details before confirming
5. **Provide Context**: Give enough detail for doctor to understand
6. **Offer Recourse**: Mention how to appeal or contact support
7. **Stay Compliant**: Follow legal requirements for termination notices

### Privacy & Security Notes

- ⚠️ Reasons are sent via email but not stored in database
- 🔒 All actions require admin authentication
- 📝 Consider keeping separate records for legal compliance
- 🔐 Email service uses secure SMTP connection
- ✉️ Emails are sent from configured admin email address

---

## Testing the Feature

### Quick Test Checklist
- [ ] Open Admin Dashboard
- [ ] Navigate to Doctors page
- [ ] Click "Block" on a test doctor
- [ ] See modal open with doctor info
- [ ] Type less than 20 characters → button disabled
- [ ] Type 20+ characters → button enabled & preview shows
- [ ] Click "Confirm Block" → success toast appears
- [ ] Check doctor's email inbox for notification
- [ ] Verify doctor shows "Blocked" badge
- [ ] Click "Unblock" → instant success (no modal)
- [ ] Repeat with "Remove" action

### Expected Results
✅ Modal opens smoothly with animations
✅ Validation works correctly
✅ Email preview updates in real-time
✅ Success toast notification appears
✅ Doctor receives professional email
✅ Email contains the exact reason typed
✅ No errors in browser console
✅ No errors in backend logs

---

**Need Help?** Check the main documentation at `DOCTOR_EMAIL_NOTIFICATION_FEATURE.md`
