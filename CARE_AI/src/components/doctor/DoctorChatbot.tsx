import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Stethoscope, FileText, Lightbulb, Clock, Sparkles, BarChart3, Search, AlertTriangle, Beaker, Pill, CheckSquare, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch, API_BASE_URL } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  category?: 'general' | 'medical' | 'treatment';
}

// Helper function to format message content
const formatMessage = (text: string): string => {
  if (!text) return '';
  
  // Step 1: Convert **bold** to <strong>bold</strong>
  let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Step 2: Remove any remaining single asterisks
  formatted = formatted.replace(/\*/g, '');
  
  // Step 3: Convert line breaks to <br />
  formatted = formatted.replace(/\n/g, '<br />');
  
  return formatted;
};

// Helper function to parse structured sections from response
interface ClinicalSection {
  title: string;
  icon: React.ReactNode;
  content: string;
  color: string;
  bgColor: string;
}

const parseClinicalResponse = (text: string): { urgency?: string; sections: ClinicalSection[] } => {
  const sectionMap: Record<string, { icon: React.ReactNode; color: string; bgColor: string }> = {
    'Clinical Summary': { icon: '📊', color: 'text-blue-700', bgColor: 'bg-blue-50 border-blue-200' },
    'Differential Diagnosis': { icon: '🔍', color: 'text-purple-700', bgColor: 'bg-purple-50 border-purple-200' },
    'Key Considerations': { icon: '💡', color: 'text-amber-700', bgColor: 'bg-amber-50 border-amber-200' },
    'Diagnostic Workup': { icon: '🧪', color: 'text-green-700', bgColor: 'bg-green-50 border-green-200' },
    'Treatment Recommendations': { icon: '💊', color: 'text-teal-700', bgColor: 'bg-teal-50 border-teal-200' },
    'Follow-up Plan': { icon: '📋', color: 'text-indigo-700', bgColor: 'bg-indigo-50 border-indigo-200' },
    'Red Flags': { icon: '🚩', color: 'text-red-700', bgColor: 'bg-red-50 border-red-200' },
  };

  let urgency: string | undefined;
  const urgencyMatch = text.match(/Urgency:\s*(HIGH|MEDIUM|LOW)/i);
  if (urgencyMatch) {
    urgency = urgencyMatch[1];
  }

  const sections: ClinicalSection[] = [];
  
  // Split by section headers and parse
  const lines = text.split('\n');
  let currentSection: { title: string; lines: string[] } | null = null;

  for (const line of lines) {
    // Check if line matches any section header
    const matchedSection = Object.keys(sectionMap).find(
      section => line.includes(section) && (line.startsWith(section) || line.includes(`**${section}**`))
    );

    if (matchedSection) {
      if (currentSection) {
        const sectionConfig = sectionMap[currentSection.title];
        sections.push({
          title: currentSection.title,
          icon: sectionConfig.icon,
          content: currentSection.lines.join('\n').trim(),
          color: sectionConfig.color,
          bgColor: sectionConfig.bgColor,
        });
      }
      currentSection = { title: matchedSection, lines: [] };
    } else if (currentSection && line.trim() && !line.includes('Urgency:')) {
      currentSection.lines.push(line);
    }
  }

  // Add last section
  if (currentSection && currentSection.lines.length > 0) {
    const sectionConfig = sectionMap[currentSection.title];
    sections.push({
      title: currentSection.title,
      icon: sectionConfig.icon,
      content: currentSection.lines.join('\n').trim(),
      color: sectionConfig.color,
      bgColor: sectionConfig.bgColor,
    });
  }

  return { urgency, sections };
};

