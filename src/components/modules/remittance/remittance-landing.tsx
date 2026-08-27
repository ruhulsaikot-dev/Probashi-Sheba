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
import { useI18n } from '@/lib/i18n';

const liveRates = [
  { from: 'USD', to: 'BDT', rate: 121.45, change: +0.32 },
  { from: 'SAR', to: 'BDT', rate: 32.38, change: -0.05 },
  { from: 'AED', to: 'BDT', rate: 33.08, change: +0.15 },
  { from: 'MYR', to: 'BDT', rate: 25.87, change: +0.08 },
  { from: 'QAR', to: 'BDT', rate: 33.38, change: -0.12 },
  { from: 'KWD', to: 'BDT', rate: 395.20, change: +1.50 },
];

const getFeatures = (t: (key: string, fallback?: string) => string) => [
  {
    icon: Send,
    titleKey: 'remittance.feature_instant',
    descKey: 'remittance.feature_instant_desc',
    color: 'emerald',
  },
  {
    icon: Shield,
    titleKey: 'remittance.feature_security',
    descKey: 'remittance.feature_security_desc',
    color: 'teal',
  },
  {
    icon: Banknote,
    titleKey: 'remittance.feature_rates',
    descKey: 'remittance.feature_rates_desc',
    color: 'amber',
  },
  {
    icon: Clock,
    titleKey: 'remittance.feature_tracking',
    descKey: 'remittance.feature_tracking_desc',
    color: 'blue',
  },
  {
    icon: Gift,
    titleKey: 'remittance.feature_incentive',
    descKey: 'remittance.feature_incentive_desc',
    color: 'purple',
  },
  {
    icon: Smartphone,
    titleKey: 'remittance.feature_wallet',
    descKey: 'remittance.feature_wallet_desc',
    color: 'rose',
  },
];

const getHowItWorks = (t: (key: string, fallback?: string) => string) => [
  { step: 1, titleKey: 'remittance.how_step1', descKey: 'remittance.how_step1_desc', icon: CheckCircle2 },
  { step: 2, titleKey: 'remittance.how_step2', descKey: 'remittance.how_step2_desc', icon: Users },
  { step: 3, titleKey: 'remittance.how_step3', descKey: 'remittance.how_step3_desc', icon: Send },
  { step: 4, titleKey: 'remittance.how_step4', descKey: 'remittance.how_step4_desc', icon: BarChart3 },
];

const testimonials = [
  { name: 'Rahim Uddin', location: 'Saudi Arabia', quote: 'I send money home every month. This platform saves me almost 500 BDT per transfer compared to my old method. The bKash delivery is instant!', rating: 5, avatar: 'R' },
  { name: 'Fatima Begum', location: 'UAE', quote: 'The KYC process was smooth and I was verified within hours. The government incentive on top of great rates is amazing.', rating: 5, avatar: 'F' },
  { name: 'Karim Hossain', location: 'Malaysia', quote: 'As a business owner, the corporate dashboard helps me manage payroll for 50+ workers seamlessly. Bulk transfers save so much time.', rating: 4, avatar: 'K' },
  { name: 'Nasreen Akter', location: 'Qatar', quote: 'I love the rate alert feature. It notifies me when the rate hits my target so I can send at the best time. Very thoughtful!', rating: 5, avatar: 'N' },
];

const getStats = (t: (key: string, fallback?: string) => string) => [
  { labelKey: 'remittance.transfers_processed', value: '2.4M+', icon: Send },
  { labelKey: 'remittance.countries_covered', value: '45+', icon: Globe },
  { labelKey: 'remittance.users_trust', value: '180K+', icon: Users },
  { labelKey: 'remittance.avg_delivery', value: '< 30 min', icon: Clock },
];

const getReceivingMethods = (t: (key: string, fallback?: string) => string) => [
  { icon: Building2, labelKey: 'remittance.rm_bank_transfer', descKey: 'remittance.rm_bank_transfer_desc' },
  { icon: Smartphone, labelKey: 'remittance.rm_mobile_wallet', descKey: 'remittance.rm_mobile_wallet_desc' },
  { icon: CreditCard, labelKey: 'remittance.rm_cash_pickup', descKey: 'remittance.rm_cash_pickup_desc' },
  { icon: Zap, labelKey: 'remittance.rm_atm_withdrawal', descKey: 'remittance.rm_atm_withdrawal_desc' },
];

