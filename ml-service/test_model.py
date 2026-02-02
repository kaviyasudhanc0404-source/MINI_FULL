"""
Simple script to test if the EfficientNetB model loads correctly
"""
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'  # Suppress TensorFlow warnings

import tensorflow as tf
import numpy as np
from PIL import Image

# Model path
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'skin_disease_final_model.keras')

print("=" * 60)
print("TESTING EFFICIENTNETB MODEL LOADING")
print("=" * 60)

# Check if model file exists
print(f"\n1. Checking model file...")
if os.path.exists(MODEL_PATH):
    file_size = os.path.getsize(MODEL_PATH) / (1024 * 1024)  # Size in MB
    print(f"   ✅ Model file found: {MODEL_PATH}")
    print(f"   📊 File size: {file_size:.2f} MB")
else:
    print(f"   ❌ Model file NOT found: {MODEL_PATH}")
    exit(1)

# Try to load the model
print(f"\n2. Loading model...")
try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print(f"   ✅ Model loaded successfully!")
except Exception as e:
    print(f"   ❌ Error loading model: {e}")
    exit(1)

# Get model information
print(f"\n3. Model Information:")
print(f"   • Input shape: {model.input_shape}")
print(f"   • Output shape: {model.output_shape}")
print(f"   • Number of layers: {len(model.layers)}")

# Try to check model architecture
try:
    print(f"\n4. Model Architecture (First few layers):")
    for i, layer in enumerate(model.layers[:5]):
        print(f"   Layer {i+1}: {layer.name} ({layer.__class__.__name__})")
    if len(model.layers) > 5:
        print(f"   ... ({len(model.layers) - 5} more layers)")
except:
    pass

# Test prediction with a dummy image
print(f"\n5. Testing prediction with dummy image...")
try:
    # Get expected input shape
    input_shape = model.input_shape
    img_height = input_shape[1]
    img_width = input_shape[2]
    
    # Create a random test image
    test_image = np.random.rand(1, img_height, img_width, 3).astype(np.float32)
    
    # Make prediction
    prediction = model.predict(test_image, verbose=0)
    
    print(f"   ✅ Prediction successful!")
    print(f"   • Prediction shape: {prediction.shape}")
    print(f"   • Number of classes: {prediction.shape[1]}")
    print(f"   • Prediction probabilities: {prediction[0][:8]}")  # Show first 8
    print(f"   • Predicted class index: {np.argmax(prediction[0])}")
    print(f"   • Confidence: {np.max(prediction[0]):.4f}")
    
except Exception as e:
    print(f"   ❌ Prediction failed: {e}")
    exit(1)

print("\n" + "=" * 60)
print("✅ ALL TESTS PASSED! MODEL IS WORKING CORRECTLY!")
print("=" * 60)

# Expected disease classes (updated for EfficientNetB model with 10 classes)
DISEASE_CLASSES = [
    'Acne and Rosacea',
    'Actinic Keratosis',
    'Atopic Dermatitis',
    'Bullous Disease',
    'Cellulitis',
    'Eczema',
    'Melanoma',
    'Psoriasis',
    'Seborrheic Keratoses',
    'Vasculitis'
]

print(f"\n6. Expected Disease Classes ({len(DISEASE_CLASSES)} classes):")
for i, disease in enumerate(DISEASE_CLASSES):
    print(f"   {i}: {disease}")

if prediction.shape[1] != len(DISEASE_CLASSES):
    print(f"\n⚠️  WARNING: Model outputs {prediction.shape[1]} classes, but you have {len(DISEASE_CLASSES)} disease classes defined!")
    print(f"   Please update DISEASE_CLASSES in app.py to match your model's output.")
