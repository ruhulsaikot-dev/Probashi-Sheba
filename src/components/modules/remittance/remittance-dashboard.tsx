'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowRightLeft, Send, Users, TrendingUp, DollarSign,
  ArrowUpRight, ArrowDownRight, Bell, Zap, Globe, Shield,
  Clock, CheckCircle2, Star, BarChart3
} from 'lucide-react';
import { useI18n, translateText } from '@/lib/i18n';

export default function RemittanceDashboard() {
  const { currentUser } = useAppStore();
  const { t: tr } = useI18n();

  const metrics = [
    { label: tr('remittance.total_sent'), value: '$4,250.00', change: '+12.5%', icon: ArrowUpRight, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: tr('remittance.last_transfer'), value: '2 days ago', change: 'SAR 1,500', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: tr('remittance.saved_on_fees'), value: '$47.80', change: tr('remittance.vs_banks'), icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: tr('remittance.rate_alerts'), value: tr('remittance.active_alerts', '3 active').replace('{count}', '3'), change: tr('remittance.triggered', '2 triggered').replace('{count}', '2'), icon: Bell, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const recentTransfers = [
    { id: 'TXN001', to: 'Rahim Uddin', country: 'Bangladesh', amount: 'SAR 1,500', bdt: 'BDT 44,850', status: 'delivered', date: '2025-05-08' },
    { id: 'TXN002', to: 'Fatima Begum', country: 'Bangladesh', amount: 'AED 2,000', bdt: 'BDT 58,400', status: 'in_transit', date: '2025-05-10' },
    { id: 'TXN003', to: 'Karim Hossain', country: 'Bangladesh', amount: 'MYR 1,200', bdt: 'BDT 28,800', status: 'delivered', date: '2025-05-05' },
  ];

  const topRates = [
    { from: 'SAR', to: 'BDT', rate: '29.90', provider: 'Al Rajhi Bank', badge: tr('remittance.best_rate') },
    { from: 'AED', to: 'BDT', rate: '29.20', provider: 'Exchange House A', badge: tr('remittance.fastest') },
    { from: 'MYR', to: 'BDT', rate: '24.00', provider: 'MayBank', badge: tr('remittance.lowest_fee') },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">{tr('remittance.dashboard_title')}</h2>
        <p className="text-emerald-100">{tr('remittance.dashboard_subtitle')}</p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map(m => (
          <Card key={m.label} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`h-5 w-5 ${m.color}`} />
                </div>
                <Badge variant="secondary" className="text-xs">{m.change}</Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900">{m.value}</p>
              <p className="text-sm text-gray-500">{m.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Send className="h-7 w-7 text-emerald-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{tr('remittance.send_money')}</h3>
            <p className="text-sm text-gray-500">{tr('remittance.quick_transfer_desc')}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Users className="h-7 w-7 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{tr('remittance.add_beneficiary')}</h3>
            <p className="text-sm text-gray-500">{tr('remittance.register_recipient_desc')}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Globe className="h-7 w-7 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{tr('remittance.track_transfer')}</h3>
            <p className="text-sm text-gray-500">{tr('remittance.check_transfer_status_desc')}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transfers */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{tr('remittance.recent_transfers')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTransfers.map(txn => (
              <div key={txn.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  txn.status === 'delivered' ? 'bg-emerald-100' : 'bg-blue-100'
                }`}>
                  {txn.status === 'delivered' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Clock className="h-5 w-5 text-blue-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{txn.to}</p>
                  <p className="text-xs text-gray-500">{txn.country} · {txn.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm text-gray-900">{txn.amount}</p>
                  <p className="text-xs text-gray-500">{txn.bdt}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Exchange Rates */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{tr('remittance.top_rates')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topRates.map(r => (
              <div key={r.from + r.to} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <p className="font-semibold text-sm">{r.from} → {r.to}</p>
                  <p className="text-xs text-gray-500">{translateText(r.provider, tr)}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600">{r.rate}</p>
                  <Badge className="text-[10px] bg-emerald-100 text-emerald-700">{r.badge}</Badge>
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full mt-2" size="sm">{tr('remittance.view_all_rates')}</Button>
          </CardContent>
        </Card>
      </div>

      {/* AI Recommendations */}
      <Card className="border-0 shadow-sm bg-gradient-to-r from-purple-50 to-indigo-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
              <Zap className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">{tr('remittance.ai_recommendation')}</h3>
              <p className="text-sm text-gray-600" dangerouslySetInnerHTML={{ __html: tr('remittance.ai_recommendation_text', 'Based on your transfer patterns, the best time to send SAR to BDT is <strong>Wednesday-Thursday</strong> when rates average 0.15% higher. Consider setting up a rate alert for SAR/BDT at 30.10.') }} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
