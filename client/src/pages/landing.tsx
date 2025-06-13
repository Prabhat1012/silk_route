import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CompassIcon, TrendingUpIcon } from '@/components/ui/icons';

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      {/* Navigation */}
      <nav className="bg-white/90 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-full flex items-center justify-center">
                <CompassIcon className="text-white text-lg" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-gray-800 tracking-wide">SILK ROUTE</span>
                <span className="text-xs text-gray-500 -mt-1">Social Media Services</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link href="/register">
                <Button className="bg-silk-red hover:bg-silk-red/90">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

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
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button size="lg" className="bg-silk-red hover:bg-silk-red/90 text-lg px-8 py-4">
                  Start Boosting Now
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-lg px-8 py-4">
                View Pricing
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Silk Route?</h2>
            <p className="text-gray-600 text-lg">Trusted by thousands of content creators and businesses</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-silk-blue rounded-lg flex items-center justify-center mb-4">
                  <TrendingUpIcon className="text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Fast Delivery</h3>
                <p className="text-gray-600">Get your orders processed and delivered within minutes of purchase.</p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-silk-purple rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-shield-alt text-white"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2">Safe & Secure</h3>
                <p className="text-gray-600">All our services are 100% safe and comply with platform guidelines.</p>
              </CardContent>
            </Card>

            <Card className="p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="w-12 h-12 bg-silk-red rounded-lg flex items-center justify-center mb-4">
                  <i className="fas fa-headset text-white"></i>
                </div>
                <h3 className="text-xl font-semibold mb-2">24/7 Support</h3>
                <p className="text-gray-600">Our dedicated support team is available round the clock to help you.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Supported Platforms</h2>
            <p className="text-gray-600 text-lg">Boost your presence across all major social media platforms</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {[
              { name: 'Instagram', icon: 'fab fa-instagram', color: 'bg-gradient-to-br from-purple-500 to-pink-500' },
              { name: 'YouTube', icon: 'fab fa-youtube', color: 'bg-red-500' },
              { name: 'Facebook', icon: 'fab fa-facebook', color: 'bg-blue-500' },
              { name: 'TikTok', icon: 'fab fa-tiktok', color: 'bg-black' },
              { name: 'Twitter', icon: 'fab fa-twitter', color: 'bg-sky-500' },
              { name: 'LinkedIn', icon: 'fab fa-linkedin', color: 'bg-blue-600' },
              { name: 'Spotify', icon: 'fab fa-spotify', color: 'bg-green-500' },
              { name: 'Pinterest', icon: 'fab fa-pinterest', color: 'bg-red-600' },
              { name: 'Twitch', icon: 'fab fa-twitch', color: 'bg-purple-600' },
              { name: 'Telegram', icon: 'fab fa-telegram', color: 'bg-blue-400' },
            ].map((platform) => (
              <div key={platform.name} className="bg-white rounded-xl p-4 hover:shadow-md transition-shadow text-center">
                <div className={`w-12 h-12 ${platform.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <i className={`${platform.icon} text-white text-xl`}></i>
                </div>
                <span className="font-medium text-gray-700">{platform.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-silk-blue to-silk-purple">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Grow Your Social Media?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of satisfied customers who have boosted their social media presence with Silk Route.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-silk-blue hover:bg-gray-100 text-lg px-8 py-4">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-full flex items-center justify-center">
                  <CompassIcon className="text-white text-lg" />
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-bold text-gray-800 tracking-wide">SILK ROUTE</span>
                  <span className="text-xs text-gray-500 -mt-1">Social Media Services</span>
                </div>
              </div>
              <p className="text-gray-600 mb-4">
                Your trusted partner for authentic social media growth. Get real engagement, fast delivery, and 24/7 support.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-silk-blue transition-colors">
                  <i className="fab fa-twitter text-xl"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-silk-blue transition-colors">
                  <i className="fab fa-instagram text-xl"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-silk-blue transition-colors">
                  <i className="fab fa-youtube text-xl"></i>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-silk-blue transition-colors">Instagram Services</a></li>
                <li><a href="#" className="hover:text-silk-blue transition-colors">YouTube Services</a></li>
                <li><a href="#" className="hover:text-silk-blue transition-colors">Facebook Services</a></li>
                <li><a href="#" className="hover:text-silk-blue transition-colors">TikTok Services</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#" className="hover:text-silk-blue transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-silk-blue transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-silk-blue transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-silk-blue transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-200 mt-8 pt-8 text-center">
            <p className="text-gray-500 text-sm">
              © 2024 Silk Route. All rights reserved. | Made with ❤️ for social media growth
            </p>
          </div>
        </div>
      </footer>

      {/* FontAwesome for icons */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}
