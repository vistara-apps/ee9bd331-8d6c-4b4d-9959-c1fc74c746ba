'use client';

import React from 'react';
import { BaseComponentProps } from '@/types';

interface FrameWrapperProps extends BaseComponentProps {
  title?: string;
  variant?: 'default';
}

export const FrameWrapper: React.FC<FrameWrapperProps> = ({
  children,
  className = '',
  title,
  variant = 'default'
}) => {
  return (
    <div className={`min-h-screen bg-bg-default ${className}`}>
      <div className="max-w-xl mx-auto px-4 py-6">
        {title && (
          <h1 className="text-display-m text-text-primary mb-6 text-center">
            {title}
          </h1>
        )}
        <div className="space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
};

