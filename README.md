# 🏥 CARE AI - Healthcare Platform with AI-Powered Diagnosis

A comprehensive healthcare platform featuring AI-powered skin disease detection, RAG-based clinical assistant, video consultations, and complete patient-doctor management system.

## ✨ Features

### 🤖 AI-Powered Features
- **Skin Disease Detection** - EfficientNetB0 model trained on 10 skin conditions
- **RAG Clinical Assistant** - AI-powered medical knowledge base using Groq LLM
- **Intelligent Recommendations** - Personalized treatment suggestions

### 👨‍⚕️ Doctor Features
- Doctor profile management with approval system
- Video consultation scheduling
- Patient consultation logs
- Clinical decision support with RAG assistant
- Auto-deletion of incomplete profiles after 24 hours

### 👤 Patient Features
- Book appointments with verified doctors
- Video consultations
- Skin disease analysis with image upload
- Chat-based symptom assessment
- Appointment history and management

### 💬 Communication
- Real-time video consultations
- In-app messaging
- Email notifications for appointments
- Automated reminders

## 🏗️ Architecture

```
MINI_FULL/
├── CARE_AI/          # React + TypeScript Frontend (Vite)
├── backend/          # Node.js + Express Backend
└── ml-service/       # Python Flask ML Service
    ├── models/       # AI models (not tracked in git)
    └── knowledge_base/ # Medical knowledge base
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- Python 3.8+
- Firebase account (for authentication & database)
- Groq API key (optional, for RAG features)

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/care-ai.git
cd care-ai
```

### 2. Frontend Setup (CARE_AI)
```bash
cd CARE_AI
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your Firebase credentials

npm run dev
```

### 3. Backend Setup
```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Add your firebase-service-account.json file

npm run dev
```

### 4. ML Service Setup
```bash
cd ml-service
python -m venv venv
.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Add your Groq API key (optional)

python app_simple.py
```

### 5. Add ML Models

⚠️ **Important:** The ML models are not included in the repository due to their size.

Download or add your trained models to `ml-service/models/`:
- `skin_disease_final_model.keras` (31.52 MB)
- `skin_disease_final_model.h5` (backup)

Or train your own EfficientNetB0 model with 10 skin disease classes.

## 📊 ML Model Information

### Skin Disease Detection Model
- **Architecture:** EfficientNetB0
- **Input:** 224x224x3 RGB images
- **Output:** 10 disease classes
- **Classes:**
  1. Acne and Rosacea
  2. Actinic Keratosis
  3. Atopic Dermatitis
  4. Bullous Disease
  5. Cellulitis
  6. Eczema
  7. Melanoma
  8. Psoriasis
  9. Seborrheic Keratoses
  10. Vasculitis

## 🔧 Configuration

### Firebase Setup
1. Create a Firebase project at [firebase.google.com](https://firebase.google.com)
2. Enable Authentication (Email/Password)
3. Create a Firestore database
4. Download service account key → `backend/firebase-service-account.json`
5. Copy web config → `CARE_AI/.env`

### Environment Variables

#### Frontend (.env)
```env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_API_URL=http://localhost:5000
VITE_ML_API_URL=http://localhost:5001
```

#### Backend (.env)
```env
PORT=5000
NODE_ENV=development
# Add firebase-service-account.json file
```

#### ML Service (.env)
```env
GROQ_API_KEY=your_groq_api_key  # Optional for RAG
PORT=5001
```

## 🧪 Testing

### Test ML Model
```bash
cd ml-service
python test_model.py
```

### Test Complete System
```bash
cd ml-service
python test_complete.py
```

## 📚 Documentation

Detailed documentation is available in the repository:
- [Architecture Overview](ARCHITECTURE.md)
- [Quick Start Guide](QUICK_START.md)
- [EfficientNet Model Update](EFFICIENTNET_MODEL_UPDATE.md)
- [RAG Implementation](RAG_IMPLEMENTATION.md)
- [Doctor Approval System](DOCTOR_APPROVAL_SYSTEM.md)
- [Video Consultation Guide](VIDEO_CONSULTATION_GUIDE.md)
- [Deployment Checklist](DEPLOYMENT_CHECKLIST.md)

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Firebase SDK
- React Router
- Lucide Icons

### Backend
- Node.js + Express
- TypeScript
- Firebase Admin SDK
- Node-cron (scheduled jobs)

### ML Service
- Python 3.8+
- Flask + Flask-CORS
- TensorFlow 2.x
- EfficientNet
- Sentence Transformers
- ChromaDB
- Groq LLM
- LangChain

## 🔐 Security

- Firebase Authentication
- JWT tokens
- Input validation
- CORS configuration
- Environment variables for secrets
- `.gitignore` for sensitive files

**⚠️ Never commit:**
- `.env` files
- `firebase-service-account.json`
- API keys
- ML model files (too large)

## 📝 API Endpoints

### ML Service (Port 5001)
- `GET /api/health` - Health check
- `POST /api/predict` - Skin disease prediction
- `POST /api/chat` - RAG-based medical Q&A

### Backend (Port 5000)
- Authentication endpoints
- Doctor/Patient management
- Appointment scheduling
- Video consultation management

## 🚀 Deployment

See [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) for detailed deployment instructions.

### Quick Deploy Commands
```bash
# Build frontend
cd CARE_AI
npm run build

# Start all services
cd ..
.\start-all-services.ps1  # Windows
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

This AI system is for educational and informational purposes only. It should not replace professional medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals for medical concerns.

## 🙏 Acknowledgments

- TensorFlow team for the ML framework
- EfficientNet architecture
- Firebase for backend services
- Groq for fast LLM inference
- Medical datasets used for training

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review closed issues for solutions

---

**Built with ❤️ for better healthcare access**
