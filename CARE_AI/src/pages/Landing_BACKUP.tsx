import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import ReviewSystem from '@/components/ReviewSystem';
import { toast } from 'sonner';
import { 
  MessageSquare, 
  Users, 
  Camera, 
  Shield, 
  ArrowRight,
  Upload,
  Brain,
  Stethoscope,
  Heart,
  Star,
  CheckCircle,
  AlertTriangle,
  Info,
  Eye,
  FileText
} from 'lucide-react';
import heroImage from '@/assets/hero-medical-ai.jpg';

interface AlternativeDiagnosis {
  condition: string;
  confidence: number;
}

interface PredictionResult {
  condition: string;
  confidence: number;
  severity: string;
  description: string;
  recommendations: string[];
  alternative_diagnoses?: AlternativeDiagnosis[];
  disclaimer: string;
}

const ML_SERVICE_URL = 'http://localhost:5000/api';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [skinImage, setSkinImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [skinPredictionResult, setSkinPredictionResult] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);

  const handleSkinUpload = async (file: File) => {
    setSkinImage(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const simulateAnalysis = async () => {
    if (!skinImage) {
      toast.error('Please select an image first');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setSkinPredictionResult(null);

    try {
      // Progress simulation
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 15;
        });
      }, 300);

      // Create form data
      const formData = new FormData();
      formData.append('image', skinImage);

      // Call ML service
      const response = await fetch(`${ML_SERVICE_URL}/predict`, {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setAnalysisProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Prediction failed');
      }

      const data = await response.json();
      
      if (data.success && data.prediction) {
        setSkinPredictionResult(data.prediction);
        toast.success('Analysis complete!');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Prediction error:', error);
      toast.error(error.message || 'Failed to analyze image. Please try the full feature after logging in.');
      setSkinPredictionResult(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getUrgencyColor = (severity: string) => {
    switch (severity) {
      case 'none':
      case 'low': return 'text-success';
      case 'medium': return 'text-warning';
      case 'high': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getUrgencyIcon = (severity: string) => {
    switch (severity) {
      case 'none':
      case 'low': return CheckCircle;
      case 'medium': return Info;
      case 'high': return AlertTriangle;
      default: return Info;
    }
  };

  const features = [
    {
      icon: Brain,
      title: "AI Symptom Chatbot",
      description: "Describe your symptoms and get AI-powered health insights and condition predictions."
    },
    {
      icon: Users,
      title: "Verified Doctors",
      description: "Connect with qualified doctors from our trusted platform for professional consultations."
    },
    {
      icon: Camera,
      title: "Skin Disease Prediction",
      description: "Upload skin photos for instant AI analysis and dermatological insights."
    },
    {
      icon: Shield,
      title: "Secure & Private",
      description: "Your health data is encrypted and protected with enterprise-grade security."
    }
  ];

  const testimonials = [
    {
      id: "1",
      name: "Sarah Johnson",
      role: "Patient",
      content: "CareAI helped me identify my skin condition quickly. The AI was surprisingly accurate!",
      rating: 5
    },
    {
      id: "2",
      name: "Dr. Michael Chen",
      role: "Dermatologist",
      content: "The symptom checker provides patients with valuable initial insights before consultation.",
      rating: 5
    },
    {
      id: "3",
      name: "Emily Rodriguez",
      role: "Patient",
      content: "Found the perfect specialist through their platform. Very professional and trustworthy.",
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-5"></div>
        <div className="container-medical relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-6xl font-bold leading-tight"
                >
                  AI-Powered{' '}
                  <span className="bg-gradient-hero bg-clip-text text-transparent">
                    Symptom Checker
                  </span>{' '}
                  with Skin Disease Prediction
                </motion.h1>
                
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-lg text-muted-foreground max-w-2xl"
                >
                  Check your symptoms with AI, connect with trusted doctors on our platform, 
                  and upload skin images for instant predictions. Your health, simplified.
                </motion.p>
              </div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Button 
                  variant="medical" 
                  size="lg"
                  onClick={() => {
                    if (user) {
                      // Route based on user role
                      if (user.role === 'patient') {
                        navigate('/patient/symptom-checker');
                      } else if (user.role === 'doctor') {
                        navigate('/doctor/symptom-checker');
                      } else if (user.role === 'admin') {
                        navigate('/admin/dashboard');
                      }
                    } else {
                      navigate('/login');
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <MessageSquare className="h-5 w-5" />
                  {user?.role === 'doctor' ? 'Clinical AI Assistant' : user?.role === 'admin' ? 'Go to Dashboard' : 'Start Symptom Check'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                
                <Button 
                  variant="medical-outline" 
                  size="lg"
                  onClick={() => {
                    if (user) {
                      // Route based on user role
                      if (user.role === 'patient') {
                        navigate('/patient/doctors');
                      } else if (user.role === 'doctor') {
                        navigate('/doctor/patients');
                      } else if (user.role === 'admin') {
                        navigate('/admin/doctors');
                      }
                    } else {
                      navigate('/login');
                    }
                  }}
                >
                  {user?.role === 'doctor' ? 'View Patients' : user?.role === 'admin' ? 'Manage Doctors' : 'Consult a Doctor'}
                </Button>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="relative"
            >
              <motion.div
                animate={{
                  y: [0, -15, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative rounded-3xl overflow-hidden shadow-medical-strong"
              >
                <img 
                  src={heroImage} 
                  alt="AI Healthcare Technology" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent"></div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Skin Prediction Widget */}
      <section className="py-20 bg-gradient-subtle">
        <div className="container-medical">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-6xl mx-auto"
          >
            <div className="text-center mb-12">
              <motion.h2 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="text-3xl font-bold mb-4 bg-gradient-hero bg-clip-text text-transparent"
              >
                Try Skin Disease Prediction
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg text-muted-foreground"
              >
                Upload a skin image for instant AI analysis and detailed insights
              </motion.p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Upload Section */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="medical-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Camera className="h-6 w-6 text-primary" />
                      Upload Skin Image
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {!imagePreview ? (
                      <div className="relative border-2 border-dashed border-border rounded-2xl p-12 text-center hover:border-primary transition-medical bg-gradient-to-br from-background to-muted/20">
                        <Label htmlFor="skin-upload" className="cursor-pointer block">
                          <div className="space-y-6">
                            <div className="relative">
                              <div className="bg-gradient-hero p-6 rounded-full w-fit mx-auto shadow-lg">
                                <Upload className="h-10 w-10 text-white" />
                              </div>
                            </div>
                            <div>
                              <p className="text-lg font-semibold mb-2 text-foreground">Upload Skin Image</p>
                              <p className="text-muted-foreground">
                                Drag and drop or click to select your image
                              </p>
                              <p className="text-sm text-muted-foreground mt-1">
                                Supports JPEG, PNG • Maximum 10MB
                              </p>
                            </div>
                          </div>
                        </Label>
                        <Input
                          id="skin-upload"
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleSkinUpload(file);
                          }}
                          className="hidden"
                        />
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="Uploaded skin image"
                            className="w-full h-64 object-cover rounded-xl border"
                          />
                          <Button
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2"
                            onClick={() => {
                              setSkinImage(null);
                              setImagePreview(null);
                              setSkinPredictionResult(null);
                            }}
                          >
                            Remove
                          </Button>
                        </div>
                        
                        {!isAnalyzing && !skinPredictionResult && (
                          <Button
                            variant="medical"
                            size="lg"
                            onClick={simulateAnalysis}
                            className="w-full"
                          >
                            <Brain className="h-5 w-5 mr-2" />
                            Analyze Image
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Analysis Progress */}
                    {isAnalyzing && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-4"
                      >
                        <div className="text-center">
                          <div className="bg-gradient-primary p-3 rounded-full w-fit mx-auto mb-4">
                            <Brain className="h-6 w-6 text-white animate-pulse" />
                          </div>
                          <h3 className="font-semibold mb-1">AI Analysis in Progress</h3>
                          <p className="text-sm text-muted-foreground">
                            Analyzing skin characteristics and patterns...
                          </p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{analysisProgress}%</span>
                          </div>
                          <Progress value={analysisProgress} className="h-2" />
                        </div>
                      </motion.div>
                    )}
                  </CardContent>
                </Card>

                {/* Results Section */}
                {skinPredictionResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <Card className="medical-card">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Brain className="h-6 w-6 text-primary" />
                          AI Analysis Results
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Prediction */}
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xl font-semibold">{skinPredictionResult.condition}</h3>
                            <div className="flex items-center gap-2">
                              {React.createElement(getUrgencyIcon(skinPredictionResult.severity), { 
                                className: `h-5 w-5 ${getUrgencyColor(skinPredictionResult.severity)}` 
                              })}
                              <span className="text-sm font-medium">
                                {(skinPredictionResult.confidence * 100).toFixed(1)}% confidence
                              </span>
                            </div>
                          </div>
                          
                          <Progress value={skinPredictionResult.confidence * 100} className="h-2" />
                          
                          <p className="text-muted-foreground">
                            {skinPredictionResult.description}
                          </p>
                        </div>

                        {/* Alternative Diagnoses */}
                        {skinPredictionResult.alternative_diagnoses && skinPredictionResult.alternative_diagnoses.length > 0 && (
                          <div className="space-y-3">
                            <h4 className="font-semibold flex items-center gap-2">
                              <Eye className="h-4 w-4" />
                              Alternative Possibilities
                            </h4>
                            <div className="space-y-2">
                              {skinPredictionResult.alternative_diagnoses.map((alt, idx) => (
                                <div key={idx} className="flex items-center justify-between text-sm bg-muted/50 p-2 rounded">
                                  <span>{alt.condition}</span>
                                  <span className="text-muted-foreground">{(alt.confidence * 100).toFixed(1)}%</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Recommendations */}
                        <div className="space-y-3">
                          <h4 className="font-semibold flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Recommendations
                          </h4>
                          <div className="space-y-2">
                            {skinPredictionResult.recommendations.map((rec, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                                <p className="text-sm">{rec}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Disclaimer */}
                        <div className="border-t pt-4">
                          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4">
                            <div className="flex items-start gap-3">
                              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-amber-900 dark:text-amber-100">
                                {skinPredictionResult.disclaimer}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        {(skinPredictionResult.severity === 'medium' || skinPredictionResult.severity === 'high') && (
                          <div className="border-t pt-4">
                            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                              <div className="flex items-start gap-3">
                                <Stethoscope className="h-5 w-5 text-primary mt-0.5" />
                                <div className="flex-1">
                                  <p className="font-medium text-primary mb-1">
                                    Professional Consultation Recommended
                                  </p>
                                  <p className="text-sm text-muted-foreground mb-3">
                                    Consider consulting with a dermatologist for proper diagnosis and treatment.
                                  </p>
                                  <Button
                                    variant="medical"
                                    size="sm"
                                    onClick={() => {
                                      if (user) {
                                        navigate('/patient/doctors?specialization=dermatology');
                                      } else {
                                        navigate('/signup');
                                      }
                                    }}
                                  >
                                    {user ? 'Find Dermatologist' : 'Sign Up to Consult'}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Guidelines */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className="medical-card">
                    <CardHeader>
                      <CardTitle className="text-lg">Photo Guidelines</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                      <div className="flex items-start gap-2">
                        <Eye className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <p>Ensure good lighting and clear focus</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Camera className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <p>Take photo from appropriate distance</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <p>Include surrounding healthy skin for comparison</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <Info className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        <p>Avoid filters or image modifications</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Disclaimer */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="medical-card bg-muted/50">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-warning mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-muted-foreground">
                          <p className="font-medium mb-1">Important Disclaimer</p>
                          <p>
                            This AI tool provides preliminary analysis only and is not a substitute for professional medical advice. 
                            Always consult with qualified healthcare providers for proper diagnosis and treatment.
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container-medical">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Complete Healthcare Solution
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need for intelligent healthcare management and expert consultations
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="medical-card h-full hover:scale-105 cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <div className="bg-gradient-hero p-3 rounded-xl w-fit mx-auto mb-4">
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-subtle">
        <div className="container-medical">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">Simple steps to better health</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "1",
                title: "Describe Symptoms",
                description: "Chat with our AI about your symptoms and health concerns",
                icon: MessageSquare
              },
              {
                step: "2", 
                title: "Get AI Analysis",
                description: "Receive intelligent predictions and personalized health insights",
                icon: Brain
              },
              {
                step: "3",
                title: "Connect with Doctor",
                description: "Book consultations with verified doctors from our platform",
                icon: Stethoscope
              }
            ].map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="text-center"
              >
                <div className="relative mb-6">
                  <div className="bg-gradient-hero p-4 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                    <step.icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 bg-accent text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">
                    {step.step}
                  </div>
                </div>
                <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <ReviewSystem initialReviews={testimonials} />

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20"></div>
        <div className="container-medical relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-white"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Take Control of Your Health?
            </h2>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
              Join thousands of users who trust CareAI for intelligent health insights and expert medical consultations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="medical-outline" 
                size="lg"
                onClick={() => navigate('/signup')}
                className="bg-white/10 border-white text-white hover:bg-white hover:text-primary"
              >
                Get Started Free
              </Button>
              <Button 
                variant="ghost" 
                size="lg"
                onClick={() => {
                  if (user) {
                    // Route based on user role
                    if (user.role === 'patient') {
                      navigate('/patient/symptom-checker');
                    } else if (user.role === 'doctor') {
                      navigate('/doctor/symptom-checker');
                    } else if (user.role === 'admin') {
                      navigate('/admin/dashboard');
                    }
                  } else {
                    navigate('/login');
                  }
                }}
                className="text-white hover:bg-white/20"
              >
                {user?.role === 'doctor' ? 'Clinical AI Assistant' : user?.role === 'admin' ? 'Go to Dashboard' : 'Try Symptom Checker'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container-medical">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="bg-gradient-hero p-2 rounded-xl">
                  <Heart className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold">CareAI</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Intelligent healthcare solutions powered by AI for better patient outcomes.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Product</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Symptom Checker</p>
                <p>Skin Prediction</p>
                <p>Doctor Network</p>
                <p>Health Insights</p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Company</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>About Us</p>
                <p>Careers</p>
                <p>Press</p>
                <p>Contact</p>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Legal</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>Privacy Policy</p>
                <p>Terms of Service</p>
                <p>Cookie Policy</p>
                <p>HIPAA Compliance</p>
              </div>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 CareAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;