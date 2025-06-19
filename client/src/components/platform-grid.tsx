import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

interface Platform {
  id: number;
  name: string;
  icon: string;
  color: string;
  isActive: boolean;
}

interface PlatformGridProps {
  onPlatformSelect?: (platformId: number) => void;
}

export default function PlatformGrid({ onPlatformSelect }: PlatformGridProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<number | null>(null);

  const { data: platforms = [], isLoading } = useQuery<Platform[]>({
    queryKey: ['/api/platforms'],
  });

  const handlePlatformClick = (platform: Platform) => {
    setSelectedPlatform(platform.id);
    onPlatformSelect?.(platform.id);
    
    // Scroll to order form
    const orderForm = document.getElementById('order-form');
    if (orderForm) {
      orderForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (isLoading) {
    return (
      <section className="py-8 bg-gradient-to-br from-blue-50 via-purple-50 to-red-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">Select Services</h2>
            <p className="text-purple-700">Choose your preferred social media platform</p>
          </div>
          <div className="grid grid-cols-5 gap-3 mb-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-gradient-to-br from-purple-100 to-blue-100 animate-pulse rounded-xl p-3 h-16 shadow-lg"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 bg-gradient-to-br from-blue-50 via-purple-50 to-red-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">Select Services</h2>
          <p className="text-purple-700">Choose your preferred social media platform</p>
        </div>
        
        {/* Platform Grid */}
        <div className="grid grid-cols-5 gap-3 mb-6">
          {(platforms as Platform[]).map((platform: Platform) => (
            <div
              key={platform.id}
              onClick={() => handlePlatformClick(platform)}
              className={`bg-white hover:shadow-lg hover:shadow-purple-500/20 border-0 transition-all duration-300 cursor-pointer group animate-slide-up rounded-xl p-3 shadow-md relative overflow-hidden ${
                selectedPlatform === platform.id
                  ? 'shadow-xl shadow-purple-500/30 scale-105'
                  : 'hover:scale-102'
              }`}
            >
              {/* 3D Border Effect */}
              <div className={`absolute inset-0 rounded-xl bg-gradient-to-r p-[1px] transition-all duration-300 ${
                selectedPlatform === platform.id
                  ? 'from-purple-500 via-blue-500 to-cyan-500'
                  : 'from-purple-200 via-blue-200 to-cyan-200 group-hover:from-purple-400 group-hover:via-blue-400 group-hover:to-cyan-400'
              }`}>
                <div className="absolute inset-[1px] rounded-xl bg-white"></div>
              </div>
              
              <div className="relative z-10 flex flex-col items-center space-y-2">
                <div className={`w-10 h-10 ${platform.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg`}>
                  <i className={`${platform.icon} text-white text-lg`}></i>
                </div>
                <span className="font-medium text-gray-700 text-sm">{platform.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
