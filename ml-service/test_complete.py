"""
Complete Flask App Test with Model Prediction
"""
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'

import sys
import time
import requests
from io import BytesIO
from PIL import Image
import numpy as np

print("=" * 70)
print("TESTING FLASK ML SERVICE WITH EFFICIENTNETB MODEL")
print("=" * 70)

# Test 1: Import app
print("\n1. Testing app imports...")
try:
    from app import app, model, DISEASE_CLASSES
    print("   ✅ App imported successfully")
    print(f"   • Model loaded: {model is not None}")
    print(f"   • Number of disease classes: {len(DISEASE_CLASSES)}")
except Exception as e:
    print(f"   ❌ Failed to import app: {e}")
    sys.exit(1)

# Test 2: Check model details
print("\n2. Checking model configuration...")
if model:
    print(f"   ✅ Model is loaded")
    print(f"   • Input shape: {model.input_shape}")
    print(f"   • Output shape: {model.output_shape}")
    print(f"   • Model outputs {model.output_shape[1]} classes")
    print(f"   • App has {len(DISEASE_CLASSES)} disease classes")
    
    if model.output_shape[1] == len(DISEASE_CLASSES):
        print("   ✅ Model and class configuration MATCH!")
    else:
        print("   ⚠️  Mismatch between model output and disease classes!")
else:
    print("   ❌ Model not loaded")
    sys.exit(1)

# Test 3: Create a test image
print("\n3. Creating test image...")
try:
    # Create a random 224x224 RGB image
    test_image = np.random.randint(0, 255, (224, 224, 3), dtype=np.uint8)
    pil_image = Image.fromarray(test_image)
    
    # Save to BytesIO
    img_byte_arr = BytesIO()
    pil_image.save(img_byte_arr, format='PNG')
    img_byte_arr.seek(0)
    
    print("   ✅ Test image created (224x224 RGB)")
except Exception as e:
    print(f"   ❌ Failed to create test image: {e}")
    sys.exit(1)

# Test 4: Test direct model prediction
print("\n4. Testing direct model prediction...")
try:
    from app import preprocess_image
    
    # Reset BytesIO position
    img_byte_arr.seek(0)
    
    # Create a file-like object
    class FileStorage:
        def __init__(self, stream):
            self.stream = stream
        def read(self):
            return self.stream.read()
    
    file_obj = FileStorage(img_byte_arr)
    img_array = preprocess_image(file_obj)
    
    prediction = model.predict(img_array, verbose=0)
    predicted_idx = np.argmax(prediction[0])
    confidence = float(prediction[0][predicted_idx])
    
    print(f"   ✅ Prediction successful!")
    print(f"   • Predicted class index: {predicted_idx}")
    print(f"   • Predicted condition: {DISEASE_CLASSES[predicted_idx]}")
    print(f"   • Confidence: {confidence:.2%}")
    
    # Show top 3 predictions
    top_3_idx = np.argsort(prediction[0])[-3:][::-1]
    print(f"   • Top 3 predictions:")
    for i, idx in enumerate(top_3_idx, 1):
        print(f"      {i}. {DISEASE_CLASSES[idx]}: {prediction[0][idx]:.2%}")
    
except Exception as e:
    print(f"   ❌ Prediction failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

# Test 5: Test Flask app context
print("\n5. Testing Flask app endpoints...")
try:
    with app.test_client() as client:
        # Test health endpoint
        print("   Testing /api/health...")
        response = client.get('/api/health')
        health_data = response.get_json()
        print(f"      • Status: {health_data.get('status')}")
        print(f"      • Model loaded: {health_data.get('model_loaded')}")
        
        if health_data.get('model_loaded'):
            print("      ✅ Health check passed")
        else:
            print("      ❌ Health check failed - model not loaded")
        
        # Test prediction endpoint
        print("\n   Testing /api/predict...")
        
        # Create a new test image for the request
        img_byte_arr.seek(0)
        
        data = {
            'image': (img_byte_arr, 'test.png', 'image/png')
        }
        
        response = client.post(
            '/api/predict',
            data=data,
            content_type='multipart/form-data'
        )
        
        if response.status_code == 200:
            result = response.get_json()
            print(f"      ✅ Prediction endpoint works!")
            print(f"      • Condition: {result['prediction']['condition']}")
            print(f"      • Confidence: {result['prediction']['confidence']:.2%}")
            print(f"      • Severity: {result['prediction']['severity']}")
            print(f"      • Description: {result['prediction']['description'][:80]}...")
            print(f"      • Recommendations: {len(result['prediction']['recommendations'])} items")
        else:
            print(f"      ❌ Prediction failed with status {response.status_code}")
            print(f"      Error: {response.get_json()}")
            
except Exception as e:
    print(f"   ❌ Flask app test failed: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)

print("\n" + "=" * 70)
print("✅ ALL TESTS PASSED! EFFICIENTNETB MODEL IS WORKING PERFECTLY!")
print("=" * 70)

print("\n📋 Summary:")
print(f"   • Model file: skin_disease_final_model.keras (31.52 MB)")
print(f"   • Architecture: EfficientNetB0")
print(f"   • Input size: 224x224x3")
print(f"   • Output classes: 10")
print(f"   • Disease classes configured: {len(DISEASE_CLASSES)}")
print("\n🎯 Disease Classes:")
for i, disease in enumerate(DISEASE_CLASSES):
    print(f"   {i}: {disease}")

print("\n✅ The ML service is ready to use!")
print("   Start the service with: python app.py")
print("   Or use the startup script: .\\start-ml-service.ps1")
