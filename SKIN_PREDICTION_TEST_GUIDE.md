# 🚀 Skin Prediction Page - Quick Test Guide

## Prerequisites
Ensure the following services are running:

### 1. Backend Service
```powershell
cd backend
npm run dev
```
Expected: Running on `http://localhost:3000`

### 2. ML Service
```powershell
cd ml-service
python app.py
```
Expected: Running on `http://localhost:5000`

### 3. Frontend Service
```powershell
cd CARE_AI
npm run dev
```
Expected: Running on `http://localhost:5173`

---

## Testing the Enhanced Features

### ✅ **Test 1: Page Load & Responsiveness**
1. Navigate to `/patient/skin-prediction`
2. Check animations on page load
3. Test responsive behavior:
   - Resize window to mobile (< 640px)
   - Resize to tablet (640px - 1024px)
   - Resize to desktop (> 1024px)
4. Verify sidebar positioning at each breakpoint

**Expected:**
- Smooth fade-in animations
- Gradient text title
- AI-powered badge visible
- Sticky header with backdrop blur
- Proper layout at all sizes

---

### ✅ **Test 2: Drag & Drop Upload**
1. Drag an image file over the upload zone
2. Observe visual feedback (border color change, scale effect)
3. Drop the image

**Expected:**
- Upload zone border changes to primary color
- Scale effect visible during drag
- Image preview appears with smooth animation
- Toast notification: "Image uploaded successfully"

---

### ✅ **Test 3: Click to Upload**
1. Click on the upload zone
2. Select a valid image (JPEG/PNG)
3. Verify preview appears

**Expected:**
- File picker opens
- Image loads with animation
- Action buttons appear (Change, Remove)

---

### ✅ **Test 4: File Validation**

**Test 4a: Invalid File Type**
1. Try uploading a PDF or text file
2. Observe error handling

**Expected:**
- Toast error: "Please upload an image file"
- Upload zone resets

**Test 4b: Large File**
1. Try uploading image > 10MB
2. Observe error handling

**Expected:**
- Toast error: "Image size should be less than 10MB"
- Upload zone resets

---

### ✅ **Test 5: Image Management**

**Test 5a: Change Image**
1. Upload an image
2. Click "Change" button
3. Select new image

**Expected:**
- File picker opens
- New image replaces old one
- Smooth transition

**Test 5b: Remove Image**
1. Upload an image
2. Click "Remove" button

**Expected:**
- Image preview disappears
- Upload zone reappears
- Smooth animation

---

### ✅ **Test 6: Analysis Process**

1. Upload a valid skin image
2. Click "Analyze Image with AI" button
3. Observe progress animation

**Expected:**
- Button animates with hover effects
- Progress card appears with gradient background
- Brain icon animates (scale + rotate)
- Progress bar fills smoothly (0% → 90% → 100%)
- Stage indicators light up:
  - Processing (at 30%)
  - Analyzing (at 60%)
  - Finalizing (at 90%)

---

### ✅ **Test 7: Results Display**

After analysis completes:

**Check Main Prediction:**
- Large confidence percentage (gradient text)
- Condition name displayed
- Severity badge with color
- Progress bar showing confidence
- Description in styled container