export default function RemittanceLanding() {
  const { setCurrentView, setShowAuthDialog, setAuthMode, currentUser } = useAppStore();
  const { t } = useI18n();
  const [sendAmount, setSendAmount] = useState('1000');

  const features = getFeatures(t);
  const howItWorks = getHowItWorks(t);
  const stats = getStats(t);
  const receivingMethods = getReceivingMethods(t);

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
                <Lock className="h-3 w-3 mr-1" /> {t('remittance.landing_licensed')}
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                {t('remittance.landing_hero_title')}<br />
                <span className="text-yellow-300">{t('remittance.landing_hero_subtitle')}</span>
              </h1>
              <p className="text-lg md:text-xl text-emerald-100 max-w-xl mb-8">
                {t('remittance.landing_hero_desc')}
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold text-lg px-8 h-12"
                  onClick={() => currentUser ? setCurrentView('remittance-send') : (setShowAuthDialog(true), setAuthMode('register'))}>
                  {t('remittance.send_money_now')} <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold text-lg px-8 h-12"
                  onClick={() => setCurrentView('remittance-rates')}>
                  {t('remittance.compare_rates')}
                </Button>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-emerald-200">
                <div className="flex items-center gap-1"><Shield className="h-4 w-4" /> {t('remittance.central_bank_licensed')}</div>
                <div className="flex items-center gap-1"><Lock className="h-4 w-4" /> {t('remittance.ssl_encrypted')}</div>
              </div>
            </div>

            {/* Quick Calculator */}
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">{t('remittance.quick_calculator')}</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-emerald-200 mb-1 block">{t('remittance.you_send')}</label>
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
                    <label className="text-sm text-emerald-200 mb-1 block">{t('remittance.they_receive')}</label>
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
                    <div className="flex justify-between"><span className="text-emerald-200">{t('remittance.exchange_rate')}</span><span>1 USD = 121.45 BDT</span></div>
                    <div className="flex justify-between"><span className="text-emerald-200">{t('remittance.transfer_fee')}</span><span>${fee}</span></div>
                    <div className="flex justify-between"><span className="text-emerald-200">{t('remittance.govt_incentive')}</span><span className="text-yellow-300">+2%</span></div>
                    <div className="flex justify-between"><span className="text-emerald-200">{t('remittance.delivery')}</span><span className="text-emerald-300">{t('remittance.within_30_min')}</span></div>
                  </div>
                  <Button className="w-full bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold h-11"
                    onClick={() => currentUser ? setCurrentView('remittance-send') : (setShowAuthDialog(true), setAuthMode('register'))}>
                    {t('remittance.get_started')} <ChevronRight className="ml-1 h-4 w-4" />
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
                <div className="text-sm text-emerald-200">{t(stat.labelKey)}</div>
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
              <Badge className="mb-2 bg-emerald-100 text-emerald-700">{t('remittance.live_rates_badge')}</Badge>
              <h2 className="text-2xl md:text-3xl font-bold">{t('remittance.current_exchange_rates')}</h2>
            </div>
            <Button variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
              onClick={() => setCurrentView('remittance-rates')}>
              {t('remittance.view_all_rates_btn')} <ChevronRight className="ml-1 h-4 w-4" />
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
            <Badge className="mb-3 bg-emerald-100 text-emerald-700">{t('remittance.why_choose_us')}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('remittance.built_for_workers')}</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">{t('remittance.built_for_workers_desc')}</p>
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
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-emerald-700 transition-colors">{t(f.titleKey)}</h3>
                  <p className="text-gray-600 text-sm">{t(f.descKey)}</p>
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
            <Badge className="mb-3 bg-emerald-100 text-emerald-700">{t('remittance.simple_process')}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('remittance.how_it_works')}</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">{t('remittance.how_it_works_desc')}</p>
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
                <h3 className="font-semibold mb-1">{t(s.titleKey)}</h3>
                <p className="text-sm text-gray-500">{t(s.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Receiving Methods */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-teal-100 text-teal-700">{t('remittance.multiple_options')}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('remittance.receiving_methods_title')}</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">{t('remittance.receiving_methods_desc')}</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {receivingMethods.map((m, i) => (
              <Card key={i} className="border-0 shadow-md hover:shadow-lg transition-shadow text-center">
                <CardContent className="pt-6 pb-4">
                  <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <m.icon className="h-7 w-7 text-teal-600" />
                  </div>
                  <h4 className="font-semibold mb-1">{t(m.labelKey)}</h4>
                  <p className="text-xs text-gray-500">{t(m.descKey)}</p>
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
            <Badge className="mb-3 bg-yellow-100 text-yellow-700">{t('remittance.trusted_by')}</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">{t('remittance.user_testimonials')}</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((tm, i) => (
              <Card key={i} className="border-0 shadow-md">
                <CardContent className="pt-6">
                  <Quote className="h-8 w-8 text-emerald-200 mb-3" />
                  <p className="text-sm text-gray-600 mb-4 italic">&ldquo;{tm.quote}&rdquo;</p>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, si) => (
                      <Star key={si} className={`h-3.5 w-3.5 ${si < tm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {tm.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{tm.name}</p>
                      <p className="text-xs text-gray-500">{tm.location}</p>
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
          <h2 className="text-3xl font-bold mb-4">{t('remittance.cta_title')}</h2>
          <p className="text-emerald-100 text-lg mb-8">{t('remittance.cta_desc')}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold px-8 h-12"
              onClick={() => currentUser ? setCurrentView('remittance-send') : (setShowAuthDialog(true), setAuthMode('register'))}>
              {t('remittance.send_money_now')} <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 h-12"
              onClick={() => setCurrentView('remittance-rates')}>
              {t('remittance.compare_exchange_rates')}
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">{t('remittance.footer_text')}</p>
        </div>
      </footer>
    </div>
  );
}
