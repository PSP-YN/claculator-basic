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

interface CalcButtonProps {
  children?: React.ReactNode;
  onClick: () => void;
  variant?: 'number' | 'operator' | 'function' | 'equals' | 'clear' | 'memory';
  className?: string;
  icon?: React.ElementType;
  wide?: boolean;
}

const CalcButton = ({ 
  children, 
  onClick, 
  variant = 'number',
  className,
  icon: Icon,
  wide
}: CalcButtonProps) => {
  const { vibrate } = useMobileStore();
  
  const handleClick = () => {
    vibrate('light');
    onClick();
  };

  const variantStyles = {
    number: 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-zinc-700 active:bg-gray-300 dark:active:bg-zinc-600',
    operator: 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 shadow-sm shadow-blue-500/20',
    function: 'bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-zinc-600 active:bg-gray-400 dark:active:bg-zinc-500',
    equals: 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-sm shadow-blue-600/20',
    clear: 'bg-red-500 text-white hover:bg-red-600 active:bg-red-700 shadow-sm shadow-red-500/20',
    memory: 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-zinc-700 text-xs',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      onClick={handleClick}
      className={cn(
        'relative overflow-hidden rounded-2xl font-semibold select-none',
        'transition-colors duration-150',
        'flex items-center justify-center',
        'h-16 md:h-[72px]',
        wide ? 'col-span-2' : '',
        variantStyles[variant],
        className
      )}
    >
      {Icon && <Icon className="w-5 h-5" />}
      {label && <span className="text-[10px] uppercase tracking-wider opacity-70">{label}</span>}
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
      <div className="flex-1 flex flex-col justify-end p-5 md:p-6 min-h-[160px]">
        {/* Memory indicator */}
        {memory !== 0 && (
          <div className="flex items-center gap-2 text-xs font-medium text-blue-500 dark:text-blue-400 mb-2">
            <Save className="w-3 h-3" />
            <span>M = {memory}</span>
          </div>
        )}
        
        {/* Expression preview */}
        {expression && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-gray-400 dark:text-gray-500 text-lg md:text-xl text-right mb-2 font-mono"
          >
            {expression}
          </motion.div>
        )}
        
        {/* Main display */}
        <motion.div
          key={display}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          className="text-5xl md:text-6xl lg:text-7xl font-light text-right text-gray-900 dark:text-white font-mono tracking-tight break-all leading-tight"
        >
          {display}
        </motion.div>
      </div>

      {/* Keypad */}
      <div className="p-4 md:p-5 bg-white dark:bg-zinc-900 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
        {/* Memory operations row */}
        <div className="grid grid-cols-4 gap-2 mb-2">
          <CalcButton onClick={memoryClear} variant="memory">MC</CalcButton>
          <CalcButton onClick={memoryRecall} variant="memory">MR</CalcButton>
          <CalcButton onClick={memoryAdd} variant="memory">M+</CalcButton>
          <CalcButton onClick={memorySubtract} variant="memory">M-</CalcButton>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-4 gap-2.5 md:gap-3">
          {/* Row 1 */}
          <CalcButton onClick={allClear} variant="clear">
            AC
          </CalcButton>
          <CalcButton onClick={clear} variant="function">
            C
          </CalcButton>
          <CalcButton onClick={backspace} variant="function" icon={Delete}>
          </CalcButton>
          <CalcButton onClick={() => inputOperator('÷')} variant="operator" icon={Divide}>
          </CalcButton>

          {/* Row 2 */}
          <CalcButton onClick={() => inputDigit('7')} variant="number">
            7
          </CalcButton>
          <CalcButton onClick={() => inputDigit('8')} variant="number">
            8
          </CalcButton>
          <CalcButton onClick={() => inputDigit('9')} variant="number">
            9
          </CalcButton>
          <CalcButton onClick={() => inputOperator('×')} variant="operator" icon={X}>
          </CalcButton>

          {/* Row 3 */}
          <CalcButton onClick={() => inputDigit('4')} variant="number">
            4
          </CalcButton>
          <CalcButton onClick={() => inputDigit('5')} variant="number">
            5
          </CalcButton>
          <CalcButton onClick={() => inputDigit('6')} variant="number">
            6
          </CalcButton>
          <CalcButton onClick={() => inputOperator('-')} variant="operator" icon={Minus}>
          </CalcButton>

          {/* Row 4 */}
          <CalcButton onClick={() => inputDigit('1')} variant="number">
            1
          </CalcButton>
          <CalcButton onClick={() => inputDigit('2')} variant="number">
            2
          </CalcButton>
          <CalcButton onClick={() => inputDigit('3')} variant="number">
            3
          </CalcButton>
          <CalcButton onClick={() => inputOperator('+')} variant="operator" icon={Plus}>
          </CalcButton>

          {/* Row 5 */}
          <CalcButton onClick={toggleSign} variant="function">
            +/−
          </CalcButton>
          <CalcButton onClick={() => inputDigit('0')} variant="number">
            0
          </CalcButton>
          <CalcButton onClick={inputDecimal} variant="number">
            .
          </CalcButton>
          <CalcButton onClick={calculate} variant="equals" icon={Equal}>
          </CalcButton>
        </div>

        {/* Extra functions row */}
        <div className="grid grid-cols-4 gap-2.5 md:gap-3 mt-2.5">
          <CalcButton onClick={percentage} variant="function" icon={Percent}>
          </CalcButton>
          <CalcButton onClick={square} variant="function">
            x²
          </CalcButton>
          <CalcButton onClick={squareRoot} variant="function">
            √
          </CalcButton>
          <CalcButton onClick={() => inputOperator('^')} variant="function">
            xʸ
          </CalcButton>
        </div>
      </div>
    </div>
  );
}
