'use client';

import React from 'react';
import { BaseComponentProps } from '@/types';
import { Bell, BellOff } from 'lucide-react';

interface NotificationToggleProps extends BaseComponentProps {
  variant?: 'enabled' | 'disabled';
  isEnabled?: boolean;
  onToggle?: (enabled: boolean) => void;
  label?: string;
}

export const NotificationToggle: React.FC<NotificationToggleProps> = ({
  variant = 'enabled',
  isEnabled = true,
  onToggle,
  label = 'Notifications',
  className = ''
}) => {
  const handleToggle = () => {
    onToggle?.(!isEnabled);
  };

  return (
    <div className={`flex items-center justify-between p-4 bg-surface-card rounded-md border ${className}`}>
      <div className="flex items-center space-x-3">
        <div className={`p-2 rounded-full ${isEnabled ? 'bg-brand-primary/20' : 'bg-text-secondary/20'}`}>
          {isEnabled ? (
            <Bell className="w-5 h-5 text-brand-primary" />
          ) : (
            <BellOff className="w-5 h-5 text-text-secondary" />
          )}
        </div>
        <div>
          <span className="text-body-default text-text-primary font-medium">
            {label}
          </span>
          <p className="text-caption text-text-secondary">
            {isEnabled ? 'Receive trading signals and updates' : 'Notifications are disabled'}
          </p>
        </div>
      </div>

      <button
        onClick={handleToggle}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
          isEnabled ? 'bg-brand-primary' : 'bg-text-secondary/30'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-text-primary transition-transform duration-200 ${
            isEnabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
};

