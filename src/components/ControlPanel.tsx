import React from 'react';
import { Play, Pause, RotateCcw, Save, Shuffle, StepForward } from 'lucide-react';
import type { ControlPanelProps } from '../types';
import PatternSelector from './PatternSelector';

const ControlPanel: React.FC<ControlPanelProps> = ({
  patterns,
  weights,
  grid,
  noiseLevel,
  isRestoring,
  isConverged,
  selectedPatternIndex,
  showPatternSelector,
  onSavePattern,
  onClearGrid,
  onLoadPattern,
  onLoadDigitPattern,
  onTrainNetwork,
  onAddNoise,
  onRestoreStep,
  onStartAutoRestore,
  onNoiseLevelChange,
  onResetAll,
  onTogglePatternSelector
}) => {
  const handleClearAll = () => {
    onClearGrid();
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <h2 className="text-lg font-semibold mb-4">Управление</h2>
      
      <div className="space-y-3">
        <div className="flex gap-2">
          <button
            onClick={onSavePattern}
            disabled={!grid.some(cell => cell === 1)}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
          >
            <Save size={16} />
            Сохранить
          </button>
          <button
            onClick={onClearGrid}
            className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
          >
            <RotateCcw size={16} />
            Очистить
          </button>
          <div className="relative">
            <button
              onClick={onTogglePatternSelector}
              disabled={patterns.length === 0}
              className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
            >
              📁 Загрузить
            </button>
            {showPatternSelector && patterns.length > 0 && (
              <PatternSelector
                patterns={patterns}
                selectedPatternIndex={selectedPatternIndex}
                onLoadPattern={onLoadPattern}
              />
            )}
          </div>
        </div>
        
        <div className="bg-blue-50 p-3 rounded">
          <div className="text-sm font-semibold mb-2">Загрузить цифру:</div>
          <div className="grid grid-cols-5 gap-1">
            {[0,1,2,3,4,5,6,7,8,9].map(digit => (
              <button
                key={digit}
                onClick={() => onLoadDigitPattern(digit)}
                className="flex items-center justify-center w-8 h-8 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-bold"
              >
                {digit}
              </button>
            ))}
          </div>
        </div>
        
        <button
          onClick={onTrainNetwork}
          disabled={patterns.length === 0 || weights !== null}
          className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm w-full justify-center"
        >
          {weights ? 'Сеть уже обучена' : `Обучить сеть (${patterns.length} паттернов)`}
        </button>
        
        <div className="flex gap-2">
          <button
            onClick={onAddNoise}
            disabled={!weights}
            className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
          >
            <Shuffle size={16} />
            Добавить шум
          </button>
          <button
            onClick={onRestoreStep}
            disabled={!weights || isRestoring || isConverged}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm"
          >
            <StepForward size={16} />
            Один шаг
          </button>
        </div>
        
        <button
          onClick={onStartAutoRestore}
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
            onChange={(e) => onNoiseLevelChange(parseFloat(e.target.value))}
            className="w-full"
          />
        </div>
        
        <div className="flex gap-2 border-t pt-3">
          <button
            onClick={handleClearAll}
            className="flex items-center gap-2 px-3 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
          >
            Очистить все
          </button>
          <button
            onClick={onResetAll}
            className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
          >
            Сбросить все
          </button>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;