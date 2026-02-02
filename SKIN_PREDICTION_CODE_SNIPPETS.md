# Skin Prediction Page - Key Code Snippets

## 🎯 Essential Code Patterns

### 1. Drag & Drop Implementation

```typescript
const [isDragging, setIsDragging] = useState(false);

const handleDragEnter = (e: React.DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
  setIsDragging(true);
};

const handleDragLeave = (e: React.DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
  setIsDragging(false);
};

const handleDragOver = (e: React.DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
};

const handleDrop = (e: React.DragEvent) => {
  e.preventDefault();
  e.stopPropagation();
  setIsDragging(false);

  const files = e.dataTransfer.files;
  if (files && files[0]) {
    const file = files[0];
    if (file.type.startsWith('image/')) {
      handleImageFile(file);
    } else {
      toast.error('Please upload an image file');
    }
  }
};
```

**Usage:**
```tsx
<div
  onDragEnter={handleDragEnter}
  onDragLeave={handleDragLeave}
  onDragOver={handleDragOver}
  onDrop={handleDrop}
  className={isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-border'}
>
  {/* Upload content */}
</div>
```

---

### 2. File Validation

```typescript
const handleImageFile = (file: File) => {
  // Size validation
  if (file.size > 10 * 1024 * 1024) {
    toast.error('Image size should be less than 10MB');
    return;
  }

  setSelectedImage(file);
  
  // Create preview
  const reader = new FileReader();
  reader.onload = (e) => {
    setImagePreview(e.target?.result as string);
  };
  reader.readAsDataURL(file);
  
  toast.success('Image uploaded successfully');
};
```

---

### 3. Animated Upload Icon

```tsx
<motion.div 
  className="bg-gradient-hero p-6 rounded-full w-fit mx-auto shadow-xl"
  whileHover={{ scale: 1.1, rotate: 5 }}
  transition={{ type: "spring", stiffness: 300 }}
>
  <Upload className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
</motion.div>
```

---

### 4. Progress Animation

```tsx
{isAnalyzing && (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    exit={{ opacity: 0, height: 0 }}
    className="space-y-6 py-6 px-4"
  >
    <motion.div 
      className="bg-gradient-hero p-4 rounded-2xl w-fit mx-auto mb-4 shadow-lg"
      animate={{ 
        scale: [1, 1.1, 1],
        rotate: [0, 5, -5, 0]
      }}
      transition={{ 
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      <Brain className="h-8 w-8 text-white" />
    </motion.div>
    
    <Progress value={analysisProgress} className="h-3" />
    
    {/* Stage indicators */}
    <div className="grid grid-cols-3 gap-2">
      <div className={`w-2 h-2 rounded-full ${
        analysisProgress >= 30 ? 'bg-primary animate-pulse' : 'bg-border'
      }`}></div>
      <div className={`w-2 h-2 rounded-full ${
        analysisProgress >= 60 ? 'bg-primary animate-pulse' : 'bg-border'
      }`}></div>
      <div className={`w-2 h-2 rounded-full ${
        analysisProgress >= 90 ? 'bg-primary animate-pulse' : 'bg-border'
      }`}></div>
    </div>
  </motion.div>
)}
```

---

### 5. Staggered List Animation

```tsx
{predictionResult.alternative_diagnoses.map((alt, idx) => (
  <motion.div 
    key={idx}
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: idx * 0.1 }}
    className="flex items-center justify-between"
  >
    <span>{alt.condition}</span>
    <motion.div 
      className="h-full bg-gradient-hero"
      initial={{ width: 0 }}
      animate={{ width: `${alt.confidence * 100}%` }}
      transition={{ delay: idx * 0.1 + 0.2, duration: 0.5 }}
    />
  </motion.div>
))}
```

---

### 6. Animated Confidence Bar

```tsx
<motion.div 
  className="h-full bg-gradient-hero"
  initial={{ width: 0 }}
  animate={{ width: `${alt.confidence * 100}%` }}
  transition={{ delay: idx * 0.1 + 0.2, duration: 0.5 }}
/>
```

---

### 7. Gradient Text

```tsx
<h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
  Skin Disease Prediction
</h1>
```

---

### 8. Responsive Badge Display

```tsx
<div className="flex flex-wrap items-center justify-center gap-2 mt-3">
  <Badge variant="secondary" className="text-xs">JPEG</Badge>
  <Badge variant="secondary" className="text-xs">PNG</Badge>
  <Badge variant="secondary" className="text-xs">Max 10MB</Badge>
</div>
```

---

### 9. Severity Color Coding

```typescript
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
```

