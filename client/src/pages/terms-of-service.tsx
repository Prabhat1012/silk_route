import React from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-gray-800">Terms of Service</CardTitle>
            <p className="text-gray-600">Effective Date: January 1, 2025</p>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Introduction</h2>
                <p className="text-gray-700 leading-relaxed">
                  Welcome to Silk Route, a social media services platform. These Terms of Service ("Terms") govern your use of our website and services. By accessing or using our services, you agree to be bound by these Terms.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Company Information</h2>
                <ul className="text-gray-700 space-y-2">
                  <li><strong>Company Name:</strong> Silk Route</li>
                  <li><strong>Service Type:</strong> Social Media Growth Services</li>
                  <li><strong>Contact Emails:</strong> kanumeena500@gmail.com, kanu1meena@gmail.com</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. Services Provided</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-blue-800 font-medium">
                    <strong>Important Notice:</strong> Silk Route operates as a reseller of social media marketing services. We do not provide services directly but partner with established service providers to deliver quality results.
                  </p>
                </div>
                <p className="text-gray-700 mb-3">Silk Route facilitates social media marketing services including but not limited to:</p>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>Instagram followers, likes, views, and engagement</li>
                  <li>Facebook page likes and engagement</li>
                  <li>YouTube views, subscribers, and engagement</li>
                  <li>TikTok followers, likes, and views</li>
                  <li>Other social media platform services</li>
                </ul>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">3.1 Service Delivery Model</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li>We act as an intermediary between customers and service providers</li>
                  <li>All services are sourced from trusted third-party providers</li>
                  <li>We ensure quality control and customer satisfaction</li>
                  <li>Service delivery times may vary based on provider availability</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. User Responsibilities</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">4.1 Account Registration</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>You must provide accurate and complete information</li>
                  <li>You are responsible for maintaining account security</li>
                  <li>You must be at least 18 years old to use our services</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">4.2 Acceptable Use</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>Services must be used for legitimate promotional purposes</li>
                  <li>You may not use services for illegal or harmful activities</li>
                  <li>You may not resell or redistribute our services without permission</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">4.3 Content Guidelines</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li>URLs provided must be publicly accessible</li>
                  <li>Content must comply with platform-specific terms of service</li>
                  <li>No illegal, harmful, or offensive content</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Payment Terms</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">5.1 Pricing and Billing</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>All prices are displayed in Indian Rupees (INR)</li>
                  <li>Payment is required before service delivery</li>
                  <li>Refunds are subject to our refund policy</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">5.2 Fund Requests</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li>Manual fund addition requests require verification</li>
                  <li>Processing time: 1-24 hours for approval</li>
                  <li>Valid payment proof required for all requests</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Service Delivery</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">6.1 Delivery Timeline</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>Service delivery typically begins within 24 hours</li>
                  <li>Completion time varies by service type and quantity</li>
                  <li>We provide order tracking and progress updates</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">6.2 Service Quality</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li>We guarantee high-quality, authentic engagement</li>
                  <li>Services comply with platform guidelines</li>
                  <li>Replacement guarantee for any service quality issues</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Refund Policy</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">7.1 Eligible Refunds</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>Non-delivery of services within specified timeframe</li>
                  <li>Significant quality issues that cannot be resolved</li>
                  <li>Technical errors resulting in incorrect service delivery</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">7.2 Non-Refundable Situations</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li>Partial delivery of services</li>
                  <li>Changes in social media platform algorithms</li>
                  <li>Account suspension or deletion by platform (not our fault)</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Contact Information</h2>
                <p className="text-gray-700 mb-2">For questions about these Terms, contact us:</p>
                <ul className="text-gray-700 space-y-1">
                  <li><strong>Email:</strong> kanumeena500@gmail.com or kanu1meena@gmail.com</li>
                  <li><strong>Support:</strong> Available through our ticket system</li>
                  <li><strong>Response Time:</strong> Within 24 hours</li>
                </ul>
              </section>

              <section className="border-t border-gray-200 pt-6">
                <p className="text-sm text-gray-600">
                  <strong>Last Updated:</strong> January 1, 2025
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  By using Silk Route services, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}