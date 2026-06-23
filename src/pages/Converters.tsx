import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRightLeft, 
  Thermometer, 
  Ruler, 
  Weight,
  Gauge,
  HardDrive,
  Coins,
  Clock,
  ArrowUpDown,
  RefreshCcw
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';

interface UnitCategory {
  id: string;
  name: string;
  icon: React.ElementType;
  units: { id: string; name: string; symbol: string; rate: number }[];
}

const categories: UnitCategory[] = [
  {
    id: 'length',
    name: 'Length',
    icon: Ruler,
    units: [
      { id: 'm', name: 'Meter', symbol: 'm', rate: 1 },
      { id: 'km', name: 'Kilometer', symbol: 'km', rate: 1000 },
      { id: 'cm', name: 'Centimeter', symbol: 'cm', rate: 0.01 },
      { id: 'mm', name: 'Millimeter', symbol: 'mm', rate: 0.001 },
      { id: 'mi', name: 'Mile', symbol: 'mi', rate: 1609.344 },
      { id: 'yd', name: 'Yard', symbol: 'yd', rate: 0.9144 },
      { id: 'ft', name: 'Foot', symbol: 'ft', rate: 0.3048 },
      { id: 'in', name: 'Inch', symbol: 'in', rate: 0.0254 },
    ],
  },
  {
    id: 'weight',
    name: 'Weight',
    icon: Weight,
    units: [
      { id: 'kg', name: 'Kilogram', symbol: 'kg', rate: 1 },
      { id: 'g', name: 'Gram', symbol: 'g', rate: 0.001 },
      { id: 'mg', name: 'Milligram', symbol: 'mg', rate: 0.000001 },
      { id: 'lb', name: 'Pound', symbol: 'lb', rate: 0.453592 },
      { id: 'oz', name: 'Ounce', symbol: 'oz', rate: 0.0283495 },
      { id: 'st', name: 'Stone', symbol: 'st', rate: 6.35029 },
    ],
  },
  {
    id: 'temperature',
    name: 'Temperature',
    icon: Thermometer,
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', rate: 1 },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', rate: 1 },
      { id: 'k', name: 'Kelvin', symbol: 'K', rate: 1 },
    ],
  },
  {
    id: 'speed',
    name: 'Speed',
    icon: Gauge,
    units: [
      { id: 'ms', name: 'Meter/second', symbol: 'm/s', rate: 1 },
      { id: 'kmh', name: 'Kilometer/hour', symbol: 'km/h', rate: 0.277778 },
      { id: 'mph', name: 'Mile/hour', symbol: 'mph', rate: 0.44704 },
      { id: 'kn', name: 'Knot', symbol: 'kn', rate: 0.514444 },
    ],
  },
  {
    id: 'data',
    name: 'Data',
    icon: HardDrive,
    units: [
      { id: 'b', name: 'Byte', symbol: 'B', rate: 1 },
      { id: 'kb', name: 'Kilobyte', symbol: 'KB', rate: 1024 },
      { id: 'mb', name: 'Megabyte', symbol: 'MB', rate: 1048576 },
      { id: 'gb', name: 'Gigabyte', symbol: 'GB', rate: 1073741824 },
      { id: 'tb', name: 'Terabyte', symbol: 'TB', rate: 1099511627776 },
    ],
  },
];

const currencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$', rate: 1 },
  { code: 'EUR', name: 'Euro', symbol: '€', rate: 1.08 },
  { code: 'GBP', name: 'British Pound', symbol: '£', rate: 1.26 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', rate: 0.0067 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', rate: 0.012 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', rate: 0.14 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', rate: 0.65 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', rate: 0.74 },
];

