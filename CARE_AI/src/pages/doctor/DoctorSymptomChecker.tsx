import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import DoctorSidebar from '@/components/doctor/DoctorSidebar';
import NotificationDropdown from '@/components/NotificationDropdown';
import { Send, Bot, User, Stethoscope, AlertCircle, Users, Camera, ArrowLeft, Mic, MicOff, Info, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  image?: string;
  summary?: string;
  suggestions?: string[];
  medicalRecommendations?: string[];
  differentialDiagnosis?: string[];
  keyConsiderations?: string[];
  followUpRecommendations?: string[];
  redFlags?: string[];
  urgencyLevel?: 'low' | 'medium' | 'high';
  mode?: 'chat' | 'analysis' | 'medical' | 'treatment';
}

type ConversationTurn = {
  role: 'user' | 'assistant';
  content: string;
};

// Helper function to format doctor/clinical AI message content
const formatDoctorMessage = (text: string): string => {
  if (!text) return '';
  
  // Step 1: Convert **bold** to <strong>bold</strong>
  let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Step 2: Remove any remaining single asterisks (used as bullets)
  formatted = formatted.replace(/\*/g, '');
  
  // Step 3: Convert line breaks to <br />
  formatted = formatted.replace(/\n/g, '<br />');
  
  return formatted;
};

