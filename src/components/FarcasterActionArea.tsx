'use client';

import React from 'react';
import { BaseComponentProps } from '@/types';
import { MessageCircle, ExternalLink, Zap } from 'lucide-react';

interface FarcasterActionAreaProps extends BaseComponentProps {
  variant?: 'primaryButton' | 'secondaryButton';
  onAction?: (action: string) => void;
  actions?: Array<{
    label: string;
    type: 'post' | 'link' | 'execute';
    url?: string;
  }>;
}

export const FarcasterActionArea: React.FC<FarcasterActionAreaProps> = ({
  variant = 'primaryButton',
  onAction,
  actions = [],
  className = ''
}) => {
  const getButtonStyle = (buttonVariant: string) => {
    switch (buttonVariant) {
      case 'primaryButton':
        return 'bg-brand-primary hover:bg-brand-primary/80 text-text-primary';
      case 'secondaryButton':
        return 'bg-surface-card hover:bg-surface-card/80 text-text-secondary border border-text-secondary/20';
      default:
        return 'bg-brand-primary hover:bg-brand-primary/80 text-text-primary';
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'post':
        return <MessageCircle className="w-4 h-4" />;
      case 'link':
        return <ExternalLink className="w-4 h-4" />;
      case 'execute':
        return <Zap className="w-4 h-4" />;
      default:
        return <MessageCircle className="w-4 h-4" />;
    }
  };

  const handleAction = (action: typeof actions[0]) => {
    if (action.type === 'link' && action.url) {
      window.open(action.url, '_blank');
    } else {
      onAction?.(action.type);
    }
  };

  // Default actions if none provided
  const defaultActions = [
    { label: 'Create Strategy', type: 'post' as const },
    { label: 'View Signals', type: 'link' as const, url: '/signals' },
    { label: 'Execute Trade', type: 'execute' as const },
  ];

  const displayActions = actions.length > 0 ? actions : defaultActions;

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center space-x-2 mb-4">
        <MessageCircle className="w-5 h-5 text-brand-primary" />
        <span className="text-body-default text-text-primary font-medium">
          Farcaster Actions
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {displayActions.map((action, index) => (
          <button
            key={index}
            onClick={() => handleAction(action)}
            className={`w-full px-4 py-3 rounded-md text-body-default font-medium transition-colors duration-200 flex items-center justify-center space-x-2 ${getButtonStyle(variant)}`}
          >
            {getActionIcon(action.type)}
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      <div className="text-center">
        <p className="text-caption text-text-secondary">
          Powered by Farcaster Frames
        </p>
      </div>
    </div>
  );
};

