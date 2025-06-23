import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrency } from '@/lib/utils';
import { CompassIcon, WalletIcon } from '@/components/ui/icons';
import { Menu, X, User, LogOut, Plus, Edit } from 'lucide-react';
import { Link } from 'wouter';
import logoImage from '@assets/Screenshot_2025-06-11_131135-removebg-preview_1749874874344.png';
import SupportTicketButton from './support-ticket-button';

// Animated Balance Component for Navbar
interface AnimatedBalanceProps {
  value: string;
  duration?: number;
}

function AnimatedBalance({ value, duration = 1000 }: AnimatedBalanceProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const requestRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const startValueRef = useRef(0);
  const targetValue = parseFloat(value) || 0;

  useEffect(() => {
    if (targetValue !== displayValue) {
      setIsAnimating(true);
      startValueRef.current = displayValue;
      startTimeRef.current = Date.now();

      const animate = () => {
        const now = Date.now();
        const elapsed = now - (startTimeRef.current || 0);
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4);
        
        const currentValue = startValueRef.current + (targetValue - startValueRef.current) * easeOutQuart;
        setDisplayValue(currentValue);

        if (progress < 1) {
          requestRef.current = requestAnimationFrame(animate);
        } else {
          setIsAnimating(false);
        }
      };

      requestRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [targetValue, duration]);

  return (
    <span className={`transition-all duration-300 ${isAnimating ? 'scale-105' : 'scale-100'}`}>
      {formatCurrency(displayValue)}
    </span>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white/95 backdrop-blur-sm border-b border-purple-200/50 sticky top-0 z-50 shadow-lg shadow-purple-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Click to scroll to top */}
          <div 
            className="flex items-center space-x-2 sm:space-x-3 cursor-pointer"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <img 
              src={logoImage} 
              alt="Silk Route Logo" 
              className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-bold text-gray-800 tracking-wide">SILK ROUTE</span>
              <span className="hidden sm:block text-xs text-gray-500 -mt-1">Social Media Services</span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            <div 
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-50 to-blue-50 px-3 py-2 rounded-xl cursor-pointer hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 border border-purple-200 hover:scale-105"
              onClick={() => document.getElementById('wallet')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <WalletIcon className="h-4 w-4 text-purple-600" />
              <span className="font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                <AnimatedBalance value={user?.balance || "0"} duration={1200} />
              </span>
            </div>
            <SupportTicketButton />
            <Button 
              className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
              onClick={() => document.getElementById('wallet')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Add Funds
            </Button>
            <div className="flex items-center space-x-2">
              <Link href="/profile">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300">
                  <span className="text-white text-sm font-semibold">
                    {user?.firstName?.charAt(0) || 'U'}
                  </span>
                </div>
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  console.log('Desktop logout clicked');
                  logout();
                }} 
                className="hover:bg-purple-50 hover:text-purple-700 rounded-xl transition-all duration-300"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </Button>
            </div>
          </div>

          {/* Mobile menu button and balance */}
          <div className="md:hidden flex items-center space-x-3">
            <div 
              className="flex items-center space-x-2 bg-gradient-to-r from-purple-50 to-blue-50 px-2 py-1 rounded-xl cursor-pointer hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 border border-purple-200 hover:scale-105"
              onClick={() => document.getElementById('wallet')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <WalletIcon className="h-3 w-3 text-purple-600" />
              <span className="text-sm font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                <AnimatedBalance value={user?.balance || "0"} duration={1200} />
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4 space-y-3">
            <Link href="/profile">
              <div className="flex items-center space-x-2 px-2 py-2 hover:bg-gray-50 rounded-lg transition-all duration-200 cursor-pointer">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-sm font-semibold">
                    {user?.firstName?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-medium text-gray-700">
                    {user?.firstName || 'User'}
                  </span>
                  <span className="text-xs text-gray-500 text-right">Profile</span>
                  <Edit className="w-3 h-3 text-gray-400" />
                </div>
              </div>
            </Link>
            
            <div className="space-y-2">
              <SupportTicketButton />
              
              <Button 
                className="w-full bg-red-600 hover:bg-red-700 text-white rounded-xl flex items-center justify-center gap-2"
                onClick={() => {
                  document.getElementById('wallet')?.scrollIntoView({ behavior: 'smooth' });
                  setIsMobileMenuOpen(false);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Funds
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full flex items-center justify-center gap-2 border-purple-200 hover:bg-purple-50 hover:text-purple-700 rounded-xl transition-all duration-300"
                onClick={() => {
                  console.log('Mobile logout clicked');
                  logout();
                  setIsMobileMenuOpen(false);
                }}
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
