# 🎯 DEPLOYMENT CHECKLIST
# 🎯 DEPLOYMENT CHECKLIST

## Before You Start

### Required Files
- [ ] `skin_disease_cnn_model.h5` OR `skin_model.keras` (your trained model)

### Required Software
- [ ] Python 3.8+ installed and in PATH
- [ ] Node.js installed (already have if backend works)
- [ ] MongoDB running (already have if backend works)

## Setup Steps

### 1. Place Model File
```powershell
# Navigate to project root
cd D:\MINI_FULL

# Copy your model (choose ONE):
copy path\to\skin_disease_cnn_model.h5 ml-service\models\
# OR
copy path\to\skin_model.keras ml-service\models\skin_disease_cnn_model.h5
```
- [ ] Model file copied successfully

### 2. Install Python Dependencies
```powershell
cd ml-service
pip install -r requirements.txt
```
- [ ] Flask installed
- [ ] TensorFlow installed
- [ ] Pillow installed
- [ ] NumPy installed
- [ ] No installation errors

### 3. Test ML Service
```powershell
# Still in ml-service directory
python app.py
```
Expected output:
```
✅ Model loaded successfully
🚀 Starting ML Skin Disease Prediction Service...
📁 Model path: D:\MINI_FULL\ml-service\models\skin_disease_cnn_model.h5
🌐 Server running on http://localhost:5000
```

- [ ] Service starts without errors
- [ ] Model loads successfully
- [ ] Running on port 5000

Press Ctrl+C to stop, then continue.

### 4. Update Disease Classes (Optional)
If your model uses different classes:
```powershell
# Edit ml-service/app.py
# Line 17-26: Update DISEASE_CLASSES array
```
- [ ] Classes match your model (or using defaults)

### 5. Test All Services Together
```powershell
# From project root
.\start-all-services.ps1
```

This should open 3 terminal windows:
- [ ] ML Service window opened (Port 5000)
- [ ] Backend Server window opened (Port 5082)
- [ ] Frontend window opened (Port 8081)

### 6. Verify Services Are Running

**Check ML Service:**
```powershell
curl http://localhost:5000/api/health
```
Expected: `{"status":"ok","model_loaded":true}`
- [ ] ML service responding

**Check Backend:**
```powershell
curl http://localhost:5082/api/health
```
Expected: `{"status":"ok"}`
- [ ] Backend responding

**Check Frontend:**
Open browser: `http://localhost:8081`
- [ ] Frontend loads
- [ ] No console errors

## Testing the Feature

### Test 1: Homepage (Public Access)
1. [ ] Go to `http://localhost:8081`
2. [ ] Scroll to "Try Skin Disease Prediction"
3. [ ] Click "Upload" or drag an image
4. [ ] Image preview shows
5. [ ] Click "Analyze Image"
6. [ ] Progress bar animates
7. [ ] Results appear within 5 seconds
8. [ ] Shows: condition name, confidence %, description
9. [ ] Shows: recommendations list
10. [ ] Shows: alternative diagnoses
11. [ ] Shows: medical disclaimer
12. [ ] No console errors

### Test 2: Patient Dashboard
1. [ ] Click "Login" button
2. [ ] Enter credentials:
   - Email: `sudhanp1@gmail.com`
   - Password: `sudhan@123`
3. [ ] Login successful
4. [ ] Dashboard loads
5. [ ] Click "Skin Prediction" in sidebar
6. [ ] Upload image
7. [ ] Results display with all information
8. [ ] "Find Dermatologist" button shows (for medium/high severity)
9. [ ] Can navigate back to dashboard

### Test 3: Different Images
Try with:
- [ ] Clear, well-lit skin image - should give confident result
- [ ] Blurry image - may give lower confidence
- [ ] Non-skin image - should show low confidence or error
- [ ] Different file types (PNG, JPG, JPEG) - all should work

## Troubleshooting

### Issue: Model Not Loading
**Symptom:** `Model not loaded` error

**Check:**
```powershell
# Verify file exists
ls ml-service\models\skin_disease_cnn_model.h5

# Check file size (should not be 0 bytes)
(Get-Item ml-service\models\skin_disease_cnn_model.h5).length
```

