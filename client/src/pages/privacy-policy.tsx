import React from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPolicy() {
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
            <CardTitle className="text-3xl font-bold text-gray-800">Privacy Policy</CardTitle>
            <p className="text-gray-600">Effective Date: January 1, 2025</p>
          </CardHeader>
          <CardContent className="prose max-w-none">
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">1. Introduction</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Silk Route ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our social media services platform.
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-800 font-medium">
                    <strong>Important Notice:</strong> Silk Route operates as a reseller of social media marketing services. We partner with established service providers to deliver services to our customers. This policy covers how we handle your data in our role as a service reseller.
                  </p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">2. Information We Collect</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">2.1 Personal Information</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li><strong>Account Information:</strong> Name, email address, password</li>
                  <li><strong>Contact Details:</strong> Email addresses for communication</li>
                  <li><strong>Payment Information:</strong> Transaction details (processed securely)</li>
                  <li><strong>Profile Information:</strong> Optional profile details you provide</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">2.2 Service Information</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li><strong>Order Details:</strong> Services purchased, URLs, quantities</li>
                  <li><strong>Usage Data:</strong> How you interact with our platform</li>
                  <li><strong>Technical Data:</strong> IP address, browser type, device information</li>
                  <li><strong>Communication Records:</strong> Support tickets and messages</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">3. How We Use Your Information</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">3.1 Service Delivery</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>Process and fulfill your service orders</li>
                  <li>Provide customer support and assistance</li>
                  <li>Send order updates and notifications</li>
                  <li>Manage your account and preferences</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">3.2 Platform Improvement</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li>Analyze usage patterns to improve services</li>
                  <li>Develop new features and functionality</li>
                  <li>Monitor platform performance and security</li>
                  <li>Conduct quality assurance and testing</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">4. Information Sharing and Disclosure</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">4.1 We Do Not Sell Your Data</h3>
                <p className="text-gray-700 mb-4">We do not sell, trade, or rent your personal information to third parties.</p>

                <h3 className="text-xl font-medium text-gray-800 mb-2">4.2 Limited Sharing</h3>
                <p className="text-gray-700 mb-2">We may share information only in these circumstances:</p>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li><strong>Service Providers:</strong> Trusted partners who assist in operations</li>
                  <li><strong>Legal Requirements:</strong> When required by law or legal process</li>
                  <li><strong>Safety Concerns:</strong> To protect rights, property, or safety</li>
                  <li><strong>Business Transfers:</strong> In case of merger or acquisition (with notice)</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">5. Data Security</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">5.1 Security Measures</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li><strong>Encryption:</strong> Data encrypted in transit and at rest</li>
                  <li><strong>Access Controls:</strong> Limited access to authorized personnel</li>
                  <li><strong>Regular Audits:</strong> Security assessments and updates</li>
                  <li><strong>Secure Infrastructure:</strong> Protected servers and databases</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">5.2 Payment Security</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li><strong>PCI Compliance:</strong> Payment processing meets industry standards</li>
                  <li><strong>Secure Gateways:</strong> Trusted payment processors only</li>
                  <li><strong>No Storage:</strong> We do not store complete payment card details</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">6. Your Rights and Choices</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">6.1 Access Rights</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li><strong>View Your Data:</strong> Request copies of your information</li>
                  <li><strong>Account Dashboard:</strong> Access most data through your account</li>
                  <li><strong>Data Portability:</strong> Receive data in standard formats</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">6.2 Control Options</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li><strong>Update Information:</strong> Modify account details anytime</li>
                  <li><strong>Communication Preferences:</strong> Control notification settings</li>
                  <li><strong>Account Deletion:</strong> Request account and data removal</li>
                  <li><strong>Opt-Out:</strong> Unsubscribe from promotional communications</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">7. Cookies and Tracking</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">7.1 Cookie Usage</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6 mb-4">
                  <li><strong>Essential Cookies:</strong> Required for platform functionality</li>
                  <li><strong>Analytics Cookies:</strong> Help us improve user experience</li>
                  <li><strong>Preference Cookies:</strong> Remember your settings and choices</li>
                </ul>

                <h3 className="text-xl font-medium text-gray-800 mb-2">7.2 Cookie Control</h3>
                <ul className="text-gray-700 space-y-1 list-disc pl-6">
                  <li><strong>Browser Settings:</strong> Configure cookie preferences</li>
                  <li><strong>Opt-Out Options:</strong> Disable non-essential tracking</li>
                  <li><strong>Regular Review:</strong> Update preferences as needed</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">8. Contact Information</h2>
                
                <h3 className="text-xl font-medium text-gray-800 mb-2">8.1 Privacy Inquiries</h3>
                <p className="text-gray-700 mb-2">For questions about this Privacy Policy or your data:</p>
                <ul className="text-gray-700 space-y-1">
                  <li><strong>Email:</strong> kanumeena500@gmail.com or kanu1meena@gmail.com</li>
                  <li><strong>Support Tickets:</strong> Through our platform's help system</li>
                  <li><strong>Response Time:</strong> Within 72 hours for privacy requests</li>
                </ul>
              </section>

              <section className="border-t border-gray-200 pt-6">
                <p className="text-sm text-gray-600">
                  <strong>Last Updated:</strong> January 1, 2025
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  This Privacy Policy is designed to help you understand how Silk Route collects, uses, and protects your information. If you have any questions or concerns, please contact us using the information provided above.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}