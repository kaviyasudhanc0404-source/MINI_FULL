# 🚀 Doctor Auto-Deletion - Quick Reference

## ⚡ Quick Commands

### Check Status
```bash
cd backend
npm run check:incomplete
```
Shows all incomplete doctors and their deletion status (🔴 to be deleted, 🟡 warning, 🟢 safe)

### Manual Cleanup
```bash
cd backend
npm run cleanup:doctors
```
Immediately deletes expired incomplete doctor accounts

### Send Warnings Only
```bash
cd backend
npm run cleanup:warnings
```
Sends warning notifications without deleting

## 📋 Deletion Rules

A doctor is **automatically deleted** if:
- ❌ Profile NOT completed
- ❌ Availability NOT set
- ❌ Admin NOT approved
- ❌ Older than configured days (default: 7 days)

## ⏰ Automated Schedule

| Job | Time | Action |
|-----|------|--------|
| Warning | 9:00 AM | Send warning notifications (24h before deletion) |
| Deletion | 2:00 AM | Delete expired accounts |

## 🎯 What Gets Deleted

When an account is deleted:
- ✅ Doctor profile removed
- ✅ User account removed  
- ✅ All notifications removed
- ✅ All appointments removed
- ✅ **Permanently gone** (won't show in admin panel)

## ⚙️ Configuration

**Admin Dashboard → Settings → Users & Registration**
- `Doctor Verification Days` = Deadline for profile completion

Default: 7 days

## 🔍 Check Logs

System logs show:
- Who was deleted
- When they were deleted
- Why they were deleted
- Any errors

Look for:
```
[Auto-Delete Job] Starting incomplete doctor account cleanup...
[Auto-Delete Job] Deleted: X accounts
```

## 🛡️ Safety Features

✅ Only deletes incomplete + unapproved accounts  
✅ Approved doctors are ALWAYS safe  
✅ Completed profiles are ALWAYS safe  
✅ 24-hour warning before deletion  
✅ Configurable grace period  
✅ Detailed logging  

## 📝 Common Scenarios

### New Doctor Registers
1. Day 0: Doctor creates account
2. Day 6: Warning notification sent (if incomplete)
3. Day 7: Account deleted (if still incomplete + not approved)

### Doctor Completes Profile But Not Approved
- If profile is complete → Account is SAFE (won't be deleted)
- If availability is set → Account is SAFE (won't be deleted)
- **Incomplete + not approved + old = DELETED**

### Admin Approves Doctor
- Approved doctors are NEVER deleted (even if incomplete)

## 🚨 Troubleshooting

**Doctors not being deleted?**
- Check: `npm run check:incomplete`
- Verify deadline in admin settings
- Check server logs

**Need immediate deletion?**
- Run: `npm run cleanup:doctors`

**Want to test the system?**
1. Create test doctor account
2. Backdate it: `doctor.createdAt = 8 days ago`
3. Run: `npm run cleanup:doctors`
4. Verify deleted

## 📞 Quick Help

| Issue | Command |
|-------|---------|
| See who will be deleted | `npm run check:incomplete` |
| Delete now | `npm run cleanup:doctors` |
| Send warnings | `npm run cleanup:warnings` |
| View full docs | See `DOCTOR_AUTO_DELETION_COMPLETE_GUIDE.md` |

---

**File Locations:**
- Job logic: `backend/src/jobs/autoDeleteIncompleteDoctors.ts`
- Scheduler: `backend/src/services/scheduler.ts`
- Settings: `backend/src/models/SystemSettings.ts`
