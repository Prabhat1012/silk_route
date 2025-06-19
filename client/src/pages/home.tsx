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

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-red-50 py-12 lg:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 text-center">
              Boost Your
              <br />
              <span className="bg-gradient-to-r from-silk-blue to-silk-purple bg-clip-text text-transparent">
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
      </section>

      {/* How to Order Guide */}
      <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-block mb-4">
              <span className="px-4 py-2 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 rounded-full text-sm font-medium shadow-sm">
                Simple Process
              </span>
            </div>
            <h2 className="text-4xl font-bold text-gray-900 mb-6 tracking-tight">
              How to Place Your Order
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Follow these simple steps to boost your social media presence with our professional services
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 mb-16">
            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-transparent rounded-full -mr-16 -mt-16"></div>
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl font-bold text-white">1</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Choose Platform</h3>
                  <p className="text-gray-600 leading-relaxed">Select your social media platform from Instagram, Facebook, TikTok, and more</p>
                </div>
              </div>
            </div>

            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-purple-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-50 to-transparent rounded-full -mr-16 -mt-16"></div>
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl font-bold text-white">2</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Select Service</h3>
                  <p className="text-gray-600 leading-relaxed">Pick the service you need - followers, likes, views, or engagement boost</p>
                </div>
              </div>
            </div>

            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-green-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-50 to-transparent rounded-full -mr-16 -mt-16"></div>
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl font-bold text-white">3</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Enter Details</h3>
                  <p className="text-gray-600 leading-relaxed">Provide your post URL and choose quantity within service limits</p>
                </div>
              </div>
            </div>

            <div className="group">
              <div className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-orange-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-50 to-transparent rounded-full -mr-16 -mt-16"></div>
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                    <span className="text-2xl font-bold text-white">4</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Place Order</h3>
                  <p className="text-gray-600 leading-relaxed">Confirm your order and watch your engagement grow instantly</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-10 shadow-xl border border-gray-100 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-transparent to-purple-50/30"></div>
            <div className="relative">
              <div className="text-center mb-10">
                <div className="inline-block mb-4">
                  <span className="px-4 py-2 bg-gradient-to-r from-green-100 to-blue-100 text-green-800 rounded-full text-sm font-medium shadow-sm">
                    Key Benefits
                  </span>
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Our Services</h3>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Professional social media growth with guaranteed results and complete security
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="group">
                  <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <i className="fas fa-bolt text-white text-lg"></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-900 mb-2">Instant Start</h4>
                        <p className="text-gray-600 leading-relaxed">Most orders begin processing within minutes of confirmation</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="group">
                  <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <i className="fas fa-shield-alt text-white text-lg"></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-900 mb-2">Safe & Secure</h4>
                        <p className="text-gray-600 leading-relaxed">Your account stays protected with our proven methods</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="group">
                  <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                        <i className="fas fa-rupee-sign text-white text-lg"></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-gray-900 mb-2">Best Prices</h4>
                        <p className="text-gray-600 leading-relaxed">Competitive rates starting from ₹10 per 1000 services</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-10 text-center">
                <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                  <i className="fas fa-rocket text-lg"></i>
                  <span className="font-semibold">Ready to boost your social media presence?</span>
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