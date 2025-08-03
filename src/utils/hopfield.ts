import type { Grid, WeightMatrix } from '../types';
import { GRID_SIZE } from '../constants/predefinedPatterns';

export const calculateEnergy = (state: Grid, weightMatrix: WeightMatrix): number => {
  if (!weightMatrix || !state || state.length === 0) return 0;
  
  let energy = 0;
  for (let i = 0; i < state.length; i++) {
    for (let j = 0; j < state.length; j++) {
      if (weightMatrix[i] && weightMatrix[i][j] !== undefined) {
        energy -= 0.5 * weightMatrix[i][j] * state[i] * state[j];
      }
    }
  }
  return isNaN(energy) ? 0 : energy;
};

export const calculateErrorRate = (currentGrid: Grid, targetPattern: Grid): { errorRate: number; errorCellsSet: Set<number> } => {
  if (!targetPattern || !currentGrid || currentGrid.length === 0 || targetPattern.length === 0) {
    return { errorRate: 0, errorCellsSet: new Set() };
  }
  
  if (currentGrid.length !== 256 || targetPattern.length !== 256) {
    return { errorRate: 0, errorCellsSet: new Set() };
  }
  
  let errors = 0;
  const errorCellsSet = new Set<number>();
  
  for (let i = 0; i < 256; i++) {
    if (currentGrid[i] !== targetPattern[i]) {
      errors++;
      errorCellsSet.add(i);
    }
  }
  
  const errorRate = (errors / 256) * 100;
  return { 
    errorRate: isNaN(errorRate) ? 0 : errorRate, 
    errorCellsSet 
  };
};

export const trainHopfieldNetwork = (patterns: Grid[]): WeightMatrix => {
  const n = GRID_SIZE * GRID_SIZE;
  const weights: number[][] = Array(n).fill(null).map(() => Array(n).fill(0));
  
  // Hebb's rule
  for (const pattern of patterns) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          weights[i][j] += pattern[i] * pattern[j];
        }
      }
    }
  }
  
  // Normalize weights
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      weights[i][j] /= patterns.length;
    }
  }
  
  return weights;
};

export const addNoiseToPattern = (grid: Grid, noiseLevel: number): Grid => {
  return grid.map(cell => 
    Math.random() < noiseLevel ? (-cell as 1 | -1) : cell
  );
};

export const hopfieldStep = (
  grid: Grid, 
  weights: WeightMatrix
): { newGrid: Grid; changedCells: Set<number>; hasChanges: boolean } => {
  if (!weights) return { newGrid: grid, changedCells: new Set(), hasChanges: false };
  
  const newGrid = [...grid] as Grid;
  const changed = new Set<number>();
  let hasChanges = false;
  
  const updates: (1 | -1)[] = [];
  for (let i = 0; i < newGrid.length; i++) {
    let activation = 0;
    for (let j = 0; j < newGrid.length; j++) {
      if (weights[i] && weights[i][j] !== undefined) {
        activation += weights[i][j] * grid[j];
      }
    }
    
    if (isNaN(activation)) activation = 0;
    const newValue: 1 | -1 = activation >= 0 ? 1 : -1;
    
    if (newValue !== grid[i]) {
      changed.add(i);
      hasChanges = true;
    }
    updates[i] = newValue;
  }
  
  for (let i = 0; i < newGrid.length; i++) {
    newGrid[i] = updates[i];
  }
  
  return { newGrid, changedCells: changed, hasChanges };
};