**Check Alternative Diagnoses:**
- Numbered list (#2, #3, etc.)
- Animated confidence bars
- Hover effects on each item
- Smooth entrance animations

**Check Recommendations:**
- Checkmark icons with gradients
- Individual card styling
- Hover animations
- Easy-to-read format

**Check Disclaimer:**
- Amber/orange gradient background
- Warning icon visible
- Clear text

---

### ✅ **Test 8: Doctor Consultation CTA**

**For Medium/High Severity Results:**
1. Check if CTA card appears
2. Verify severity badge
3. Test action buttons:
   - Click "Find Dermatologist"
   - Click "Book Appointment"

**Expected:**
- CTA appears only for medium/high severity
- Gradient background styling
- Priority badge visible
- Buttons navigate correctly:
  - Find Doctor → `/patient/doctors?specialization=dermatology`
  - Book Appointment → `/patient/appointments`

---

### ✅ **Test 9: Sidebar Components**

**Photo Guidelines:**
- Check all 4 guidelines display
- Test hover effects on each
- Verify icons animate on hover

**AI Capabilities:**
- Verify 3 stats display:
  - Supported Conditions: 15+
  - Accuracy Rate: 94%
  - Analysis Speed: <5s
- Check gradient text on numbers

**Analysis History:**
- Verify empty state shows
- Test "View Health Log" button
- Check navigation to health log page

**Medical Disclaimer:**
- Verify amber styling
- Check shield icon
- Read disclaimer text

---

### ✅ **Test 10: New Analysis**

1. After viewing results, click "Start New Analysis"

**Expected:**
- Results card disappears
- Image preview clears
- Upload zone reappears
- File input resets
- Smooth animations

---

### ✅ **Test 11: Navigation**

**Test Back Button:**
1. Click back button in header
2. Verify navigation to previous page

**Test Notification:**
1. Click notification dropdown
2. Verify it opens correctly

---

### ✅ **Test 12: Mobile Experience**

**On Mobile Device or Chrome DevTools:**
1. Switch to mobile view (iPhone 12, Pixel 5, etc.)
2. Test all features:
   - Upload (touch events)
   - Scroll behavior
   - Button sizes (adequate touch targets)
   - Text readability
   - Layout stacking
3. Test landscape orientation

**Expected:**
- Single column layout
- No sidebar overlap
- Large touch targets
- Readable font sizes
- Proper spacing
- Smooth scrolling

---

### ✅ **Test 13: Dark Mode**

1. Toggle dark mode in system/browser
2. Check all components

**Expected:**
- Proper color contrast
- Gradients work in dark mode
- Text remains readable
- Borders visible
- Cards have proper backgrounds

---

### ✅ **Test 14: Keyboard Navigation**

1. Use Tab key to navigate
2. Use Enter to activate buttons
3. Use Space to select file input

**Expected:**
- Logical tab order
- Focus indicators visible
- All interactive elements accessible
- No keyboard traps

---

### ✅ **Test 15: ML Service Integration**

**Test with ML Service Running:**
1. Upload skin disease image
2. Analyze
3. Verify real prediction results

**Test with ML Service Stopped:**
1. Stop ML service
2. Try analysis
3. Verify error handling

**Expected:**
- Toast error: "Failed to analyze image. Please ensure the ML service is running."
- Results remain hidden
- Loading state clears

---

## 📸 Test Images

Use these types of images for testing:

### Valid Test Cases:
- ✅ Skin disease sample images
- ✅ JPEG format (< 10MB)
- ✅ PNG format (< 10MB)
- ✅ Clear, well-lit images
- ✅ Various sizes (small, medium, large)

### Invalid Test Cases:
- ❌ PDF files
- ❌ Text files
- ❌ Videos
- ❌ Images > 10MB
- ❌ Corrupted files

---

## 🐛 Common Issues & Solutions

### Issue: Images won't upload
**Solution:** Check file type and size, ensure browser permissions

### Issue: Analysis stuck at 90%
**Solution:** Check ML service is running on port 5000

### Issue: No drag & drop feedback
**Solution:** Check browser supports drag & drop API

### Issue: Sidebar overlaps content on mobile
**Solution:** Verify responsive classes are applied

### Issue: Animations not smooth
**Solution:** Check browser hardware acceleration enabled

---

## 📊 Performance Metrics to Check

Use Chrome DevTools Performance tab:

- **First Contentful Paint:** < 1.5s
- **Largest Contentful Paint:** < 2.5s
- **Time to Interactive:** < 3.5s
- **Cumulative Layout Shift:** < 0.1
- **Animation Frame Rate:** 60fps

---

## ✅ Success Criteria

All tests should pass with:
- ✅ No console errors
- ✅ Smooth 60fps animations
- ✅ Responsive on all devices
- ✅ Proper error handling
- ✅ Accessible keyboard navigation
- ✅ Correct routing
- ✅ ML service integration works
- ✅ Dark mode support
- ✅ Toast notifications working
- ✅ All interactive elements functional

---

## 🎉 Test Complete!

If all tests pass, the Skin Prediction page is ready for production use!

For issues or bugs, check:
1. Browser console for errors
2. Network tab for API calls
3. React DevTools for component state
4. ML service logs for prediction errors

---

## 📝 Additional Notes

- Test on multiple browsers (Chrome, Firefox, Safari, Edge)
- Test on actual mobile devices, not just DevTools
- Test with slow network connections (throttling)
- Test with various screen readers (NVDA, JAWS, VoiceOver)
- Test color contrast with accessibility tools

**Happy Testing! 🚀**
