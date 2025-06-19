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
    'Social Media',
    'Instagram',
    'Facebook', 
    'TikTok',
    'YouTube',
    'Twitter',
    'LinkedIn',
    'Snapchat',
    'Pinterest',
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
  }, [currentText, isDeleting, currentIndex]);

  useEffect(() => {
    const cursorTimer = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorTimer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <Navbar />

      {/* Hero Section + How to Order Guide Combined */}
      <section className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-red-50 overflow-hidden">
        {/* Hero Content */}
        <div className="py-12 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center animate-fade-in">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 text-center">
                Boost Your
                <br />
                <span className={`
                  ${platforms[currentIndex] === 'Instagram' ? 'bg-gradient-to-r from-pink-500 to-purple-600' : ''}
                  ${platforms[currentIndex] === 'Facebook' ? 'bg-gradient-to-r from-blue-600 to-blue-700' : ''}
                  ${platforms[currentIndex] === 'YouTube' ? 'bg-gradient-to-r from-red-600 to-red-700' : ''}
                  ${platforms[currentIndex] === 'TikTok' ? 'bg-gradient-to-r from-black to-gray-800' : ''}
                  ${platforms[currentIndex] === 'Twitter' ? 'bg-gradient-to-r from-blue-400 to-blue-500' : ''}
                  ${platforms[currentIndex] === 'LinkedIn' ? 'bg-gradient-to-r from-blue-700 to-blue-800' : ''}
                  ${platforms[currentIndex] === 'Snapchat' ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' : ''}
                  ${platforms[currentIndex] === 'Pinterest' ? 'bg-gradient-to-r from-red-500 to-red-600' : ''}
                  ${platforms[currentIndex] === 'Social Media' ? 'bg-gradient-to-r from-blue-600 to-purple-600' : ''}
                  bg-clip-text text-transparent
                `}>
                  {currentText}
                  <span className={`${showCursor ? 'opacity-100' : 'opacity-0'} transition-opacity duration-100`}>|</span>
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                Get real likes, followers, views, and engagement from the most trusted social media marketplace. 
                Fast delivery, competitive prices, and 24/7 support.
              </p>
            </div>
          </div>
        </div>

        {/* How to Order Guide */}
        <div className="py-16">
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
              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg transform group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
                  <span className="text-2xl font-bold text-white group-hover:animate-pulse">1</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-700 transition-colors duration-300">Choose Platform</h3>
                <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">Select your social media platform from Instagram, Facebook, TikTok, and more</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <span className="text-2xl font-bold text-white group-hover:animate-pulse">2</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-purple-700 transition-colors duration-300">Select Service</h3>
                <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">Pick the service you need - followers, likes, views, or engagement</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg transform group-hover:scale-110 group-hover:-rotate-3 transition-all duration-300">
                  <span className="text-2xl font-bold text-white group-hover:animate-pulse">3</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-pink-700 transition-colors duration-300">Enter Details</h3>
                <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">Provide your post URL and choose quantity within service limits</p>
              </div>

              <div className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <span className="text-2xl font-bold text-white group-hover:animate-pulse">4</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-red-700 transition-colors duration-300">Place Order</h3>
                <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">Confirm your order and watch your engagement grow instantly</p>
              </div>
            </div>

            <div className="mt-12 bg-gradient-to-br from-cream-50 to-white rounded-2xl p-8 shadow-lg border border-gray-100 transform hover:scale-[1.02] transition-all duration-300">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Important Notes</h3>
                <div className="grid md:grid-cols-3 gap-6 text-left">
                  <div className="flex items-start space-x-3 group">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                      <i className="fas fa-check text-white text-xs group-hover:animate-bounce"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-green-700 transition-colors duration-300">Instant Start</h4>
                      <p className="text-sm text-gray-600">Most orders begin processing within minutes</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 group">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm transform group-hover:scale-110 group-hover:-rotate-12 transition-all duration-300">
                      <i className="fas fa-shield-alt text-white text-xs group-hover:animate-bounce"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors duration-300">Safe & Secure</h4>
                      <p className="text-sm text-gray-600">Your account stays protected with our methods</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3 group">
                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 mt-1 shadow-sm transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                      <i className="fas fa-rupee-sign text-white text-xs group-hover:animate-bounce"></i>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors duration-300">Best Prices</h4>
                      <p className="text-sm text-gray-600">Competitive rates starting from ₹10 per 1000</p>
                    </div>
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