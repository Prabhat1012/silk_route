import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  // Ensure all amounts are displayed in Indian Rupees with proper formatting
  return `₹${num.toLocaleString('en-IN', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
}

export function formatCurrencyLarge(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  } else if (num >= 1000) {
    return `₹${(num / 1000).toFixed(1)}K`;
  }
  return `₹${num.toLocaleString('en-IN', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })}`;
}

export function calculateOrderTotal(quantity: number, pricePerThousand: string): number {
  const price = parseFloat(pricePerThousand);
  if (isNaN(price) || quantity <= 0) {
    return 0;
  }
  // Calculate: (quantity / 1000) * price per thousand
  const total = (quantity / 1000) * price;
  // Round to 2 decimal places to avoid floating point precision issues
  return Math.round(total * 100) / 100;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'processing':
      return 'bg-amber-100 text-amber-800';
    case 'pending':
      return 'bg-gray-100 text-gray-700';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function getProgressColor(status: string): string {
  switch (status) {
    case 'completed':
      return 'from-green-400 to-green-600';
    case 'processing':
      return 'from-blue-400 to-purple-500';
    case 'pending':
      return 'from-gray-400 to-gray-500';
    case 'failed':
      return 'from-red-400 to-red-600';
    default:
      return 'from-gray-400 to-gray-500';
  }
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function truncateUrl(url: string, maxLength: number = 40): string {
  if (url.length <= maxLength) return url;
  return url.substring(0, maxLength) + '...';
}