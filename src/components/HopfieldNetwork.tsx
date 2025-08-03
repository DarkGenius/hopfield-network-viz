import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { Grid as GridType, WeightMatrix, Pattern, Mode } from '../types';
import { GRID_SIZE, predefinedPatterns } from '../constants/predefinedPatterns';
import { 
  calculateEnergy, 
  calculateErrorRate, 
  trainHopfieldNetwork, 
  addNoiseToPattern,
  hopfieldStep 
} from '../utils/hopfield';
import Grid from './Grid';
import ControlPanel from './ControlPanel';
import EnergyGraph from './EnergyGraph';
import StatusInfo from './StatusInfo';
import PatternPreview from './PatternPreview';

const HopfieldNetwork: React.FC = () => {
  const [grid, setGrid] = useState<GridType>(() => Array(GRID_SIZE * GRID_SIZE).fill(-1) as GridType);
  const [weights, setWeights] = useState<WeightMatrix>(null);
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [energy, setEnergy] = useState(0);
  const [energyHistory, setEnergyHistory] = useState<number[]>([]);
  const [isRestoring, setIsRestoring] = useState(false);
  const [iteration, setIteration] = useState(0);
  const [noiseLevel, setNoiseLevel] = useState(0.2);
  const [mode, setMode] = useState<Mode>('draw');
  const [changedCells, setChangedCells] = useState(new Set<number>());
  const [isConverged, setIsConverged] = useState(false);
  const [originalPattern, setOriginalPattern] = useState<GridType | null>(null);
  const [loadedPattern, setLoadedPattern] = useState<GridType | null>(null);
  const [loadedPatternName, setLoadedPatternName] = useState('');
  const [errorRate, setErrorRate] = useState(0);
  const [selectedPatternIndex, setSelectedPatternIndex] = useState(-1);
  const [showPatternSelector, setShowPatternSelector] = useState(false);
  const [errorCells, setErrorCells] = useState(new Set<number>());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadDigitPattern = useCallback((digitIndex: number) => {
    if (digitIndex >= 0 && digitIndex < predefinedPatterns.length) {
      const pattern = predefinedPatterns[digitIndex];
      if (pattern.length === 256) {
        setGrid([...pattern] as GridType);
        setSelectedPatternIndex(-1);
        setShowPatternSelector(false);
        setMode('trained');
        
        setLoadedPattern([...pattern] as GridType);
        setLoadedPatternName(`Цифра ${digitIndex}`);
        setOriginalPattern([...pattern] as GridType);
        
        setErrorRate(0);
        setIteration(0);
        setEnergyHistory([]);
        setChangedCells(new Set());
        setIsConverged(false);
        setErrorCells(new Set());
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        setIsRestoring(false);
        
        if (weights) {
          const currentEnergy = calculateEnergy(pattern, weights);
          setEnergy(currentEnergy);
          setEnergyHistory([currentEnergy]);
        }
      }
    }
  }, [weights]);

  const loadPattern = useCallback((patternIndex: number) => {
    if (!patterns || patterns.length === 0 || patternIndex < 0 || patternIndex >= patterns.length) return;
    
    const patternData = patterns[patternIndex];
    const pattern = patternData.pattern;
    const patternName = patternData.name || `Паттерн ${patternIndex + 1}`;
    
    setGrid([...pattern] as GridType);
    setSelectedPatternIndex(patternIndex);
    setShowPatternSelector(false);
    setMode('trained');
    
    setLoadedPattern([...pattern] as GridType);
    setLoadedPatternName(patternName);
    setOriginalPattern([...pattern] as GridType);
    
    setErrorRate(0);
    setIteration(0);
    setEnergyHistory([]);
    setChangedCells(new Set());
    setIsConverged(false);
    setErrorCells(new Set());
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsRestoring(false);
    
    if (weights) {
      const currentEnergy = calculateEnergy(pattern, weights);
      setEnergy(currentEnergy);
      setEnergyHistory([currentEnergy]);
    }
  }, [patterns, weights]);

  const trainNetwork = useCallback(() => {
    if (!patterns || patterns.length === 0) return;
    
    const patternArrays = patterns.map(p => p.pattern);
    const newWeights = trainHopfieldNetwork(patternArrays);
    
    setWeights(newWeights);
    const currentEnergy = calculateEnergy(grid, newWeights);
    setEnergy(currentEnergy);
    setMode('trained');
  }, [patterns, grid]);

  const savePattern = useCallback(() => {
    if (grid.some(cell => cell === 1)) {
      let patternName = null;
      if (loadedPatternName && loadedPatternName.startsWith('Цифра')) {
        if (loadedPattern && grid.length === loadedPattern.length) {
          const isIdentical = grid.every((cell, index) => cell === loadedPattern[index]);
          if (isIdentical) {
            patternName = loadedPatternName;
          }
        }
      }
      
      setPatterns(prev => [...prev, { 
        pattern: [...grid] as GridType, 
        name: patternName 
      }]);
      setSelectedPatternIndex(-1);
      setMode('draw');
    }
  }, [grid, loadedPattern, loadedPatternName]);

  const addNoise = useCallback(() => {
    if (!weights) return;
    
    if (!originalPattern) {
      setOriginalPattern([...grid] as GridType);
    }
    
    const noisyGrid = addNoiseToPattern(grid, noiseLevel);
    
    setGrid(noisyGrid);
    const currentEnergy = calculateEnergy(noisyGrid, weights);
    setEnergy(currentEnergy);
    setEnergyHistory([currentEnergy]);
    setIteration(0);
    setChangedCells(new Set());
    setIsConverged(false);
    
    setMode('trained');
    setIsRestoring(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    const referencePattern = loadedPattern || originalPattern || grid;
    const { errorRate: initialError } = calculateErrorRate(noisyGrid, referencePattern);
    setErrorRate(initialError);
    setErrorCells(new Set());
  }, [grid, weights, noiseLevel, originalPattern, loadedPattern]);

  const restoreStep = useCallback(() => {
    if (!weights || isConverged) return false;
    
    setGrid(prevGrid => {
      if (!prevGrid || prevGrid.length === 0) return prevGrid;
      
      const { newGrid, changedCells: changed, hasChanges } = hopfieldStep(prevGrid, weights);
      
      setChangedCells(changed);
      
      const currentEnergy = calculateEnergy(newGrid, weights);
      setEnergy(currentEnergy);
      setEnergyHistory(prev => [...(prev || []), currentEnergy]);
      setIteration(prev => prev + 1);
      
      const referencePattern = loadedPattern || originalPattern;
      if (referencePattern && referencePattern.length > 0) {
        const { errorRate: currentError, errorCellsSet } = calculateErrorRate(newGrid, referencePattern);
        setErrorRate(currentError);
        
        if (mode === 'restoring') {
          setErrorCells(errorCellsSet);
        } else {
          setErrorCells(new Set());
        }
      }
      
      if (!hasChanges) {
        setIsConverged(true);
        setTimeout(() => {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            setIsRestoring(false);
          }
        }, 100);
      } else {
        setIsConverged(false);
      }
      
      return newGrid;
    });
    
    return true;
  }, [weights, isConverged, originalPattern, loadedPattern, mode]);

  const startAutoRestore = useCallback(() => {
    if (isRestoring) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setIsRestoring(false);
    } else {
      setIsRestoring(true);
      setMode('restoring');
      setIsConverged(false);
      intervalRef.current = setInterval(() => {
        restoreStep();
      }, 500);
    }
  }, [isRestoring, restoreStep]);

  const clearGridWhite = useCallback(() => {
    setGrid(Array(GRID_SIZE * GRID_SIZE).fill(-1) as GridType);
    setSelectedPatternIndex(-1);
    setOriginalPattern(null);
    setErrorRate(0);
    setIteration(0);
    setEnergyHistory([]);
    setChangedCells(new Set());
    setIsConverged(false);
    setMode('draw');
    setLoadedPattern(null);
    setLoadedPatternName('');
    setErrorCells(new Set());
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsRestoring(false);
  }, []);

  const clearGrid = useCallback(() => {
    setGrid(Array(GRID_SIZE * GRID_SIZE).fill(-1) as GridType);
    setEnergy(0);
    setEnergyHistory([]);
    setIteration(0);
    setMode('draw');
    setChangedCells(new Set());
    setIsConverged(false);
    setOriginalPattern(null);
    setErrorRate(0);
    setErrorCells(new Set());
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setIsRestoring(false);
  }, []);

  const resetAll = useCallback(() => {
    clearGrid();
    setWeights(null);
    setPatterns([]);
    setSelectedPatternIndex(-1);
    setShowPatternSelector(false);
    setLoadedPattern(null);
    setLoadedPatternName('');
  }, [clearGrid]);

  const handleCellClick = useCallback((index: number) => {
    if (mode === 'restoring') return;
    
    setGrid(prev => {
      const newGrid = [...prev] as GridType;
      newGrid[index] = (newGrid[index] === 1 ? -1 : 1) as 1 | -1;
      return newGrid;
    });
  }, [mode]);

  const handleMouseDown = useCallback((index: number) => {
    if (mode === 'restoring') return;
    setIsDrawing(true);
    handleCellClick(index);
  }, [mode, handleCellClick]);

  const handleMouseEnter = useCallback((index: number) => {
    if (isDrawing && mode !== 'restoring') {
      handleCellClick(index);
    }
  }, [isDrawing, mode, handleCellClick]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const renderPatternPreview = useCallback((pattern: GridType, size = 32) => {
    return <PatternPreview pattern={pattern} size={size} />;
  }, []);

  useEffect(() => {
    if (mode === 'restoring') {
      const referencePattern = loadedPattern || originalPattern;
      if (referencePattern && referencePattern.length > 0) {
        const { errorRate: currentError, errorCellsSet } = calculateErrorRate(grid, referencePattern);
        setErrorRate(currentError);
        setErrorCells(errorCellsSet);
      }
    } else {
      setErrorCells(new Set());
    }
  }, [grid, mode, loadedPattern, originalPattern]);

  useEffect(() => {
    if (changedCells.size > 0) {
      const timeout = setTimeout(() => {
        setChangedCells(new Set());
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [changedCells]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showPatternSelector && !target.closest('.pattern-selector')) {
        setShowPatternSelector(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPatternSelector]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white">
      <h1 className="text-3xl font-bold text-center mb-8">
        Интерактивная сеть Хопфилда
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Grid
            grid={grid}
            changedCells={changedCells}
            errorCells={errorCells}
            mode={mode}
            isConverged={isConverged}
            isRestoring={isRestoring}
            onCellClick={handleCellClick}
            onMouseDown={handleMouseDown}
            onMouseEnter={handleMouseEnter}
            onMouseUp={handleMouseUp}
          />
          
          <EnergyGraph
            energyHistory={energyHistory}
            energy={energy}
            iteration={iteration}
          />
        </div>
        
        <div className="space-y-4">
          <ControlPanel
            patterns={patterns}
            weights={weights}
            grid={grid}
            mode={mode}
            noiseLevel={noiseLevel}
            isRestoring={isRestoring}
            isConverged={isConverged}
            selectedPatternIndex={selectedPatternIndex}
            showPatternSelector={showPatternSelector}
            onSavePattern={savePattern}
            onClearGrid={clearGridWhite}
            onLoadPattern={loadPattern}
            onLoadDigitPattern={loadDigitPattern}
            onTrainNetwork={trainNetwork}
            onAddNoise={addNoise}
            onRestoreStep={restoreStep}
            onStartAutoRestore={startAutoRestore}
            onNoiseLevelChange={setNoiseLevel}
            onResetAll={resetAll}
            onTogglePatternSelector={() => setShowPatternSelector(!showPatternSelector)}
            renderPatternPreview={renderPatternPreview}
          />
          
          <StatusInfo
            patterns={patterns}
            weights={weights}
            loadedPattern={loadedPattern}
            loadedPatternName={loadedPatternName}
            iteration={iteration}
            energy={energy}
            errorRate={errorRate}
            errorCells={errorCells}
            mode={mode}
            isConverged={isConverged}
            changedCells={changedCells}
            originalPattern={originalPattern}
            renderPatternPreview={renderPatternPreview}
          />
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold mb-2">Как использовать</h3>
            <ol className="text-xs space-y-1 list-decimal list-inside">
              <li>Загрузите цифру или нарисуйте свой паттерн</li>
              <li>Сохраните созданные паттерны</li>
              <li>Обучите сеть на паттернах</li>
              <li>Загрузите любой паттерн</li>
              <li>Добавьте шум</li>
              <li>Запустите восстановление</li>
            </ol>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg border-l-4 border-yellow-400">
            <h3 className="text-sm font-semibold mb-2">💡 Ёмкость сети Хопфилда</h3>
            <div className="text-xs space-y-1">
              <div>Сеть размерности N может эффективно запомнить около M ≈ 0.138 × N паттернов</div>
              <div className="font-semibold text-blue-600">
                Для нашей сети 16×16 (N = 256): M ≈ {Math.round(0.138 * 256)} паттернов
              </div>
              <div className="text-gray-600 text-xs mt-1">
                При превышении этого лимита качество восстановления ухудшается
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HopfieldNetwork;