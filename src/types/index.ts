export type Cell = 1 | -1;
export type Grid = Cell[];
export type WeightMatrix = number[][] | null;

export interface Pattern {
  pattern: Grid;
  name: string | null;
}

export type Mode = 'draw' | 'trained' | 'restoring';

export interface HopfieldState {
  grid: Grid;
  weights: WeightMatrix;
  patterns: Pattern[];
  isDrawing: boolean;
  energy: number;
  energyHistory: number[];
  isRestoring: boolean;
  iteration: number;
  noiseLevel: number;
  mode: Mode;
  changedCells: Set<number>;
  isConverged: boolean;
  originalPattern: Grid | null;
  loadedPattern: Grid | null;
  loadedPatternName: string;
  errorRate: number;
  selectedPatternIndex: number;
  showPatternSelector: boolean;
  errorCells: Set<number>;
}

export interface GridProps {
  grid: Grid;
  changedCells: Set<number>;
  errorCells: Set<number>;
  mode: Mode;
  isConverged: boolean;
  isRestoring: boolean;
  onCellClick: (index: number) => void;
  onMouseDown: (index: number) => void;
  onMouseEnter: (index: number) => void;
  onMouseUp: () => void;
}

export interface ControlPanelProps {
  patterns: Pattern[];
  weights: WeightMatrix;
  grid: Grid;
  mode: Mode;
  noiseLevel: number;
  isRestoring: boolean;
  isConverged: boolean;
  selectedPatternIndex: number;
  showPatternSelector: boolean;
  onSavePattern: () => void;
  onClearGrid: () => void;
  onLoadPattern: (index: number) => void;
  onLoadDigitPattern: (digit: number) => void;
  onTrainNetwork: () => void;
  onAddNoise: () => void;
  onRestoreStep: () => void;
  onStartAutoRestore: () => void;
  onNoiseLevelChange: (level: number) => void;
  onResetAll: () => void;
  onTogglePatternSelector: () => void;
  renderPatternPreview: (pattern: Grid, size?: number) => React.JSX.Element;
}

export interface EnergyGraphProps {
  energyHistory: number[];
  energy: number;
  iteration: number;
}

export interface StatusInfoProps {
  patterns: Pattern[];
  weights: WeightMatrix;
  loadedPattern: Grid | null;
  loadedPatternName: string;
  iteration: number;
  energy: number;
  errorRate: number;
  errorCells: Set<number>;
  mode: Mode;
  isConverged: boolean;
  changedCells: Set<number>;
  originalPattern: Grid | null;
  renderPatternPreview: (pattern: Grid, size?: number) => React.JSX.Element;
}