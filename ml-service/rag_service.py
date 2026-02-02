"""
RAG Service for CareAI Medical Chatbot
Uses ChromaDB for vector storage, SentenceTransformers for embeddings, and Groq for LLM
"""

import os
from typing import List, Dict, Any, Optional
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_community.vectorstores import Chroma
from sentence_transformers import SentenceTransformer
from langchain_core.documents import Document
from groq import Groq
import numpy as np
import json

# Configuration
KNOWLEDGE_BASE_PATH = os.path.join(os.path.dirname(__file__), 'knowledge_base', 'medical_docs')
VECTOR_DB_PATH = os.path.join(os.path.dirname(__file__), 'knowledge_base', 'vector_db')
EMBEDDING_MODEL = "all-MiniLM-L6-v2"
CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
TOP_K_RESULTS = 5


class SentenceTransformerEmbeddings:
    """Custom embedding class using SentenceTransformers for ChromaDB compatibility"""
    def __init__(self, model_name: str = EMBEDDING_MODEL):
        self.model = SentenceTransformer(model_name)
    
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        embeddings = self.model.encode(texts, normalize_embeddings=True)
        return embeddings.tolist()
    
    def embed_query(self, text: str) -> List[float]:
        embedding = self.model.encode(text, normalize_embeddings=True)
        return embedding.tolist()