**Usage:**
```tsx
<Badge 
  variant="secondary"
  className={`text-xs font-medium ${
    predictionResult.severity === 'high' ? 'bg-destructive/20 text-destructive' :
    predictionResult.severity === 'medium' ? 'bg-warning/20 text-warning' :
    'bg-success/20 text-success'
  }`}
>
  {predictionResult.severity} Severity
</Badge>
```

---

### 10. Animated Results Card

```tsx
<AnimatePresence>
  {predictionResult && (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ delay: 0.2 }}
    >
      <Card className="medical-card border-2 border-primary/20 shadow-xl">
        {/* Results content */}
      </Card>
    </motion.div>
  )}
</AnimatePresence>
```

---

### 11. Sticky Header with Backdrop Blur

```tsx
<div className="sticky top-0 z-10 bg-background/80 backdrop-blur-lg border-b border-border/50">
  <div className="p-4 sm:p-6 flex items-center justify-between">
    <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
      <ArrowLeft className="h-4 w-4 mr-2" />
      Back
    </Button>
    <NotificationDropdown />
  </div>
</div>
```

---

### 12. Responsive Grid Layout

```tsx
<div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
  {/* Main Content - 8 columns on desktop */}
  <div className="lg:col-span-8 space-y-6">
    {/* Upload and Results */}
  </div>
  
  {/* Sidebar - 4 columns on desktop */}
  <div className="lg:col-span-4 space-y-6">
    {/* Guidelines, Stats, History */}
  </div>
</div>
```

---

### 13. File Input with Ref

```tsx
const fileInputRef = useRef<HTMLInputElement>(null);

const resetAnalysis = () => {
  setSelectedImage(null);
  setImagePreview(null);
  setPredictionResult(null);
  setAnalysisProgress(0);
  if (fileInputRef.current) {
    fileInputRef.current.value = '';
  }
};

// In JSX:
<Input
  ref={fileInputRef}
  id="image-upload"
  type="file"
  accept="image/jpeg,image/png,image/jpg"
  onChange={handleImageUpload}
  className="hidden"
/>
```

---

### 14. Conditional CTA Display

```tsx
{getShouldConsultDoctor(predictionResult.severity) && (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5 }}
    className="bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10"
  >
    <div className="flex flex-col sm:flex-row items-start gap-4">
      <div className="bg-gradient-hero p-3 rounded-2xl">
        <Stethoscope className="h-6 w-6 text-white" />
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-primary">
          Professional Consultation Recommended
        </h4>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => navigate('/patient/doctors?specialization=dermatology')}>
            Find Dermatologist
          </Button>
          <Button onClick={() => navigate('/patient/appointments')}>
            Book Appointment
          </Button>
        </div>
      </div>
    </div>
  </motion.div>
)}
```

---

### 15. Hover Effect Pattern

```tsx
<motion.div 
  className="flex items-start gap-3 p-4 rounded-xl hover:bg-primary/5 transition-all group"
>
  <CheckCircle className="h-4 w-4 text-primary group-hover:scale-110 transition-transform" />
  <p className="text-sm">{recommendation}</p>
</motion.div>
```

---

### 16. Background Gradient Overlay

```tsx
<Card className="medical-card overflow-hidden">
  {/* Decorative gradient */}
  <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-hero opacity-5 blur-3xl rounded-full -translate-y-32 translate-x-32"></div>
  
  {/* Content */}
  <CardContent className="relative">
    {/* Your content */}
  </CardContent>
</Card>
```

---

### 17. AI Capabilities Stats

```tsx
{[
  { label: 'Supported Conditions', value: '15+', icon: Brain },
  { label: 'Accuracy Rate', value: '94%', icon: Zap },
  { label: 'Analysis Speed', value: '<5s', icon: Clock },
].map((stat, idx) => (
  <motion.div 
    key={idx}
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.4 + idx * 0.1 }}
    className="flex items-center justify-between p-3"
  >
    <div className="flex items-center gap-2">
      <stat.icon className="h-4 w-4 text-primary" />
      <span className="text-sm">{stat.label}</span>
    </div>
    <span className="text-lg font-bold bg-gradient-hero bg-clip-text text-transparent">
      {stat.value}
    </span>
  </motion.div>
))}
```

---

### 18. Animated Empty State

```tsx
<div className="text-center py-8">
  <div className="bg-gradient-to-br from-muted to-muted/50 p-4 rounded-full w-fit mx-auto mb-3">
    <FileText className="h-8 w-8 text-muted-foreground" />
  </div>
  <p className="text-sm text-muted-foreground mb-4">No previous analyses</p>
  <Button
    variant="medical-outline"
    size="sm"
    onClick={() => navigate('/patient/health-log')}
  >
    <Activity className="h-4 w-4 mr-2" />
    View Health Log
  </Button>
</div>
```