export const DoctorChatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [patientContext, setPatientContext] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    // Add welcome message
    const welcomeMessage: Message = {
      id: '1',
      type: 'bot',
      content: `Hello Dr. ${user?.name || 'Doctor'}! I'm your Clinical AI Assistant, designed to support your medical decision-making. I can help you with:\n\n• **Treatment Plans & Protocols** - Evidence-based treatment recommendations\n• **Drug Recommendations** - Medication options with dosages and monitoring\n• **Differential Diagnosis** - Clinical analysis and diagnostic considerations\n• **Drug Interactions & Contraindications** - Safety checks and adverse effects\n• **Clinical Guidelines** - Latest medical protocols and best practices\n• **Patient Management** - Follow-up strategies and monitoring plans\n\nProvide patient details or symptoms for personalized clinical recommendations.`,
      timestamp: new Date(),
      category: 'general'
    };
    setMessages([welcomeMessage]);
  }, [user?.name]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (customMessage?: string, category: 'general' | 'medical' | 'treatment' = 'general') => {
    const messageText = customMessage || inputValue;
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date(),
      category
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    if (category === 'medical') {
      await handleMedicalQuestion(messageText, userMessage.id);
    } else if (category === 'treatment') {
      await handleTreatmentSuggestion(messageText, userMessage.id);
    } else {
      await handleGeneralChat(messageText, userMessage.id);
    }
  };

  const handleGeneralChat = async (message: string, messageId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/chatbot/treatment-suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          diagnosis: message,
          patientInfo: patientContext || 'General clinical query'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const botMessage: Message = {
        id: `bot-${messageId}`,
        type: 'bot',
        content: data.response || data.message || 'Treatment recommendations are being prepared. Please provide more patient details for specific recommendations.',
        timestamp: new Date(),
        category: 'treatment'
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      handleError(messageId, error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMedicalQuestion = async (question: string, messageId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/chatbot/treatment-suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          diagnosis: question,
          patientInfo: patientContext || 'Clinical case analysis'
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const botMessage: Message = {
        id: `medical-${messageId}`,
        type: 'bot',
        content: data.response || data.message || 'Please provide additional patient information for comprehensive clinical recommendations.',
        timestamp: new Date(),
        category: 'medical'
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Medical question error:', error);
      handleError(messageId, error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTreatmentSuggestion = async (diagnosis: string, messageId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/chatbot/treatment-suggestions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          diagnosis,
          patientInfo: patientContext || ''
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const botMessage: Message = {
        id: `treatment-${messageId}`,
        type: 'bot',
        content: data.response,
        timestamp: new Date(),
        category: 'treatment'
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Treatment suggestion error:', error);
      handleError(messageId, error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleError = (messageId: string, error?: any) => {
    const errorMessage: Message = {
      id: `error-${messageId}`,
      type: 'bot',
      content: `I apologize, but I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please check if you're logged in and try again.`,
      timestamp: new Date(),
      category: 'general'
    };
    setMessages(prev => [...prev, errorMessage]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getCategoryColor = (category: 'general' | 'medical' | 'treatment') => {
    switch (category) {
      case 'medical': return 'bg-blue-50 border border-blue-200';
      case 'treatment': return 'bg-green-50 border border-green-200';
      default: return 'bg-slate-100 border border-slate-200';
    }
  };

  const getCategoryBadge = (category: 'general' | 'medical' | 'treatment') => {
    switch (category) {
      case 'medical': return <Badge variant="outline" className="text-xs font-medium bg-blue-50 text-blue-700 border-blue-200">📋 Medical Question</Badge>;
      case 'treatment': return <Badge variant="outline" className="text-xs font-medium bg-green-50 text-green-700 border-green-200">💊 Treatment</Badge>;
      default: return null;
    }
  };

  return (
    <Card className="w-full h-[calc(100vh-250px)] min-h-[600px] flex flex-col bg-gradient-to-b from-white to-slate-50/50 rounded-2xl shadow-2xl border-slate-200/60 overflow-hidden">
      <CardHeader className="flex flex-row items-center space-y-0 pb-2 px-6 py-5 border-b border-slate-200/60 bg-white/80 backdrop-blur-sm">
        <div className="flex items-center gap-4 flex-1">
          <motion.div 
            className="bg-gradient-to-br from-teal-500 to-blue-600 p-3 rounded-2xl shadow-lg hover:rotate-6 transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "tween", duration: 0.2, ease: "easeOut" }}
          >
            <Sparkles className="h-6 w-6 text-white" />
          </motion.div>
          <div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
              Clinical AI Assistant
            </CardTitle>
            <p className="text-sm text-slate-600 mt-1">
              Professional symptom analysis and clinical decision support
            </p>
          </div>
        </div>
        <Badge className="ml-auto bg-gradient-to-r from-teal-500 to-blue-600 text-white">
          Doctor
        </Badge>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2 mx-4 mt-2 bg-slate-100">
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="context">Patient Context</TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="flex-1 flex flex-col m-0">
            <ScrollArea className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollAreaRef}>
              <div className="flex flex-col space-y-4">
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
                        <div className="flex flex-col gap-2 w-full">
                          {message.type === 'bot' ? (
                            <>
                              {message.category && getCategoryBadge(message.category) && (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="flex justify-start"
                                >
                                  {getCategoryBadge(message.category)}
                                </motion.div>
                              )}
                              {(() => {
                                const { urgency, sections } = parseClinicalResponse(message.content);
                                
                                return (
                                  <div className="flex flex-col gap-3">
                                    {urgency && (
                                      <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                                          urgency === 'HIGH'
                                            ? 'bg-red-100 text-red-700 border border-red-300'
                                            : urgency === 'MEDIUM'
                                              ? 'bg-amber-100 text-amber-700 border border-amber-300'
                                              : 'bg-green-100 text-green-700 border border-green-300'
                                        }`}
                                      >
                                        🚨 Urgency: {urgency}
                                      </motion.div>
                                    )}

                                    {sections.length > 0 ? (
                                      <div className="space-y-3">
                                        {sections.map((section, idx) => (
                                          <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className={`rounded-xl border p-4 ${section.bgColor}`}
                                          >
                                            <h4 className={`text-sm font-bold mb-2 flex items-center gap-2 ${section.color}`}>
                                              <span className="text-lg">{section.icon}</span>
                                              {section.title}
                                            </h4>
                                            <div
                                              className="text-xs leading-relaxed text-slate-700 space-y-2"
                                              dangerouslySetInnerHTML={{ __html: formatMessage(section.content) }}
                                            />
                                          </motion.div>
                                        ))}
                                      </div>
                                    ) : (
                                      <motion.div
                                        whileHover={{ scale: 1.01 }}
                                        className="rounded-2xl px-4 py-3 shadow-sm bg-slate-100 border border-slate-200 text-slate-900"
                                      >
                                        <div 
                                          className="text-sm leading-relaxed"
                                          dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                                        />
                                      </motion.div>
                                    )}
                                  </div>
                                );
                              })()}
                            </>
                          ) : (
                            <motion.div
                              whileHover={{ scale: 1.01 }}
                              className="rounded-2xl px-4 py-3 shadow-sm bg-gradient-to-br from-teal-500 to-blue-600 text-white"
                            >
                              <div 
                                className="text-sm leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                              />
                            </motion.div>
                          )}

                          {/* Timestamp */}
                          <span className={`text-xs text-slate-400 px-1 ${message.type === 'user' ? 'text-right' : 'text-left'}`}>
                            {message.timestamp.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Typing Indicator */}
                {isLoading && (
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
                      <div className="bg-slate-100 rounded-2xl px-4 py-3 shadow-sm border border-slate-200">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" />
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div ref={scrollAreaRef} />
              </div>
            </ScrollArea>

            <div className="border-t border-slate-200 bg-white/80 backdrop-blur-sm px-6 py-4">
              {/* Input Container */}
              <div className="flex items-center gap-3 bg-white rounded-full md:rounded-2xl shadow-lg px-4 py-2 border border-slate-200">
                <textarea
                  placeholder="Enter diagnosis, symptoms, or ask for treatment recommendations (e.g., 'Type 2 Diabetes with hypertension')..."
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  rows={1}
                  className="flex-1 resize-none bg-transparent border-none focus:outline-none text-sm text-slate-700 placeholder:text-slate-400 py-2 max-h-32"
                  style={{ minHeight: '24px' }}
                />
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSendMessage()}
                  disabled={isLoading || !inputValue.trim()}
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-r from-teal-500 to-blue-600 text-white flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                >
                  <Send className="h-5 w-5" />
                </motion.button>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                � Pro Tip: Switch to "Patient Context" tab and add clinical details (age, comorbidities, labs) for targeted treatment protocols, drug interactions, and dosage recommendations.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="context" className="flex-1 flex flex-col m-0">
            <div className="p-6 flex-1 overflow-y-auto">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-800 mb-2">
                    📋 Patient Clinical Context (Recommended)
                  </label>
                  <p className="text-xs text-slate-600 mb-3">
                    Provide detailed patient information for accurate treatment recommendations. This improves diagnostic suggestions and medication selections.
                  </p>
                  <Textarea
                    value={patientContext}
                    onChange={(e) => setPatientContext(e.target.value)}
                    placeholder="Example: 65-year-old male, HTN (on Lisinopril 10mg), DM2 (on Metformin 1000mg), CKD stage 3b (eGFR 42), No drug allergies, Current symptoms: acute fever (38.5°C) for 3 days, productive cough, chest pain on deep breathing. Recent labs: WBC 14,000/μL, CRP elevated. Clinical suspicion: Community-acquired pneumonia..."
                    className="min-h-[280px] resize-none bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-sm"
                  />
                </div>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-200 p-4 rounded-xl"
                >
                  <p className="font-semibold text-teal-900 mb-2 text-sm">💡 Clinical Information to Include:</p>
                  <ul className="text-xs text-teal-800 space-y-1.5">
                    <li>✓ Age, gender, relevant medical history</li>
                    <li>✓ Current medications and dosages</li>
                    <li>✓ Comorbidities (HTN, DM, CKD, etc.)</li>
                    <li>✓ Allergies and adverse reactions</li>
                    <li>✓ Recent lab values (CBC, LFTs, RFTs, etc.)</li>
                    <li>✓ Vital signs and clinical presentation</li>
                    <li>✓ Renal/Hepatic function status</li>
                  </ul>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-amber-50 border border-amber-200 p-4 rounded-xl"
                >
                  <p className="font-semibold text-amber-900 mb-1 text-sm">⚖️ Regulatory Compliance:</p>
                  <p className="text-xs text-amber-800">All information is protected and used only for this clinical session. Ensure HIPAA compliance when entering patient data. This tool provides evidence-based recommendations but should complement, not replace, your clinical judgment.</p>
                </motion.div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default DoctorChatbot;