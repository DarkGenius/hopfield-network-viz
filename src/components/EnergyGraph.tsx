import React from 'react';
import type { EnergyGraphProps } from '../types';

const EnergyGraph: React.FC<EnergyGraphProps> = ({ energyHistory, energy, iteration }) => {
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

export default EnergyGraph;