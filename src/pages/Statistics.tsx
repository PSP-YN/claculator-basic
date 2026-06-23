import { useState } from 'react';
import { 
  BarChart3, 
  Plus,
  Trash2,
  Calculator,
  RotateCcw,
  TrendingUp,
  Sigma,
  Target
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Statistics() {
  const [data, setData] = useState<number[]>([12, 15, 18, 21, 24, 27, 30]);
  const [newValue, setNewValue] = useState<string>('');
  const [results, setResults] = useState<{
    n: number;
    sum: number;
    mean: number;
    median: number;
    mode: number[];
    stdDev: number;
    variance: number;
    min: number;
    max: number;
    range: number;
  } | null>(null);

  const addValue = () => {
    const val = parseFloat(newValue);
    if (isNaN(val)) {
      toast.error('Please enter a valid number');
      return;
    }
    setData([...data, val]);
    setNewValue('');
    setResults(null);
    toast.success('Value added');
  };

  const removeValue = (index: number) => {
    setData(data.filter((_, i) => i !== index));
    setResults(null);
  };

  const clearAll = () => {
    setData([]);
    setResults(null);
    toast.success('All data cleared');
  };

  const calculateStatistics = () => {
    if (data.length === 0) {
      toast.error('Please add some data first');
      return;
    }

    const n = data.length;
    const sum = data.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    
    // Sort for median, min, max
    const sorted = [...data].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[n - 1];
    
    // Median
    let median: number;
    if (n % 2 === 0) {
      median = (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    } else {
      median = sorted[Math.floor(n / 2)];
    }
    
    // Mode
    const frequency: Record<number, number> = {};
    data.forEach(val => {
      frequency[val] = (frequency[val] || 0) + 1;
    });
    const maxFreq = Math.max(...Object.values(frequency));
    const mode = maxFreq === 1 ? [] : 
      Object.entries(frequency)
        .filter(([_, freq]) => freq === maxFreq)
        .map(([val, _]) => parseFloat(val));
    
    // Variance and Standard Deviation
    const squaredDiffs = data.map(val => Math.pow(val - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / n;
    const stdDev = Math.sqrt(variance);

    setResults({
      n,
      sum,
      mean,
      median,
      mode,
      stdDev,
      variance,
      min,
      max,
      range: max - min
    });
    
    toast.success('Statistics calculated');
  };

  const chartData = data.map((val, i) => ({ index: i + 1, value: val }));

  return (
    <div className="h-full flex flex-col max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          Statistics Calculator
        </h2>
        <p className="text-muted-foreground text-sm">Single variable statistical analysis</p>
      </div>

      {/* Data Input */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-4">
            <input
              type="number"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addValue()}
              placeholder="Enter value..."
              className="flex-1 h-10 px-3 rounded-lg bg-secondary border-0"
            />
            <Button onClick={addValue} size="icon" className="h-10 w-10">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="max-h-48 overflow-y-auto space-y-1">
            {data.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-4">
                No data yet. Add values above.
              </div>
            ) : (
              data.map((val, i) => (
                <div key={i} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                  <span className="font-mono">x<sub>{i + 1}</sub> = {val}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeValue(i)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))
            )}
          </div>
          
          <div className="flex gap-2 mt-4">
            <Button variant="outline" className="flex-1" onClick={calculateStatistics}>
              <Calculator className="w-4 h-4 mr-1" />
              Calculate
            </Button>
            <Button variant="outline" onClick={clearAll}>
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-card rounded-xl p-4">
          <h4 className="text-sm font-medium mb-2">Data Visualization</h4>
          {data.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="index" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex items-center justify-center text-muted-foreground text-sm">
              Add data to see chart
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs mb-1">
              <Sigma className="w-3 h-3" />
              Count (n)
            </div>
            <div className="text-2xl font-bold">{results.n}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs mb-1">
              <Sigma className="w-3 h-3" />
              Sum (Σx)
            </div>
            <div className="text-2xl font-bold">{results.sum.toFixed(2)}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs mb-1">
              <Target className="w-3 h-3" />
              Mean (x̄)
            </div>
            <div className="text-2xl font-bold">{results.mean.toFixed(4)}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-muted-foreground text-xs mb-1">
              <TrendingUp className="w-3 h-3" />
              Median
            </div>
            <div className="text-2xl font-bold">{results.median.toFixed(4)}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="text-muted-foreground text-xs mb-1">Mode</div>
            <div className="text-xl font-bold">
              {results.mode.length > 0 ? results.mode.join(', ') : 'None'}
            </div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="text-muted-foreground text-xs mb-1">Standard Dev (σ)</div>
            <div className="text-2xl font-bold">{results.stdDev.toFixed(4)}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="text-muted-foreground text-xs mb-1">Variance (σ²)</div>
            <div className="text-2xl font-bold">{results.variance.toFixed(4)}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <div className="text-muted-foreground text-xs mb-1">Range</div>
            <div className="text-2xl font-bold">{results.range.toFixed(2)}</div>
          </div>
        </div>
      )}

      {/* Formulas */}
      <div className="mt-auto p-4 bg-muted/50 rounded-xl">
        <h4 className="font-medium text-sm mb-2">Statistical Formulas:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-muted-foreground">
          <div>• Mean: x̄ = Σx / n</div>
          <div>• Variance: σ² = Σ(x - x̄)² / n</div>
          <div>• Std Dev: σ = √σ²</div>
          <div>• Median: Middle value (or average of two middle)</div>
        </div>
      </div>
    </div>
  );
}
