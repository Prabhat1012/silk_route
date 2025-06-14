import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrency } from '@/lib/utils';
import { CompassIcon, WalletIcon } from '@/components/ui/icons';
import logoImage from '@assets/Screenshot_2025-06-11_131135-removebg-preview_1749874874344.png';
import SupportTicketButton from './support-ticket-button';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <img 
              src={logoImage} 
              alt="Silk Route Logo" 
              className="w-12 h-12 object-contain"
            />
            <div className="flex flex-col">
              <span className="text-lg font-bold text-gray-800 tracking-wide">SILK ROUTE</span>
              <span className="text-xs text-gray-500 -mt-1">Social Media Services</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-full">
              <WalletIcon className="h-4 w-4 text-gray-600" />
              <span className="font-semibold text-gray-700">
                {formatCurrency(user?.balance || '0')}
              </span>
            </div>
            <Button 
              className="bg-silk-red hover:bg-silk-red/90"
              onClick={() => document.getElementById('add-funds')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Add Funds
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-silk-blue to-silk-purple rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">
                  {user?.firstName?.charAt(0) || 'U'}
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