---

### 19. Medical Disclaimer Styling

```tsx
<div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-2 border-amber-200 dark:border-amber-800 rounded-2xl p-4 sm:p-6 shadow-lg">
  <div className="flex items-start gap-3">
    <div className="bg-amber-500 p-2 rounded-xl flex-shrink-0">
      <AlertTriangle className="h-5 w-5 text-white" />
    </div>
    <div className="flex-1">
      <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">
        Important Medical Disclaimer
      </h4>
      <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
        {predictionResult.disclaimer}
      </p>
    </div>
  </div>
</div>
```

---

### 20. Responsive Image Preview

```tsx
<div className="relative group">
  {/* Gradient glow effect */}
  <div className="absolute inset-0 bg-gradient-hero opacity-10 rounded-2xl blur-xl group-hover:opacity-20 transition-opacity"></div>
  
  {/* Image */}
  <img
    src={imagePreview}
    alt="Uploaded skin image"
    className="relative w-full h-64 sm:h-80 object-cover rounded-2xl border-2 border-border shadow-lg"
  />
  
  {/* Action buttons */}
  {!isAnalyzing && (
    <div className="absolute top-3 right-3 flex gap-2">
      <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
        <RefreshCw className="h-4 w-4 mr-2" />
        Change
      </Button>
      <Button variant="destructive" size="sm" onClick={resetAnalysis}>
        <X className="h-4 w-4 mr-2" />
        Remove
      </Button>
    </div>
  )}
</div>
```

---

## 🎨 CSS Classes Reference

### Gradient Classes
```css
.bg-gradient-hero        /* Primary → Secondary gradient */
.bg-gradient-primary     /* Primary color gradient */
.bg-gradient-secondary   /* Secondary color gradient */
```

### Medical Card Classes
```css
.medical-card           /* Standard medical card with shadow */
.shadow-medical-soft    /* Soft medical shadow */
.shadow-medical-medium  /* Medium medical shadow */
.shadow-medical-strong  /* Strong medical shadow */
```

### Transition Classes
```css
.transition-medical     /* Standard smooth transition */
.transition-bounce      /* Bounce transition effect */
```

### Button Variants
```typescript
variant="medical"         // Primary medical button
variant="medical-outline" // Outlined medical button
variant="secondary"       // Secondary button
variant="destructive"     // Destructive/remove button
variant="ghost"           // Ghost/transparent button
```

---

## 🚀 Animation Presets

### Fade In + Slide Up
```tsx
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
```

### Scale Effect
```tsx
initial={{ opacity: 0, scale: 0.95 }}
animate={{ opacity: 1, scale: 1 }}
```

### Slide from Left
```tsx
initial={{ opacity: 0, x: -20 }}
animate={{ opacity: 1, x: 0 }}
```

### Height Animation
```tsx
initial={{ opacity: 0, height: 0 }}
animate={{ opacity: 1, height: 'auto' }}
exit={{ opacity: 0, height: 0 }}
```

### Continuous Animation
```tsx
animate={{ 
  scale: [1, 1.1, 1],
  rotate: [0, 5, -5, 0]
}}
transition={{ 
  duration: 2,
  repeat: Infinity,
  ease: "easeInOut"
}}
```

---

## 📱 Responsive Patterns

### Mobile-First Spacing
```tsx
className="p-4 sm:p-6 lg:p-8"           // Padding
className="text-base sm:text-lg lg:text-xl"  // Text size
className="gap-4 sm:gap-6 lg:gap-8"     // Gap
```

### Conditional Layout
```tsx
className="flex flex-col sm:flex-row"   // Stack on mobile, row on tablet+
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"  // Responsive grid
```

### Sidebar Positioning
```tsx
className="lg:ml-64"           // Margin for fixed sidebar on desktop
className="lg:col-span-8"      // 8 columns on desktop
className="lg:col-span-4"      // 4 columns on desktop
```

---

## 🎯 Performance Tips

1. **Use `AnimatePresence` for exit animations**
2. **Lazy load images with proper aspect ratios**
3. **Debounce progress updates**
4. **Use GPU-accelerated properties (transform, opacity)**
5. **Minimize re-renders with proper state management**
6. **Use `useRef` for DOM manipulations**
7. **Optimize images before upload**
8. **Use CSS transforms over position changes**

---

## 📚 Further Reading

- [Framer Motion Documentation](https://www.framer.com/motion/)
- [Tailwind CSS Responsive Design](https://tailwindcss.com/docs/responsive-design)
- [React Hooks Best Practices](https://react.dev/reference/react)
- [File API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/File)
- [Drag and Drop API](https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API)

---

**Happy Coding! 🚀**
