import { useState } from 'react';
import { 
  Grid3x3, 
  Plus, 
  Minus, 
  X,
  RotateCcw,
  ArrowRight,
  Calculator
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

type Matrix = number[][];

export default function Matrices() {
  const [matrixA, setMatrixA] = useState<Matrix>([[1, 0], [0, 1]]);
  const [matrixB, setMatrixB] = useState<Matrix>([[1, 0], [0, 1]]);
  const [result, setResult] = useState<Matrix | null>(null);
  const [scalar, setScalar] = useState<number>(1);
  const [activeMatrix, setActiveMatrix] = useState<'A' | 'B'>('A');
  const [rows, setRows] = useState<number>(2);
  const [cols, setCols] = useState<number>(2);

  const createEmptyMatrix = (r: number, c: number): Matrix => {
    return Array(r).fill(0).map(() => Array(c).fill(0));
  };

  const createIdentityMatrix = (size: number): Matrix => {
    return Array(size).fill(0).map((_, i) => 
      Array(size).fill(0).map((_, j) => i === j ? 1 : 0)
    );
  };

  const updateMatrixSize = () => {
    setMatrixA(createEmptyMatrix(rows, cols));
    setMatrixB(createEmptyMatrix(rows, cols));
    setResult(null);
  };

  const updateCell = (matrix: 'A' | 'B', row: number, col: number, value: string) => {
    const numValue = parseFloat(value) || 0;
    if (matrix === 'A') {
      const newMatrix = [...matrixA];
      newMatrix[row][col] = numValue;
      setMatrixA(newMatrix);
    } else {
      const newMatrix = [...matrixB];
      newMatrix[row][col] = numValue;
      setMatrixB(newMatrix);
    }
  };

  const addMatrices = () => {
    if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
      toast.error('Matrices must have same dimensions for addition');
      return;
    }
    const res = matrixA.map((row, i) => 
      row.map((val, j) => val + matrixB[i][j])
    );
    setResult(res);
    toast.success('Matrices added');
  };

  const subtractMatrices = () => {
    if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
      toast.error('Matrices must have same dimensions for subtraction');
      return;
    }
    const res = matrixA.map((row, i) => 
      row.map((val, j) => val - matrixB[i][j])
    );
    setResult(res);
    toast.success('Matrices subtracted');
  };

  const multiplyMatrices = () => {
    if (matrixA[0].length !== matrixB.length) {
      toast.error('Matrix A columns must equal Matrix B rows for multiplication');
      return;
    }
    const res: Matrix = Array(matrixA.length).fill(0).map(() => Array(matrixB[0].length).fill(0));
    for (let i = 0; i < matrixA.length; i++) {
      for (let j = 0; j < matrixB[0].length; j++) {
        for (let k = 0; k < matrixA[0].length; k++) {
          res[i][j] += matrixA[i][k] * matrixB[k][j];
        }
      }
    }
    setResult(res);
    toast.success('Matrices multiplied');
  };

  const scalarMultiply = () => {
    const res = matrixA.map(row => row.map(val => val * scalar));
    setResult(res);
    toast.success(`Matrix A multiplied by ${scalar}`);
  };

  const transpose = (which: 'A' | 'B') => {
    const matrix = which === 'A' ? matrixA : matrixB;
    const res: Matrix = Array(matrix[0].length).fill(0).map(() => Array(matrix.length).fill(0));
    for (let i = 0; i < matrix.length; i++) {
      for (let j = 0; j < matrix[0].length; j++) {
        res[j][i] = matrix[i][j];
      }
    }
    setResult(res);
    toast.success(`Matrix ${which} transposed`);
  };

  const determinant2x2 = (matrix: Matrix): number => {
    if (matrix.length !== 2 || matrix[0].length !== 2) {
      toast.error('Determinant calculation only supported for 2x2 matrices');
      return 0;
    }
    return matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
  };

  const determinant3x3 = (matrix: Matrix): number => {
    if (matrix.length !== 3 || matrix[0].length !== 3) {
      toast.error('3x3 determinant calculation requires 3x3 matrix');
      return 0;
    }
    const a = matrix[0][0], b = matrix[0][1], c = matrix[0][2];
    const d = matrix[1][0], e = matrix[1][1], f = matrix[1][2];
    const g = matrix[2][0], h = matrix[2][1], i = matrix[2][2];
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  };

  const calculateDeterminant = (which: 'A' | 'B') => {
    const matrix = which === 'A' ? matrixA : matrixB;
    let det: number;
    if (matrix.length === 2 && matrix[0].length === 2) {
      det = determinant2x2(matrix);
    } else if (matrix.length === 3 && matrix[0].length === 3) {
      det = determinant3x3(matrix);
    } else {
      toast.error('Determinant only supported for 2x2 and 3x3 matrices');
      return;
    }
    toast.success(`det(Matrix ${which}) = ${det.toFixed(4)}`);
  };

  const inverse2x2 = (matrix: Matrix): Matrix | null => {
    const det = determinant2x2(matrix);
    if (det === 0) {
      toast.error('Matrix is singular (determinant = 0), no inverse exists');
      return null;
    }
    return [
      [matrix[1][1] / det, -matrix[0][1] / det],
      [-matrix[1][0] / det, matrix[0][0] / det]
    ];
  };

  const calculateInverse = (which: 'A' | 'B') => {
    const matrix = which === 'A' ? matrixA : matrixB;
    if (matrix.length !== 2 || matrix[0].length !== 2) {
      toast.error('Inverse only supported for 2x2 matrices currently');
      return;
    }
    const inv = inverse2x2(matrix);
    if (inv) {
      setResult(inv);
      toast.success(`Inverse of Matrix ${which} calculated`);
    }
  };

  const renderMatrix = (matrix: Matrix, label: string, isActive: boolean) => (
    <div className={`p-4 rounded-xl border-2 ${isActive ? 'border-primary bg-primary/5' : 'border-transparent bg-card'}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="font-bold text-lg">Matrix {label}</span>
        <span className="text-xs text-muted-foreground">{matrix.length}×{matrix[0].length}</span>
      </div>
      <div className="space-y-2">
        {matrix.map((row, i) => (
          <div key={i} className="flex gap-2">
            {row.map((val, j) => (
              <input
                key={j}
                type="number"
                value={val}
                onChange={(e) => updateCell(label as 'A' | 'B', i, j, e.target.value)}
                onFocus={() => setActiveMatrix(label as 'A' | 'B')}
                className="w-16 h-10 text-center rounded-lg bg-secondary border-0 text-sm"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Grid3x3 className="w-6 h-6 text-primary" />
          Matrix Operations
        </h2>
        <p className="text-muted-foreground text-sm">Matrix arithmetic, determinants, and inverses</p>
      </div>

      {/* Matrix Size Control */}
      <div className="flex items-center gap-4 mb-6 p-4 bg-card rounded-xl">
        <span className="text-sm font-medium">Size:</span>
        <select 
          value={`${rows}x${cols}`}
          onChange={(e) => {
            const [r, c] = e.target.value.split('x').map(Number);
            setRows(r);
            setCols(c);
          }}
          className="h-10 px-3 rounded-lg bg-secondary border-0"
        >
          <option value="2x2">2×2</option>
          <option value="2x3">2×3</option>
          <option value="3x2">3×2</option>
          <option value="3x3">3×3</option>
        </select>
        <Button variant="outline" size="sm" onClick={updateMatrixSize}>
          <RotateCcw className="w-4 h-4 mr-1" />
          Reset
        </Button>
        <Button variant="outline" size="sm" onClick={() => setMatrixA(createIdentityMatrix(rows))}>
          Set A to I
        </Button>
        <Button variant="outline" size="sm" onClick={() => setMatrixB(createIdentityMatrix(rows))}>
          Set B to I
        </Button>
      </div>

      {/* Matrices */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {renderMatrix(matrixA, 'A', activeMatrix === 'A')}
        {renderMatrix(matrixB, 'B', activeMatrix === 'B')}
        <div className="p-4 rounded-xl bg-card">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-lg">Result</span>
            {result && <span className="text-xs text-muted-foreground">{result.length}×{result[0].length}</span>}
          </div>
          {result ? (
            <div className="space-y-2">
              {result.map((row, i) => (
                <div key={i} className="flex gap-2">
                  {row.map((val, j) => (
                    <div key={j} className="w-16 h-10 flex items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold">
                      {val.toFixed(2).replace(/\.?0+$/, '')}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="h-24 flex items-center justify-center text-muted-foreground text-sm">
              Result will appear here
            </div>
          )}
        </div>
      </div>

      {/* Operations */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        <Button variant="outline" onClick={addMatrices} className="h-12">
          <Plus className="w-4 h-4 mr-1" />
          A + B
        </Button>
        <Button variant="outline" onClick={subtractMatrices} className="h-12">
          <Minus className="w-4 h-4 mr-1" />
          A - B
        </Button>
        <Button variant="outline" onClick={multiplyMatrices} className="h-12">
          <X className="w-4 h-4 mr-1" />
          A × B
        </Button>
        <Button variant="outline" onClick={() => transpose('A')} className="h-12">
          <ArrowRight className="w-4 h-4 mr-1 rotate-90" />
          Aᵀ
        </Button>
      </div>

      {/* Scalar & Determinant */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="flex items-center gap-2 p-4 bg-card rounded-xl">
          <span className="text-sm">Scalar:</span>
          <input
            type="number"
            value={scalar}
            onChange={(e) => setScalar(parseFloat(e.target.value) || 0)}
            className="w-20 h-10 px-3 rounded-lg bg-secondary border-0"
          />
          <Button variant="outline" size="sm" onClick={scalarMultiply}>
            <Calculator className="w-4 h-4 mr-1" />
            × A
          </Button>
        </div>
        <div className="flex items-center gap-2 p-4 bg-card rounded-xl">
          <span className="text-sm">Determinant:</span>
          <Button variant="outline" size="sm" onClick={() => calculateDeterminant('A')}>
            det(A)
          </Button>
          <Button variant="outline" size="sm" onClick={() => calculateDeterminant('B')}>
            det(B)
          </Button>
          <Button variant="outline" size="sm" onClick={() => calculateInverse('A')}>
            A⁻¹
          </Button>
        </div>
      </div>

      {/* Reference */}
      <div className="mt-auto p-4 bg-muted/50 rounded-xl">
        <h4 className="font-medium text-sm mb-2">Supported Operations:</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-muted-foreground">
          <div>• Addition/Subtraction</div>
          <div>• Matrix Multiplication</div>
          <div>• Scalar Multiplication</div>
          <div>• Transpose</div>
          <div>• Determinant (2×2, 3×3)</div>
          <div>• Inverse (2×2 only)</div>
        </div>
      </div>
    </div>
  );
}
