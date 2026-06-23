import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FunctionSquare, 
  Plus, 
  Minus, 
  X, 
  Divide
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

interface Complex {
  real: number;
  imag: number;
}

export default function ComplexNumbers() {
  const [z1, setZ1] = useState<Complex>({ real: 0, imag: 0 });
  const [z2, setZ2] = useState<Complex>({ real: 0, imag: 0 });
  const [result, setResult] = useState<Complex | null>(null);
  const [polarResult, setPolarResult] = useState<{ r: number; theta: number } | null>(null);
  const [activeInput, setActiveInput] = useState<'z1' | 'z2'>('z1');

  const formatComplex = (z: Complex): string => {
    if (z.imag === 0) return z.real.toString();
    if (z.real === 0) return z.imag === 1 ? 'i' : z.imag === -1 ? '-i' : `${z.imag}i`;
    const sign = z.imag > 0 ? '+' : '-';
    const imagVal = Math.abs(z.imag) === 1 ? '' : Math.abs(z.imag);
    return `${z.real}${sign}${imagVal}i`;
  };

  const toPolar = (z: Complex): { r: number; theta: number } => {
    const r = Math.sqrt(z.real * z.real + z.imag * z.imag);
    const theta = Math.atan2(z.imag, z.real) * (180 / Math.PI);
    return { r, theta };
  };

  const add = () => {
    const res = { real: z1.real + z2.real, imag: z1.imag + z2.imag };
    setResult(res);
    setPolarResult(toPolar(res));
    toast.success(`${formatComplex(z1)} + ${formatComplex(z2)} = ${formatComplex(res)}`);
  };

  const subtract = () => {
    const res = { real: z1.real - z2.real, imag: z1.imag - z2.imag };
    setResult(res);
    setPolarResult(toPolar(res));
    toast.success(`${formatComplex(z1)} - ${formatComplex(z2)} = ${formatComplex(res)}`);
  };

  const multiply = () => {
    const res = {
      real: z1.real * z2.real - z1.imag * z2.imag,
      imag: z1.real * z2.imag + z1.imag * z2.real
    };
    setResult(res);
    setPolarResult(toPolar(res));
    toast.success(`${formatComplex(z1)} × ${formatComplex(z2)} = ${formatComplex(res)}`);
  };

  const divide = () => {
    const denom = z2.real * z2.real + z2.imag * z2.imag;
    if (denom === 0) {
      toast.error('Cannot divide by zero');
      return;
    }
    const res = {
      real: (z1.real * z2.real + z1.imag * z2.imag) / denom,
      imag: (z1.imag * z2.real - z1.real * z2.imag) / denom
    };
    setResult(res);
    setPolarResult(toPolar(res));
    toast.success(`${formatComplex(z1)} ÷ ${formatComplex(z2)} = ${formatComplex(res)}`);
  };

  const conjugate = (which: 'z1' | 'z2') => {
    const z = which === 'z1' ? z1 : z2;
    const res = { real: z.real, imag: -z.imag };
    if (which === 'z1') setZ1(res);
    else setZ2(res);
    toast.success(`Conjugate of ${formatComplex(z)} = ${formatComplex(res)}`);
  };

  const magnitude = (which: 'z1' | 'z2') => {
    const z = which === 'z1' ? z1 : z2;
    const mag = Math.sqrt(z.real * z.real + z.imag * z.imag);
    toast.success(`|${formatComplex(z)}| = ${mag.toFixed(4)}`);
  };

  const argument = (which: 'z1' | 'z2') => {
    const z = which === 'z1' ? z1 : z2;
    const arg = Math.atan2(z.imag, z.real) * (180 / Math.PI);
    toast.success(`arg(${formatComplex(z)}) = ${arg.toFixed(2)}°`);
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FunctionSquare className="w-6 h-6 text-primary" />
          Complex Numbers
        </h2>
        <p className="text-muted-foreground text-sm">Arithmetic with complex numbers (a + bi)</p>
      </div>

      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Z1 Input */}
        <div className={cn(
          "bg-card rounded-xl p-4 border-2 cursor-pointer transition-colors",
          activeInput === 'z1' ? "border-primary" : "border-transparent"
        )} onClick={() => setActiveInput('z1')}>
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold">z₁ = a + bi</span>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); conjugate('z1'); }}>
                z̄₁
              </Button>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); magnitude('z1'); }}>
                |z₁|
              </Button>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); argument('z1'); }}>
                arg
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <input
              type="number"
              value={z1.real}
              onChange={(e) => setZ1({ ...z1, real: parseFloat(e.target.value) || 0 })}
              placeholder="Real part (a)"
              className="w-full h-10 px-3 rounded-lg bg-secondary border-0"
            />
            <input
              type="number"
              value={z1.imag}
              onChange={(e) => setZ1({ ...z1, imag: parseFloat(e.target.value) || 0 })}
              placeholder="Imaginary part (b)"
              className="w-full h-10 px-3 rounded-lg bg-secondary border-0"
            />
          </div>
          <div className="mt-2 text-center font-mono text-lg text-primary">
            {formatComplex(z1)}
          </div>
        </div>

        {/* Z2 Input */}
        <div className={cn(
          "bg-card rounded-xl p-4 border-2 cursor-pointer transition-colors",
          activeInput === 'z2' ? "border-primary" : "border-transparent"
        )} onClick={() => setActiveInput('z2')}>
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold">z₂ = c + di</span>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); conjugate('z2'); }}>
                z̄₂
              </Button>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); magnitude('z2'); }}>
                |z₂|
              </Button>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); argument('z2'); }}>
                arg
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <input
              type="number"
              value={z2.real}
              onChange={(e) => setZ2({ ...z2, real: parseFloat(e.target.value) || 0 })}
              placeholder="Real part (c)"
              className="w-full h-10 px-3 rounded-lg bg-secondary border-0"
            />
            <input
              type="number"
              value={z2.imag}
              onChange={(e) => setZ2({ ...z2, imag: parseFloat(e.target.value) || 0 })}
              placeholder="Imaginary part (d)"
              className="w-full h-10 px-3 rounded-lg bg-secondary border-0"
            />
          </div>
          <div className="mt-2 text-center font-mono text-lg text-primary">
            {formatComplex(z2)}
          </div>
        </div>
      </div>

      {/* Operations */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        <Button variant="outline" onClick={add} className="h-14 text-lg">
          <Plus className="w-5 h-5 mr-1" />
          Add
        </Button>
        <Button variant="outline" onClick={subtract} className="h-14 text-lg">
          <Minus className="w-5 h-5 mr-1" />
          Sub
        </Button>
        <Button variant="outline" onClick={multiply} className="h-14 text-lg">
          <X className="w-5 h-5 mr-1" />
          Mul
        </Button>
        <Button variant="outline" onClick={divide} className="h-14 text-lg">
          <Divide className="w-5 h-5 mr-1" />
          Div
        </Button>
      </div>

      {/* Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-xl p-6 mb-6"
        >
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Result</h3>
          <div className="text-3xl font-bold font-mono text-center mb-4">
            {formatComplex(result)}
          </div>
          {polarResult && (
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-muted rounded-lg p-3">
                <div className="text-xs text-muted-foreground">Magnitude (r)</div>
                <div className="text-xl font-semibold">{polarResult.r.toFixed(4)}</div>
              </div>
              <div className="bg-muted rounded-lg p-3">
                <div className="text-xs text-muted-foreground">Argument (θ)</div>
                <div className="text-xl font-semibold">{polarResult.theta.toFixed(2)}°</div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Quick Reference */}
      <div className="mt-auto p-4 bg-muted/50 rounded-xl">
        <h4 className="font-medium text-sm mb-2">Complex Number Operations:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div>• Addition: (a+bi) + (c+di) = (a+c) + (b+d)i</div>
          <div>• Subtraction: (a+bi) - (c+di) = (a-c) + (b-d)i</div>
          <div>• Multiplication: Multiply like binomials, use i² = -1</div>
          <div>• Division: Multiply by conjugate of denominator</div>
          <div>• Conjugate: a + bi → a - bi</div>
          <div>• |z| = √(a² + b²), arg(z) = tan⁻¹(b/a)</div>
        </div>
      </div>
    </div>
  );
}
