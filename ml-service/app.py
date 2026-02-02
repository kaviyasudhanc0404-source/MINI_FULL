from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Initialize RAG Service
rag_initialized = False
try:
    from rag_service import rag_service
    groq_api_key = os.getenv('GROQ_API_KEY')
    if groq_api_key:
        rag_service.initialize(groq_api_key)
        rag_initialized = True
        print("✅ RAG Service initialized successfully")
    else:
        print("⚠️ GROQ_API_KEY not found - RAG features disabled")
except Exception as e:
    print(f"⚠️ Could not initialize RAG Service: {e}")

# Load the model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'skin_model.keras')


try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"⚠️ Could not load model: {e}")
    model = None

# Disease classes (update this based on your model's training)
DISEASE_CLASSES = [
    'Acne',
    'Eczema',
    'Melanoma',
    'Psoriasis',
    'Rosacea',
    'Normal Skin',
    'Dermatitis',
    'Vitiligo'
]

# Disease information
DISEASE_INFO = {
    'Acne': {
        'severity': 'low',
        'description': 'Acne is a common skin condition caused by clogged hair follicles. It typically appears as pimples, blackheads, or whiteheads.',
        'recommendations': [
            'Use gentle, non-comedogenic skincare products',
            'Avoid touching or picking at acne',
            'Wash face twice daily with mild cleanser',
            'Consider over-the-counter treatments with benzoyl peroxide or salicylic acid',
            'Maintain consistent skincare routine'
        ]
    },
    'Eczema': {
        'severity': 'medium',
        'description': 'Eczema (atopic dermatitis) causes red, inflamed, and itchy skin. It often appears in patches and can be triggered by various factors.',
        'recommendations': [
            'Keep skin well moisturized',
            'Avoid harsh soaps and hot water',
            'Use fragrance-free products',
            'Identify and avoid triggers (stress, allergens, irritants)',
            'Consider prescription topical corticosteroids',
            'Consult a dermatologist for severe cases'
        ]
    },
    'Melanoma': {
        'severity': 'high',
        'description': 'Melanoma is a serious form of skin cancer that develops in melanocytes. Early detection is crucial for successful treatment.',
        'recommendations': [
            '⚠️ URGENT: Consult a dermatologist immediately',
            'Get a professional biopsy for accurate diagnosis',
            'Monitor any changes in size, shape, or color',
            'Avoid sun exposure and use high SPF sunscreen',
            'Do not delay medical consultation'
        ]
    },
    'Psoriasis': {
        'severity': 'medium',
        'description': 'Psoriasis is a chronic autoimmune condition causing rapid skin cell buildup, resulting in scales and red patches.',
        'recommendations': [
            'Keep skin moisturized',
            'Use prescribed topical treatments',
            'Avoid triggers (stress, infections, skin injuries)',
            'Consider phototherapy or systemic medications for severe cases',
            'Maintain a healthy lifestyle',
            'Consult a dermatologist for personalized treatment'
        ]
    },
    'Rosacea': {
        'severity': 'low',
        'description': 'Rosacea causes redness and visible blood vessels in the face, sometimes with small, red, pus-filled bumps.',
        'recommendations': [
            'Identify and avoid triggers (spicy foods, alcohol, hot drinks)',
            'Use gentle, fragrance-free skincare products',
            'Apply sunscreen daily (SPF 30+)',
            'Avoid extreme temperatures',
            'Consider prescription topical or oral medications',
            'Manage stress levels'
        ]
    },
    'Normal Skin': {
        'severity': 'none',
        'description': 'The analyzed skin appears to be healthy with no signs of concerning conditions. The texture, color, and appearance are within normal parameters.',
        'recommendations': [
            'Continue regular skincare routine',
            'Use sunscreen daily (SPF 30+)',
            'Keep skin moisturized',
            'Stay hydrated',
            'Maintain a healthy diet',
            'Regular skin checks for any changes'
        ]
    },
    'Dermatitis': {
        'severity': 'low',
        'description': 'Dermatitis is inflammation of the skin causing itching, redness, and swelling. It can be caused by allergies, irritants, or genetic factors.',
        'recommendations': [
            'Identify and avoid irritants or allergens',
            'Use gentle, hypoallergenic products',
            'Apply moisturizer regularly',
            'Consider anti-inflammatory creams',
            'Avoid scratching affected areas',
            'Consult a dermatologist if symptoms persist'
        ]
    },
    'Vitiligo': {
        'severity': 'low',
        'description': 'Vitiligo causes loss of skin pigment in patches due to melanocyte destruction. It is not contagious or life-threatening.',
        'recommendations': [
            'Protect affected areas from sun exposure',
            'Use high SPF sunscreen on depigmented areas',
            'Consider cosmetic camouflage options',
            'Explore phototherapy treatments',
            'Consult a dermatologist for treatment options',
            'Join support groups for emotional support'
        ]
    }
}

