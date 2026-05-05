'use client';

import { use } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { MainLayout } from '@/components/layout';
import { notFound } from 'next/navigation';

interface InfoPageProps {
  params: Promise<{ slug: string }>;
}

const infoPages: Record<string, { title: string; content: React.ReactNode }> = {
  about: {
    title: 'About Us',
    content: (
      <div className="space-y-6">
        <p>NutraWell is a leading e-commerce platform specializing in premium health supplements, powered by cutting-edge AI technology to deliver personalized recommendations.</p>
        <h3 className="text-xl font-semibold">Our Mission</h3>
        <p>We believe everyone deserves access to high-quality health supplements with intelligent guidance. Our AI-powered platform analyzes your health profile to recommend the perfect products for your unique needs.</p>
        <h3 className="text-xl font-semibold">Our Team</h3>
        <p>Founded in 2025, NutraWell brings together experts in nutrition science, artificial intelligence, and e-commerce to create a seamless shopping experience for health-conscious consumers.</p>
      </div>
    ),
  },
  faq: {
    title: 'Frequently Asked Questions',
    content: (
      <div className="space-y-6">
        {[
          { q: 'How does the AI recommendation work?', a: 'Our AI analyzes your health profile, symptoms, and preferences to suggest the most suitable supplements from our catalog using RAG (Retrieval-Augmented Generation) technology.' },
          { q: 'Are your products authentic?', a: 'Yes, all products are sourced directly from certified manufacturers and come with batch verification and expiry date tracking.' },
          { q: 'What payment methods do you accept?', a: 'We accept VNPay, Momo, bank transfer, and major credit/debit cards (Visa, Mastercard).' },
          { q: 'How long does shipping take?', a: 'Standard delivery takes 3-5 business days nationwide. Express delivery is available for 1-2 business days.' },
          { q: 'Can I return products?', a: 'Yes, we offer a 30-day return policy for unopened products in original packaging.' },
        ].map((item) => (
          <div key={item.q} className="border-b pb-4 last:border-0">
            <h3 className="font-semibold text-foreground mb-2">{item.q}</h3>
            <p className="text-muted-foreground">{item.a}</p>
          </div>
        ))}
      </div>
    ),
  },
  shipping: {
    title: 'Shipping Information',
    content: (
      <div className="space-y-6">
        <h3 className="text-xl font-semibold">Delivery Options</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b bg-slate-50">
                <th className="text-left p-4 font-medium">Method</th>
                <th className="text-left p-4 font-medium">Timeline</th>
                <th className="text-left p-4 font-medium">Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b"><td className="p-4">Standard</td><td className="p-4">3-5 business days</td><td className="p-4">Free on orders over 500,000₫</td></tr>
              <tr className="border-b"><td className="p-4">Express</td><td className="p-4">1-2 business days</td><td className="p-4">50,000₫</td></tr>
              <tr><td className="p-4">Same Day</td><td className="p-4">Within 24 hours (HCM/HN)</td><td className="p-4">80,000₫</td></tr>
            </tbody>
          </table>
        </div>
        <p>All orders are carefully packaged to maintain product quality during transit. Supplements requiring temperature control are shipped in insulated packaging.</p>
      </div>
    ),
  },
  returns: {
    title: 'Return Policy',
    content: (
      <div className="space-y-6">
        <p>We want you to be completely satisfied with your purchase. If you&apos;re not happy, we offer hassle-free returns.</p>
        <h3 className="text-xl font-semibold">Return Conditions</h3>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground">
          <li>Products must be returned within 30 days of delivery</li>
          <li>Items must be unopened and in original packaging</li>
          <li>A valid order number is required</li>
          <li>Refunds are processed within 5-7 business days</li>
        </ul>
        <h3 className="text-xl font-semibold">How to Return</h3>
        <p>Contact our support team at <a href="mailto:support@nutrawell.com" className="text-primary hover:underline">support@nutrawell.com</a> to initiate a return.</p>
      </div>
    ),
  },
  contact: {
    title: 'Contact Us',
    content: (
      <div className="space-y-6">
        <p>We&apos;d love to hear from you. Reach out through any of the channels below.</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-6 rounded-xl bg-slate-50 border">
            <h3 className="font-semibold mb-2">📧 Email</h3>
            <p className="text-muted-foreground">support@nutrawell.com</p>
            <p className="text-sm text-muted-foreground mt-1">Response within 24 hours</p>
          </div>
          <div className="p-6 rounded-xl bg-slate-50 border">
            <h3 className="font-semibold mb-2">📞 Phone</h3>
            <p className="text-muted-foreground">+84 123 456 789</p>
            <p className="text-sm text-muted-foreground mt-1">Mon-Fri 8am-6pm (GMT+7)</p>
          </div>
          <div className="p-6 rounded-xl bg-slate-50 border">
            <h3 className="font-semibold mb-2">📍 Address</h3>
            <p className="text-muted-foreground">123 Nguyễn Huệ, District 1, Ho Chi Minh City</p>
          </div>
          <div className="p-6 rounded-xl bg-slate-50 border">
            <h3 className="font-semibold mb-2">💬 Live Chat</h3>
            <p className="text-muted-foreground">Available 24/7 via our AI Assistant</p>
          </div>
        </div>
      </div>
    ),
  },
  privacy: {
    title: 'Privacy Policy',
    content: (
      <div className="space-y-6">
        <p>Your privacy is important to us. This policy outlines how NutraWell collects, uses, and protects your personal data.</p>
        <h3 className="text-xl font-semibold">Data We Collect</h3>
        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
          <li>Account information (name, email, phone)</li>
          <li>Health profile data (used for AI recommendations)</li>
          <li>Order history and preferences</li>
          <li>Usage analytics (anonymized)</li>
        </ul>
        <h3 className="text-xl font-semibold">How We Use Your Data</h3>
        <p className="text-muted-foreground">Your data is used exclusively for order processing, AI-powered product recommendations, and improving our services. We never sell your personal information to third parties.</p>
        <h3 className="text-xl font-semibold">Data Protection</h3>
        <p className="text-muted-foreground">All personal data is encrypted using industry-standard AES-256 encryption. Health profile data is processed locally and never shared externally.</p>
      </div>
    ),
  },
  terms: {
    title: 'Terms of Service',
    content: (
      <div className="space-y-6">
        <p>By using NutraWell, you agree to the following terms and conditions.</p>
        <h3 className="text-xl font-semibold">General Terms</h3>
        <p className="text-muted-foreground">NutraWell provides an e-commerce platform for health supplements. Product availability and pricing are subject to change without notice.</p>
        <h3 className="text-xl font-semibold">User Responsibilities</h3>
        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
          <li>Provide accurate account information</li>
          <li>Consult a healthcare professional before using supplements</li>
          <li>Use AI recommendations as guidance, not medical advice</li>
        </ul>
        <h3 className="text-xl font-semibold">Disclaimer</h3>
        <p className="text-muted-foreground">AI-powered recommendations are based on product data and user profiles. They do not constitute medical advice. Always consult with a qualified healthcare provider.</p>
      </div>
    ),
  },
  cookies: {
    title: 'Cookie Policy',
    content: (
      <div className="space-y-6">
        <p>NutraWell uses cookies to enhance your browsing experience and provide personalized content.</p>
        <h3 className="text-xl font-semibold">Types of Cookies</h3>
        <ul className="list-disc list-inside space-y-1 text-muted-foreground">
          <li><strong>Essential:</strong> Required for basic site functionality</li>
          <li><strong>Analytics:</strong> Help us understand how visitors use our site</li>
          <li><strong>Preferences:</strong> Remember your settings and preferences</li>
          <li><strong>Marketing:</strong> Used to deliver relevant advertisements</li>
        </ul>
      </div>
    ),
  },
  careers: {
    title: 'Careers at NutraWell',
    content: (
      <div className="space-y-6">
        <p>Join our team and help revolutionize the health supplement industry with AI technology.</p>
        <h3 className="text-xl font-semibold">Open Positions</h3>
        <div className="space-y-4">
          {[
            { role: 'Senior Backend Engineer (Java)', dept: 'Engineering', loc: 'Ho Chi Minh City' },
            { role: 'AI/ML Engineer (Python)', dept: 'AI Team', loc: 'Remote' },
            { role: 'Frontend Developer (React/Next.js)', dept: 'Engineering', loc: 'Ho Chi Minh City' },
            { role: 'Product Designer', dept: 'Design', loc: 'Ho Chi Minh City' },
          ].map((j) => (
            <div key={j.role} className="p-4 border rounded-xl hover:border-primary/50 transition-colors">
              <h4 className="font-semibold text-foreground">{j.role}</h4>
              <p className="text-sm text-muted-foreground">{j.dept} • {j.loc}</p>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground">Send your resume to <a href="mailto:careers@nutrawell.com" className="text-primary hover:underline">careers@nutrawell.com</a></p>
      </div>
    ),
  },
  blog: {
    title: 'Blog',
    content: (
      <div className="space-y-6">
        <p className="text-muted-foreground">Stay updated with the latest health tips, product news, and AI innovations.</p>
        <div className="space-y-6">
          {[
            { title: 'How AI is Revolutionizing Supplement Recommendations', date: 'March 20, 2026', excerpt: 'Discover how our RAG-powered AI chatbot helps customers find the perfect supplements.' },
            { title: '5 Essential Vitamins for Work-from-Home Professionals', date: 'March 15, 2026', excerpt: 'Working from home? These supplements can help maintain your energy and focus.' },
            { title: 'Understanding Expiry Dates on Health Supplements', date: 'March 10, 2026', excerpt: 'Learn why expiry dates matter and how we use AI to manage inventory.' },
          ].map((post) => (
            <div key={post.title} className="p-6 rounded-xl border hover:border-primary/50 transition-colors">
              <p className="text-sm text-muted-foreground mb-2">{post.date}</p>
              <h3 className="text-lg font-semibold text-foreground mb-2">{post.title}</h3>
              <p className="text-muted-foreground">{post.excerpt}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  press: {
    title: 'Press & Media',
    content: (
      <div className="space-y-6">
        <p>For media inquiries, contact us at <a href="mailto:press@nutrawell.com" className="text-primary hover:underline">press@nutrawell.com</a></p>
        <h3 className="text-xl font-semibold">Recent Coverage</h3>
        <p className="text-muted-foreground">NutraWell has been featured in various publications for our innovative use of AI in health supplement retail.</p>
      </div>
    ),
  },
  partners: {
    title: 'Partners',
    content: (
      <div className="space-y-6">
        <p>We partner with leading supplement manufacturers and health organizations to ensure product quality.</p>
        <p className="text-muted-foreground">Interested in partnering with NutraWell? Contact us at <a href="mailto:partners@nutrawell.com" className="text-primary hover:underline">partners@nutrawell.com</a></p>
      </div>
    ),
  },
  'track-order': {
    title: 'Track Your Order',
    content: (
      <div className="space-y-6">
        <p>Enter your order number below to track its current status.</p>
        <div className="max-w-md">
          <label className="block text-sm font-medium mb-2">Order Number</label>
          <div className="flex gap-3">
            <input type="text" placeholder="e.g. ORD-2026-001" className="flex-1 px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary/50" />
            <button className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-colors">Track</button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">You can also check your order status in <Link href="/orders" className="text-primary hover:underline">My Orders</Link> if you&apos;re logged in.</p>
      </div>
    ),
  },
};

export default function InfoPage({ params }: InfoPageProps) {
  const { slug } = use(params);

  const page = infoPages[slug];
  if (!page) {
    notFound();
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-transparent">
        <section className="bg-gradient-to-br from-primary/5 to-emerald-400/5 border-b">
          <div className="container mx-auto px-4 py-10">
            <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
            <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl md:text-4xl font-bold text-foreground">
              {page.title}
            </motion.h1>
          </div>
        </section>

        <section className="container mx-auto px-4 py-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="prose prose-slate max-w-3xl">
            {page.content}
          </motion.div>
        </section>
      </div>
    </MainLayout>
  );
}