const DoctorSymptomChecker: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const getDefaultMessages = (): Message[] => [
    {
      id: '1',
      type: 'ai',
      content: "Hello Doctor! I'm your AI clinical assistant. I can help analyze patient symptoms and provide professional insights including differential diagnoses and treatment recommendations. Please describe the patient's symptoms or case details.",
      timestamp: new Date()
    }
  ];

  const [messages, setMessages] = useState<Message[]>(getDefaultMessages());
  
  const [inputMessage, setInputMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load saved messages when user is available
  useEffect(() => {
    if (user?.id) {
      const storageKey = `careai_doctor_chat_${user.id}`;
      const savedMessages = localStorage.getItem(storageKey);
      
      if (savedMessages) {
        try {
          const parsed = JSON.parse(savedMessages);
          // Convert timestamp strings back to Date objects
          const loadedMessages = parsed.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }));
          setMessages(loadedMessages);
        } catch (error) {
          console.error('Failed to parse saved messages:', error);
        }
      }
    }
  }, [user?.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (user?.id && messages.length > 0) {
      const storageKey = `careai_doctor_chat_${user.id}`;
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, user?.id]);

  // Initialize voice recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setVoiceSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(prev => prev + (prev ? ' ' : '') + transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } else {
      setVoiceSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const quickSymptoms = [
    "Chest pain with shortness of breath",
    "Severe headache with neck stiffness",
    "Abdominal pain with fever",
    "Persistent cough with weight loss",
    "Joint pain with morning stiffness",
    "Confusion in elderly patient"
  ];

  const callDoctorSymptomAnalysisAPI = async (caseDetails: string): Promise<Message> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/chatbot/doctor-analyze-symptoms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ symptoms: caseDetails })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const summary = typeof data.summary === 'string' && data.summary.trim().length > 0
        ? data.summary.trim()
        : 'Clinical assessment completed.';

      const differentialDiagnosis = Array.isArray(data.differentialDiagnosis)
        ? data.differentialDiagnosis.map((item: any) => String(item)).filter(Boolean)
        : [];
      const keyConsiderations = Array.isArray(data.keyConsiderations)
        ? data.keyConsiderations.map((item: any) => String(item)).filter(Boolean)
        : undefined;
      const diagnosticWorkup = Array.isArray(data.diagnosticWorkup)
        ? data.diagnosticWorkup.map((item: any) => String(item)).filter(Boolean)
        : [];
      const treatmentRecommendations = Array.isArray(data.treatmentRecommendations)
        ? data.treatmentRecommendations.map((item: any) => String(item)).filter(Boolean)
        : [];
      const followUpRecommendations = Array.isArray(data.followUpRecommendations)
        ? data.followUpRecommendations.map((item: any) => String(item)).filter(Boolean)
        : undefined;
      const redFlags = Array.isArray(data.redFlags)
        ? data.redFlags.map((item: any) => String(item)).filter(Boolean)
        : undefined;
      const urgencyLevel: 'low' | 'medium' | 'high' | undefined =
        typeof data.urgencyLevel === 'string'
          ? (['low', 'medium', 'high'].includes(data.urgencyLevel.toLowerCase())
            ? (data.urgencyLevel.toLowerCase() as 'low' | 'medium' | 'high')
            : undefined)
          : undefined;

      return {
        id: Date.now().toString(),
        type: 'ai',
        content: 'Clinical Analysis Complete',
        summary: summary,
        timestamp: new Date(),
        suggestions: diagnosticWorkup,
        medicalRecommendations: treatmentRecommendations,
        differentialDiagnosis,
        keyConsiderations,
        followUpRecommendations,
        redFlags,
        urgencyLevel,
        mode: 'analysis',
      };
    } catch (error) {
      console.error('Error calling doctor symptom analysis API:', error);
      return {
        id: Date.now().toString(),
        type: 'ai',
        content: "I couldn't analyze this presentation right now. Please verify that the clinical AI service is running and try again. For urgent concerns, proceed with standard emergency protocols.",
        timestamp: new Date(),
        suggestions: [
          'Confirm backend connectivity',
          'Retry the request in a moment',
          'Escalate to on-call specialist for time-sensitive cases'
        ],
        mode: 'analysis'
      };
    }
  };

  const buildConversationHistory = (): ConversationTurn[] => {
    const relevant = messages.filter((message) =>
  message.type === 'user' || (message.type === 'ai' && (message.mode === 'chat' || message.mode === 'medical')),
    );

    return relevant
      .slice(-10)
      .map((message) => ({
        role: message.type === 'user' ? 'user' : 'assistant',
        content: message.content,
      } as ConversationTurn));
  };

  const callDoctorChatAPI = async (
    caseDetails: string,
    historyOverride?: ConversationTurn[],
  ): Promise<Message> => {
    const historyPayload = historyOverride ?? buildConversationHistory();

    const response = await fetch(`${API_BASE_URL}/api/chatbot/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: caseDetails,
        role: 'doctor',
        history: historyPayload,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const reply = typeof data.response === 'string' && data.response.trim().length > 0
      ? data.response.trim()
      : 'I want to be helpful, but I could not draft guidance right now. Could you rephrase the request?';

    return {
      id: Date.now().toString(),
      type: 'ai',
      content: reply,
      timestamp: new Date(),
      mode: 'chat',
    };
  };

  const shouldRunClinicalAnalysis = (message: string) => {
    const lower = message.toLowerCase();
    const clinicalKeywords = [
      'symptom', 'patient', 'diagnosis', 'differential', 'management', 'treatment', 'therapy',
      'findings', 'exam', 'assessment', 'lab', 'infection', 'sepsis', 'fracture', 'acute', 'chronic',
      'pain', 'fever', 'cough', 'rash', 'injury', 'lesion', 'mass', 'shortness of breath', 'sob', 'bp',
    ];

    return clinicalKeywords.some((keyword) => lower.includes(keyword));
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() && !selectedImage) return;

    let messageContent = inputMessage.trim();
    if (selectedImage && !messageContent) {
      messageContent = "Clinical image uploaded for review.";
    } else if (selectedImage && messageContent) {
      messageContent += " (Clinical image attached)";
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageContent,
      timestamp: new Date(),
      image: imagePreview || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setSelectedImage(null);
    setImagePreview(null);
    setIsTyping(true);

    try {
      const chatHistory: ConversationTurn[] = [...buildConversationHistory(), { role: 'user', content: messageContent }];
      const chatResponse = await callDoctorChatAPI(messageContent, chatHistory);
      setMessages((prev) => [...prev, chatResponse]);

      if (shouldRunClinicalAnalysis(messageContent)) {
        const analysisResponse = await callDoctorSymptomAnalysisAPI(messageContent);
        setMessages((prev) => [...prev, analysisResponse]);
      }
    } catch (error) {
      console.error('Clinical AI response error:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: 'ai',
        content: "I'm having trouble generating guidance right now. Please retry shortly or proceed with standard clinical workflows.",
        timestamp: new Date(),
        mode: 'chat',
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVoiceInput = () => {
    if (!voiceSupported || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error('Failed to start voice recognition:', error);
      }
    }
  };

  const renderUrgencyBadge = (urgency: 'low' | 'medium' | 'high') => {
    const baseClasses = 'text-xs px-2 py-1 rounded-full font-medium border';
    if (urgency === 'high') {
      return <Badge className={`${baseClasses} bg-red-100 text-red-700 border-red-200`}>Urgency: HIGH</Badge>;
    }
    if (urgency === 'medium') {
      return <Badge className={`${baseClasses} bg-amber-100 text-amber-700 border-amber-200`}>Urgency: MEDIUM</Badge>;
    }
    return <Badge className={`${baseClasses} bg-emerald-100 text-emerald-700 border-emerald-200`}>Urgency: LOW</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-teal-50/20 flex">
      <DoctorSidebar />
      
      <motion.div 
        className="flex-1 ml-0 md:ml-64"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="h-screen flex flex-col p-4 md:p-6 lg:p-8">
          {/* Back Button and Notification Row */}
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="-ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <NotificationDropdown />
          </div>

          {/* Main Card Container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-5xl mx-auto w-full flex flex-col flex-1 min-h-0"
          >
            <Card className="flex flex-col h-full bg-gradient-to-b from-white to-slate-50/50 rounded-2xl shadow-2xl border-slate-200/60 overflow-hidden backdrop-blur-sm">
              {/* Header */}
              <CardHeader className="border-b border-slate-200/60 bg-white/80 backdrop-blur-sm px-6 py-5">
                <div className="flex items-center gap-4">
                  <motion.div 
                    className="bg-gradient-to-br from-teal-500 to-blue-600 p-3 rounded-2xl shadow-lg hover:rotate-6 transition-all duration-200"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}
                  >
                    <Sparkles className="h-6 w-6 text-white" />
                  </motion.div>
                  <div className="flex-1">
                    <CardTitle className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
                      Clinical AI Assistant
                    </CardTitle>
                    <p className="text-sm text-slate-600 mt-1">
                      Professional symptom analysis and clinical decision support
                    </p>
                  </div>
                </div>
              </CardHeader>

              {/* Chat Area */}
              <CardContent className="flex-1 overflow-y-auto p-6 space-y-6" style={{ maxHeight: 'calc(100vh - 280px)' }}>
                {messages.length === 1 ? (
                  // Empty State
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center justify-center h-full text-center py-12"
                  >
                    <div className="bg-gradient-to-br from-teal-100 to-blue-100 p-6 rounded-3xl mb-4">
                      <Stethoscope className="h-16 w-16 text-teal-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-700 mb-2">
                      Start by describing patient symptoms 👇
                    </h3>
                    <p className="text-slate-500 text-sm max-w-md">
                      Share case details, upload clinical images, or ask health-related questions
                    </p>
                  </motion.div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {messages.map((message, index) => (
                      <motion.div
                        key={message.id}
                        initial={{ 
                          opacity: 0, 
                          x: message.type === 'user' ? 10 : -10,
                          y: 10
                        }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ 
                          duration: 0.3,
                          ease: [0.22, 1, 0.36, 1],
                          delay: index * 0.05
                        }}
                        className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`flex items-start gap-3 max-w-[85%] md:max-w-[70%] ${message.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                          {/* Avatar */}
                          <motion.div
                            whileHover={{ scale: 1.1 }}
                            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-md ${
                              message.type === 'user'
                                ? 'bg-gradient-to-br from-teal-500 to-blue-600'
                                : 'bg-gradient-to-br from-slate-100 to-slate-200'
                            }`}
                          >
                            {message.type === 'user' ? (
                              <User className="h-5 w-5 text-white" />
                            ) : (
                              <Bot className="h-5 w-5 text-teal-600" />
                            )}
                          </motion.div>

                          {/* Message Content */}
                          <div className="flex flex-col gap-2">
                            <motion.div
                              whileHover={{ scale: 1.01 }}
                              className={`rounded-2xl px-4 py-3 shadow-sm ${
                                message.type === 'user'
                                  ? 'bg-gradient-to-br from-teal-500 to-blue-600 text-white'
                                  : 'bg-slate-100 text-slate-800'
                              }`}
                            >
                              {message.type === 'ai' && message.mode === 'analysis' && message.urgencyLevel && (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="mb-2"
                                >
                                  {renderUrgencyBadge(message.urgencyLevel)}
                                </motion.div>
                              )}
                              
                              <div 
                                className="text-sm leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: formatDoctorMessage(message.content) }}
                              />

                              {message.image && (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="mt-3"
                                >
                                  <img
                                    src={message.image}
                                    alt="Clinical image"
                                    className="max-w-full h-auto rounded-xl border border-white/20"
                                  />
                                </motion.div>
                              )}

                              {message.summary && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.2 }}
                                  className="mt-3 p-3 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border-l-4 border-cyan-500"
                                >
                                  <p className="text-sm font-bold text-cyan-700 mb-1.5 flex items-center gap-1.5">
                                    📊 Clinical Summary
                                  </p>
                                  <div 
                                    className="text-xs md:text-sm leading-relaxed text-slate-700"
                                    dangerouslySetInnerHTML={{ __html: formatDoctorMessage(message.summary) }}
                                  />
                                </motion.div>
                              )}

                              {message.differentialDiagnosis && message.differentialDiagnosis.length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.3 }}
                                  className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200"
                                >
                                  <p className="text-sm font-bold text-blue-700 mb-2 flex items-center gap-1.5">
                                    🔍 Differential Diagnosis
                                  </p>
                                  <div className="space-y-1.5">
                                    {message.differentialDiagnosis.map((diagnosis, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-white rounded">
                                        <span className="font-bold text-blue-600 text-xs mt-0.5">{idx + 1}.</span>
                                        <span 
                                          className="text-xs md:text-sm leading-relaxed text-slate-800"
                                          dangerouslySetInnerHTML={{ __html: formatDoctorMessage(diagnosis) }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}

                              {message.keyConsiderations && message.keyConsiderations.length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.35 }}
                                  className="mt-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                                >
                                  <p className="text-sm font-bold text-yellow-700 mb-2 flex items-center gap-1.5">
                                    💡 Key Considerations
                                  </p>
                                  <div className="space-y-1.5">
                                    {message.keyConsiderations.map((consideration, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-white rounded">
                                        <span className="text-yellow-600 font-bold">•</span>
                                        <span 
                                          className="text-xs md:text-sm leading-relaxed text-slate-800"
                                          dangerouslySetInnerHTML={{ __html: formatDoctorMessage(consideration) }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}

                              {message.suggestions && message.suggestions.length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.4 }}
                                  className="mt-3 p-3 bg-purple-50 rounded-lg border border-purple-200"
                                >
                                  <p className="text-sm font-bold text-purple-700 mb-2 flex items-center gap-1.5">
                                    🧪 Diagnostic Workup
                                  </p>
                                  <div className="space-y-1.5">
                                    {message.suggestions.map((suggestion, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-white rounded">
                                        <span className="text-purple-600 font-bold">✓</span>
                                        <span 
                                          className="text-xs md:text-sm leading-relaxed text-slate-800"
                                          dangerouslySetInnerHTML={{ __html: formatDoctorMessage(suggestion) }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}

                              {message.medicalRecommendations && message.medicalRecommendations.length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.45 }}
                                  className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200"
                                >
                                  <p className="text-sm font-bold text-green-700 mb-2 flex items-center gap-1.5">
                                    💊 Treatment Recommendations
                                  </p>
                                  <div className="space-y-1.5">
                                    {message.medicalRecommendations.map((recommendation, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-white rounded">
                                        <span className="text-green-600 font-bold">→</span>
                                        <span 
                                          className="text-xs md:text-sm leading-relaxed text-slate-800"
                                          dangerouslySetInnerHTML={{ __html: formatDoctorMessage(recommendation) }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}

                              {message.followUpRecommendations && message.followUpRecommendations.length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.5 }}
                                  className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-200"
                                >
                                  <p className="text-sm font-bold text-amber-700 mb-2 flex items-center gap-1.5">
                                    📋 Follow-up Plan
                                  </p>
                                  <div className="space-y-1.5">
                                    {message.followUpRecommendations.map((recommendation, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-white rounded">
                                        <span className="text-amber-600 font-bold">📅</span>
                                        <span 
                                          className="text-xs md:text-sm leading-relaxed text-slate-800"
                                          dangerouslySetInnerHTML={{ __html: formatDoctorMessage(recommendation) }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}

                              {message.redFlags && message.redFlags.length > 0 && (
                                <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: 0.55 }}
                                  className="mt-3 p-3 bg-red-50 rounded-lg border-2 border-red-300"
                                >
                                  <p className="text-sm font-bold text-red-700 mb-2 flex items-center gap-1.5">
                                    <AlertCircle className="h-4 w-4" /> Red Flags
                                  </p>
                                  <div className="space-y-1.5">
                                    {message.redFlags.map((flag, idx) => (
                                      <div key={idx} className="flex items-start gap-2 p-2 bg-white rounded">
                                        <span className="text-red-600 font-bold text-base">!</span>
                                        <span 
                                          className="text-xs md:text-sm leading-relaxed font-semibold text-red-700"
                                          dangerouslySetInnerHTML={{ __html: formatDoctorMessage(flag) }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                </motion.div>
                              )}
                            </motion.div>

                            {/* Timestamp */}
                            <span className={`text-xs text-slate-400 px-1 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                              {message.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}

                {/* Typing Indicator */}
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex justify-start"
                  >
                    <div className="flex items-start gap-3 max-w-[70%]">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 shadow-md">
                        <Bot className="h-5 w-5 text-teal-600" />
                      </div>
                      <div className="bg-slate-100 rounded-2xl px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </CardContent>

              {/* Input Area */}
              <div className="border-t border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-4">
                {/* Image Preview */}
                <AnimatePresence>
                  {imagePreview && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="mb-3"
                    >
                      <div className="relative w-fit">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-20 w-20 object-cover rounded-xl border-2 border-teal-200 shadow-md"
                        />
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => {
                            setSelectedImage(null);
                            setImagePreview(null);
                          }}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs font-bold shadow-lg hover:bg-red-600 transition-colors"
                        >
                          ×
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Input Container */}
                <div className="flex items-center gap-3 bg-white rounded-full md:rounded-2xl shadow-lg px-4 py-2 border border-slate-200">
                  <textarea
                    placeholder="Describe patient symptoms or case details..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={isTyping}
                    rows={1}
                    className="flex-1 resize-none bg-transparent border-none focus:outline-none text-sm text-slate-700 placeholder:text-slate-400 py-2 max-h-32"
                    style={{ minHeight: '24px' }}
                  />
                  
                  {/* Voice Input Button */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleVoiceInput}
                    disabled={!voiceSupported || isTyping}
                    className={`flex-shrink-0 w-10 h-10 rounded-full border transition-all ${
                      isListening
                        ? 'bg-red-50 border-red-200 text-red-600 animate-pulse'
                        : voiceSupported
                        ? 'border-slate-300 hover:border-teal-400 hover:bg-teal-50'
                        : 'border-slate-200 bg-slate-100 cursor-not-allowed opacity-50'
                    } flex items-center justify-center disabled:cursor-not-allowed disabled:opacity-50`}
                    title={!voiceSupported ? 'Voice input not supported in this browser' : isListening ? 'Stop recording' : 'Start voice input'}
                  >
                    {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5 text-slate-600" />}
                  </motion.button>
                  
                  <input
                    id="image-upload-doctor"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => document.getElementById('image-upload-doctor')?.click()}
                    disabled={isTyping}
                    className="flex-shrink-0 w-10 h-10 rounded-full border border-slate-300 hover:border-teal-400 hover:bg-teal-50 flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Camera className="h-5 w-5 text-slate-600" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSendMessage}
                    disabled={(!inputMessage.trim() && !selectedImage) || isTyping}
                    className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 flex items-center justify-center shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    <Send className="h-5 w-5 text-white" />
                  </motion.button>
                </div>

                {/* Disclaimer */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 text-xs text-slate-500 bg-slate-50 rounded-xl p-3 flex gap-2 border border-slate-200"
                >
                  <Info className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <p>
                    This clinical AI assistant provides general medical information and differential diagnoses for educational purposes. 
                    Always use your clinical judgment and follow established medical protocols. This tool is not a substitute for 
                    professional medical decision-making or consultation with specialists.
                  </p>
                </motion.div>
              </div>
            </Card>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default DoctorSymptomChecker;