**Fix:**
- Ensure file is not corrupted
- Try copying model again
- Check TensorFlow version compatibility

### Issue: TensorFlow Import Error
**Symptom:** `Import "tensorflow" could not be resolved`

**Fix:**
```powershell
pip install tensorflow==2.15.0
```

### Issue: Port Already in Use
**Symptom:** `Address already in use` error

**Fix:**
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F
```

### Issue: CORS Error in Browser
**Symptom:** `Access-Control-Allow-Origin` error

**Check:**
1. ML service is running
2. URL in code is `http://localhost:5000/api`
3. No typos in URL

### Issue: Low Confidence Scores
**Not necessarily an error!** Could mean:
- Poor image quality
- Condition not in training data
- Model needs more training
- Image doesn't show skin condition clearly

## Performance Benchmarks

Expected performance (on CPU):
- [ ] Image upload: < 500ms
- [ ] Prediction time: 500ms - 2000ms
- [ ] Total time: < 3 seconds
- [ ] Results display: immediate

With GPU:
- [ ] Prediction time: 100ms - 300ms
- [ ] Total time: < 1 second

## Browser Compatibility

Tested and working on:
- [ ] Google Chrome (recommended)
- [ ] Microsoft Edge
- [ ] Firefox
- [ ] Safari (may have issues with some features)

## Final Verification

### ML Service
- [ ] Loads model successfully
- [ ] /api/health returns OK
- [ ] /api/predict accepts images
- [ ] Returns proper JSON response
- [ ] No Python errors in console

### Backend
- [ ] Starts without errors
- [ ] Connects to MongoDB
- [ ] API endpoints respond
- [ ] JWT auth works

### Frontend
- [ ] Loads homepage
- [ ] Login works
- [ ] Dashboard accessible
- [ ] Skin prediction accessible
- [ ] No React errors in console
- [ ] Images upload successfully
- [ ] Results display correctly

### Integration
- [ ] Frontend → ML Service works
- [ ] Frontend → Backend works
- [ ] Backend → Database works
- [ ] All features accessible
- [ ] No CORS issues
- [ ] No network errors

## Documentation

Files created:
- [ ] QUICK_START.md - Quick reference
- [ ] SKIN_PREDICTION_SETUP.md - Detailed setup
- [ ] ARCHITECTURE.md - System design
- [ ] IMPLEMENTATION_SUMMARY.md - Complete overview
- [ ] DEPLOYMENT_CHECKLIST.md - This file

## Ready for Presentation/Demo?

Final checks:
- [ ] All 3 services running in separate terminals
- [ ] Can demonstrate on homepage
- [ ] Can demonstrate in patient dashboard
- [ ] Results look professional
- [ ] No visible errors
- [ ] Performance is acceptable
- [ ] Understand how to restart if needed
- [ ] Know where model file is
- [ ] Can explain the feature

## Emergency Restart

If something breaks during demo:

**Quick Restart:**
```powershell
# Stop all services (Ctrl+C in each terminal)
# Then run:
.\start-all-services.ps1
```

**Individual Service Restart:**
```powershell
# ML Service
cd ml-service
python app.py

# Backend
cd CARE_AI\server
npm run dev

# Frontend
cd CARE_AI
npm run dev
```

## Post-Deployment

After successful deployment:
- [ ] Document any customizations made
- [ ] Save sample test images
- [ ] Note any issues encountered
- [ ] Record performance metrics
- [ ] Get user feedback
- [ ] Plan improvements

## Support Contacts

If you need help:
1. Check error messages in terminal
2. Check browser console (F12)
3. Review documentation files
4. Check `ml-service/app.py` for configuration
5. Verify all services are running

## Success Criteria

✅ You're ready if:
1. All 3 services start without errors
2. Can upload image and get prediction
3. Results display correctly
4. No console errors
5. Performance is acceptable
6. Feature works on both homepage and dashboard

## 🎉 CONGRATULATIONS!

If all items are checked, your skin disease prediction feature is fully functional and ready to use!

---

**Date Deployed:** _____________

**Deployed By:** _____________

**Notes:** _____________________________________________

______________________________________________________

______________________________________________________
