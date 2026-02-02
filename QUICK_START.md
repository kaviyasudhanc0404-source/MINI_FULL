# 🎯 Quick Start Guide - Skin Disease Prediction

## ⚡ Fast Setup (3 Steps)

### 1️⃣ Copy Your Model File
```powershell
# Copy your model to the correct location
copy skin_disease_cnn_model.h5 ml-service\models\
```

### 2️⃣ Run the Startup Script
```powershell
# Double-click this file OR run in PowerShell:
.\start-all-services.ps1
```

This will open 3 windows:
- ✅ ML Service (Port 5000)
- ✅ Backend Server (Port 5082)  
- ✅ Frontend (Port 8081)

### 3️⃣ Access the Application
Open your browser: **http://localhost:8081**

## 📍 Where to Use Skin Prediction

### Option 1: Homepage (No Login Required)
1. Go to `http://localhost:8081`
2. Scroll down to "Try Skin Disease Prediction"
3. Upload image → Click "Analyze Image"

### Option 2: Patient Dashboard (Login Required)
1. Login as patient
2. Click "Skin Prediction" in sidebar
3. Upload image → View detailed results

## 🔍 Test Login Credentials

**Patient Account:**
- Email: `sudhanp1@gmail.com`
- Password: `sudhan@123`

## ⚙️ Manual Setup (Alternative)

If the script doesn't work, start services manually:

**Terminal 1 - ML Service:**
```powershell
cd ml-service
pip install -r requirements.txt
python app.py
```

**Terminal 2 - Backend:**
```powershell
cd CARE_AI\server
npm run dev
```

**Terminal 3 - Frontend:**
```powershell
cd CARE_AI
npm run dev
```

## 🐛 Common Issues

### "Model not loaded"
**Fix:** Copy your `.h5` or `.keras` file to `ml-service/models/skin_disease_cnn_model.h5`

### "Connection refused"
**Fix:** Make sure ML service is running on port 5000

### "Port already in use"
**Fix:** Close other applications using these ports:
- 5000 (ML Service)
- 5082 (Backend)
- 8081 (Frontend)

## 📊 Supported Features

✅ Upload skin images (PNG, JPG, JPEG)
✅ AI-powered disease classification
✅ Confidence scores
✅ Alternative diagnoses
✅ Personalized recommendations
✅ Severity assessment
✅ Doctor consultation suggestions

## 🎨 Disease Classes (Default)

The model can detect:
1. Acne
2. Eczema
3. Melanoma
4. Psoriasis
5. Rosacea
6. Normal Skin
7. Dermatitis
8. Vitiligo

*Update `DISEASE_CLASSES` in `ml-service/app.py` if your model uses different classes.*

## 📝 Next Steps

1. ✅ Test with sample images
2. ✅ Verify predictions make sense
3. ✅ Adjust disease classes if needed
4. ✅ Customize recommendations in `ml-service/app.py`
5. ✅ Share with users!

## 🆘 Need Help?

Check the detailed guide: `SKIN_PREDICTION_SETUP.md`
