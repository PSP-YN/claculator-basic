import { useState } from 'react';
import { 
  FunctionSquare, 
  Calculator,
  Lightbulb,
  RotateCcw
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export default function EquationSolver() {
  const [mode, setMode] = useState<'quadratic' | 'linear2' | 'linear3'>('quadratic');
  
  // Quadratic: ax² + bx + c = 0
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(0);
  const [c, setC] = useState<number>(0);
  
  // Linear 2x2: ax + by = e, cx + dy = f
  const [a2, setA2] = useState<number>(1);
  const [b2, setB2] = useState<number>(0);
  const [e2, setE2] = useState<number>(0);
  const [c2, setC2] = useState<number>(0);
  const [d2, setD2] = useState<number>(1);
  const [f2, setF2] = useState<number>(0);
  
  const [result, setResult] = useState<string>('');

  const solveQuadratic = () => {
    if (a === 0) {
      if (b === 0) {
        setResult(c === 0 ? 'Infinite solutions (0 = 0)' : 'No solution (contradiction)');
        return;
      }
      const x = -c / b;
      setResult(`Linear equation: x = ${x.toFixed(4)}`);
      toast.success('Linear equation solved');
      return;
    }
    
    const discriminant = b * b - 4 * a * c;
    
    if (discriminant > 0) {
      const x1 = (-b + Math.sqrt(discriminant)) / (2 * a);
      const x2 = (-b - Math.sqrt(discriminant)) / (2 * a);
      setResult(
        `Two real roots:\n` +
        `x₁ = ${x1.toFixed(4)}\n` +
        `x₂ = ${x2.toFixed(4)}\n\n` +
        `Discriminant (Δ) = ${discriminant.toFixed(4)} > 0`
      );
      toast.success('Two real solutions found');
    } else if (discriminant === 0) {
      const x = -b / (2 * a);
      setResult(
        `One repeated root:\n` +
        `x = ${x.toFixed(4)}\n\n` +
        `Discriminant (Δ) = 0`
      );
      toast.success('One repeated solution found');
    } else {
      const realPart = -b / (2 * a);
      const imagPart = Math.sqrt(-discriminant) / (2 * a);
      setResult(
        `Two complex roots:\n` +
        `x₁ = ${realPart.toFixed(4)} + ${imagPart.toFixed(4)}i\n` +
        `x₂ = ${realPart.toFixed(4)} - ${imagPart.toFixed(4)}i\n\n` +
        `Discriminant (Δ) = ${discriminant.toFixed(4)} < 0`
      );
      toast.success('Two complex solutions found');
    }
  };

  const solveLinear2 = () => {
    const determinant = a2 * d2 - b2 * c2;
    
    if (determinant === 0) {
      if (a2 * f2 === c2 * e2 && b2 * f2 === d2 * e2) {
        setResult('Infinitely many solutions (dependent equations)');
      } else {
        setResult('No solution (inconsistent system)');
      }
      toast.error('System is singular');
      return;
    }
    
    const x = (e2 * d2 - b2 * f2) / determinant;
    const y = (a2 * f2 - e2 * c2) / determinant;
    
    setResult(
      `Solution:\n` +
      `x = ${x.toFixed(4)}\n` +
      `y = ${y.toFixed(4)}\n\n` +
      `Determinant = ${determinant.toFixed(4)}`
    );
    toast.success('System solved');
  };

  const clear = () => {
    setA(1);
    setB(0);
    setC(0);
    setA2(1);
    setB2(0);
    setE2(0);
    setC2(0);
    setD2(1);
    setF2(0);
    setResult('');
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FunctionSquare className="w-6 h-6 text-primary" />
          Equation Solver
        </h2>
        <p className="text-muted-foreground text-sm">Solve quadratic equations and linear systems</p>
      </div>

      {/* Mode Selection */}
      <div className="flex gap-2 mb-6">
        <Button 
          variant={mode === 'quadratic' ? 'default' : 'outline'}
          onClick={() => setMode('quadratic')}
          className="flex-1"
        >
          Quadratic
        </Button>
        <Button 
          variant={mode === 'linear2' ? 'default' : 'outline'}
          onClick={() => setMode('linear2')}
          className="flex-1"
        >
          2×2 Linear System
        </Button>
      </div>

      {mode === 'quadratic' ? (
        <div className="space-y-6">
          {/* Quadratic Input */}
          <div className="bg-card rounded-xl p-6">
            <div className="text-center mb-6">
              <span className="text-lg font-medium">ax² + bx + c = 0</span>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">a (x² coefficient)</label>
                <input
                  type="number"
                  value={a}
                  onChange={(e) => setA(parseFloat(e.target.value) || 0)}
                  className="w-full h-12 px-3 rounded-lg bg-secondary border-0 text-center text-lg"
                  placeholder="a"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">b (x coefficient)</label>
                <input
                  type="number"
                  value={b}
                  onChange={(e) => setB(parseFloat(e.target.value) || 0)}
                  className="w-full h-12 px-3 rounded-lg bg-secondary border-0 text-center text-lg"
                  placeholder="b"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">c (constant)</label>
                <input
                  type="number"
                  value={c}
                  onChange={(e) => setC(parseFloat(e.target.value) || 0)}
                  className="w-full h-12 px-3 rounded-lg bg-secondary border-0 text-center text-lg"
                  placeholder="c"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={solveQuadratic} className="flex-1 h-12">
                <Calculator className="w-5 h-5 mr-2" />
                Solve
              </Button>
              <Button variant="outline" onClick={clear} className="h-12 px-4">
                <RotateCcw className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Formula Reference */}
          <div className="bg-muted/50 rounded-xl p-4">
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Quadratic Formula
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>x = (-b ± √(b² - 4ac)) / 2a</p>
              <p className="text-xs mt-2">
                • If Δ &gt; 0: Two real roots<br/>
                • If Δ = 0: One repeated root<br/>
                • If Δ &lt; 0: Two complex roots
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Linear System Input */}
          <div className="bg-card rounded-xl p-6">
            <div className="text-center mb-6">
              <span className="text-lg font-medium">System of Linear Equations</span>
            </div>
            <div className="grid grid-cols-2 gap-6 mb-6">
              {/* Equation 1 */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-muted-foreground">Equation 1</div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={a2}
                    onChange={(e) => setA2(parseFloat(e.target.value) || 0)}
                    className="w-16 h-10 px-2 rounded-lg bg-secondary border-0 text-center"
                  />
                  <span>x +</span>
                  <input
                    type="number"
                    value={b2}
                    onChange={(e) => setB2(parseFloat(e.target.value) || 0)}
                    className="w-16 h-10 px-2 rounded-lg bg-secondary border-0 text-center"
                  />
                  <span>y =</span>
                  <input
                    type="number"
                    value={e2}
                    onChange={(e) => setE2(parseFloat(e.target.value) || 0)}
                    className="w-16 h-10 px-2 rounded-lg bg-secondary border-0 text-center"
                  />
                </div>
              </div>
              {/* Equation 2 */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-muted-foreground">Equation 2</div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={c2}
                    onChange={(e) => setC2(parseFloat(e.target.value) || 0)}
                    className="w-16 h-10 px-2 rounded-lg bg-secondary border-0 text-center"
                  />
                  <span>x +</span>
                  <input
                    type="number"
                    value={d2}
                    onChange={(e) => setD2(parseFloat(e.target.value) || 0)}
                    className="w-16 h-10 px-2 rounded-lg bg-secondary border-0 text-center"
                  />
                  <span>y =</span>
                  <input
                    type="number"
                    value={f2}
                    onChange={(e) => setF2(parseFloat(e.target.value) || 0)}
                    className="w-16 h-10 px-2 rounded-lg bg-secondary border-0 text-center"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={solveLinear2} className="flex-1 h-12">
                <Calculator className="w-5 h-5 mr-2" />
                Solve System
              </Button>
              <Button variant="outline" onClick={clear} className="h-12 px-4">
                <RotateCcw className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Method Reference */}
          <div className="bg-muted/50 rounded-xl p-4">
            <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Cramer's Rule
            </h4>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>For system: ax + by = e, cx + dy = f</p>
              <p className="text-xs mt-2">
                Δ = ad - bc<br/>
                x = (ed - bf) / Δ<br/>
                y = (af - ec) / Δ
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="mt-6 bg-primary/10 rounded-xl p-6">
          <h4 className="font-semibold text-primary mb-2">Solution</h4>
          <pre className="whitespace-pre-wrap font-mono text-sm">{result}</pre>
        </div>
      )}
    </div>
  );
}
