import React from 'react';

interface IconProps {
  className?: string;
}

export const CompassIcon: React.FC<IconProps> = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24,7.76 14.12,14.12 7.76,16.24 9.88,9.88 16.24,7.76" />
  </svg>
);

export const QRCodeIcon: React.FC<IconProps> = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M3 11V3h8v8H3zm2-2h4V5H5v4zm-2 10v-8h8v8H3zm2-2h4v-4H5v4zm8-16h8v8h-8V3zm2 2v4h4V5h-4zM13 21h2v-4h4v2h-2v2h2v-2h2v4h-8v-2zm2-8h2v2h-2v-2zm4 0h2v2h-2v-2zm-2 2h2v2h-2v-2zm-2 2h2v2h-2v-2z"/>
  </svg>
);

export const WalletIcon: React.FC<IconProps> = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8zm0 0V8a2 2 0 012-2h14a2 2 0 012 2v2M3 10l6 6m6-6l6 6" />
  </svg>
);

export const TrendingUpIcon: React.FC<IconProps> = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

export const BoltIcon: React.FC<IconProps> = ({ className = "w-6 h-6" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);
