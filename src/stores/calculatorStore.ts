import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { evaluate } from 'mathjs';
import { Calculation } from '../types';
import { generateId, formatNumber } from '../lib/utils';

interface CalculatorState {
  display: string;
  expression: string;
  previousValue: string;
  operator: string | null;
  memory: number;
  angleUnit: 'degrees' | 'radians';
  history: Calculation[];
  isNewNumber: boolean;
  
  // Actions
  inputDigit: (digit: string) => void;
  inputDecimal: () => void;
  inputOperator: (op: string) => void;
  calculate: () => void;
  clear: () => void;
  allClear: () => void;
  backspace: () => void;
  percentage: () => void;
  square: () => void;
  squareRoot: () => void;
  toggleSign: () => void;
  memoryAdd: () => void;
  memorySubtract: () => void;
  memoryRecall: () => void;
  memoryClear: () => void;
  setAngleUnit: (unit: 'degrees' | 'radians') => void;
  addToHistory: (expression: string, result: string) => void;
  clearHistory: () => void;
  deleteHistoryItem: (id: string) => void;
  bookmarkCalculation: (id: string) => void;
  evaluateExpression: (expr: string) => string;
}

export const useCalculatorStore = create<CalculatorState>()(
  persist(
    (set, get) => ({
      display: '0',
      expression: '',
      previousValue: '',
      operator: null,
      memory: 0,
      angleUnit: 'degrees',
      history: [],
      isNewNumber: true,

      inputDigit: (digit) => {
        const { display, isNewNumber } = get();
        if (isNewNumber) {
          set({ display: digit, isNewNumber: false });
        } else {
          set({ display: display === '0' ? digit : display + digit });
        }
      },

      inputDecimal: () => {
        const { display, isNewNumber } = get();
        if (isNewNumber) {
          set({ display: '0.', isNewNumber: false });
        } else if (!display.includes('.')) {
          set({ display: display + '.' });
        }
      },

      inputOperator: (op) => {
        const { display } = get();
        set({ 
          previousValue: display,
          operator: op,
          isNewNumber: true,
          expression: `${display} ${op} `
        });
      },

      calculate: () => {
        const { display, previousValue, operator, addToHistory } = get();
        if (!operator || !previousValue) return;

        try {
          let result: number;
          const prev = parseFloat(previousValue);
          const current = parseFloat(display);

          switch (operator) {
            case '+':
              result = prev + current;
              break;
            case '-':
              result = prev - current;
              break;
            case '×':
            case '*':
              result = prev * current;
              break;
            case '÷':
            case '/':
              if (current === 0) {
                set({ display: 'Error', isNewNumber: true, operator: null, previousValue: '' });
                return;
              }
              result = prev / current;
              break;
            case '^':
              result = Math.pow(prev, current);
              break;
            case '%':
              result = prev % current;
              break;
            default:
              return;
          }

          const formattedResult = formatNumber(result);
          const fullExpression = `${previousValue} ${operator} ${display}`;
          
          addToHistory(fullExpression, formattedResult);
          
          set({ 
            display: formattedResult,
            isNewNumber: true,
            operator: null,
            previousValue: '',
            expression: ''
          });
        } catch (error) {
          set({ display: 'Error', isNewNumber: true });
        }
      },

      clear: () => {
        set({ display: '0', isNewNumber: true });
      },

      allClear: () => {
        set({ 
          display: '0',
          expression: '',
          previousValue: '',
          operator: null,
          isNewNumber: true
        });
      },

      backspace: () => {
        const { display, isNewNumber } = get();
        if (isNewNumber) return;
        
        if (display.length === 1 || (display.length === 2 && display.startsWith('-'))) {
          set({ display: '0', isNewNumber: true });
        } else {
          set({ display: display.slice(0, -1) });
        }
      },

      percentage: () => {
        const { display } = get();
        const value = parseFloat(display);
        set({ display: formatNumber(value / 100), isNewNumber: true });
      },

      square: () => {
        const { display, addToHistory } = get();
        const value = parseFloat(display);
        const result = Math.pow(value, 2);
        addToHistory(`sqr(${display})`, formatNumber(result));
        set({ display: formatNumber(result), isNewNumber: true });
      },

      squareRoot: () => {
        const { display, addToHistory } = get();
        const value = parseFloat(display);
        if (value < 0) {
          set({ display: 'Error', isNewNumber: true });
          return;
        }
        const result = Math.sqrt(value);
        addToHistory(`√(${display})`, formatNumber(result));
        set({ display: formatNumber(result), isNewNumber: true });
      },

      toggleSign: () => {
        const { display } = get();
        const value = parseFloat(display);
        set({ display: formatNumber(-value) });
      },

      memoryAdd: () => {
        const { display, memory } = get();
        set({ memory: memory + parseFloat(display) });
      },

      memorySubtract: () => {
        const { display, memory } = get();
        set({ memory: memory - parseFloat(display) });
      },

      memoryRecall: () => {
        const { memory } = get();
        set({ display: formatNumber(memory), isNewNumber: true });
      },

      memoryClear: () => {
        set({ memory: 0 });
      },

      setAngleUnit: (unit) => {
        set({ angleUnit: unit });
      },

      addToHistory: (expression, result) => {
        const { history } = get();
        const newCalculation: Calculation = {
          id: generateId(),
          expression,
          result,
          timestamp: Date.now(),
        };
        
        // Keep only last 100 calculations
        const updatedHistory = [newCalculation, ...history].slice(0, 100);
        set({ history: updatedHistory });
      },

      clearHistory: () => {
        set({ history: [] });
      },

      deleteHistoryItem: (id) => {
        const { history } = get();
        set({ history: history.filter(item => item.id !== id) });
      },

      bookmarkCalculation: (id) => {
        const { history } = get();
        set({ 
          history: history.map(item => 
            item.id === id ? { ...item, bookmarked: !item.bookmarked } : item
          )
        });
      },

      evaluateExpression: (expr) => {
        const { angleUnit } = get();
        try {
          // Replace mathematical symbols
          let cleanExpr = expr
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/π/g, 'pi')
            .replace(/√/g, 'sqrt');

          // Handle trigonometric functions with angle unit
          if (angleUnit === 'degrees') {
            cleanExpr = cleanExpr
              .replace(/sin\(/g, 'sin(deg ')
              .replace(/cos\(/g, 'cos(deg ')
              .replace(/tan\(/g, 'tan(deg ');
          }

          const result = evaluate(cleanExpr);
          return formatNumber(result);
        } catch (error) {
          return 'Error';
        }
      },
    }),
    {
      name: 'omniclalc-calculator',
      partialize: (state) => ({ 
        memory: state.memory, 
        angleUnit: state.angleUnit,
        history: state.history 
      }),
    }
  )
);
