'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  ArrowRight, Send, Shield, Clock, TrendingUp, Globe, Users, Star,
  ChevronRight, CheckCircle2, Zap, Banknote, BarChart3, Gift, Lock,
  Smartphone, CreditCard, Building2, Quote
} from 'lucide-react';

const liveRates = [
  { from: 'USD', to: 'BDT', rate: 121.45, change: +0.32 },
  { from: 'SAR', to: 'BDT', rate: 32.38, change: -0.05 },
  { from: 'AED', to: 'BDT', rate: 33.08, change: +0.15 },
  { from: 'MYR', to: 'BDT', rate: 25.87, change: +0.08 },
  { from: 'QAR', to: 'BDT', rate: 33.38, change: -0.12 },
  { from: 'KWD', to: 'BDT', rate: 395.20, change: +1.50 },
];

const features = [
  {
    icon: Send,
    title: 'Instant Transfers',
    desc: 'Send money to Bangladesh in minutes, not days. Real-time processing with instant confirmation.',
    color: 'emerald',
  },
  {
    icon: Shield,
    title: 'Bank-Grade Security',
    desc: 'End-to-end encryption, two-factor authentication, and compliance with international regulations.',
    color: 'teal',
  },
  {
    icon: Banknote,
    title: 'Best Exchange Rates',
    desc: 'Compare rates across multiple providers and choose the best deal. Save up to 8% on every transfer.',
    color: 'amber',
  },
  {
    icon: Clock,
    title: 'Real-Time Tracking',
    desc: 'Track every stage of your transfer from submission to delivery with live status updates.',
    color: 'blue',
  },
  {
    icon: Gift,
    title: 'Govt. Incentives',
    desc: 'Get 2% government incentive on remittances sent through official banking channels.',
    color: 'purple',
  },
  {
    icon: Smartphone,
    title: 'Mobile Wallet Delivery',
    desc: 'Send directly to bKash, Nagad, Rocket and other mobile wallets in Bangladesh.',
    color: 'rose',
  },
];

const howItWorks = [
  { step: 1, title: 'Register & Verify KYC', desc: 'Complete a simple 4-step identity verification with passport and NID upload.', icon: CheckCircle2 },
  { step: 2, title: 'Add Beneficiary', desc: 'Add your family member\'s bank account or mobile wallet details in Bangladesh.', icon: Users },
  { step: 3, title: 'Send Money', desc: 'Choose the best exchange rate, enter amount, and pay via card, bank, or wallet.', icon: Send },
  { step: 4, title: 'Track & Deliver', desc: 'Track your transfer in real-time. Funds delivered within minutes to hours.', icon: BarChart3 },
];

const testimonials = [
  { name: 'Rahim Uddin', location: 'Saudi Arabia', quote: 'I send money home every month. This platform saves me almost 500 BDT per transfer compared to my old method. The bKash delivery is instant!', rating: 5, avatar: 'R' },
  { name: 'Fatima Begum', location: 'UAE', quote: 'The KYC process was smooth and I was verified within hours. The government incentive on top of great rates is amazing.', rating: 5, avatar: 'F' },
  { name: 'Karim Hossain', location: 'Malaysia', quote: 'As a business owner, the corporate dashboard helps me manage payroll for 50+ workers seamlessly. Bulk transfers save so much time.', rating: 4, avatar: 'K' },
  { name: 'Nasreen Akter', location: 'Qatar', quote: 'I love the rate alert feature. It notifies me when the rate hits my target so I can send at the best time. Very thoughtful!', rating: 5, avatar: 'N' },
];

const stats = [
  { label: 'Transfers Processed', value: '2.4M+', icon: Send },
  { label: 'Countries Covered', value: '45+', icon: Globe },
  { label: 'Users Trust Us', value: '180K+', icon: Users },
  { label: 'Avg. Delivery Time', value: '< 30 min', icon: Clock },
];

