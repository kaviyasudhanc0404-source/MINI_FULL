import { useState, useEffect } from 'react';
import { Palette } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ColorPreset {
  name: string;
  color: string;
  hsl: string;
}

const colorPresets: ColorPreset[] = [
  { name: 'Teal', color: '#06b6d4', hsl: '187 71% 43%' },
  { name: 'Blue', color: '#3b82f6', hsl: '221 83% 53%' },
  { name: 'Mint', color: '#10b981', hsl: '160 84% 39%' },
];

export default function ThemeSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentColor, setCurrentColor] = useState('#06b6d4');

  useEffect(() => {
    // Load saved theme from localStorage
    const savedColor = localStorage.getItem('careai-theme-color');
    const savedHsl = localStorage.getItem('careai-theme-hsl');
    if (savedColor && savedHsl) {
      setCurrentColor(savedColor);
      applyTheme(savedColor, savedHsl);
    }
  }, []);

  const hexToHSL = (hex: string): string => {
    // Remove # if present
    hex = hex.replace('#', '');
    
    // Convert hex to RGB
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    h = Math.round(h * 360);
    s = Math.round(s * 100);
    l = Math.round(l * 100);

    return `${h} ${s}% ${l}%`;
  };

  const applyTheme = (color: string, hsl: string) => {
    const root = document.documentElement;
    
    // Apply HSL colors
    root.style.setProperty('--primary', hsl);
    root.style.setProperty('--primary-hex', color);
    
    // Calculate hover and light variants
    const [h, s, l] = hsl.split(' ');
    const lightness = parseInt(l);
    const hoverLightness = Math.max(lightness - 5, 10);
    const lightLightness = Math.min(lightness + 10, 90);
    
    root.style.setProperty('--primary-hover', `${h} ${s} ${hoverLightness}%`);
    root.style.setProperty('--primary-light', `${h} ${s} ${lightLightness}%`);
    root.style.setProperty('--ring', hsl);
    
    // Save to localStorage
    localStorage.setItem('careai-theme-color', color);
    localStorage.setItem('careai-theme-hsl', hsl);
  };

  const handleColorChange = (color: string) => {
    setCurrentColor(color);
    const hsl = hexToHSL(color);
    applyTheme(color, hsl);
  };

  const handlePresetClick = (preset: ColorPreset) => {
    setCurrentColor(preset.color);
    applyTheme(preset.color, preset.hsl);
  };

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-muted transition-colors"
        aria-label="Theme switcher"
      >
        <Palette className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium hidden sm:inline">Theme</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 p-4 bg-card border border-border rounded-xl shadow-lg z-50 w-64"
            >
              <h3 className="text-sm font-semibold mb-3">Customize Theme</h3>
              
              {/* Color Presets */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground mb-2">Presets</p>
                <div className="flex gap-2">
                  {colorPresets.map((preset) => (
                    <motion.button
                      key={preset.name}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handlePresetClick(preset)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium border-2 transition-colors ${
                        currentColor === preset.color
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      style={{ 
                        backgroundColor: currentColor === preset.color ? `${preset.color}20` : undefined 
                      }}
                    >
                      {preset.name}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Custom Color Picker */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">Custom Color</p>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="color"
                      value={currentColor}
                      onChange={(e) => handleColorChange(e.target.value)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div
                      className="w-full h-10 rounded-lg border-2 border-border cursor-pointer"
                      style={{ backgroundColor: currentColor }}
                    />
                  </div>
                  <input
                    type="text"
                    value={currentColor}
                    onChange={(e) => {
                      const hex = e.target.value;
                      if (/^#[0-9A-F]{6}$/i.test(hex)) {
                        handleColorChange(hex);
                      } else if (/^[0-9A-F]{6}$/i.test(hex)) {
                        handleColorChange('#' + hex);
                      } else {
                        setCurrentColor(hex);
                      }
                    }}
                    className="flex-1 px-3 py-2 text-xs border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="#06b6d4"
                  />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
