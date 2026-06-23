import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { evaluate } from 'mathjs';
import { 
  Scan, 
  Camera,
  X,
  Check,
  RotateCcw,
  Sparkles,
  AlertCircle,
  Calculator,
  Lightbulb,
  Wand2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { validateFileUpload } from '../lib/utils';
import { toast } from 'sonner';

export default function OCRScanner() {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file for security
      const validation = validateFileUpload(file, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], 5);
      if (!validation.valid) {
        toast.error(validation.error || 'Invalid file');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setResult(null);
        setError(null);
        setSolution(null);
        setExplanation(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = useCallback(async () => {
    if (!image) return;

    setIsProcessing(true);
    setError(null);

    // Simulate OCR processing
    setTimeout(() => {
      // Demo mode - return a sample result
      const demoResults = [
        '2 + 3 = ?',
        'x² + 5x + 6 = 0',
        '∫(2x + 1)dx',
        'sin(30°) = 0.5',
        '√144 = 12',
      ];
      
      const randomResult = demoResults[Math.floor(Math.random() * demoResults.length)];
      setResult(randomResult);
      setIsProcessing(false);
      toast.success('Text recognized!');
    }, 2000);

    /* 
    // In production with Tesseract.js:
    try {
      const Tesseract = await import('tesseract.js');
      const { data: { text } } = await Tesseract.recognize(image, 'eng');
      setResult(text);
    } catch (err) {
      setError('Failed to process image');
    } finally {
      setIsProcessing(false);
    }
    */
  }, [image]);

  const clearImage = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setSolution(null);
    setExplanation(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const parseMathExpression = (text: string): string | null => {
    // Try to extract mathematical expressions from text
    const mathPatterns = [
      /(\d+\s*[+\-×÷*/^]\s*\d+)/,  // Basic arithmetic
      /(\d+\s*[=]\s*\?)/,  // Equations like 2+3=?
      /(sqrt|√|sin|cos|tan|log|ln)\s*\(?\s*\d+\s*\)?/,  // Functions
      /(\d+\^\d+)/,  // Powers
    ];
    
    for (const pattern of mathPatterns) {
      const match = text.match(pattern);
      if (match) return match[0];
    }
    return text; // Return original if no pattern matches
  };

  const solveExpression = () => {
    if (!result) return;
    
    try {
      const expr = parseMathExpression(result);
      if (!expr) {
        toast.error('No mathematical expression found');
        return;
      }

      // Clean expression for mathjs
      const cleanExpr = expr
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/√/g, 'sqrt')
        .replace(/=/g, '')
        .replace(/\?/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      const evaluated = evaluate(cleanExpr);
      setSolution(evaluated.toString());
      toast.success('Problem solved!');
    } catch (err) {
      toast.error('Could not solve this expression');
    }
  };

  const explainExpression = () => {
    if (!result) return;
    
    const expr = parseMathExpression(result);
    if (!expr) {
      toast.error('No mathematical expression found to explain');
      return;
    }

    // Generate step-by-step explanation
    let explanation = `**Expression:** ${expr}\n\n`;
    
    // Detect operation type and explain
    if (expr.includes('+')) {
      const [a, b] = expr.split('+').map(s => parseFloat(s.trim()));
      explanation += `**Step 1:** Identify the numbers: ${a} and ${b}\n`;
      explanation += `**Step 2:** Add them together: ${a} + ${b}\n`;
      explanation += `**Result:** ${a + b}`;
    } else if (expr.includes('-') && !expr.includes('log') && !expr.includes('sin')) {
      const parts = expr.split('-');
      if (parts.length === 2) {
        const [a, b] = parts.map(s => parseFloat(s.trim()));
        explanation += `**Step 1:** Identify the numbers: ${a} and ${b}\n`;
        explanation += `**Step 2:** Subtract: ${a} - ${b}\n`;
        explanation += `**Result:** ${a - b}`;
      }
    } else if (expr.includes('×') || expr.includes('*')) {
      const parts = expr.split(/[×*]/);
      if (parts.length === 2) {
        const [a, b] = parts.map(s => parseFloat(s.trim()));
        explanation += `**Step 1:** Identify the numbers: ${a} and ${b}\n`;
        explanation += `**Step 2:** Multiply: ${a} × ${b}\n`;
        explanation += `**Result:** ${a * b}`;
      }
    } else if (expr.includes('÷') || expr.includes('/')) {
      const parts = expr.split(/[÷/]/);
      if (parts.length === 2) {
        const [a, b] = parts.map(s => parseFloat(s.trim()));
        explanation += `**Step 1:** Identify the dividend: ${a} and divisor: ${b}\n`;
        explanation += `**Step 2:** Divide: ${a} ÷ ${b}\n`;
        if (b !== 0) explanation += `**Result:** ${(a / b).toFixed(4)}`;
        else explanation += `**Error:** Cannot divide by zero`;
      }
    } else if (expr.includes('^')) {
      const [base, exp] = expr.split('^').map(s => parseFloat(s.trim()));
      explanation += `**Step 1:** Base number: ${base}, Exponent: ${exp}\n`;
      explanation += `**Step 2:** Calculate: ${base}^${exp}\n`;
      explanation += `**Result:** ${Math.pow(base, exp)}`;
    } else if (expr.includes('sin')) {
      const num = expr.match(/\d+/)?.[0];
      explanation += `**Step 1:** Calculate sine of ${num}°\n`;
      explanation += `**Step 2:** sin(${num}°) = ${Math.sin(parseFloat(num || '0') * Math.PI / 180).toFixed(4)}`;
    } else if (expr.includes('cos')) {
      const num = expr.match(/\d+/)?.[0];
      explanation += `**Step 1:** Calculate cosine of ${num}°\n`;
      explanation += `**Step 2:** cos(${num}°) = ${Math.cos(parseFloat(num || '0') * Math.PI / 180).toFixed(4)}`;
    } else if (expr.includes('sqrt') || expr.includes('√')) {
      const num = expr.match(/\d+/)?.[0];
      const n = parseFloat(num || '0');
      explanation += `**Step 1:** Find square root of ${n}\n`;
      explanation += `**Step 2:** √${n} = ${Math.sqrt(n).toFixed(4)}`;
    } else {
      explanation += `This appears to be a mathematical expression. Try solving it to see the result.`;
    }
    
    setExplanation(explanation);
    toast.success('Explanation generated!');
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      toast.success('Copied to clipboard');
    }
  };

  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Scan className="w-6 h-6 text-primary" />
          OCR Scanner
        </h2>
        <p className="text-muted-foreground text-sm">Scan handwritten math problems</p>
      </div>

      {/* Upload Area */}
      {!image ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 flex flex-col items-center justify-center"
        >
          <div
            onClick={() => fileInputRef.current?.click()}
            className="w-full max-w-md aspect-square rounded-3xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-accent/50 transition-all cursor-pointer flex flex-col items-center justify-center gap-4"
          >
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Camera className="w-10 h-10 text-primary" />
            </div>
            <div className="text-center">
              <p className="font-medium">Click to upload or drag and drop</p>
              <p className="text-sm text-muted-foreground mt-1">
                Supports JPG, PNG, WEBP
              </p>
            </div>
          </div>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 flex flex-col"
        >
          {/* Image Preview */}
          <div className="relative flex-1 bg-card rounded-2xl overflow-hidden mb-4">
            <img
              src={image}
              alt="Captured"
              className="w-full h-full object-contain"
            />
            <button
              onClick={clearImage}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={clearImage}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Retake
            </Button>
            <Button
              className="flex-1"
              onClick={handleScan}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="w-4 h-4 mr-2 border-2 border-current border-t-transparent rounded-full"
                  />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Scan
                </>
              )}
            </Button>
          </div>

          {/* Result */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  Recognized Text
                </h3>
                <Button variant="ghost" size="sm" onClick={copyResult}>
                  Copy
                </Button>
              </div>
              <div className="font-mono text-lg bg-muted/50 rounded-xl p-4">
                {result}
              </div>
              <div className="flex gap-2 mt-4">
                <Button className="flex-1" size="sm" onClick={solveExpression}>
                  <Calculator className="w-4 h-4 mr-1" />
                  Solve
                </Button>
                <Button variant="outline" className="flex-1" size="sm" onClick={explainExpression}>
                  <Lightbulb className="w-4 h-4 mr-1" />
                  Explain
                </Button>
              </div>

              {/* Solution Display */}
              <AnimatePresence>
                {solution && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 p-3 bg-primary/10 rounded-xl"
                  >
                    <div className="flex items-center gap-2 text-primary font-semibold mb-1">
                      <Wand2 className="w-4 h-4" />
                      Solution
                    </div>
                    <div className="text-2xl font-bold">{solution}</div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Explanation Display */}
              <AnimatePresence>
                {explanation && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mt-4 p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20"
                  >
                    <div className="flex items-center gap-2 text-yellow-600 font-semibold mb-2">
                      <Lightbulb className="w-4 h-4" />
                      Step-by-Step
                    </div>
                    <div className="text-sm whitespace-pre-line">{explanation}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 flex items-center gap-3"
            >
              <AlertCircle className="w-5 h-5 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Tips */}
      <div className="mt-6 p-4 bg-muted/50 rounded-xl">
        <h4 className="font-medium text-sm mb-2">Tips for best results:</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>• Ensure good lighting and no shadows</li>
          <li>• Keep the text clear and in focus</li>
          <li>• Avoid handwritten text that's too small</li>
          <li>• Use high contrast (black text on white)</li>
        </ul>
      </div>
    </div>
  );
}
