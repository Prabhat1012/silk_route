import React from 'react';
import Navbar from '@/components/navbar';
import PlatformGrid from '@/components/platform-grid';
import OrderForm from '@/components/order-form';
import AddFunds from '@/components/add-funds';
import OrderHistory from '@/components/order-history';

export default function Home() {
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
                {' '}Social Media
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Get real likes, followers, views, and engagement from the most trusted social media marketplace. 
              Fast delivery, competitive prices, and 24/7 support.
            </p>
          </div>
        </div>
      </section>

      {/* Platform Selection */}
      <PlatformGrid />

      {/* Order Form */}
      <OrderForm />

      {/* Add Funds */}
      <AddFunds />

      {/* Order History */}
      <OrderHistory />

      {/* FontAwesome for icons */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}
