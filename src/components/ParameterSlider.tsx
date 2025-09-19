'use client';

import React from 'react';
import { ParameterSliderProps } from '@/types';

export const ParameterSlider: React.FC<ParameterSliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  type = 'float',
  className = ''
}) => {
  const formatValue = (val: number) => {
    switch (type) {
      case 'percentage':
        return `${Math.round(val * 100)}%`;
      case 'integer':
        return Math.round(val).toString();
      default:
        return val.toFixed(2);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    onChange(newValue);
  };

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-center">
        <label className="text-body-default text-text-primary font-medium">
          {label}
        </label>
        <span className="text-body-default text-text-secondary font-mono">
          {formatValue(value)}
        </span>
      </div>

      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          className="w-full h-2 bg-surface-card rounded-lg appearance-none cursor-pointer slider"
        />
        <style jsx>{`
          .slider::-webkit-slider-thumb {
            appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: hsl(200, 80%, 50%);
            cursor: pointer;
            border: 2px solid hsl(220, 15%, 10%);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }
          .slider::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: hsl(200, 80%, 50%);
            cursor: pointer;
            border: 2px solid hsl(220, 15%, 10%);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }
        `}</style>
      </div>

      <div className="flex justify-between text-caption text-text-secondary">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
};

