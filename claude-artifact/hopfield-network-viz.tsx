import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Save, Shuffle, StepForward } from 'lucide-react';

const HopfieldNetwork = () => {
  const GRID_SIZE = 16;
  const [grid, setGrid] = useState(() => Array(GRID_SIZE * GRID_SIZE).fill(-1));
  const [weights, setWeights] = useState(null);
  const [patterns, setPatterns] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [energy, setEnergy] = useState(0);
  const [energyHistory, setEnergyHistory] = useState([]);
  const [isRestoring, setIsRestoring] = useState(false);
  const [iteration, setIteration] = useState(0);
  const [noiseLevel, setNoiseLevel] = useState(0.2);
  const [mode, setMode] = useState('draw');
  const [changedCells, setChangedCells] = useState(new Set());
  const [isConverged, setIsConverged] = useState(false);
  const [originalPattern, setOriginalPattern] = useState(null);
  const [loadedPattern, setLoadedPattern] = useState(null); // Паттерн, который был загружен для тестирования
  const [loadedPatternName, setLoadedPatternName] = useState(''); // Название загруженного паттерна
  const [errorRate, setErrorRate] = useState(0);
  const [selectedPatternIndex, setSelectedPatternIndex] = useState(-1);
  const [showPatternSelector, setShowPatternSelector] = useState(false);
  const [errorCells, setErrorCells] = useState(new Set());
  const intervalRef = useRef(null);

  // Предзаданные паттерны цифр 0-9 (16x16)
  const predefinedPatterns = [
    // Цифра 0
    [-1,-1,-1,-1,-1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,1,1,1,-1,-1,-1,-1,1,1,1,-1,-1,-1,
     -1,-1,1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,
     -1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,
     -1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,
     -1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,
     -1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,
     -1,-1,1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,
     -1,-1,-1,1,1,1,-1,-1,-1,-1,1,1,1,-1,-1,-1,
     -1,-1,-1,-1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,1,1,1,-1,-1,-1,-1,-1],
    // Цифра 1
    [-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1],
    // Цифра 2
    [-1,-1,-1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1],
    // Цифра 3
    [-1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],
    // Цифра 4
    [-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,1,1,1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,1,1,1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,1,1,1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,
     1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1],
    // Цифра 5
    [-1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],
    // Цифра 6
    [-1,-1,-1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     1,1,-1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,
     1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     1,1,1,1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,1,1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,1,1,1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],
    // Цифра 7
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,
     1,1,1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,1,1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],
    // Цифра 8
    [-1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1],
    // Цифра 9
    [-1,-1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     1,1,1,-1,-1,-1,-1,-1,-1,1,1,1,-1,-1,-1,-1,
     -1,1,1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,
     -1,-1,1,1,1,1,1,1,1,1,-1,-1,-1,-1,-1,-1,
     -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1]
  ];

  // Вычисление энергии системы
  const calculateEnergy = useCallback((state, weightMatrix) => {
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
  }, []);

  // Вычисление процента ошибок и выделение ошибочных клеток
  const calculateErrorRate = useCallback((currentGrid, targetPattern) => {
    if (!targetPattern || !currentGrid || currentGrid.length === 0 || targetPattern.length === 0) {
      return { errorRate: 0, errorCellsSet: new Set() };
    }
    
    // Убеждаемся, что оба массива имеют правильную длину
    if (currentGrid.length !== 256 || targetPattern.length !== 256) {
      return { errorRate: 0, errorCellsSet: new Set() };
    }
    
    let errors = 0;
    const errorCellsSet = new Set();
    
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
  }, []);

  // Загрузка предзаданного паттерна цифры
  const loadDigitPattern = useCallback((digitIndex) => {
    if (digitIndex >= 0 && digitIndex < predefinedPatterns.length) {
      const pattern = predefinedPatterns[digitIndex];
      // Убеждаемся, что паттерн имеет правильную длину
      if (pattern.length === 256) {
        setGrid([...pattern]);
        setSelectedPatternIndex(-1);
        setShowPatternSelector(false);
        setMode('trained'); // Переводим в режим тестирования
        
        // Сохраняем загруженный паттерн как эталон
        setLoadedPattern([...pattern]);
        setLoadedPatternName(`Цифра ${digitIndex}`);
        setOriginalPattern([...pattern]); // Для совместимости со старой логикой
        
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
        
        // Вычисляем энергию для загруженного паттерна
        if (weights) {
          const currentEnergy = calculateEnergy(pattern, weights);
          setEnergy(currentEnergy);
          setEnergyHistory([currentEnergy]);
        }
      } else {
        console.error(`Pattern ${digitIndex} has incorrect length: ${pattern.length}, expected 256`);
      }
    }
  }, [predefinedPatterns, weights, calculateEnergy]);

  // Загрузка выбранного паттерна
  const loadPattern = useCallback((patternIndex) => {
    if (!patterns || patterns.length === 0 || patternIndex < 0 || patternIndex >= patterns.length) return;
    
    const patternData = patterns[patternIndex];
    const pattern = patternData.pattern || patternData; // Совместимость со старым форматом
    const patternName = patternData.name || `Паттерн ${patternIndex + 1}`;
    
    setGrid([...pattern]);
    setSelectedPatternIndex(patternIndex);
    setShowPatternSelector(false);
    setMode('trained');
    
    // Сохраняем загруженный паттерн как эталон
    setLoadedPattern([...pattern]);
    setLoadedPatternName(patternName);
    setOriginalPattern([...pattern]);
    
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
    
    // Вычисляем энергию для загруженного паттерна
    if (weights) {
      const currentEnergy = calculateEnergy(pattern, weights);
      setEnergy(currentEnergy);
      setEnergyHistory([currentEnergy]);
    }
  }, [patterns, weights, calculateEnergy]);

  // Обучение сети на сохраненных паттернах
  const trainNetwork = useCallback(() => {
    if (!patterns || patterns.length === 0) return;
    
    const n = GRID_SIZE * GRID_SIZE;
    const newWeights = Array(n).fill(null).map(() => Array(n).fill(0));
    
    // Правило обучения Хебба
    for (const patternData of patterns) {
      const pattern = patternData.pattern || patternData; // Совместимость со старым форматом
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (i !== j) {
            newWeights[i][j] += pattern[i] * pattern[j];
          }
        }
      }
    }
    
    // Нормализация весов
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        newWeights[i][j] /= patterns.length;
      }
    }
    
    setWeights(newWeights);
    const currentEnergy = calculateEnergy(grid, newWeights);
    setEnergy(currentEnergy);
    setMode('trained');
  }, [patterns, grid, calculateEnergy]);

  // Сохранение текущего паттерна
  const savePattern = useCallback(() => {
    if (grid.some(cell => cell === 1)) {
      // Определяем, является ли текущий паттерн предзаданной цифрой
      let patternName = null;
      if (loadedPatternName && loadedPatternName.startsWith('Цифра')) {
        // Проверяем, идентичен ли текущий grid загруженному паттерну
        if (loadedPattern && grid.length === loadedPattern.length) {
          const isIdentical = grid.every((cell, index) => cell === loadedPattern[index]);
          if (isIdentical) {
            patternName = loadedPatternName; // Сохраняем название цифры
          }
        }
      }
      
      setPatterns(prev => [...prev, { 
        pattern: [...grid], 
        name: patternName 
      }]);
      setSelectedPatternIndex(-1);
      setMode('draw');
    }
  }, [grid, loadedPattern, loadedPatternName]);

  // Добавление шума к паттерну
  const addNoise = useCallback(() => {
    if (!weights) return;
    
    // При добавлении шума originalPattern остается тем же (загруженный чистый паттерн)
    // Но если originalPattern пустой, используем текущий grid
    if (!originalPattern) {
      setOriginalPattern([...grid]);
    }
    
    const noisyGrid = grid.map(cell => {
      return Math.random() < noiseLevel ? -cell : cell;
    });
    
    setGrid(noisyGrid);
    const currentEnergy = calculateEnergy(noisyGrid, weights);
    setEnergy(currentEnergy);
    setEnergyHistory([currentEnergy]);
    setIteration(0);
    setChangedCells(new Set());
    setIsConverged(false);
    
    // Переходим в режим "trained" (перед восстановлением) и скрываем ошибки
    setMode('trained');
    setIsRestoring(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Вычисляем ошибки, но НЕ показываем их (скрываем подсветку)
    const referencePattern = loadedPattern || originalPattern || grid;
    const { errorRate: initialError, errorCellsSet } = calculateErrorRate(noisyGrid, referencePattern);
    setErrorRate(initialError);
    setErrorCells(new Set()); // Скрываем подсветку ошибок до начала восстановления
  }, [grid, weights, noiseLevel, calculateEnergy, calculateErrorRate, originalPattern, loadedPattern]);

  // Один шаг восстановления
  const restoreStep = useCallback(() => {
    if (!weights || isConverged) return false;
    
    setGrid(prevGrid => {
      if (!prevGrid || prevGrid.length === 0) return prevGrid;
      
      const newGrid = [...prevGrid];
      const changed = new Set();
      let hasChanges = false;
      
      const updates = [];
      for (let i = 0; i < newGrid.length; i++) {
        let activation = 0;
        for (let j = 0; j < newGrid.length; j++) {
          if (weights[i] && weights[i][j] !== undefined) {
            activation += weights[i][j] * prevGrid[j];
          }
        }
        
        // Проверяем на NaN и используем пороговую функцию
        if (isNaN(activation)) activation = 0;
        const newValue = activation >= 0 ? 1 : -1;
        
        if (newValue !== prevGrid[i]) {
          changed.add(i);
          hasChanges = true;
        }
        updates[i] = newValue;
      }
      
      for (let i = 0; i < newGrid.length; i++) {
        newGrid[i] = updates[i];
      }
      
      setChangedCells(changed);
      
      const currentEnergy = calculateEnergy(newGrid, weights);
      setEnergy(currentEnergy);
      setEnergyHistory(prev => [...(prev || []), currentEnergy]);
      setIteration(prev => prev + 1);
      
      // Вычисляем процент ошибок и выделяем ошибочные клетки
      const referencePattern = loadedPattern || originalPattern;
      if (referencePattern && referencePattern.length > 0) {
        const { errorRate: currentError, errorCellsSet } = calculateErrorRate(newGrid, referencePattern);
        setErrorRate(currentError);
        
        // В режиме восстановления показываем ошибки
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
  }, [weights, calculateEnergy, isConverged, originalPattern, calculateErrorRate, mode]);

  // Автоматическое восстановление
  const startAutoRestore = useCallback(() => {
    if (isRestoring) {
      clearInterval(intervalRef.current);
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

  // Очистка сетки до белого состояния
  const clearGridWhite = useCallback(() => {
    setGrid(Array(GRID_SIZE * GRID_SIZE).fill(-1));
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

  // Очистка
  const clearGrid = useCallback(() => {
    setGrid(Array(GRID_SIZE * GRID_SIZE).fill(-1));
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

  // Сброс всего
  const resetAll = useCallback(() => {
    clearGrid();
    setWeights(null);
    setPatterns([]);
    setSelectedPatternIndex(-1);
    setShowPatternSelector(false);
    setLoadedPattern(null);
    setLoadedPatternName('');
  }, [clearGrid]);

  // Обработка рисования
  const handleCellClick = useCallback((index) => {
    if (mode === 'restoring') return;
    
    setGrid(prev => {
      const newGrid = [...prev];
      newGrid[index] = newGrid[index] === 1 ? -1 : 1;
      return newGrid;
    });
  }, [mode]);

  const handleMouseDown = useCallback((index) => {
    if (mode === 'restoring') return;
    setIsDrawing(true);
    handleCellClick(index);
  }, [mode, handleCellClick]);

  const handleMouseEnter = useCallback((index) => {
    if (isDrawing && mode !== 'restoring') {
      handleCellClick(index);
    }
  }, [isDrawing, mode, handleCellClick]);

  const handleMouseUp = useCallback(() => {
    setIsDrawing(false);
  }, []);

  // Генерация миниатюрного превью паттерна
  const renderPatternPreview = (pattern, size = 32) => {
    const cellSize = size / GRID_SIZE;
    return (
      <svg width={size} height={size} className="border border-gray-300">
        {pattern.map((cell, index) => {
          const row = Math.floor(index / GRID_SIZE);
          const col = index % GRID_SIZE;
          return (
            <rect
              key={index}
              x={col * cellSize}
              y={row * cellSize}
              width={cellSize}
              height={cellSize}
              fill={cell === 1 ? '#000000' : '#ffffff'}
              stroke="#e5e7eb"
              strokeWidth="0.1"
            />
          );
        })}
      </svg>
    );
  };

  // Отслеживание изменений в сетке для обновления ошибок в режиме восстановления
  useEffect(() => {
    // Показываем ошибки ТОЛЬКО в режиме 'restoring'
    if (mode === 'restoring') {
      const referencePattern = loadedPattern || originalPattern;
      if (referencePattern && referencePattern.length > 0) {
        const { errorRate: currentError, errorCellsSet } = calculateErrorRate(grid, referencePattern);
        setErrorRate(currentError);
        setErrorCells(errorCellsSet);
      }
    } else {
      // В любом другом режиме скрываем подсветку ошибок
      setErrorCells(new Set());
    }
  }, [grid, mode, loadedPattern, originalPattern, calculateErrorRate]);

  // Очистка подсветки изменений
  useEffect(() => {
    if (changedCells.size > 0) {
      const timeout = setTimeout(() => {
        setChangedCells(new Set());
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [changedCells]);

  // Обработка кликов вне селектора
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showPatternSelector && !event.target.closest('.pattern-selector')) {
        setShowPatternSelector(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPatternSelector]);

  // Очистка интервала при размонтировании
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const renderEnergyGraph = () => {
    if (!energyHistory || energyHistory.length < 2) return null;
    
    const maxEnergy = Math.max(...energyHistory);
    const minEnergy = Math.min(...energyHistory);
    const range = maxEnergy - minEnergy || 1;
    
    const points = energyHistory.map((energy, index) => {
      const x = (index / (energyHistory.length - 1)) * 300;
      const y = 100 - ((energy - minEnergy) / range) * 80;
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-sm font-semibold mb-2">Энергия системы</h3>
        <svg width="300" height="100" className="border border-gray-300">
          <polyline 
            points={points} 
            fill="none" 
            stroke="#3b82f6" 
            strokeWidth="2"
          />
          <text x="10" y="15" fontSize="10" fill="#666">
            {maxEnergy.toFixed(1)}
          </text>
          <text x="10" y="95" fontSize="10" fill="#666">
            {minEnergy.toFixed(1)}
          </text>
        </svg>
        <div className="text-xs text-gray-600 mt-1">
          Итерация: {iteration}, Текущая энергия: {energy.toFixed(2)}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white">
      <h1 className="text-3xl font-bold text-center mb-8">
        Интерактивная сеть Хопфилда
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Основная сетка */}
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Сетка нейронов (16×16)</h2>
            <div 
              className="inline-grid gap-1 w-fit mx-auto bg-gray-200 p-2 rounded"
              style={{ gridTemplateColumns: 'repeat(16, 1fr)' }}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {grid.map((cell, index) => (
                <div
                  key={index}
                  className={`w-4 h-4 border border-gray-300 cursor-pointer transition-all duration-300 ${
                    cell === 1 ? 'bg-black' : 'bg-white'
                  } ${
                    changedCells.has(index) ? 'ring-2 ring-yellow-400 ring-opacity-70' : ''
                  } ${
                    errorCells && errorCells.has(index) && mode === 'restoring' ? 'ring-2 ring-red-500 ring-opacity-80' : ''
                  } ${mode === 'restoring' ? 'cursor-not-allowed' : 'hover:bg-gray-400'}`}
                  onMouseDown={() => handleMouseDown(index)}
                  onMouseEnter={() => handleMouseEnter(index)}
                />
              ))}
            </div>
            <div className="text-xs text-gray-600 mt-2 text-center">
              {mode === 'draw' && 'Черные клетки = +1, белые клетки = -1. Кликайте для переключения'}
              {mode === 'trained' && weights && 'Сеть обучена. Добавьте шум или запустите восстановление'}
              {mode === 'trained' && !weights && 'Сначала сохраните паттерны и обучите сеть'}
              {mode === 'restoring' && (
                <div className="space-y-1">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                    <span>Идет процесс восстановления...</span>
                  </div>
                  {isConverged && (
                    <div className="text-green-600 font-semibold">
                      ✓ Сеть сошлась! Восстановление завершено
                    </div>
                  )}
                  {changedCells.size > 0 && (
                    <div className="text-orange-600">
                      Изменилось нейронов: {changedCells.size}
                    </div>
                  )}
                  {originalPattern && errorCells && errorCells.size > 0 && (
                    <div className="text-red-600">
                      Красные обводки = ошибки относительно исходного паттерна
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* График энергии */}
          {renderEnergyGraph()}
        </div>
        
        {/* Панель управления */}
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="text-lg font-semibold mb-4">Управление</h2>
            
            <div className="space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={savePattern}
                  disabled={!grid.some(cell => cell === 1)}
                  className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                >
                  <Save size={16} />
                  Сохранить
                </button>
                <button
                  onClick={clearGridWhite}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                >
                  <RotateCcw size={16} />
                  Очистить
                </button>
                <div className="relative">
                  <button
                    onClick={() => setShowPatternSelector(!showPatternSelector)}
                    disabled={patterns.length === 0}
                    className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                  >
                    📁 Загрузить
                  </button>
                  {showPatternSelector && patterns.length > 0 && (
                    <div className="pattern-selector absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded shadow-lg z-10 min-w-48">
                      <div className="p-2 border-b bg-gray-50">
                        <div className="text-xs font-semibold">Выберите паттерн:</div>
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {patterns.map((patternData, index) => {
                          const pattern = patternData.pattern || patternData; // Совместимость со старым форматом
                          const patternName = patternData.name || `Паттерн ${index + 1}`;
                          const activeCount = pattern.filter(cell => cell === 1).length;
                          
                          return (
                            <button
                              key={index}
                              onClick={() => loadPattern(index)}
                              className={`w-full flex items-center gap-3 p-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0 ${
                                selectedPatternIndex === index ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                              }`}
                            >
                              {renderPatternPreview(pattern)}
                              <div className="text-left">
                                <div className="text-sm font-medium">{patternName}</div>
                                <div className="text-xs text-gray-500">
                                  {activeCount} активных нейронов
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="bg-blue-50 p-3 rounded">
                <div className="text-sm font-semibold mb-2">Загрузить цифру:</div>
                <div className="grid grid-cols-5 gap-1">
                  {[0,1,2,3,4,5,6,7,8,9].map(digit => (
                    <button
                      key={digit}
                      onClick={() => loadDigitPattern(digit)}
                      className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-bold"
                    >
                      {digit}
                    </button>
                  ))}
                </div>
              </div>
              
              <button
                onClick={trainNetwork}
                disabled={patterns.length === 0 || weights !== null}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm w-full justify-center"
              >
                {weights ? 'Сеть уже обучена' : `Обучить сеть (${patterns.length} паттернов)`}
              </button>
              
              <div className="flex gap-2">
                <button
                  onClick={addNoise}
                  disabled={!weights}
                  className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                >
                  <Shuffle size={16} />
                  Добавить шум
                </button>
                <button
                  onClick={restoreStep}
                  disabled={!weights || isRestoring || isConverged}
                  className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
                >
                  <StepForward size={16} />
                  Один шаг
                </button>
              </div>
              
              <button
                onClick={startAutoRestore}
                disabled={!weights || isConverged}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm w-full justify-center"
              >
                {isRestoring ? <Pause size={16} /> : <Play size={16} />}
                {isRestoring ? 'Остановить' : isConverged ? 'Завершено' : 'Автовосстановление'}
              </button>
              
              <div className="border-t pt-3">
                <label className="block text-sm font-medium mb-2">
                  Уровень шума: {(noiseLevel * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.05"
                  value={noiseLevel}
                  onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              
              <div className="flex gap-2 border-t pt-3">
                <button
                  onClick={clearGrid}
                  className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                >
                  Очистить все
                </button>
                <button
                  onClick={resetAll}
                  className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                >
                  Сбросить все
                </button>
              </div>
            </div>
          </div>
          
          {/* Информация о состоянии */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-sm font-semibold mb-2">Состояние сети</h3>
            <div className="text-sm space-y-1">
              <div>Сохранено паттернов: {patterns.length}</div>
              <div>Сеть обучена: {weights ? 'Да' : 'Нет'}</div>
              {loadedPattern && (
                <div className="text-indigo-600 space-y-2">
                  <div>Загружен: {loadedPatternName}</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs">Эталон:</span>
                    {renderPatternPreview(loadedPattern, 24)}
                  </div>
                </div>
              )}
              <div>Итераций: {iteration}</div>
              <div>Энергия: {isNaN(energy) ? '0.00' : energy.toFixed(2)}</div>
              {(loadedPattern || originalPattern) && (
                <div className="text-blue-600">
                  <div>Ошибка: {isNaN(errorRate) ? '0.0' : errorRate.toFixed(1)}% ({errorCells ? errorCells.size : 0} клеток)</div>
                  <div className="text-xs text-gray-500">относительно эталона</div>
                </div>
              )}
              {mode === 'restoring' && (
                <div className={`font-semibold ${isConverged ? 'text-green-600' : 'text-orange-600'}`}>
                  Статус: {isConverged ? 'Сошлась' : 'Восстанавливается'}
                </div>
              )}
              {changedCells.size > 0 && (
                <div className="text-yellow-600">
                  Активных изменений: {changedCells.size}
                </div>
              )}
              {errorCells && errorCells.size > 0 && mode === 'restoring' && (
                <div className="text-red-600">
                  Ошибочных клеток: {errorCells.size} (красная обводка)
                </div>
              )}
            </div>
          </div>
          
          {/* Инструкция */}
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
          
          {/* Информация о ёмкости сети */}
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