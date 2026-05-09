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

export default function RemittanceDashboard() {
  const { currentUser } = useAppStore();

  const metrics = [
    { label: 'Total Sent', value: '$4,250.00', change: '+12.5%', icon: ArrowUpRight, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Last Transfer', value: '2 days ago', change: 'SAR 1,500', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Saved on Fees', value: '$47.80', change: 'vs banks', icon: DollarSign, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Rate Alerts', value: '3 active', change: '2 triggered', icon: Bell, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const recentTransfers = [
    { id: 'TXN001', to: 'Rahim Uddin', country: 'Bangladesh', amount: 'SAR 1,500', bdt: 'BDT 44,850', status: 'delivered', date: '2025-05-08' },
    { id: 'TXN002', to: 'Fatima Begum', country: 'Bangladesh', amount: 'AED 2,000', bdt: 'BDT 58,400', status: 'in_transit', date: '2025-05-10' },
    { id: 'TXN003', to: 'Karim Hossain', country: 'Bangladesh', amount: 'MYR 1,200', bdt: 'BDT 28,800', status: 'delivered', date: '2025-05-05' },
  ];

  const topRates = [
    { from: 'SAR', to: 'BDT', rate: '29.90', provider: 'Al Rajhi Bank', badge: 'Best Rate' },
    { from: 'AED', to: 'BDT', rate: '29.20', provider: 'Exchange House A', badge: 'Fastest' },
    { from: 'MYR', to: 'BDT', rate: '24.00', provider: 'MayBank', badge: 'Lowest Fee' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Remittance Dashboard</h2>
        <p className="text-emerald-100">Send money home fast, safe, and at the best rates.</p>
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
            <h3 className="font-semibold text-gray-900 mb-1">Send Money</h3>
            <p className="text-sm text-gray-500">Quick transfer to Bangladesh</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Users className="h-7 w-7 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Add Beneficiary</h3>
            <p className="text-sm text-gray-500">Register a new recipient</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm cursor-pointer hover:shadow-md transition-shadow group">
          <CardContent className="p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
              <Globe className="h-7 w-7 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Track Transfer</h3>
            <p className="text-sm text-gray-500">Check transfer status</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transfers */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Recent Transfers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTransfers.map(t => (
              <div key={t.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  t.status === 'delivered' ? 'bg-emerald-100' : 'bg-blue-100'
                }`}>
                  {t.status === 'delivered' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Clock className="h-5 w-5 text-blue-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{t.to}</p>
                  <p className="text-xs text-gray-500">{t.country} · {t.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-sm text-gray-900">{t.amount}</p>
                  <p className="text-xs text-gray-500">{t.bdt}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Top Exchange Rates */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Top Rates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topRates.map(r => (
              <div key={r.from + r.to} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <p className="font-semibold text-sm">{r.from} → {r.to}</p>
                  <p className="text-xs text-gray-500">{r.provider}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600">{r.rate}</p>
                  <Badge className="text-[10px] bg-emerald-100 text-emerald-700">{r.badge}</Badge>
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full mt-2" size="sm">View All Rates</Button>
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
              <h3 className="font-semibold text-gray-900 mb-1">AI Recommendation</h3>
              <p className="text-sm text-gray-600">Based on your transfer patterns, the best time to send SAR to BDT is <strong>Wednesday-Thursday</strong> when rates average 0.15% higher. Consider setting up a rate alert for SAR/BDT at 30.10.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
