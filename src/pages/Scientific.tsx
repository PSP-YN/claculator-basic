import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { evaluate } from 'mathjs';
import { 
  FunctionSquare, 
  Delete,
  Equal,
  History
} from 'lucide-react';
import { useCalculatorStore } from '../stores/calculatorStore';
import { useMobileStore } from '../stores/mobileStore';
import { Button } from '../components/ui/button';
import { cn, formatNumber, generateId } from '../lib/utils';
import type { Calculation } from '../types';

interface ScientificButtonProps {
  children?: React.ReactNode;
  onClick: () => void;
  className?: string;
  colSpan?: number;
  rowSpan?: number;
  icon?: React.ElementType;
  label?: string;
  active?: boolean;
}

const ScientificButton = ({ 
  children, 
  onClick, 
  className,
  colSpan = 1,
  rowSpan = 1,
  icon: Icon,
  label,
  active = false
}: ScientificButtonProps) => {
  const { vibrate } = useMobileStore();
  
  const handleClick = () => {
    vibrate('light');
    onClick();
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className={cn(
        'relative overflow-hidden rounded-xl text-sm font-medium shadow-sm',
        'transition-all duration-150 active:scale-95',
        'flex flex-col items-center justify-center gap-1',
        'h-14 md:h-16',
        active 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        className
      )}
      style={{
        gridColumn: colSpan > 1 ? `span ${colSpan}` : undefined,
        gridRow: rowSpan > 1 ? `span ${rowSpan}` : undefined,
      }}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {label && <span className="text-xs">{label}</span>}
      {children}
    </motion.button>
  );
};