export default function Converters() {
  const [activeTab, setActiveTab] = useState<'units' | 'currency' | 'time'>('units');
  const [selectedCategory, setSelectedCategory] = useState(categories[0]);
  const [fromUnit, setFromUnit] = useState(selectedCategory.units[0].id);
  const [toUnit, setToUnit] = useState(selectedCategory.units[1].id);
  const [inputValue, setInputValue] = useState('1');
  const [result, setResult] = useState('');
  
  // Currency states
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [currencyValue, setCurrencyValue] = useState('1');
  const [currencyResult, setCurrencyResult] = useState('');
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    convertUnits();
  }, [inputValue, fromUnit, toUnit, selectedCategory]);

  useEffect(() => {
    convertCurrency();
  }, [currencyValue, fromCurrency, toCurrency]);

  const convertUnits = () => {
    const value = parseFloat(inputValue);
    if (isNaN(value)) {
      setResult('');
      return;
    }

    const from = selectedCategory.units.find(u => u.id === fromUnit);
    const to = selectedCategory.units.find(u => u.id === toUnit);
    
    if (!from || !to) return;

    let converted: number;
    
    if (selectedCategory.id === 'temperature') {
      // Temperature conversion
      let celsius: number;
      
      // Convert to Celsius first
      switch (from.id) {
        case 'c': celsius = value; break;
        case 'f': celsius = (value - 32) * 5/9; break;
        case 'k': celsius = value - 273.15; break;
        default: celsius = value;
      }
      
      // Convert from Celsius to target
      switch (to.id) {
        case 'c': converted = celsius; break;
        case 'f': converted = (celsius * 9/5) + 32; break;
        case 'k': converted = celsius + 273.15; break;
        default: converted = celsius;
      }
    } else {
      // Standard unit conversion via base unit
      const baseValue = value * from.rate;
      converted = baseValue / to.rate;
    }
    
    setResult(converted.toLocaleString('en-US', { maximumFractionDigits: 6 }));
  };

  const convertCurrency = () => {
    const value = parseFloat(currencyValue);
    if (isNaN(value)) {
      setCurrencyResult('');
      return;
    }

    const from = currencies.find(c => c.code === fromCurrency);
    const to = currencies.find(c => c.code === toCurrency);
    
    if (!from || !to) return;

    // Convert through USD base
    const usdValue = value * from.rate;
    const converted = usdValue / to.rate;
    
    setCurrencyResult(converted.toLocaleString('en-US', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    }));
  };

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const refreshRates = () => {
    setLastUpdated(new Date());
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <ArrowRightLeft className="w-6 h-6 text-primary" />
          Converters
        </h2>
        <p className="text-muted-foreground text-sm">Unit and currency conversion</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'units' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('units')}
          className="flex-1"
        >
          <Ruler className="w-4 h-4 mr-2" />
          Units
        </Button>
        <Button
          variant={activeTab === 'currency' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('currency')}
          className="flex-1"
        >
          <Coins className="w-4 h-4 mr-2" />
          Currency
        </Button>
        <Button
          variant={activeTab === 'time' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('time')}
          className="flex-1"
        >
          <Clock className="w-4 h-4 mr-2" />
          Time
        </Button>
      </div>

      {/* Unit Converter */}
      {activeTab === 'units' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Category Selection */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat);
                  setFromUnit(cat.units[0].id);
                  setToUnit(cat.units[1].id);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 p-3 rounded-xl transition-colors",
                  selectedCategory.id === cat.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary hover:bg-secondary/80"
                )}
              >
                <cat.icon className="w-5 h-5" />
                <span className="text-xs font-medium">{cat.name}</span>
              </button>
            ))}
          </div>

          {/* Conversion Card */}
          <div className="bg-card rounded-2xl p-6 space-y-4">
            {/* From */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">From</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 h-12 rounded-xl bg-secondary px-4 text-lg font-semibold"
                  placeholder="Enter value"
                />
                <select
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value)}
                  className="h-12 rounded-xl bg-secondary px-4 font-medium min-w-[120px]"
                >
                  {selectedCategory.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <Button variant="ghost" size="icon" onClick={swapUnits}>
                <ArrowUpDown className="w-5 h-5" />
              </Button>
            </div>

            {/* To */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">To</label>
              <div className="flex gap-2">
                <div className="flex-1 h-12 rounded-xl bg-secondary px-4 flex items-center text-lg font-semibold text-primary">
                  {result || '---'}
                </div>
                <select
                  value={toUnit}
                  onChange={(e) => setToUnit(e.target.value)}
                  className="h-12 rounded-xl bg-secondary px-4 font-medium min-w-[120px]"
                >
                  {selectedCategory.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Result display */}
            {result && (
              <div className="text-center pt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  {inputValue} {selectedCategory.units.find(u => u.id === fromUnit)?.symbol} =
                </p>
                <p className="text-3xl font-bold mt-1">
                  {result} {selectedCategory.units.find(u => u.id === toUnit)?.symbol}
                </p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Currency Converter */}
      {activeTab === 'currency' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-card rounded-2xl p-6 space-y-4">
            {/* From */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Amount</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={currencyValue}
                  onChange={(e) => setCurrencyValue(e.target.value)}
                  className="flex-1 h-12 rounded-xl bg-secondary px-4 text-lg font-semibold"
                  placeholder="Enter amount"
                />
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className="h-12 rounded-xl bg-secondary px-4 font-medium min-w-[100px]"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-muted-foreground">
                {currencies.find(c => c.code === fromCurrency)?.name}
              </p>
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <Button variant="ghost" size="icon" onClick={swapCurrencies}>
                <ArrowUpDown className="w-5 h-5" />
              </Button>
            </div>

            {/* To */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Converted</label>
              <div className="flex gap-2">
                <div className="flex-1 h-12 rounded-xl bg-secondary px-4 flex items-center text-lg font-semibold text-primary">
                  {currencyResult ? 
                    `${currencies.find(c => c.code === toCurrency)?.symbol}${currencyResult}` : 
                    '---'
                  }
                </div>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className="h-12 rounded-xl bg-secondary px-4 font-medium min-w-[100px]"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-muted-foreground">
                {currencies.find(c => c.code === toCurrency)?.name}
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </p>
              <Button variant="ghost" size="sm" onClick={refreshRates}>
                <RefreshCcw className="w-4 h-4 mr-1" />
                Refresh
              </Button>
            </div>
          </div>

          {/* Quick Reference */}
          <div className="bg-muted/50 rounded-2xl p-4">
            <h3 className="font-semibold mb-3">Common Conversions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {currencies.slice(0, 4).map((c) => (
                <div key={c.code} className="bg-card rounded-lg p-3 text-center">
                  <p className="text-lg font-bold">{c.symbol}1</p>
                  <p className="text-xs text-muted-foreground">= ${c.rate.toFixed(2)} USD</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Time Converter */}
      {activeTab === 'time' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <Clock className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground">Time converter coming soon</p>
          <p className="text-sm text-muted-foreground/60 mt-1">
            Time zone conversions and date calculations
          </p>
        </motion.div>
      )}
    </div>
  );
}