const receivingMethods = [
  { icon: Building2, label: 'Bank Transfer', desc: 'Direct to any bank account in Bangladesh' },
  { icon: Smartphone, label: 'Mobile Wallet', desc: 'bKash, Nagad, Rocket, Upay' },
  { icon: CreditCard, label: 'Cash Pickup', desc: 'Pick up from agent locations' },
  { icon: Zap, label: 'ATM Withdrawal', desc: 'Withdraw without a bank card' },
];

export default function RemittanceLanding() {
  const { setCurrentView, setShowAuthDialog, setAuthMode, currentUser } = useAppStore();
  const [sendAmount, setSendAmount] = useState('1000');

  const calcReceive = () => {
    const amount = parseFloat(sendAmount) || 0;
    const rate = 121.45;
    const fee = amount * 0.005;
    const receive = (amount - fee) * rate;
    return { fee: fee.toFixed(2), receive: receive.toFixed(2) };
  };

  const { fee, receive } = calcReceive();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-teal-300 rounded-full blur-3xl" />
          <div className="absolute top-40 right-40 w-48 h-48 bg-yellow-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-emerald-500/30 text-emerald-100 border-emerald-400/30 hover:bg-emerald-500/40">
                <Lock className="h-3 w-3 mr-1" /> Licensed Remittance Platform
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Send Money Home<br />
                <span className="text-yellow-300">Fast, Safe & Affordable</span>
              </h1>
              <p className="text-lg md:text-xl text-emerald-100 max-w-xl mb-8">
                The trusted remittance platform for migrant workers. Best exchange rates, lowest fees, and instant delivery to Bangladesh — with 2% government incentive.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold text-lg px-8 h-12"
                  onClick={() => currentUser ? setCurrentView('remittance-send') : (setShowAuthDialog(true), setAuthMode('register'))}>
                  Send Money Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold text-lg px-8 h-12"
                  onClick={() => setCurrentView('remittance-rates')}>
                  Compare Rates
                </Button>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-emerald-200">
                <div className="flex items-center gap-1"><Shield className="h-4 w-4" /> Central Bank Licensed</div>
                <div className="flex items-center gap-1"><Lock className="h-4 w-4" /> 256-bit SSL</div>
              </div>
            </div>

            {/* Quick Calculator */}
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Calculator</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-emerald-200 mb-1 block">You Send</label>
                    <div className="flex gap-2">
                      <div className="bg-white/10 rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-1">
                        🇺🇸 USD
                      </div>
                      <Input
                        type="number"
                        value={sendAmount}
                        onChange={(e) => setSendAmount(e.target.value)}
                        className="bg-white/10 border-white/20 text-white placeholder:text-emerald-300 text-lg font-semibold"
                        placeholder="1,000"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/30 flex items-center justify-center">
                      <ArrowRight className="h-5 w-5 text-yellow-300" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-emerald-200 mb-1 block">They Receive</label>
                    <div className="flex gap-2">
                      <div className="bg-white/10 rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-1">
                        🇧🇩 BDT
                      </div>
                      <div className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-lg font-semibold border border-white/20">
                        ৳ {Number(receive).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-lg p-3 space-y-1 text-sm">
                    <div className="flex justify-between"><span className="text-emerald-200">Exchange Rate</span><span>1 USD = 121.45 BDT</span></div>
                    <div className="flex justify-between"><span className="text-emerald-200">Transfer Fee</span><span>${fee}</span></div>
                    <div className="flex justify-between"><span className="text-emerald-200">Govt. Incentive</span><span className="text-yellow-300">+2%</span></div>
                    <div className="flex justify-between"><span className="text-emerald-200">Delivery</span><span className="text-emerald-300">Within 30 min</span></div>
                  </div>
                  <Button className="w-full bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold h-11"
                    onClick={() => currentUser ? setCurrentView('remittance-send') : (setShowAuthDialog(true), setAuthMode('register'))}>
                    Get Started <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-yellow-300" />
                <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-emerald-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Exchange Rates Preview */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Badge className="mb-2 bg-emerald-100 text-emerald-700">Live Rates</Badge>
              <h2 className="text-2xl md:text-3xl font-bold">Current Exchange Rates</h2>
            </div>
            <Button variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
              onClick={() => setCurrentView('remittance-rates')}>
              View All Rates <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {liveRates.map((r, i) => (
              <Card key={i} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <div className="text-sm text-gray-500 mb-1">{r.from} → {r.to}</div>
                  <div className="text-xl font-bold text-emerald-700">{r.rate}</div>
                  <div className={`text-xs font-medium flex items-center justify-center gap-1 ${r.change > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    <TrendingUp className={`h-3 w-3 ${r.change < 0 ? 'rotate-180' : ''}`} />
                    {r.change > 0 ? '+' : ''}{r.change}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-emerald-100 text-emerald-700">Why Choose Us</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Built for Migrant Workers</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">Every feature designed with overseas workers in mind — fast, affordable, and reliable remittance services.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <Card key={i} className="border-0 shadow-md hover:shadow-lg transition-shadow group">
                <CardContent className="pt-6">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                    f.color === 'emerald' ? 'bg-emerald-100' :
                    f.color === 'teal' ? 'bg-teal-100' :
                    f.color === 'amber' ? 'bg-amber-100' :
                    f.color === 'blue' ? 'bg-blue-100' :
                    f.color === 'purple' ? 'bg-purple-100' :
                    'bg-rose-100'
                  }`}>
                    <f.icon className={`h-6 w-6 ${
                      f.color === 'emerald' ? 'text-emerald-600' :
                      f.color === 'teal' ? 'text-teal-600' :
                      f.color === 'amber' ? 'text-amber-600' :
                      f.color === 'blue' ? 'text-blue-600' :
                      f.color === 'purple' ? 'text-purple-600' :
                      'text-rose-600'
                    }`} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-emerald-700 transition-colors">{f.title}</h3>
                  <p className="text-gray-600 text-sm">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-emerald-100 text-emerald-700">Simple Process</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">How It Works</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">Four simple steps to send money home securely.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {howItWorks.map((s, i) => (
              <div key={i} className="text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-200">
                    <s.icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-7 h-7 bg-yellow-400 rounded-full flex items-center justify-center text-sm font-bold text-emerald-900">
                    {s.step}
                  </div>
                  {i < howItWorks.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-emerald-200" />
                  )}
                </div>
                <h3 className="font-semibold mb-1">{s.title}</h3>
                <p className="text-sm text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Receiving Methods */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-teal-100 text-teal-700">Multiple Options</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Receiving Methods in Bangladesh</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">Choose how your family receives the money — bank, mobile wallet, cash, or ATM.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {receivingMethods.map((m, i) => (
              <Card key={i} className="border-0 shadow-md hover:shadow-lg transition-shadow text-center">
                <CardContent className="pt-6 pb-4">
                  <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <m.icon className="h-7 w-7 text-teal-600" />
                  </div>
                  <h4 className="font-semibold mb-1">{m.label}</h4>
                  <p className="text-xs text-gray-500">{m.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-yellow-100 text-yellow-700">Trusted by Thousands</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">What Our Users Say</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <Card key={i} className="border-0 shadow-md">
                <CardContent className="pt-6">
                  <Quote className="h-8 w-8 text-emerald-200 mb-3" />
                  <p className="text-sm text-gray-600 mb-4 italic">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star key={si} className={`h-3.5 w-3.5 ${si < t.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {t.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{t.name}</p>
                      <p className="text-xs text-gray-500">{t.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-emerald-700 to-teal-800 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Start Sending Money Home Today</h2>
          <p className="text-emerald-100 text-lg mb-8">Join 180,000+ migrant workers who trust us for their remittance needs. Best rates, lowest fees, and government incentives included.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold px-8 h-12"
              onClick={() => currentUser ? setCurrentView('remittance-send') : (setShowAuthDialog(true), setAuthMode('register'))}>
              Send Money Now <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 h-12"
              onClick={() => setCurrentView('remittance-rates')}>
              Compare Exchange Rates
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">MigrantJobs Remittance — Licensed by Bangladesh Bank | Secure & Compliant International Money Transfer</p>
        </div>
      </footer>
    </div>
  );
}