export default function Scientific() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [angleUnit, setAngleUnit] = useState<'degrees' | 'radians'>('degrees');
  const [showSecond, setShowSecond] = useState(false);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  const { addToHistory: saveToStore } = useCalculatorStore();

  const buttons = [
    // Row 1
    { label: '2nd', onClick: () => setShowSecond(!showSecond), active: showSecond },
    { label: angleUnit === 'degrees' ? 'DEG' : 'RAD', onClick: () => setAngleUnit(angleUnit === 'degrees' ? 'radians' : 'degrees'), active: true },
    { label: 'sin', onClick: () => insertFunction('sin('), second: 'sin⁻¹' },
    { label: 'cos', onClick: () => insertFunction('cos('), second: 'cos⁻¹' },
    { label: 'tan', onClick: () => insertFunction('tan('), second: 'tan⁻¹' },
    
    // Row 2
    { label: 'xʸ', onClick: () => insertOperator('^') },
    { label: 'lg', onClick: () => insertFunction('log10('), second: '10ˣ' },
    { label: 'ln', onClick: () => insertFunction('log('), second: 'eˣ' },
    { label: '(', onClick: () => insertText('(') },
    { label: ')', onClick: () => insertText(')') },
    
    // Row 3
    { label: '√x', onClick: () => insertFunction('sqrt('), second: 'x²' },
    { label: 'x!', onClick: () => calculateFactorial() },
    { label: '1/x', onClick: () => insertFunction('1/') },
    { label: 'sinh', onClick: () => insertFunction('sinh('), second: 'sinh⁻¹' },
    { label: 'cosh', onClick: () => insertFunction('cosh('), second: 'cosh⁻¹' },
    
    // Hyperbolic row
    { label: 'tanh', onClick: () => insertFunction('tanh('), second: 'tanh⁻¹' },
    { label: 'π', onClick: () => insertText('pi') },
    { label: 'e', onClick: () => insertText('e') },
    { label: 'C', onClick: clear, variant: 'danger' },
    { label: '⌫', onClick: backspace, icon: Delete },
    
    // Row 4
    { label: '7', onClick: () => insertText('7'), isNumber: true },
    { label: '8', onClick: () => insertText('8'), isNumber: true },
    { label: '9', onClick: () => insertText('9'), isNumber: true },
    { label: 'mod', onClick: () => insertOperator('%') },
    { label: 'abs', onClick: () => insertFunction('abs(') },
    
    // Row 5
    { label: '4', onClick: () => insertText('4'), isNumber: true },
    { label: '5', onClick: () => insertText('5'), isNumber: true },
    { label: '6', onClick: () => insertText('6'), isNumber: true },
    { label: '×', onClick: () => insertOperator('*') },
    { label: '÷', onClick: () => insertOperator('/') },
    
    // Row 6
    { label: '1', onClick: () => insertText('1'), isNumber: true },
    { label: '2', onClick: () => insertText('2'), isNumber: true },
    { label: '3', onClick: () => insertText('3'), isNumber: true },
    { label: '+', onClick: () => insertOperator('+') },
    { label: '−', onClick: () => insertOperator('-') },
    
    // Row 7
    { label: '0', onClick: () => insertText('0'), colSpan: 2, isNumber: true },
    { label: '.', onClick: () => insertText('.') },
    { label: '±', onClick: toggleSign },
    { label: '=', onClick: calculate, variant: 'primary', icon: Equal },
  ];

  function insertText(text: string) {
    setInput(prev => prev + text);
  }

  function insertOperator(op: string) {
    setInput(prev => prev + op);
  }

  function insertFunction(func: string) {
    if (showSecond && func.startsWith('sin(')) {
      setInput(prev => prev + 'asin(');
    } else if (showSecond && func.startsWith('cos(')) {
      setInput(prev => prev + 'acos(');
    } else if (showSecond && func.startsWith('tan(')) {
      setInput(prev => prev + 'atan(');
    } else if (showSecond && func.startsWith('sinh(')) {
      setInput(prev => prev + 'asinh(');
    } else if (showSecond && func.startsWith('cosh(')) {
      setInput(prev => prev + 'acosh(');
    } else if (showSecond && func.startsWith('tanh(')) {
      setInput(prev => prev + 'atanh(');
    } else if (showSecond && func.startsWith('log10(')) {
      // 10^x
      setInput(prev => prev + '10^');
    } else if (showSecond && func.startsWith('log(')) {
      // e^x
      setInput(prev => prev + 'e^');
    } else if (showSecond && func.startsWith('sqrt(')) {
      // x^2
      setInput(prev => prev + '^2');
    } else {
      setInput(prev => prev + func);
    }
  }

  function calculateFactorial() {
    try {
      const num = parseInt(input);
      if (num < 0 || num > 170) {
        setResult('Error');
        return;
      }
      let fact = 1;
      for (let i = 2; i <= num; i++) fact *= i;
      const result = formatNumber(fact);
      setResult(result);
      addToHistory(`${input}!`, result);
    } catch (e) {
      setResult('Error');
    }
  }

  function clear() {
    setInput('');
    setResult('');
  }

  function backspace() {
    setInput(prev => prev.slice(0, -1));
  }

  function toggleSign() {
    if (input) {
      if (input.startsWith('-')) {
        setInput(input.slice(1));
      } else {
        setInput('-' + input);
      }
    }
  }

  function calculate() {
    if (!input) return;
    
    try {
      let expr = input
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-');

      // Handle trigonometric functions with angle unit
      if (angleUnit === 'degrees') {
        expr = expr
          .replace(/sin\(/g, 'sin(deg ')
          .replace(/cos\(/g, 'cos(deg ')
          .replace(/tan\(/g, 'tan(deg ')
          .replace(/asin\(/g, 'asin(deg ')
          .replace(/acos\(/g, 'acos(deg ')
          .replace(/atan\(/g, 'atan(deg ');
      }

      const evaluated = evaluate(expr);
      const formatted = formatNumber(evaluated);
      setResult(formatted);
      addToHistory(input, formatted);
    } catch (error) {
      setResult('Error');
    }
  }

  function addToHistory(expression: string, result: string) {
    const newItem: Calculation = {
      id: generateId(),
      expression,
      result,
      timestamp: Date.now(),
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50));
    saveToStore(expression, result);
  }

  function useHistoryItem(item: Calculation) {
    setInput(item.result);
    setShowHistory(false);
  }

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showHistory) {
        if (e.key === 'Escape') setShowHistory(false);
        return;
      }

      const key = e.key;
      
      if (/[0-9]/.test(key)) insertText(key);
      else if (key === '.') insertText('.');
      else if (key === '+') insertOperator('+');
      else if (key === '-') insertOperator('-');
      else if (key === '*') insertOperator('*');
      else if (key === '/') { e.preventDefault(); insertOperator('/'); }
      else if (key === '^') insertOperator('^');
      else if (key === '(') insertText('(');
      else if (key === ')') insertText(')');
      else if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); }
      else if (key === 'Escape') clear();
      else if (key === 'Backspace') backspace();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [input, showHistory]);

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <FunctionSquare className="w-6 h-6 text-primary" />
            Scientific
          </h2>
          <p className="text-muted-foreground text-sm">Advanced calculations</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowHistory(!showHistory)}
            className={showHistory ? 'bg-primary/10' : ''}
          >
            <History className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Calculator */}
        <div className={cn(
          "flex-1 flex flex-col transition-all",
          showHistory ? "hidden lg:flex" : "flex"
        )}>
          {/* Display */}
          <div className="bg-card/50 rounded-2xl p-4 md:p-6 mb-4 backdrop-blur-sm">
            <div className="text-right space-y-2">
              <div className="text-muted-foreground text-sm h-6 font-mono">
                {input}
              </div>
              <motion.div
                key={result}
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-3xl md:text-4xl font-bold text-foreground font-mono break-all"
              >
                {result || '0'}
              </motion.div>
            </div>
          </div>

          {/* Keypad */}
          <div className="flex-1 overflow-auto">
            <div className="grid grid-cols-5 gap-2 md:gap-3">
              {buttons.map((btn, i) => (
                <ScientificButton
                  key={i}
                  onClick={btn.onClick}
                  colSpan={btn.colSpan}
                  active={btn.active}
                  icon={btn.icon}
                  label={showSecond && btn.second ? btn.second : btn.label}
                  className={cn(
                    btn.isNumber && "text-lg font-semibold",
                    btn.variant === 'danger' && "bg-destructive text-destructive-foreground",
                    btn.variant === 'primary' && "bg-primary text-primary-foreground"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* History Panel */}
        <motion.div
          initial={false}
          animate={{ width: showHistory ? 280 : 0, opacity: showHistory ? 1 : 0 }}
          className={cn(
            "bg-card rounded-2xl overflow-hidden flex flex-col",
            !showHistory && "hidden lg:hidden"
          )}
        >
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h3 className="font-semibold">History</h3>
            <Button variant="ghost" size="sm" onClick={() => setHistory([])}>
              Clear
            </Button>
          </div>
          <div className="flex-1 overflow-auto p-2 space-y-2">
            {history.length === 0 ? (
              <p className="text-center text-muted-foreground text-sm py-8">
                No calculations yet
              </p>
            ) : (
              history.map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => useHistoryItem(item)}
                  className="w-full text-left p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="text-xs text-muted-foreground font-mono truncate">
                    {item.expression}
                  </div>
                  <div className="text-lg font-semibold text-foreground font-mono">
                    = {item.result}
                  </div>
                </motion.button>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
