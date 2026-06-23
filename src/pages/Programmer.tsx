import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Binary, 
  Copy,
  Trash2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn, toBinary, toOctal, toHex, fromBinary, fromOctal, fromHex } from '../lib/utils';
import { toast } from 'sonner';

type BitwiseOp = 'AND' | 'OR' | 'XOR' | 'NOT' | 'SHL' | 'SHR' | null;

export default function Programmer() {
  const [input, setInput] = useState('0');
  const [base, setBase] = useState<'dec' | 'bin' | 'oct' | 'hex'>('dec');
  const [conversions, setConversions] = useState({
    bin: '',
    oct: '',
    dec: '',
    hex: ''
  });
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [pendingOp, setPendingOp] = useState<BitwiseOp>(null);
  const [showBinaryVisual, setShowBinaryVisual] = useState(false);

  useEffect(() => {
    convertAll();
  }, [input, base]);

  const convertAll = () => {
    let decimalValue: number;
    
    try {
      switch (base) {
        case 'bin':
          decimalValue = fromBinary(input);
          break;
        case 'oct':
          decimalValue = fromOctal(input);
          break;
        case 'hex':
          decimalValue = fromHex(input);
          break;
        default:
          decimalValue = parseInt(input, 10);
      }
      
      if (isNaN(decimalValue)) {
        setConversions({ bin: 'Error', oct: 'Error', dec: 'Error', hex: 'Error' });
        return;
      }
      
      setConversions({
        bin: toBinary(decimalValue),
        oct: toOctal(decimalValue),
        dec: decimalValue.toString(),
        hex: toHex(decimalValue)
      });
    } catch (e) {
      setConversions({ bin: 'Error', oct: 'Error', dec: 'Error', hex: 'Error' });
    }
  };

  const handleDigit = (digit: string) => {
    setInput(prev => prev === '0' ? digit : prev + digit);
  };

  const handleBackspace = () => {
    setInput(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
  };

  const handleClear = () => {
    setInput('0');
  };

  const getDecimalValue = (): number => {
    switch (base) {
      case 'bin': return fromBinary(input);
      case 'oct': return fromOctal(input);
      case 'hex': return fromHex(input);
      default: return parseInt(input, 10) || 0;
    }
  };

  const handleBitwise = (op: string) => {
    const currentValue = getDecimalValue();
    
    if (op === 'NOT') {
      // NOT is unary - apply immediately
      const result = ~currentValue;
      setInput(result.toString());
      toast.success(`NOT: ~${currentValue} = ${result}`);
      return;
    }
    
    // Binary operations - store first operand
    setFirstOperand(currentValue);
    setPendingOp(op as BitwiseOp);
    setInput('0');
    toast.info(`${op}: Enter second operand and press =`);
  };

  const calculateBitwise = () => {
    if (pendingOp === null || firstOperand === null) return;
    
    const secondOperand = getDecimalValue();
    let result: number;
    let opSymbol: string;
    
    switch (pendingOp) {
      case 'AND':
        result = firstOperand & secondOperand;
        opSymbol = '&';
        break;
      case 'OR':
        result = firstOperand | secondOperand;
        opSymbol = '|';
        break;
      case 'XOR':
        result = firstOperand ^ secondOperand;
        opSymbol = '^';
        break;
      case 'SHL':
        result = firstOperand << secondOperand;
        opSymbol = '<<';
        break;
      case 'SHR':
        result = firstOperand >> secondOperand;
        opSymbol = '>>';
        break;
      default:
        return;
    }
    
    setInput(result.toString());
    toast.success(`${firstOperand} ${opSymbol} ${secondOperand} = ${result}`);
    setFirstOperand(null);
    setPendingOp(null);
  };

  const clearBitwise = () => {
    setFirstOperand(null);
    setPendingOp(null);
    setInput('0');
  };

  const copyValue = (value: string) => {
    navigator.clipboard.writeText(value);
    toast.success('Copied to clipboard');
  };

  const getValidDigits = () => {
    switch (base) {
      case 'bin': return ['0', '1'];
      case 'oct': return ['0', '1', '2', '3', '4', '5', '6', '7'];
      case 'dec': return ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
      case 'hex': return ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F'];
    }
  };

  const validDigits = getValidDigits();

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Binary className="w-6 h-6 text-primary" />
          Programmer
        </h2>
        <p className="text-muted-foreground text-sm">Binary, octal, hexadecimal conversions</p>
      </div>

      {/* Conversions Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className={cn(
          "bg-card rounded-xl p-4 border-2 cursor-pointer transition-colors",
          base === 'bin' ? "border-primary" : "border-transparent"
        )} onClick={() => setBase('bin')}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Binary</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); copyValue(conversions.bin); }}>
              <Copy className="w-3 h-3" />
            </Button>
          </div>
          <div className="font-mono text-lg break-all">{conversions.bin}</div>
        </div>

        <div className={cn(
          "bg-card rounded-xl p-4 border-2 cursor-pointer transition-colors",
          base === 'oct' ? "border-primary" : "border-transparent"
        )} onClick={() => setBase('oct')}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Octal</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); copyValue(conversions.oct); }}>
              <Copy className="w-3 h-3" />
            </Button>
          </div>
          <div className="font-mono text-lg">{conversions.oct}</div>
        </div>

        <div className={cn(
          "bg-card rounded-xl p-4 border-2 cursor-pointer transition-colors",
          base === 'dec' ? "border-primary" : "border-transparent"
        )} onClick={() => setBase('dec')}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Decimal</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); copyValue(conversions.dec); }}>
              <Copy className="w-3 h-3" />
            </Button>
          </div>
          <div className="font-mono text-lg">{conversions.dec}</div>
        </div>

        <div className={cn(
          "bg-card rounded-xl p-4 border-2 cursor-pointer transition-colors",
          base === 'hex' ? "border-primary" : "border-transparent"
        )} onClick={() => setBase('hex')}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Hexadecimal</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); copyValue(conversions.hex); }}>
              <Copy className="w-3 h-3" />
            </Button>
          </div>
          <div className="font-mono text-lg">{conversions.hex}</div>
        </div>
      </div>

      {/* Input Display */}
      <div className="bg-card rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            Input ({base.toUpperCase()})
          </span>
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleClear}>
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
        <div className="font-mono text-3xl break-all">{input}</div>
      </div>

      {/* Operation Display */}
      {pendingOp && (
        <div className="bg-primary/10 rounded-xl p-3 mb-4">
          <div className="text-sm text-primary font-medium">
            {firstOperand} {pendingOp} ... (Enter second operand)
          </div>
        </div>
      )}

      {/* Bitwise Operations */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <Button variant="outline" onClick={() => handleBitwise('AND')}>AND</Button>
        <Button variant="outline" onClick={() => handleBitwise('OR')}>OR</Button>
        <Button variant="outline" onClick={() => handleBitwise('XOR')}>XOR</Button>
        <Button variant="outline" onClick={() => handleBitwise('NOT')}>NOT</Button>
        <Button variant="outline" onClick={() => handleBitwise('SHL')}>«</Button>
        <Button variant="outline" onClick={() => handleBitwise('SHR')}>»</Button>
        <Button variant={pendingOp ? "default" : "outline"} onClick={calculateBitwise} disabled={!pendingOp}>=</Button>
        <Button variant="outline" onClick={clearBitwise} className="text-destructive">CLR</Button>
      </div>

      {/* Binary Visualization Toggle */}
      <div className="flex items-center gap-2 mb-4">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setShowBinaryVisual(!showBinaryVisual)}
          className="text-xs"
        >
          {showBinaryVisual ? 'Hide' : 'Show'} Binary View
        </Button>
      </div>

      {/* Binary Visualization */}
      {showBinaryVisual && (
        <div className="bg-card rounded-xl p-4 mb-4 overflow-x-auto">
          <div className="font-mono text-xs">
            <div className="grid grid-cols-8 gap-1 mb-2">
              {[31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(bit => (
                <div key={bit} className="text-center text-muted-foreground">{bit}</div>
              ))}
            </div>
            <div className="grid grid-cols-8 gap-1">
              {getDecimalValue().toString(2).padStart(32, '0').split('').map((bit, i) => (
                <div key={i} className={`text-center p-1 rounded ${bit === '1' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  {bit}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-2 flex-1">
        {validDigits.map((digit) => (
          <motion.button
            key={digit}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleDigit(digit)}
            className="bg-secondary hover:bg-secondary/80 rounded-xl text-xl font-semibold h-14"
          >
            {digit}
          </motion.button>
        ))}
        
        {base === 'hex' && ['A', 'B', 'C', 'D', 'E', 'F'].map((digit) => (
          <motion.button
            key={digit}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleDigit(digit)}
            className="bg-secondary hover:bg-secondary/80 rounded-xl text-xl font-semibold h-14"
          >
            {digit}
          </motion.button>
        ))}
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleBackspace}
          className="bg-accent hover:bg-accent/80 rounded-xl text-xl font-semibold h-14 col-span-2"
        >
          ⌫
        </motion.button>
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setInput(input.startsWith('-') ? input.slice(1) : '-' + input)}
          className="bg-accent hover:bg-accent/80 rounded-xl text-xl font-semibold h-14"
        >
          +/−
        </motion.button>
      </div>
    </div>
  );
}