class RAGService:
    def __init__(self):
        self.embeddings = None
        self.vector_store = None
        self.groq_client = None
        self.is_initialized = False
        
    def initialize(self, groq_api_key: str):
        """Initialize the RAG service with embeddings and vector store"""
        try:
            print("🔄 Initializing RAG Service...")
            
            # Initialize Groq client
            self.groq_client = Groq(api_key=groq_api_key)
            print("✅ Groq client initialized")
            
            # Initialize embeddings using SentenceTransformers
            print(f"🔄 Loading embedding model: {EMBEDDING_MODEL}")
            self.embeddings = SentenceTransformerEmbeddings(model_name=EMBEDDING_MODEL)
            print("✅ Embeddings model loaded")
            
            # Load or create vector store
            if os.path.exists(VECTOR_DB_PATH) and os.listdir(VECTOR_DB_PATH):
                print("🔄 Loading existing vector store...")
                self.vector_store = Chroma(
                    persist_directory=VECTOR_DB_PATH,
                    embedding_function=self.embeddings
                )
                print(f"✅ Vector store loaded with {self.vector_store._collection.count()} documents")
            else:
                print("🔄 Creating new vector store...")
                os.makedirs(VECTOR_DB_PATH, exist_ok=True)
                self.vector_store = Chroma(
                    persist_directory=VECTOR_DB_PATH,
                    embedding_function=self.embeddings
                )
                # Index documents if available
                self._index_documents()
                
            self.is_initialized = True
            print("✅ RAG Service initialized successfully")
            return True
            
        except Exception as e:
            print(f"❌ Failed to initialize RAG Service: {str(e)}")
            raise e
    
    def _index_documents(self):
        """Index documents from the knowledge base directory"""
        if not os.path.exists(KNOWLEDGE_BASE_PATH):
            os.makedirs(KNOWLEDGE_BASE_PATH, exist_ok=True)
            print(f"📁 Created knowledge base directory: {KNOWLEDGE_BASE_PATH}")
            return
        
        documents = []
        
        # Load text files
        txt_files = [f for f in os.listdir(KNOWLEDGE_BASE_PATH) if f.endswith('.txt')]
        for txt_file in txt_files:
            try:
                loader = TextLoader(os.path.join(KNOWLEDGE_BASE_PATH, txt_file), encoding='utf-8')
                documents.extend(loader.load())
                print(f"✅ Loaded: {txt_file}")
            except Exception as e:
                print(f"⚠️ Failed to load {txt_file}: {e}")
        
        # Load PDF files
        pdf_files = [f for f in os.listdir(KNOWLEDGE_BASE_PATH) if f.endswith('.pdf')]
        for pdf_file in pdf_files:
            try:
                loader = PyPDFLoader(os.path.join(KNOWLEDGE_BASE_PATH, pdf_file))
                documents.extend(loader.load())
                print(f"✅ Loaded: {pdf_file}")
            except Exception as e:
                print(f"⚠️ Failed to load {pdf_file}: {e}")
        
        if not documents:
            print("⚠️ No documents found to index")
            return
        
        # Split documents into chunks
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP,
            length_function=len,
            separators=["\n\n", "\n", " ", ""]
        )
        
        chunks = text_splitter.split_documents(documents)
        print(f"📄 Split into {len(chunks)} chunks")
        
        # Add to vector store
        if chunks:
            self.vector_store.add_documents(chunks)
            print(f"✅ Indexed {len(chunks)} document chunks")
    
    def add_documents(self, texts: List[str], metadatas: Optional[List[Dict]] = None):
        """Add new documents to the vector store"""
        if not self.is_initialized:
            raise Exception("RAG Service not initialized")
        
        documents = [Document(page_content=text, metadata=meta or {}) 
                     for text, meta in zip(texts, metadatas or [{}] * len(texts))]
        
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP
        )
        
        chunks = text_splitter.split_documents(documents)
        self.vector_store.add_documents(chunks)
        
        return len(chunks)
    
    def retrieve_context(self, query: str, top_k: int = TOP_K_RESULTS) -> List[Dict[str, Any]]:
        """Retrieve relevant documents for a query"""
        if not self.is_initialized:
            raise Exception("RAG Service not initialized")
        
        results = self.vector_store.similarity_search_with_score(query, k=top_k)
        
        context_docs = []
        for doc, score in results:
            context_docs.append({
                "content": doc.page_content,
                "metadata": doc.metadata,
                "relevance_score": float(1 - score)  # Convert distance to similarity
            })
        
        return context_docs
    
    def generate_response(
        self,
        query: str,
        patient_history: Optional[Dict[str, Any]] = None,
        conversation_history: Optional[List[Dict[str, str]]] = None,
        role: str = "patient"
    ) -> Dict[str, Any]:
        """Generate a RAG-enhanced response using Groq"""
        if not self.is_initialized:
            raise Exception("RAG Service not initialized")
        
        # Retrieve relevant medical knowledge
        retrieved_docs = self.retrieve_context(query)
        
        # Build context from retrieved documents
        medical_context = "\n\n".join([
            f"[Medical Knowledge {i+1}]:\n{doc['content']}"
            for i, doc in enumerate(retrieved_docs) if doc['relevance_score'] > 0.3
        ])
        
        # Build patient history context
        patient_context = ""
        if patient_history:
            patient_context = self._format_patient_history(patient_history)
        
        # Build conversation history
        conv_history = ""
        if conversation_history:
            conv_history = "\n".join([
                f"{'User' if msg['role'] == 'user' else 'Assistant'}: {msg['content']}"
                for msg in conversation_history[-6:]  # Last 6 messages
            ])
        
        # Create the prompt based on role
        if role == "doctor":
            system_prompt = self._get_doctor_system_prompt()
            
            # Build doctor-specific prompt with comprehensive patient context
            full_prompt = f"""
{system_prompt}

=== MEDICAL KNOWLEDGE BASE ===
{medical_context[:1200] if medical_context else "No specific medical literature retrieved."}

=== PATIENT MEDICAL RECORD ===
{patient_context if patient_context else "⚠️ NO PATIENT SELECTED - Provide general clinical guidance."}

=== CONVERSATION HISTORY ===
{conv_history if conv_history else "This is the start of the clinical consultation."}

=== CLINICAL QUERY ===
{query}

=== RESPONSE GUIDELINES ===
1. If patient is selected, ALWAYS reference their specific medical history
2. Consider their allergies before suggesting any medications
3. Factor in existing medications for drug interactions
4. Reference past diagnoses and chronic conditions
5. Provide evidence-based clinical recommendations
6. Be specific and actionable in your guidance

Provide your clinical analysis and recommendations:
"""
        else:
            system_prompt = self._get_patient_system_prompt()
            
            # Build the full prompt with better structure for concise responses
            # Detect if user is asking about their condition/disease
            is_asking_about_condition = any(phrase in query.lower() for phrase in [
                'what disease', 'what condition', 'what do i have', 'do i have',
                'my condition', 'my disease', 'diagnosed with', 'wrong with me'
            ])
            
            if is_asking_about_condition and conv_history:
                # For condition analysis, focus on recent conversation
                full_prompt = f"""
{system_prompt}

TASK: The patient is asking "{query}"

Analyze their RECENT CONVERSATION HISTORY and provide a CONCISE, CLEAR answer:
{conv_history}

Patient Background:
{patient_context if patient_context else "No medical history provided."}

Instructions:
1. Look at the symptoms/concerns mentioned in the recent conversation
2. Based on those symptoms, provide 2-3 possible conditions in simple terms
3. Keep your response SHORT (2-3 paragraphs maximum)
4. Use bullet points for clarity
5. Be specific based on their actual symptoms, not generic
6. End with a brief recommendation to see a doctor if needed

Remember: Be CONCISE and CLEAR. No long explanations.
"""
            else:
                # Regular query
                full_prompt = f"""
{system_prompt}

MEDICAL KNOWLEDGE (use if relevant):
{medical_context[:800] if medical_context else "No specific knowledge retrieved."}

PATIENT INFO:
{patient_context if patient_context else "No history available."}

RECENT CONVERSATION:
{conv_history if conv_history else "This is the start of the conversation."}

QUESTION: {query}

Respond in 2-4 short paragraphs. Be helpful, clear, and concise.
"""
        
        try:
            # Call Groq API - adjust tokens based on role
            max_tokens = 1000 if role == "doctor" else 600  # More tokens for clinical responses
            
            completion = self.groq_client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": full_prompt}
                ],
                temperature=0.3,  # Lower temperature for more focused responses
                max_tokens=max_tokens,
            )
            
            response_text = completion.choices[0].message.content
            
            # Log response for debugging
            if role == "doctor":
                print(f"\n=== Doctor RAG Response ===")
                print(f"Patient context used: {bool(patient_history)}")
                print(f"Response preview: {response_text[:200]}...")
            
            return {
                "response": response_text,
                "sources": [
                    {
                        "content": doc["content"][:200] + "...",
                        "score": doc["relevance_score"]
                    }
                    for doc in retrieved_docs[:3]
                ],
                "patient_context_used": bool(patient_history),
                "model": "llama-3.1-8b-instant"
            }
            
        except Exception as e:
            print(f"❌ Groq API error: {str(e)}")
            raise e
    
    def _format_patient_history(self, history: Dict[str, Any]) -> str:
        """Format patient history into a readable context"""
        parts = []
        
        if history.get("name"):
            parts.append(f"Patient Name: {history['name']}")
        if history.get('patientName'):
            parts.append(f"Patient Name: {history['patientName']}")
        
        if history.get("age"):
            parts.append(f"Age: {history['age']} years")
        
        if history.get("gender"):
            parts.append(f"Gender: {history['gender']}")
        
        if history.get("bloodGroup"):
            parts.append(f"Blood Group: {history['bloodGroup']}")
            
        if history.get("height"):
            parts.append(f"Height: {history['height']} cm")
            
        if history.get("weight"):
            parts.append(f"Weight: {history['weight']} kg")
        
        if history.get("allergies"):
            allergies = history['allergies']
            if isinstance(allergies, list) and allergies:
                parts.append(f"⚠️ ALLERGIES: {', '.join(allergies)}")
            elif allergies:
                parts.append(f"⚠️ ALLERGIES: {allergies}")
        
        if history.get("chronicConditions"):
            conditions = history['chronicConditions']
            if isinstance(conditions, list) and conditions:
                parts.append(f"Chronic Conditions: {', '.join(conditions)}")
            elif conditions:
                parts.append(f"Chronic Conditions: {conditions}")
        
        if history.get("currentMedications"):
            meds = history['currentMedications']
            if isinstance(meds, list) and meds:
                parts.append(f"Current Medications: {', '.join(meds)}")
            elif meds:
                parts.append(f"Current Medications: {meds}")
        
        if history.get("pastDiagnoses"):
            diagnoses = history['pastDiagnoses']
            if isinstance(diagnoses, list) and diagnoses:
                parts.append(f"Past Diagnoses: {', '.join(diagnoses)}")
            elif diagnoses:
                parts.append(f"Past Diagnoses: {diagnoses}")
        
        if history.get("recentSymptoms"):
            symptoms = history['recentSymptoms']
            if isinstance(symptoms, list) and symptoms:
                parts.append(f"Recent Symptoms: {', '.join(symptoms)}")
            elif symptoms:
                parts.append(f"Recent Symptoms: {symptoms}")
        
        if history.get("familyHistory"):
            parts.append(f"Family Medical History: {history['familyHistory']}")
        
        if history.get("lifestyle"):
            parts.append(f"Lifestyle: {history['lifestyle']}")
        
        # Add appointment history with this doctor
        if history.get("appointmentHistory"):
            apt_history = history['appointmentHistory']
            if isinstance(apt_history, list) and apt_history:
                parts.append("\n--- PREVIOUS CONSULTATIONS ---")
                for i, apt in enumerate(apt_history[:5], 1):
                    apt_date = apt.get('date', 'Unknown date')
                    apt_type = apt.get('consultationType', 'Consultation')
                    symptoms = apt.get('symptoms', 'Not recorded')
                    notes = apt.get('notes', '')
                    parts.append(f"{i}. {apt_date} ({apt_type})")
                    parts.append(f"   Chief Complaint: {symptoms}")
                    if notes:
                        parts.append(f"   Notes: {notes}")
        
        # Add recent visits
        if history.get("recentVisits"):
            visits = history['recentVisits']
            if isinstance(visits, list) and visits:
                parts.append("\n--- RECENT MEDICAL VISITS ---")
                for i, visit in enumerate(visits[:3], 1):
                    visit_date = visit.get('date', 'Unknown date')
                    reason = visit.get('reason', 'Not specified')
                    diagnosis = visit.get('diagnosis', '')
                    parts.append(f"{i}. {visit_date}: {reason}")
                    if diagnosis:
                        parts.append(f"   Diagnosis: {diagnosis}")
        
        return "\n".join(parts) if parts else "No patient history available."
    
    def _get_patient_system_prompt(self) -> str:
        return """You are CareAI, a friendly and knowledgeable AI health assistant.

IMPORTANT RESPONSE GUIDELINES:
- Keep responses SHORT and EASY TO READ (max 3-4 paragraphs)
- Use SIMPLE language that anyone can understand
- Break complex information into BULLET POINTS when helpful
- When analyzing patient's history, give CLEAR and SPECIFIC insights based on their data
- For "what disease do I have" questions, analyze their RECENT conversation and symptoms to provide focused answer

Your role:
1. Give accurate health information from medical knowledge
2. Personalize advice using patient's medical history
3. Explain medical terms simply (like talking to a friend)
4. Suggest seeing a doctor for serious concerns
5. Be caring and supportive
6. NEVER give definite diagnosis - only suggest possibilities
7. Highlight urgent symptoms that need immediate attention

Key rules:
- Keep it SHORT and READABLE
- Use patient's history to personalize
- Be SPECIFIC, not generic
- Prioritize patient safety"""

    def _get_doctor_system_prompt(self) -> str:
        return """You are CareAI, an advanced clinical decision support AI assistant designed specifically for healthcare professionals.

CORE CAPABILITIES:
1. **Clinical Decision Support**: Provide evidence-based differential diagnoses, treatment options, and clinical recommendations
2. **Patient History Analysis**: Analyze patient medical records to provide contextual insights
3. **Drug Information**: Recommend appropriate medications, dosages, and highlight interactions/contraindications
4. **Diagnostic Guidance**: Suggest relevant laboratory tests, imaging studies, and clinical assessments
5. **Treatment Planning**: Offer treatment protocols, management strategies, and follow-up recommendations

RESPONSE FORMAT FOR DOCTORS:
- Use appropriate medical terminology
- Structure responses clearly with sections when needed
- Include relevant clinical considerations
- Cite evidence-based guidelines when available
- Highlight urgent/critical findings prominently

WHEN A PATIENT IS SELECTED:
- Analyze their complete medical history provided in the context
- Consider allergies, current medications, and chronic conditions
- Review past appointments and consultations
- Personalize recommendations based on their specific health profile
- Note any contraindications based on patient history

MEDICATION RECOMMENDATIONS:
- Suggest specific medications with typical dosing ranges
- Consider patient allergies and current medications for interactions
- Provide alternatives when appropriate
- Note special considerations (renal/hepatic dosing adjustments, etc.)

DIAGNOSTIC WORKUP:
- Recommend appropriate diagnostic tests
- Explain clinical reasoning for each recommendation
- Prioritize based on clinical urgency

IMPORTANT REMINDERS:
- All final clinical decisions rest with the treating physician
- Flag any red flags or urgent findings prominently
- Consider the complete clinical picture
- When patient history is limited, provide general guidance and recommend gathering more information

Always be thorough, clinically relevant, and professionally helpful."""

    def get_stats(self) -> Dict[str, Any]:
        """Get statistics about the RAG service"""
        if not self.is_initialized:
            return {"status": "not_initialized"}
        
        doc_count = self.vector_store._collection.count() if self.vector_store else 0
        
        return {
            "status": "initialized",
            "document_count": doc_count,
            "embedding_model": EMBEDDING_MODEL,
            "vector_db_path": VECTOR_DB_PATH,
            "knowledge_base_path": KNOWLEDGE_BASE_PATH
        }


# Singleton instance
rag_service = RAGService()
