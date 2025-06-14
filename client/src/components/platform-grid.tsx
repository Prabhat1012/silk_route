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
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Select Services</h2>
            <p className="text-gray-600 text-lg">Choose your preferred social media platform</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-xl p-4 h-20"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Select Services</h2>
          <p className="text-gray-600 text-lg">Choose your preferred social media platform</p>
        </div>
        
        {/* Platform Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
          {platforms.map((platform: Platform) => (
            <div
              key={platform.id}
              onClick={() => handlePlatformClick(platform)}
              className={`bg-white hover:bg-gray-50 border-2 transition-all cursor-pointer group animate-slide-up ${
                selectedPlatform === platform.id
                  ? 'border-silk-red shadow-lg'
                  : 'border-gray-200 hover:border-silk-blue'
              } rounded-xl p-4`}
            >
              <div className="flex flex-col items-center space-y-3">
                <div className={`w-12 h-12 ${platform.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <i className={`${platform.icon} text-white text-xl`}></i>
                </div>
                <span className="font-medium text-gray-700">{platform.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
