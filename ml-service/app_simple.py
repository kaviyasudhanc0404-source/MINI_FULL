"""
Simple Flask App WITHOUT RAG - For Testing Model Only
"""
from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os

app = Flask(__name__)
CORS(app)

# Load the model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'skin_disease_final_model.keras')

try:
    print("🔄 Loading EfficientNetB model...")
    model = tf.keras.models.load_model(MODEL_PATH)
    print(f"✅ Model loaded successfully!")
    print(f"   Input shape: {model.input_shape}")
    print(f"   Output shape: {model.output_shape}")
except Exception as e:
    print(f"❌ Could not load model: {e}")
    model = None

# Disease classes (EfficientNetB model with 10 classes)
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

# Disease information
DISEASE_INFO = {
    'Acne and Rosacea': {
        'severity': 'low',
        'description': 'Acne and Rosacea are common inflammatory skin conditions. Acne involves clogged pores while rosacea causes facial redness and visible blood vessels.',
        'recommendations': [
            'Use gentle, non-comedogenic skincare products',
            'Avoid touching or picking at affected areas',
            'Wash face twice daily with mild cleanser',
            'Identify and avoid triggers (spicy foods, alcohol, stress)',
            'Apply sunscreen daily (SPF 30+)',
            'Consider prescription topical treatments',
            'Consult a dermatologist for personalized care'
        ]
    },
    'Actinic Keratosis': {
        'severity': 'medium',
        'description': 'Actinic Keratosis is a precancerous skin condition caused by sun damage. It appears as rough, scaly patches on sun-exposed areas.',
        'recommendations': [
            '⚠️ IMPORTANT: Consult a dermatologist for evaluation',
            'Get regular skin cancer screenings',
            'Use broad-spectrum sunscreen daily (SPF 50+)',
            'Wear protective clothing and hats',
            'Avoid peak sun hours (10 AM - 4 PM)',
            'Consider cryotherapy or topical treatments',
            'Monitor for any changes in appearance'
        ]
    },
    'Atopic Dermatitis': {
        'severity': 'medium',
        'description': 'Atopic Dermatitis (eczema) is a chronic condition causing red, inflamed, and intensely itchy skin.',
        'recommendations': [
            'Keep skin well moisturized with thick creams',
            'Avoid harsh soaps and hot water',
            'Use fragrance-free, hypoallergenic products',
            'Identify and avoid triggers',
            'Apply prescription topical corticosteroids',
            'Consult a dermatologist'
        ]
    },
    'Bullous Disease': {
        'severity': 'high',
        'description': 'Bullous diseases cause fluid-filled blisters on the skin.',
        'recommendations': [
            '⚠️ URGENT: Consult a dermatologist immediately',
            'Do not pop or break blisters',
            'Keep affected areas clean',
            'Follow prescribed treatments'
        ]
    },
    'Cellulitis': {
        'severity': 'high',
        'description': 'Cellulitis is a bacterial skin infection requiring immediate medical treatment.',
        'recommendations': [
            '⚠️ URGENT: Seek medical attention immediately',
            'Start antibiotic treatment as prescribed',
            'Elevate affected limb',
            'Monitor for fever or spreading redness'
        ]
    },
    'Eczema': {
        'severity': 'medium',
        'description': 'Eczema causes red, inflamed, and itchy skin.',
        'recommendations': [
            'Keep skin well moisturized',
            'Avoid harsh soaps and hot water',
            'Use fragrance-free products',
            'Consult a dermatologist for severe cases'
        ]
    },
    'Melanoma': {
        'severity': 'high',
        'description': 'Melanoma is the most serious type of skin cancer.',
        'recommendations': [
            '⚠️ URGENT: Consult a dermatologist immediately',
            'Get a professional biopsy',
            'Do not delay medical consultation',
            'Early treatment is crucial'
        ]
    },
    'Psoriasis': {
        'severity': 'medium',
        'description': 'Psoriasis is a chronic autoimmune condition causing thick, red, scaly patches.',
        'recommendations': [
            'Keep skin moisturized',
            'Use prescribed topical treatments',
            'Avoid triggers (stress, infections)',
            'Consult a dermatologist'
        ]
    },
    'Seborrheic Keratoses': {
        'severity': 'low',
        'description': 'Seborrheic Keratoses are benign skin growths.',
        'recommendations': [
            'No treatment necessary - these are benign',
            'Removal options available if bothersome',
            'Monitor for any sudden changes'
        ]
    },
    'Vasculitis': {
        'severity': 'high',
        'description': 'Vasculitis is inflammation of blood vessels.',
        'recommendations': [
            '⚠️ IMPORTANT: Consult a dermatologist',
            'Get comprehensive medical evaluation',
            'Follow prescribed treatments'
        ]
    }
}

def preprocess_image(image_file):
    """Preprocess the uploaded image for model prediction"""
    try:
        img = Image.open(io.BytesIO(image_file.read()))
        if img.mode != 'RGB':
            img = img.convert('RGB')
        img = img.resize((224, 224))
        img_array = np.array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        return img_array
    except Exception as e:
        raise ValueError(f"Error processing image: {str(e)}")

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None,
        'service': 'ML Skin Disease Prediction (EfficientNetB)',
        'model_info': {
            'architecture': 'EfficientNetB0',
            'input_shape': str(model.input_shape) if model else None,
            'output_classes': len(DISEASE_CLASSES)
        }
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        if model is None:
            return jsonify({'error': 'Model not loaded'}), 500
        
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Validate file type
        allowed_extensions = {'png', 'jpg', 'jpeg'}
        if not ('.' in file.filename and file.filename.rsplit('.', 1)[1].lower() in allowed_extensions):
            return jsonify({'error': 'Invalid file type'}), 400
        
        # Preprocess and predict
        img_array = preprocess_image(file)
        predictions = model.predict(img_array)
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        
        disease = DISEASE_CLASSES[predicted_class_idx]
        disease_data = DISEASE_INFO.get(disease, {
            'severity': 'unknown',
            'description': 'Unable to provide information.',
            'recommendations': ['Consult a healthcare professional']
        })
        
        # Top 3 predictions
        top_3_indices = np.argsort(predictions[0])[-3:][::-1]
        alternative_diagnoses = [
            {
                'condition': DISEASE_CLASSES[idx],
                'confidence': float(predictions[0][idx])
            }
            for idx in top_3_indices[1:]
        ]
        
        return jsonify({
            'success': True,
            'prediction': {
                'condition': disease,
                'confidence': confidence,
                'severity': disease_data['severity'],
                'description': disease_data['description'],
                'recommendations': disease_data['recommendations'],
                'alternative_diagnoses': alternative_diagnoses,
                'disclaimer': 'This AI analysis is for informational purposes only.'
            }
        })
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"Error during prediction: {str(e)}")
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🚀 Starting ML Service (EfficientNetB Model)")
    print("="*60)
    print(f"Model: skin_disease_final_model.keras")
    print(f"Classes: {len(DISEASE_CLASSES)}")
    print(f"Server: http://127.0.0.1:5001")
    print("="*60 + "\n")
    app.run(host='0.0.0.0', port=5001, debug=False)