def preprocess_image(image_file):
    """Preprocess the uploaded image for model prediction"""
    try:
        # Read image
        img = Image.open(io.BytesIO(image_file.read()))
        
        # Convert to RGB if needed
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        # Resize to model's expected input size (adjust based on your model)
        img = img.resize((224, 224))
        
        # Convert to array and normalize
        img_array = np.array(img) / 255.0
        
        # Add batch dimension
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
    except Exception as e:
        raise ValueError(f"Error processing image: {str(e)}")

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model_loaded': model is not None,
        'service': 'ML Skin Disease Prediction'
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        # Check if model is loaded
        if model is None:
            return jsonify({
                'error': 'Model not loaded. Please ensure the model file exists.'
            }), 500
        
        # Check if file is in request
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Validate file type
        allowed_extensions = {'png', 'jpg', 'jpeg'}
        if not ('.' in file.filename and file.filename.rsplit('.', 1)[1].lower() in allowed_extensions):
            return jsonify({'error': 'Invalid file type. Only PNG, JPG, and JPEG are allowed.'}), 400
        
        # Preprocess image
        img_array = preprocess_image(file)
        
        # Make prediction
        predictions = model.predict(img_array)
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        
        # Get disease name
        disease = DISEASE_CLASSES[predicted_class_idx] if predicted_class_idx < len(DISEASE_CLASSES) else 'Unknown'
        
        # Get disease info
        disease_data = DISEASE_INFO.get(disease, {
            'severity': 'unknown',
            'description': 'Unable to provide detailed information for this condition.',
            'recommendations': ['Consult a healthcare professional for accurate diagnosis']
        })
        
        # Get top 3 predictions
        top_3_indices = np.argsort(predictions[0])[-3:][::-1]
        alternative_diagnoses = [
            {
                'condition': DISEASE_CLASSES[idx] if idx < len(DISEASE_CLASSES) else 'Unknown',
                'confidence': float(predictions[0][idx])
            }
            for idx in top_3_indices[1:]  # Skip the top prediction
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
                'disclaimer': 'This AI analysis is for informational purposes only and should not replace professional medical advice. Please consult a dermatologist for accurate diagnosis and treatment.'
            }
        })
    
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        print(f"Error during prediction: {str(e)}")
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500

@app.route('/api/diseases', methods=['GET'])
def get_diseases():
    """Get list of all detectable diseases"""
    return jsonify({
        'diseases': DISEASE_CLASSES,
        'count': len(DISEASE_CLASSES)
    })

# ============== RAG ENDPOINTS ==============

@app.route('/api/rag/health', methods=['GET'])
def rag_health():
    """Check RAG service health status"""
    if not rag_initialized:
        return jsonify({
            'status': 'disabled',
            'message': 'RAG service not initialized. Check GROQ_API_KEY.'
        }), 503
    
    try:
        stats = rag_service.get_stats()
        return jsonify({
            'status': 'ok',
            'rag_service': stats
        })
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@app.route('/api/rag/query', methods=['POST'])
def rag_query():
    """Query the RAG system with medical question"""
    if not rag_initialized:
        return jsonify({
            'error': 'RAG service not initialized'
        }), 503
    
    try:
        data = request.get_json()
        
        if not data or 'query' not in data:
            return jsonify({'error': 'Query is required'}), 400
        
        query = data['query']
        patient_history = data.get('patientHistory', None)
        conversation_history = data.get('conversationHistory', None)
        role = data.get('role', 'patient')
        
        result = rag_service.generate_response(
            query=query,
            patient_history=patient_history,
            conversation_history=conversation_history,
            role=role
        )
        
        return jsonify({
            'success': True,
            **result
        })
        
    except Exception as e:
        print(f"RAG query error: {str(e)}")
        return jsonify({
            'error': f'RAG query failed: {str(e)}'
        }), 500

@app.route('/api/rag/retrieve', methods=['POST'])
def rag_retrieve():
    """Retrieve relevant documents without generating response"""
    if not rag_initialized:
        return jsonify({
            'error': 'RAG service not initialized'
        }), 503
    
    try:
        data = request.get_json()
        
        if not data or 'query' not in data:
            return jsonify({'error': 'Query is required'}), 400
        
        query = data['query']
        top_k = data.get('topK', 5)
        
        results = rag_service.retrieve_context(query, top_k)
        
        return jsonify({
            'success': True,
            'documents': results
        })
        
    except Exception as e:
        print(f"RAG retrieve error: {str(e)}")
        return jsonify({
            'error': f'Retrieval failed: {str(e)}'
        }), 500

