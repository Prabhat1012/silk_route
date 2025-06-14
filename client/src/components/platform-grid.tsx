import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Sparkles } from 'lucide-react';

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
    <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-100/50 to-purple-100/50"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Badge className="mb-4 bg-blue-100 text-blue-700 px-4 py-2 font-medium">
            <Sparkles className="w-4 h-4 mr-2" />
            Choose Platform
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Select Your <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Social Platform</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Pick your preferred social media platform and start boosting your presence today
          </p>
        </motion.div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-12">
          {(platforms as Platform[]).map((platform: Platform, index: number) => (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handlePlatformClick(platform)}
              className={`relative bg-white cursor-pointer group rounded-2xl p-6 transition-all duration-300 ${
                selectedPlatform === platform.id
                  ? 'shadow-2xl ring-4 ring-blue-500/20 border-2 border-blue-500'
                  : 'shadow-lg hover:shadow-xl border border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className={`absolute inset-0 rounded-2xl transition-opacity duration-300 ${
                selectedPlatform === platform.id 
                  ? 'bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-100' 
                  : 'opacity-0 group-hover:opacity-50'
              }`}></div>
              
              {selectedPlatform === platform.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center"
                >
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="w-3 h-3 bg-white rounded-full"
                  />
                </motion.div>
              )}
              
              <div className="relative z-10 flex flex-col items-center space-y-4">
                <motion.div 
                  className={`w-16 h-16 ${platform.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg`}
                  whileHover={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <i className={`${platform.icon} text-white text-2xl`}></i>
                </motion.div>
                <div className="text-center">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{platform.name}</h3>
                  <p className="text-sm text-gray-500">Boost your presence</p>
                </div>
              </div>
              
              <div className="absolute inset-0 bg-gradient-to-t from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
            </motion.div>
          ))}
        </div>
        
        <motion.div 
          className="text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-gray-600 mb-4">Need help choosing? Our experts are here to guide you</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-lg transition-all duration-300"
          >
            Get Platform Recommendation
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}
