import { useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Delete, 
  Equal,
  Plus,
  Minus,
  X,
  Divide,
  Percent,
  Save
} from 'lucide-react';
import { useCalculatorStore } from '../stores/calculatorStore';
import { useMobileStore } from '../stores/mobileStore';
import { cn } from '../lib/utils';

const CalculatorButton = ({ 
  children, 
  onClick, 
  variant = 'default',
  className,
  colSpan = 1,
  rowSpan = 1,
  icon: Icon
}: { 
  children?: React.ReactNode;
  onClick: () => void;
  variant?: 'default' | 'primary' | 'accent' | 'danger';
  className?: string;
  colSpan?: number;
  rowSpan?: number;
  icon?: React.ElementType;
}) => {
  const { vibrate } = useMobileStore();
  
  const handleClick = () => {
    vibrate('light');
    onClick();
  };

  const variantStyles = {
    default: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    accent: 'bg-accent text-accent-foreground hover:bg-accent/90',
    danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      className={cn(
        'relative overflow-hidden rounded-2xl text-xl font-semibold shadow-sm',
        'transition-all duration-150 active:scale-95',
        'flex items-center justify-center gap-2',
        'h-16 md:h-20',
        variantStyles[variant],
        className
      )}
      style={{
        gridColumn: colSpan > 1 ? `span ${colSpan}` : undefined,
        gridRow: rowSpan > 1 ? `span ${rowSpan}` : undefined,
      }}
    >
      {Icon && <Icon className="w-5 h-5" />}
      {children}
    </motion.button>
  );
};

export default function Calculator() {
  const {
    display,
    expression,
    memory,
    inputDigit,
    inputDecimal,
    inputOperator,
    calculate,
    clear,
    allClear,
    backspace,
    percentage,
    square,
    squareRoot,
    toggleSign,
    memoryAdd,
    memorySubtract,
    memoryRecall,
    memoryClear,
  } = useCalculatorStore();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key;
    
    if (/[0-9]/.test(key)) {
      inputDigit(key);
    } else if (key === '.') {
      inputDecimal();
    } else if (key === '+' || key === '-') {
      inputOperator(key);
    } else if (key === '*') {
      inputOperator('×');
    } else if (key === '/') {
      e.preventDefault();
      inputOperator('÷');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      calculate();
    } else if (key === 'Escape') {
      allClear();
    } else if (key === 'Backspace') {
      backspace();
    } else if (key === '%') {
      percentage();
    }
  }, [inputDigit, inputDecimal, inputOperator, calculate, allClear, backspace, percentage]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="h-full flex flex-col max-w-md mx-auto">
      {/* Display */}
      <div className="flex-1 flex flex-col justify-end p-4 md:p-6 min-h-[150px]">
        {/* Memory indicator */}
        {memory !== 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            <Save className="w-3 h-3" />
            <span>M = {memory}</span>
          </div>
        )}
        
        {/* Expression preview */}
        {expression && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-muted-foreground text-lg md:text-xl text-right mb-2 font-mono"
          >
            {expression}
          </motion.div>
        )}
        
        {/* Main display */}
        <motion.div
          key={display}
          initial={{ scale: 0.98 }}
          animate={{ scale: 1 }}
          className="text-5xl md:text-6xl lg:text-7xl font-bold text-right text-foreground font-mono break-all"
        >
          {display}
        </motion.div>
      </div>

      {/* Keypad */}
      <div className="p-4 md:p-6 bg-card/50 rounded-t-3xl backdrop-blur-sm">
        <div className="grid grid-cols-4 gap-3 md:gap-4">
          {/* Row 1: Clear and memory */}
          <CalculatorButton onClick={allClear} variant="danger">
            AC
          </CalculatorButton>
          <CalculatorButton onClick={clear} variant="accent">
            C
          </CalculatorButton>
          <CalculatorButton onClick={backspace} variant="accent" icon={Delete}>
          </CalculatorButton>
          <CalculatorButton onClick={() => inputOperator('÷')} variant="primary" icon={Divide}>
          </CalculatorButton>

          {/* Row 2: Memory operations */}
          <CalculatorButton onClick={memoryClear} variant="accent" className="text-sm">
            MC
          </CalculatorButton>
          <CalculatorButton onClick={memoryRecall} variant="accent" className="text-sm">
            MR
          </CalculatorButton>
          <CalculatorButton onClick={memoryAdd} variant="accent" className="text-sm">
            M+
          </CalculatorButton>
          <CalculatorButton onClick={memorySubtract} variant="accent" className="text-sm">
            M-
          </CalculatorButton>

          {/* Row 3: Numbers 7-9 and multiply */}
          <CalculatorButton onClick={() => inputDigit('7')}>
            7
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('8')}>
            8
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('9')}>
            9
          </CalculatorButton>
          <CalculatorButton onClick={() => inputOperator('×')} variant="primary" icon={X}>
          </CalculatorButton>

          {/* Row 4: Numbers 4-6 and subtract */}
          <CalculatorButton onClick={() => inputDigit('4')}>
            4
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('5')}>
            5
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('6')}>
            6
          </CalculatorButton>
          <CalculatorButton onClick={() => inputOperator('-')} variant="primary" icon={Minus}>
          </CalculatorButton>

          {/* Row 5: Numbers 1-3 and add */}
          <CalculatorButton onClick={() => inputDigit('1')}>
            1
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('2')}>
            2
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('3')}>
            3
          </CalculatorButton>
          <CalculatorButton onClick={() => inputOperator('+')} variant="primary" icon={Plus}>
          </CalculatorButton>

          {/* Row 6: Percent, 0, decimal, equals */}
          <CalculatorButton onClick={percentage} icon={Percent}>
          </CalculatorButton>
          <CalculatorButton onClick={() => inputDigit('0')}>
            0
          </CalculatorButton>
          <CalculatorButton onClick={inputDecimal}>
            .
          </CalculatorButton>
          <CalculatorButton onClick={calculate} variant="primary" icon={Equal}>
          </CalculatorButton>
        </div>

        {/* Advanced row */}
        <div className="grid grid-cols-4 gap-3 md:gap-4 mt-3 md:mt-4">
          <CalculatorButton onClick={toggleSign} variant="accent" className="text-sm">
            +/−
          </CalculatorButton>
          <CalculatorButton onClick={square} variant="accent" className="text-sm">
            x²
          </CalculatorButton>
          <CalculatorButton onClick={squareRoot} variant="accent" className="text-sm">
            √
          </CalculatorButton>
          <CalculatorButton onClick={() => inputOperator('^')} variant="accent" className="text-sm">
            xʸ
          </CalculatorButton>
        </div>
      </div>
    </div>
  );
}
