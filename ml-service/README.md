# ML Skin Disease Prediction Service

This is a Flask-based microservice for skin disease prediction using TensorFlow/Keras models.

## Setup

1. **Install Python dependencies:**
```bash
pip install -r requirements.txt
```

2. **Place your model files:**
   - Copy `skin_disease_cnn_model.h5` to `ml-service/models/` directory
   - The service will automatically load the model on startup

3. **Run the service:**
```bash
python app.py
```

The service will start on `http://localhost:5000`

## API Endpoints

### Health Check
```
GET /api/health
```

### Predict Disease
```
POST /api/predict
Content-Type: multipart/form-data
Body: image file (PNG, JPG, JPEG)
```

### Get Supported Diseases
```
GET /api/diseases
```

## Model Requirements

- Input shape: (224, 224, 3) RGB images
- Output: Softmax probabilities for disease classes
- Supported formats: .h5, .keras

## Disease Classes

1. Acne
2. Eczema
3. Melanoma
4. Psoriasis
5. Rosacea
6. Normal Skin
7. Dermatitis
8. Vitiligo

*Note: Update `DISEASE_CLASSES` in `app.py` to match your model's training classes.*
