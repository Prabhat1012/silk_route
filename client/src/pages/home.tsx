import React, { useState, useEffect } from 'react';
import Navbar from '@/components/navbar';
import PlatformGrid from '@/components/platform-grid';
import OrderForm from '@/components/order-form';
import Wallet from '@/components/wallet';
import OrderHistory from '@/components/order-history';

export default function Home() {
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCursor, setShowCursor] = useState(true);

  const platforms = [
    'Instagram',
    'Facebook', 
    'TikTok',
    'YouTube',
    'Twitter',
    'LinkedIn',
    'Snapchat',
    'Pinterest',
    'Social Media'
  ];

  useEffect(() => {
    const typingSpeed = isDeleting ? 50 : 150;
    const currentPlatform = platforms[currentIndex];

    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (currentText.length < currentPlatform.length) {
          setCurrentText(currentPlatform.slice(0, currentText.length + 1));
        } else {
          setTimeout(() => setIsDeleting(true), 1500);
        }
      } else {
        if (currentText.length > 0) {
          setCurrentText(currentText.slice(0, -1));
        } else {
          setIsDeleting(false);
          setCurrentIndex((prevIndex) => (prevIndex + 1) % platforms.length);
        }
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentIndex, platforms]);

  useEffect(() => {
    const cursorTimer = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorTimer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-red-50 py-12 lg:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Boost Your 
              <span className="bg-gradient-to-r from-silk-blue to-silk-purple bg-clip-text text-transparent">
                {' '}{currentText}
                <span className={`${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity duration-100`}>|</span>
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Get real likes, followers, views, and engagement from the most trusted social media marketplace. 
              Fast delivery, competitive prices, and 24/7 support.
            </p>
          </div>
        </div>
      </section>

      {/* How to Order Guide */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              How to Place Your Order
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Follow these simple steps to boost your social media presence
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Choose Platform</h3>
              <p className="text-gray-600">Select your social media platform from Instagram, Facebook, TikTok, and more</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select Service</h3>
              <p className="text-gray-600">Pick the service you need - followers, likes, views, or engagement</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Enter Details</h3>
              <p className="text-gray-600">Provide your post URL and choose quantity within service limits</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-white">4</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Place Order</h3>
              <p className="text-gray-600">Confirm your order and watch your engagement grow instantly</p>
            </div>
          </div>
          
          <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-8">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Important Notes</h3>
              <div className="grid md:grid-cols-3 gap-6 text-left">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <i className="fas fa-check text-white text-xs"></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Instant Start</h4>
                    <p className="text-sm text-gray-600">Most orders begin processing within minutes</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <i className="fas fa-shield-alt text-white text-xs"></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Safe & Secure</h4>
                    <p className="text-sm text-gray-600">Your account stays protected with our methods</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <i className="fas fa-rupee-sign text-white text-xs"></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Best Prices</h4>
                    <p className="text-sm text-gray-600">Competitive rates starting from ₹10 per 1000</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Selection */}
      <PlatformGrid />

      {/* Order Form */}
      <OrderForm />

      {/* Wallet */}
      <Wallet />

      {/* Order History */}
      <OrderHistory />

      {/* FontAwesome for icons */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}