@app.route('/api/rag/index', methods=['POST'])
def rag_index():
    """Index new documents into the RAG system"""
    if not rag_initialized:
        return jsonify({
            'error': 'RAG service not initialized'
        }), 503
    
    try:
        data = request.get_json()
        
        if not data or 'texts' not in data:
            return jsonify({'error': 'Texts array is required'}), 400
        
        texts = data['texts']
        metadatas = data.get('metadatas', None)
        
        if not isinstance(texts, list):
            return jsonify({'error': 'Texts must be an array'}), 400
        
        chunks_added = rag_service.add_documents(texts, metadatas)
        
        return jsonify({
            'success': True,
            'message': f'Successfully indexed {chunks_added} document chunks'
        })
        
    except Exception as e:
        print(f"RAG index error: {str(e)}")
        return jsonify({
            'error': f'Indexing failed: {str(e)}'
        }), 500

@app.route('/api/rag/stats', methods=['GET'])
def rag_stats():
    """Get RAG service statistics"""
    if not rag_initialized:
        return jsonify({
            'status': 'disabled',
            'message': 'RAG service not initialized'
        }), 503
    
    try:
        stats = rag_service.get_stats()
        return jsonify({
            'success': True,
            'stats': stats
        })
    except Exception as e:
        return jsonify({
            'error': str(e)
        }), 500

@app.route('/api/rag/doctor-chat', methods=['POST'])
def rag_doctor_chat():
    """Doctor-specific RAG chat endpoint with clinical context"""
    if not rag_initialized:
        return jsonify({
            'error': 'RAG service not initialized'
        }), 503
    
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({'error': 'Message is required'}), 400
        
        message = data['message']
        conversation_history = data.get('conversation_history', [])
        clinical_context = data.get('clinical_context', '')
        doctor_specialization = data.get('doctor_specialization', 'General Medicine')
        patient_context = data.get('patient_context', None)
        
        # Log incoming request for debugging
        print(f"\n=== Doctor RAG Chat Request ===")
        print(f"Message: {message}")
        print(f"Has patient_context: {patient_context is not None}")
        if patient_context:
            print(f"Patient context length: {len(str(patient_context))} chars")
        
        # Build enhanced query - include patient context prominently if available
        if patient_context and patient_context.strip():
            enhanced_query = f"""
CLINICAL QUERY FROM {doctor_specialization.upper()} SPECIALIST:
{message}

PATIENT MEDICAL RECORD:
{patient_context}

{f'ADDITIONAL CLINICAL CONTEXT: {clinical_context}' if clinical_context else ''}

IMPORTANT: Analyze the patient's medical record above and provide specific, personalized clinical guidance based on their history, conditions, medications, and past consultations.
"""
        else:
            enhanced_query = f"""
CLINICAL QUERY FROM {doctor_specialization.upper()} SPECIALIST:
{message}

{f'CLINICAL CONTEXT: {clinical_context}' if clinical_context else ''}

NOTE: No specific patient is selected. Provide general clinical guidance and best practices.
"""
        
        print(f"Enhanced query preview: {enhanced_query[:500]}...")
        
        # Use RAG service with doctor role
        result = rag_service.generate_response(
            query=enhanced_query,
            patient_history=patient_context,
            conversation_history=conversation_history,
            role='doctor'
        )
        
        return jsonify({
            'success': True,
            'patient_context_used': patient_context is not None and len(str(patient_context)) > 10,
            **result
        })
        
    except Exception as e:
        print(f"Doctor RAG chat error: {str(e)}")
        return jsonify({
            'error': f'Clinical query failed: {str(e)}'
        }), 500

# ============== END RAG ENDPOINTS ==============

if __name__ == '__main__':
    # Create models directory if it doesn't exist
    models_dir = os.path.join(os.path.dirname(__file__), 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    # Create knowledge base directories
    kb_dir = os.path.join(os.path.dirname(__file__), 'knowledge_base', 'medical_docs')
    os.makedirs(kb_dir, exist_ok=True)
    
    print("🚀 Starting ML Skin Disease Prediction + RAG Service...")
    print(f"📁 Model path: {MODEL_PATH}")
    print(f"📚 RAG Status: {'Enabled' if rag_initialized else 'Disabled'}")
    print("🌐 Server running on http://localhost:5000")
    
    app.run(host='0.0.0.0', port=5000, debug=False)

