# Skin Disease Prediction Setup Guide

## 📋 Prerequisites

1. **Python 3.8 or higher** installed
2. **Model files**: `skin_disease_cnn_model.h5` and/or `skin_model.keras`

## 🚀 Quick Setup

### Step 1: Copy Model Files

Copy your model files to the `ml-service/models` directory:

```bash
# Create models directory if it doesn't exist
mkdir -p ml-service/models

# Copy your model file
copy skin_disease_cnn_model.h5 ml-service\models\
# OR
copy skin_model.keras ml-service\models\skin_disease_cnn_model.h5
```

### Step 2: Install Python Dependencies

```bash
cd ml-service
pip install -r requirements.txt
```

### Step 3: Start the ML Service

```bash
python app.py
```

The service will start on `http://localhost:5000`

### Step 4: Start the Backend Server

Open a new terminal:

```bash
cd CARE_AI/server
npm run dev
```

The backend will start on `http://localhost:5082`

### Step 5: Start the Frontend

Open another terminal:

```bash
cd CARE_AI
npm run dev
```

The frontend will start on `http://localhost:8081`

## 🔧 Configuration

### Update Disease Classes

If your model is trained on different disease classes, update the `DISEASE_CLASSES` array in `ml-service/app.py`:

```python
DISEASE_CLASSES = [
    'Your Disease 1',
    'Your Disease 2',
    'Your Disease 3',
    # ... add more classes
]
```

### Update Image Input Size

If your model expects a different input size than 224x224, modify line 142 in `ml-service/app.py`:

```python
img = img.resize((YOUR_SIZE, YOUR_SIZE))  # Change 224 to your size
```

## 📝 Model Requirements

Your model should:
- Accept RGB images as input
- Output softmax probabilities for each disease class
- Be saved in `.h5` or `.keras` format

Example model architecture:
```python
model = Sequential([
    # Your layers
    Dense(num_classes, activation='softmax')  # Final layer
])
```

## 🧪 Testing

### Test the ML Service

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "model_loaded": true,
  "service": "ML Skin Disease Prediction"
}
```

### Test Prediction

You can test the prediction endpoint using curl or Postman:

```bash
curl -X POST http://localhost:5000/api/predict \
  -F "image=@path/to/your/image.jpg"
```

## 🌐 Using the Feature

### On Homepage (Landing Page)
1. Visit `http://localhost:8081`
2. Scroll to the "Try Skin Disease Prediction" section
3. Upload an image
4. Click "Analyze Image"

### In Patient Dashboard
1. Login as a patient
2. Navigate to "Skin Prediction" from the sidebar
3. Upload an image
4. View detailed analysis with recommendations

## 📊 API Endpoints

### Health Check
```
GET http://localhost:5000/api/health
```

### Predict Disease
```
POST http://localhost:5000/api/predict
Content-Type: multipart/form-data
Body: image (file)
```

Response:
```json
{
  "success": true,
  "prediction": {
    "condition": "Acne",
    "confidence": 0.92,
    "severity": "low",
    "description": "...",
    "recommendations": ["...", "..."],
    "alternative_diagnoses": [
      {"condition": "Eczema", "confidence": 0.05},
      {"condition": "Dermatitis", "confidence": 0.02}
    ],
    "disclaimer": "..."
  }
}
```

### Get Supported Diseases
```
GET http://localhost:5000/api/diseases
```

## 🐛 Troubleshooting

### Model Not Loading

**Error**: `Model not loaded. Please ensure the model file exists.`

**Solution**:
1. Check that your model file is in `ml-service/models/skin_disease_cnn_model.h5`
2. Verify the file is not corrupted
3. Check TensorFlow version compatibility

### CORS Errors

**Error**: `Access-Control-Allow-Origin` error in browser

**Solution**: The Flask app is configured with CORS enabled. If you still face issues:
1. Check that the ML service is running
2. Verify the URL in frontend code matches: `http://localhost:5000/api`

### Connection Refused

**Error**: `Failed to fetch` or `Connection refused`

**Solution**:
1. Ensure the ML service is running: `python app.py`
2. Check that port 5000 is not being used by another service
3. Verify firewall settings

### Image Processing Errors

**Error**: `Error processing image`

**Solution**:
1. Ensure image is valid (PNG, JPG, JPEG)
2. Check image is not corrupted
3. Image should be under 10MB
4. Verify image is in RGB format

## 🎯 Production Deployment

For production deployment:

1. **Use a production WSGI server** (e.g., Gunicorn):
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```

2. **Set up NGINX as reverse proxy**

3. **Use environment variables** for configuration:
   ```python
   import os
   MODEL_PATH = os.getenv('MODEL_PATH', 'models/skin_disease_cnn_model.h5')
   PORT = int(os.getenv('PORT', 5000))
   ```

4. **Enable HTTPS** for secure image uploads

5. **Implement rate limiting** to prevent abuse

6. **Add authentication** for API endpoints

## 📞 Support

If you encounter issues:
1. Check all three services are running (ML, Backend, Frontend)
2. Review console logs for error messages
3. Verify model file format and compatibility
4. Test the ML service independently first

## 🔐 Security Considerations

- Validate and sanitize all user uploads
- Implement file size limits (already set to 10MB)
- Use HTTPS in production
- Add rate limiting
- Sanitize output before displaying to users
- Don't expose internal error details to users
