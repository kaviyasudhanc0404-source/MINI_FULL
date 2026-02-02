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
        print("⚠️ Initializing RAG Service (this may take a moment)...")
        import signal
        import sys
        
        # Set a timeout for RAG initialization
        def timeout_handler(signum, frame):
            raise TimeoutError("RAG initialization timed out")
        
        # Try to initialize with timeout (Windows doesn't support signal.SIGALRM)
        try:
            rag_service.initialize(groq_api_key)
            rag_initialized = True
            print("✅ RAG Service initialized successfully")
        except (TimeoutError, KeyboardInterrupt, Exception) as init_error:
            print(f"⚠️ RAG initialization failed: {init_error}")
            print("⚠️ Continuing without RAG features...")
    else:
        print("⚠️ GROQ_API_KEY not found - RAG features disabled")
except Exception as e:
    print(f"⚠️ Could not initialize RAG Service: {e}")
    print("⚠️ Continuing without RAG features...")

# Load the model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'models', 'skin_disease_final_model.keras')


try:
    model = tf.keras.models.load_model(MODEL_PATH)
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"⚠️ Could not load model: {e}")
    model = None

# Disease classes (update this based on your model's training)
# EfficientNetB model trained with 10 classes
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
        'description': 'Atopic Dermatitis (eczema) is a chronic condition causing red, inflamed, and intensely itchy skin. It often runs in families with allergies or asthma.',
        'recommendations': [
            'Keep skin well moisturized with thick creams',
            'Avoid harsh soaps and hot water',
            'Use fragrance-free, hypoallergenic products',
            'Identify and avoid triggers (allergens, stress, irritants)',
            'Apply prescription topical corticosteroids as directed',
            'Consider wet wrap therapy for severe cases',
            'Consult an allergist or dermatologist'
        ]
    },
    'Bullous Disease': {
        'severity': 'high',
        'description': 'Bullous diseases cause fluid-filled blisters on the skin and mucous membranes. These are serious autoimmune conditions requiring medical attention.',
        'recommendations': [
            '⚠️ URGENT: Consult a dermatologist immediately',
            'Do not pop or break blisters',
            'Keep affected areas clean and covered',
            'Follow prescribed immunosuppressive treatments',
            'Monitor for signs of infection',
            'Avoid trauma to skin',
            'Regular follow-up with healthcare provider is essential'
        ]
    },
    'Cellulitis': {
        'severity': 'high',
        'description': 'Cellulitis is a bacterial skin infection that causes redness, swelling, warmth, and pain. It requires immediate medical treatment.',
        'recommendations': [
            '⚠️ URGENT: Seek medical attention immediately',
            'Start antibiotic treatment as prescribed',
            'Elevate affected limb to reduce swelling',
            'Apply cool compresses for comfort',
            'Monitor for fever or spreading redness',
            'Complete full course of antibiotics',
            'Return to doctor if symptoms worsen'
        ]
    },
    'Eczema': {
        'severity': 'medium',
        'description': 'Eczema causes red, inflamed, and itchy skin. It appears in patches and can be triggered by various environmental and genetic factors.',
        'recommendations': [
            'Keep skin well moisturized',
            'Avoid harsh soaps and hot water',
            'Use fragrance-free products',
            'Identify and avoid triggers (stress, allergens, irritants)',
            'Consider prescription topical corticosteroids',
            'Take short lukewarm baths',
            'Consult a dermatologist for severe cases'
        ]
    },
    'Melanoma': {
        'severity': 'high',
        'description': 'Melanoma is the most serious type of skin cancer developing in melanocytes. Early detection and treatment are critical for survival.',
        'recommendations': [
            '⚠️ URGENT: Consult a dermatologist immediately',
            'Get a professional biopsy for accurate diagnosis',
            'Schedule surgery or treatment without delay',
            'Monitor other moles for changes (ABCDE rule)',
            'Avoid sun exposure and use high SPF sunscreen',
            'Perform regular self-examinations',
            'Do not delay medical consultation - early treatment is crucial'
        ]
    },
    'Psoriasis': {
        'severity': 'medium',
        'description': 'Psoriasis is a chronic autoimmune condition causing rapid skin cell buildup, resulting in thick, red, scaly patches.',
        'recommendations': [
            'Keep skin moisturized with thick emollients',
            'Use prescribed topical treatments (corticosteroids, vitamin D)',
            'Avoid triggers (stress, infections, skin injuries, alcohol)',
            'Consider phototherapy for widespread cases',
            'Maintain a healthy weight and diet',
            'Manage stress through relaxation techniques',
            'Consult a dermatologist for systemic treatments if needed'
        ]
    },
    'Seborrheic Keratoses': {
        'severity': 'low',
        'description': 'Seborrheic Keratoses are benign (non-cancerous) skin growths that appear as brown, black, or tan wart-like spots. They are harmless but common with age.',
        'recommendations': [
            'No treatment necessary - these are benign',
            'Removal options available if cosmetically bothersome',
            'Cryotherapy or curettage can remove lesions',
            'Avoid picking or scratching',
            'Monitor for any sudden changes',
            'Consult dermatologist if irritated or bleeding',
            'Regular skin checks to distinguish from other conditions'
        ]
    },
    'Vasculitis': {
        'severity': 'high',
        'description': 'Vasculitis is inflammation of blood vessels that can cause skin changes including purpura, ulcers, and nodules. It may indicate systemic disease.',
        'recommendations': [
            '⚠️ IMPORTANT: Consult a dermatologist or rheumatologist',
            'Get comprehensive medical evaluation',
            'Blood tests may be needed to identify cause',
            'Follow prescribed immunosuppressive treatments',
            'Monitor for systemic symptoms (fever, joint pain)',
            'Avoid medications that may worsen condition',
            'Regular follow-up appointments are essential'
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

