import React, { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CompassIcon, TrendingUpIcon } from '@/components/ui/icons';
import { Star, CheckCircle, Users, Zap, Shield, Clock, ArrowRight, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import logoImage from '@assets/Screenshot_2025-06-11_131135-removebg-preview_1749874874344.png';

export default function Landing() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [statsCounter, setStatsCounter] = useState({ orders: 0, customers: 0, platforms: 0 });
  const [currentText, setCurrentText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const [whyChooseText, setWhyChooseText] = useState('');
  const [whyChooseVisible, setWhyChooseVisible] = useState(false);
  const [whyChooseCursor, setWhyChooseCursor] = useState(true);
  const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());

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

  // Typing animation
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

  // Cursor blinking
  useEffect(() => {
    const cursorTimer = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorTimer);
  }, []);

  // Why Choose section typing effect
  useEffect(() => {
    if (!whyChooseVisible) return;
    
    const targetText = 'Why Choose Silk Route?';
    const typingSpeed = 50;
    
    if (whyChooseText.length < targetText.length) {
      const timer = setTimeout(() => {
        setWhyChooseText(targetText.slice(0, whyChooseText.length + 1));
      }, typingSpeed);
      
      return () => clearTimeout(timer);
    }
  }, [whyChooseText, whyChooseVisible]);

  // Why Choose cursor blinking
  useEffect(() => {
    const cursorTimer = setInterval(() => {
      setWhyChooseCursor(prev => !prev);
    }, 500);

    return () => clearInterval(cursorTimer);
  }, []);

  // Intersection Observer for Why Choose section
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !whyChooseVisible) {
            setWhyChooseVisible(true);
            setWhyChooseText('');
          }
        });
      },
      { threshold: 0.5 }
    );

    const whyChooseElement = document.getElementById('why-choose-heading');
    if (whyChooseElement) {
      observer.observe(whyChooseElement);
    }

    return () => {
      if (whyChooseElement) {
        observer.unobserve(whyChooseElement);
      }
    };
  }, [whyChooseVisible]);

  // Scroll-based card animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const cardIndex = parseInt(entry.target.getAttribute('data-card-index') || '0');
            setVisibleCards(prev => {
              const newSet = new Set(prev);
              newSet.add(cardIndex);
              return newSet;
            });
          }
        });
      },
      { threshold: 0.3, rootMargin: '50px' }
    );

    // Observe all feature cards
    const cards = document.querySelectorAll('[data-card-index]');
    cards.forEach(card => observer.observe(card));

    return () => {
      cards.forEach(card => observer.unobserve(card));
    };
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Animate stats counter
  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const stepDuration = duration / steps;
    
    const targets = { orders: 25000, customers: 5000, platforms: 15 };
    let step = 0;
    
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      setStatsCounter({
        orders: Math.floor(targets.orders * progress),
        customers: Math.floor(targets.customers * progress),
        platforms: Math.floor(targets.platforms * progress)
      });
      
      if (step >= steps) clearInterval(timer);
    }, stepDuration);
    
    return () => clearInterval(timer);
  }, []);

  const testimonials = [
    {
      name: "Priya Sharma",
      role: "Content Creator",
      content: "Silk Route helped me grow my Instagram from 2K to 50K followers in just 3 months! Amazing service and support.",
      rating: 5
    },
    {
      name: "Rohit Patel",
      role: "Digital Marketer", 
      content: "Best SMM panel I've used. Fast delivery, genuine engagement, and great customer support. Highly recommended!",
      rating: 5
    },
    {
      name: "Ananya Singh",
      role: "Influencer",
      content: "The quality of followers and engagement is outstanding. My brand partnerships increased significantly!",
      rating: 5
    },
    {
      name: "Vikash Kumar",
      role: "YouTuber",
      content: "My YouTube channel growth was stuck for months. After using Silk Route, I gained 10K subscribers in 2 weeks!",
      rating: 5
    },
    {
      name: "Neha Gupta",
      role: "Fashion Blogger",
      content: "Real followers, instant delivery, and amazing customer service. Silk Route is definitely the best in India!",
      rating: 5
    },
    {
      name: "Arjun Mehta",
      role: "Business Owner",
      content: "Helped my business page reach thousands of potential customers. ROI was incredible and service was professional.",
      rating: 5
    },
    {
      name: "Pooja Rani",
      role: "Travel Influencer",
      content: "Safe, secure, and effective. My Instagram engagement doubled within a week. Highly recommend to all content creators!",
      rating: 5
    }
  ];



  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Enhanced Navigation */}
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
      {/* Modern Hero Section */}
      <section className="relative bg-gradient-to-br from-gray-50 to-blue-50 py-20 lg:py-32 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-gradient-to-r from-blue-200/30 to-purple-200/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-gradient-to-r from-purple-200/20 to-pink-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-indigo-200/15 to-purple-200/15 rounded-full blur-3xl animate-spin-slow"></div>
          
          {/* Floating particles */}
          <div className="absolute top-20 left-20 w-4 h-4 bg-blue-400 rounded-full opacity-60 animate-float"></div>
          <div className="absolute top-40 right-32 w-3 h-3 bg-purple-400 rounded-full opacity-40 animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-32 left-1/3 w-2 h-2 bg-pink-400 rounded-full opacity-50 animate-float" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center">
            <Badge className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 text-sm font-semibold rounded-full shadow-lg border border-white/20 backdrop-blur-sm">
              🚀 Welcome to Silk Route - India's Leading Platform
            </Badge>
            <h1 className="text-6xl md:text-8xl font-black text-gray-900 mb-8 leading-[0.9] tracking-tight">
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
              <br />
              <span className="text-4xl md:text-5xl">Growth Today!</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-4xl mx-auto leading-relaxed">
              Get real likes, followers, views, and engagement from Silk Route, India's most trusted social media marketplace. 
              <span className="font-semibold text-silk-blue"> Fast delivery, competitive prices, and 24/7 support.</span>
            </p>
            
            {/* Trust indicators */}
            <div className="flex flex-wrap justify-center items-center gap-6 mb-10 text-sm text-gray-600 animate-slide-up" style={{ animationDelay: '0.5s' }}>
              <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-200">
                <CheckCircle className="w-5 h-5 text-green-500 animate-bounce-gentle" />
                <span>100% Safe & Secure</span>
              </div>
              <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-200">
                <Zap className="w-5 h-5 text-yellow-500 animate-bounce-gentle" style={{ animationDelay: '0.5s' }} />
                <span>Instant Start</span>
              </div>
              <div className="flex items-center gap-2 hover:scale-105 transition-transform duration-200">
                <Shield className="w-5 h-5 text-blue-500 animate-bounce-gentle" style={{ animationDelay: '1s' }} />
                <span>Money Back Guarantee</span>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 animate-scale-in" style={{ animationDelay: '0.7s' }}>
              <Link href="/register">
                <Button size="lg" className="bg-gradient-to-r from-silk-red to-pink-600 hover:from-silk-red/90 hover:to-pink-600/90 text-white text-lg px-10 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 animate-pulse-subtle">
                  Start Boosting Now
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-lg px-10 py-4 rounded-full border-2 hover:bg-gray-50 transition-all duration-300 hover:scale-105">
                <Play className="mr-2 w-5 h-5 transition-transform group-hover:scale-110" />
                View Demo
              </Button>
            </div>
            
            {/* Live Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.9s' }}>
              <div className="text-center group">
                <div className="text-3xl md:text-4xl font-bold text-silk-blue mb-2 transition-all duration-300 group-hover:scale-110">{statsCounter.orders.toLocaleString()}+</div>
                <div className="text-sm text-gray-600 uppercase tracking-wide">Orders Completed</div>
              </div>
              <div className="text-center group">
                <div className="text-3xl md:text-4xl font-bold text-silk-purple mb-2 transition-all duration-300 group-hover:scale-110">{statsCounter.customers.toLocaleString()}+</div>
                <div className="text-sm text-gray-600 uppercase tracking-wide">Happy Customers</div>
              </div>
              <div className="text-center group">
                <div className="text-3xl md:text-4xl font-bold text-silk-red mb-2 transition-all duration-300 group-hover:scale-110">{statsCounter.platforms}+</div>
                <div className="text-sm text-gray-600 uppercase tracking-wide">Platforms Supported</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="why-choose-heading" className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {whyChooseText}
              <span className={`${whyChooseCursor ? 'opacity-100' : 'opacity-0'} transition-opacity duration-100`}>|</span>
            </h2>
            <p className="text-gray-600 text-xl max-w-3xl mx-auto">Trusted by thousands of content creators and businesses across India</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card 
              data-card-index="0"
              className={`group p-8 shadow-xl transition-all duration-700 border-0 bg-white cursor-pointer transform ${
                visibleCards.has(0) ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
            >
              <CardContent className="pt-6">
                <div className={`w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 transform transition-all duration-500 ${
                  visibleCards.has(0) ? 'scale-100 rotate-0' : 'scale-75 rotate-12'
                } group-active:scale-110 md:group-hover:scale-110`}>
                  <Zap className="text-white w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">Lightning Fast</h3>
                <p className="text-gray-600 text-lg leading-relaxed">Get your orders processed and delivered within minutes. Our automated systems ensure instant start for most services.</p>
              </CardContent>
            </Card>

            <Card 
              data-card-index="1"
              className={`group p-8 shadow-xl transition-all duration-700 border-0 bg-white cursor-pointer transform ${
                visibleCards.has(1) ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
              style={{ transitionDelay: visibleCards.has(1) ? '100ms' : '0ms' }}
            >
              <CardContent className="pt-6">
                <div className={`w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 transform transition-all duration-500 ${
                  visibleCards.has(1) ? 'scale-100 rotate-0' : 'scale-75 rotate-12'
                } group-active:scale-110 md:group-hover:scale-110`}>
                  <Shield className="text-white w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">100% Safe & Secure</h3>
                <p className="text-gray-600 text-lg leading-relaxed">All our services are completely safe and comply with platform guidelines. Your account security is our top priority.</p>
              </CardContent>
            </Card>

            <Card 
              data-card-index="2"
              className={`group p-8 shadow-xl transition-all duration-700 border-0 bg-white cursor-pointer transform ${
                visibleCards.has(2) ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
              style={{ transitionDelay: visibleCards.has(2) ? '200ms' : '0ms' }}
            >
              <CardContent className="pt-6">
                <div className={`w-16 h-16 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-6 transform transition-all duration-500 ${
                  visibleCards.has(2) ? 'scale-100 rotate-0' : 'scale-75 rotate-12'
                } group-active:scale-110 md:group-hover:scale-110`}>
                  <Clock className="text-white w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-gray-900">24/7 Support</h3>
                <p className="text-gray-600 text-lg leading-relaxed">Our dedicated support team is available round the clock to help you. Get instant assistance via chat or email.</p>
              </CardContent>
            </Card>
          </div>

          {/* Additional Features Grid */}
          <div className="grid md:grid-cols-4 gap-6">
            <div 
              data-card-index="3"
              className={`text-center p-6 group cursor-pointer rounded-2xl transition-all duration-700 transform ${
                visibleCards.has(3) ? 'translate-y-0 opacity-100 scale-100 bg-white shadow-xl' : 'translate-y-8 opacity-0 scale-95 bg-gray-50'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
              style={{ transitionDelay: visibleCards.has(3) ? '300ms' : '0ms' }}
            >
              <div className={`w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-700 ${
                visibleCards.has(3) ? 'scale-100 bg-green-200' : 'scale-75 bg-green-100'
              } group-active:scale-110 md:group-hover:scale-110 md:group-hover:bg-green-200 md:group-hover:shadow-lg`}>
                <CheckCircle className={`w-6 h-6 text-green-600 transition-all duration-500 ${visibleCards.has(3) ? 'animate-pulse' : ''}`} />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 group-active:text-green-700 md:group-hover:text-green-700 transition-colors duration-300">Money Back Guarantee</h4>
              <p className="text-sm text-gray-600 group-active:text-green-600 md:group-hover:text-green-600 transition-colors duration-300">100% refund if not satisfied</p>
            </div>
            <div 
              data-card-index="4"
              className={`text-center p-6 group cursor-pointer rounded-2xl transition-all duration-700 transform ${
                visibleCards.has(4) ? 'translate-y-0 opacity-100 scale-100 bg-white shadow-xl' : 'translate-y-8 opacity-0 scale-95 bg-gray-50'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
              style={{ transitionDelay: visibleCards.has(4) ? '400ms' : '0ms' }}
            >
              <div className={`w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-700 ${
                visibleCards.has(4) ? 'scale-100 bg-blue-200' : 'scale-75 bg-blue-100'
              } group-active:scale-110 md:group-hover:scale-110 md:group-hover:bg-blue-200 md:group-hover:shadow-lg`}>
                <Users className={`w-6 h-6 text-blue-600 transition-all duration-700 ${visibleCards.has(4) ? 'animate-pulse' : ''}`} />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 group-active:text-blue-700 md:group-hover:text-blue-700 transition-colors duration-300">Real Users</h4>
              <p className="text-sm text-gray-600 group-active:text-blue-600 md:group-hover:text-blue-600 transition-colors duration-300">Genuine followers and engagement</p>
            </div>
            <div 
              data-card-index="5"
              className={`text-center p-6 group cursor-pointer rounded-2xl transition-all duration-700 transform ${
                visibleCards.has(5) ? 'translate-y-0 opacity-100 scale-100 bg-white shadow-xl' : 'translate-y-8 opacity-0 scale-95 bg-gray-50'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
              style={{ transitionDelay: visibleCards.has(5) ? '500ms' : '0ms' }}
            >
              <div className={`w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-700 ${
                visibleCards.has(5) ? 'scale-100 bg-purple-200' : 'scale-75 bg-purple-100'
              } group-active:scale-110 md:group-hover:scale-110 md:group-hover:bg-purple-200 md:group-hover:shadow-lg`}>
                <TrendingUpIcon className={`w-6 h-6 text-purple-600 transition-all duration-1000 ${visibleCards.has(5) ? 'animate-pulse' : ''}`} />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 group-active:text-purple-700 md:group-hover:text-purple-700 transition-colors duration-300">Gradual Delivery</h4>
              <p className="text-sm text-gray-600 group-active:text-purple-600 md:group-hover:text-purple-600 transition-colors duration-300">Natural growth patterns</p>
            </div>
            <div 
              data-card-index="6"
              className={`text-center p-6 group cursor-pointer rounded-2xl transition-all duration-700 transform ${
                visibleCards.has(6) ? 'translate-y-0 opacity-100 scale-100 bg-white shadow-xl' : 'translate-y-8 opacity-0 scale-95 bg-gray-50'
              } active:scale-95 md:hover:scale-105 md:hover:shadow-2xl`}
              style={{ transitionDelay: visibleCards.has(6) ? '600ms' : '0ms' }}
            >
              <div className={`w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 transition-all duration-700 ${
                visibleCards.has(6) ? 'scale-100 bg-orange-200' : 'scale-75 bg-orange-100'
              } group-active:scale-110 md:group-hover:scale-110 md:group-hover:bg-orange-200 md:group-hover:shadow-lg`}>
                <Star className={`w-6 h-6 text-orange-600 transition-all duration-1000 ${visibleCards.has(6) ? 'animate-spin' : ''}`} />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2 group-active:text-orange-700 md:group-hover:text-orange-700 transition-colors duration-300">Premium Quality</h4>
              <p className="text-sm text-gray-600 group-active:text-orange-600 md:group-hover:text-orange-600 transition-colors duration-300">High retention rates</p>
            </div>
          </div>
        </div>
      </section>
      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">What Our Customers Say</h2>
            <p className="text-gray-600 text-xl max-w-3xl mx-auto">Join thousands of satisfied customers who have transformed their social media presence</p>
          </div>
          
          <div className="relative max-w-4xl mx-auto">
            <Carousel 
              className="w-full"
              opts={{
                align: "start",
                loop: true,
                skipSnaps: false,
                dragFree: true,
              }}
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {testimonials.map((testimonial, index) => (
                  <CarouselItem key={index} className="pl-2 md:pl-4">
                    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-2xl p-8 md:p-12 h-full group hover:shadow-3xl transition-all duration-300 hover:scale-[1.02]">
                      <CardContent className="pt-0 flex flex-col h-full">
                        <div className="flex justify-center mb-6">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star key={i} className="w-6 h-6 text-yellow-400 fill-current group-hover:scale-110 transition-transform duration-200" style={{ animationDelay: `${i * 0.1}s` }} />
                          ))}
                        </div>
                        <blockquote className="text-xl md:text-2xl text-gray-700 text-center mb-8 leading-relaxed italic flex-grow">
                          "{testimonial.content}"
                        </blockquote>
                        <div className="text-center">
                          <div className="font-bold text-gray-900 text-lg mb-1 group-hover:text-silk-blue transition-colors duration-300">{testimonial.name}</div>
                          <div className="text-gray-600 group-hover:text-gray-700 transition-colors duration-300">{testimonial.role}</div>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              
              {/* Custom Navigation Buttons */}
              <CarouselPrevious className="absolute -left-4 md:-left-12 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white border-2 border-silk-blue/20 hover:border-silk-blue text-silk-blue hover:text-silk-blue shadow-lg hover:shadow-xl transition-all duration-300 w-12 h-12 rounded-full">
                <ChevronLeft className="h-6 w-6" />
              </CarouselPrevious>
              <CarouselNext className="absolute -right-4 md:-right-12 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white border-2 border-silk-blue/20 hover:border-silk-blue text-silk-blue hover:text-silk-blue shadow-lg hover:shadow-xl transition-all duration-300 w-12 h-12 rounded-full">
                <ChevronRight className="h-6 w-6" />
              </CarouselNext>
            </Carousel>
            
            
          </div>
        </div>
      </section>
      {/* Platforms Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Supported Platforms</h2>
            <p className="text-gray-600 text-xl max-w-3xl mx-auto">Boost your presence across all major social media platforms with our comprehensive services</p>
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
              <div key={platform.name} className="group bg-white rounded-2xl p-6 hover:shadow-xl transition-all duration-300 text-center hover:scale-105">
                <div className={`w-16 h-16 ${platform.color} rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <i className={`${platform.icon} text-white text-2xl`}></i>
                </div>
                <span className="font-semibold text-gray-800 text-lg">{platform.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-silk-blue via-silk-purple to-silk-red relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>
        
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Ready to Grow Your 
            <br />
            <span className="text-yellow-300">Social Media?</span>
          </h2>
          <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-4xl mx-auto leading-relaxed">
            Join thousands of satisfied customers who have boosted their social media presence with Silk Route. 
            Start your growth journey today with India's most trusted SMM panel.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
            <Link href="/register">
              <Button size="lg" className="bg-white text-silk-blue hover:bg-gray-100 text-xl px-12 py-6 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 font-semibold">
                Get Started Today
                <ArrowRight className="ml-3 w-6 h-6" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="inline-flex items-center justify-center gap-2 whitespace-nowrap ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 h-11 border-2 border-white text-white hover:bg-white hover:text-silk-blue text-xl px-12 py-6 rounded-full transition-all duration-300 font-semibold bg-[#3c83f6]">
                Login to Account
              </Button>
            </Link>
          </div>
          
          {/* Trust badges */}
          <div className="flex flex-wrap justify-center items-center gap-8 text-white/80">
            <div className="flex items-center gap-2 text-lg">
              <Shield className="w-6 h-6" />
              <span>SSL Secured</span>
            </div>
            <div className="flex items-center gap-2 text-lg">
              <CheckCircle className="w-6 h-6" />
              <span>Money Back Guarantee</span>
            </div>
            <div className="flex items-center gap-2 text-lg">
              <Clock className="w-6 h-6" />
              <span>24/7 Support</span>
            </div>
          </div>
        </div>
      </section>
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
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
              <p className="text-gray-600 mb-4">
                Your trusted partner for authentic social media growth. Get real engagement, fast delivery, and 24/7 support.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-silk-blue transition-colors">
                  <i className="fab fa-twitter text-xl"></i>
                </a>
                <a href="https://instagram.com/kanu.04.meena" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-silk-blue transition-colors">
                  <i className="fab fa-instagram text-xl"></i>
                </a>
                <a href="#" className="text-gray-400 hover:text-silk-blue transition-colors">
                  <i className="fab fa-youtube text-xl"></i>
                </a>
              </div>
              <div className="flex items-center justify-start gap-2 mt-2">
                <span className="text-gray-500 text-sm">Follow us:</span>
                <a href="https://instagram.com/kanu.04.meena" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-silk-blue hover:underline transition-colors duration-300">
                  <i className="fab fa-instagram text-lg"></i>
                  <span className="text-sm">Kanhiya @kanu.04.meena</span>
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
                <li><a href="/login" className="hover:text-silk-blue transition-colors">Help Center - Raise Ticket</a></li>
                <li>
                  <span className="text-gray-500">Contact Us:</span><br />
                  <a href="mailto:kanumeena500@gmail.com" className="hover:text-silk-blue transition-colors">kanumeena500@gmail.com</a><br />
                  <a href="mailto:kanu1meena@gmail.com" className="hover:text-silk-blue transition-colors">kanu1meena@gmail.com</a>
                </li>
                <li><a href="/terms-of-service" className="hover:text-silk-blue transition-colors">Terms of Service</a></li>
                <li><a href="/privacy-policy" className="hover:text-silk-blue transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-200 mt-8 pt-8 text-center">
            <p className="text-gray-500 text-sm">
              © 2025 Silk Route. All rights reserved. | Founded & Owned by Kanhiya | Made With ❤️ for Social Media Growth
            </p>
          </div>
        </div>
      </footer>
      {/* FontAwesome for icons */}
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
    </div>
  );
}
