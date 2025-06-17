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

  const { data: platforms = [], isLoading } = useQuery({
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
      <section className="py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Services</h2>
            <p className="text-gray-600">Choose your preferred social media platform</p>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-lg p-3 h-16"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select Services</h2>
          <p className="text-gray-600">Choose your preferred social media platform</p>
        </div>
        
        {/* Platform Grid */}
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
          {platforms.map((platform: Platform) => (
            <div
              key={platform.id}
              onClick={() => handlePlatformClick(platform)}
              className={`bg-white hover:bg-gray-50 border-2 transition-all cursor-pointer group animate-slide-up ${
                selectedPlatform === platform.id
                  ? 'border-silk-red shadow-lg'
                  : 'border-gray-200 hover:border-silk-blue'
              } rounded-lg p-3`}
            >
              <div className="flex flex-col items-center space-y-2">
                <div className={`w-10 h-10 ${platform.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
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
