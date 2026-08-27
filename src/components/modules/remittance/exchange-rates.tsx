'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft, TrendingUp, TrendingDown, Clock, Zap, Award, Shield,
  Bell, Star, RefreshCw, BarChart3, Globe, AlertTriangle, CheckCircle2,
  Info, Send
} from 'lucide-react';
import type { ExchangeRateQuote } from '@/lib/types';
import { useI18n, translateText } from '@/lib/i18n';

const mockRates: ExchangeRateQuote[] = [
  { id: 'r1', sourceCurrency: 'USD', targetCurrency: 'BDT', rate: 121.45, fee: 3.50, deliveryTime: '15-30 min', provider: 'Probashi Sheba Direct', providerType: 'treasury', markup: 0.15, recommended: true, bestRate: true, fastest: true, lowestFee: false, updatedAt: '2025-05-12T01:00:00Z' },
  { id: 'r2', sourceCurrency: 'USD', targetCurrency: 'BDT', rate: 121.20, fee: 2.00, deliveryTime: '1-2 hours', provider: 'BRAC Bank', providerType: 'bank', markup: 0.25, recommended: false, bestRate: false, fastest: false, lowestFee: true, updatedAt: '2025-05-12T00:55:00Z' },
  { id: 'r3', sourceCurrency: 'USD', targetCurrency: 'BDT', rate: 120.80, fee: 4.50, deliveryTime: '2-4 hours', provider: 'Dutch-Bangla Bank', providerType: 'bank', markup: 0.35, recommended: false, bestRate: false, fastest: false, lowestFee: false, updatedAt: '2025-05-12T00:50:00Z' },
  { id: 'r4', sourceCurrency: 'USD', targetCurrency: 'BDT', rate: 121.35, fee: 5.00, deliveryTime: '15-30 min', provider: 'bKash Remit', providerType: 'mobile_wallet', markup: 0.20, recommended: false, bestRate: false, fastest: true, lowestFee: false, updatedAt: '2025-05-12T00:58:00Z' },
  { id: 'r5', sourceCurrency: 'USD', targetCurrency: 'BDT', rate: 121.10, fee: 3.00, deliveryTime: '3-5 hours', provider: 'SWIFT Global', providerType: 'swift_partner', markup: 0.30, recommended: false, bestRate: false, fastest: false, lowestFee: false, updatedAt: '2025-05-12T00:45:00Z' },
  { id: 'r6', sourceCurrency: 'SAR', targetCurrency: 'BDT', rate: 32.38, fee: 2.00, deliveryTime: '15-30 min', provider: 'Probashi Sheba Direct', providerType: 'treasury', markup: 0.15, recommended: true, bestRate: true, fastest: true, lowestFee: true, updatedAt: '2025-05-12T01:00:00Z' },
  { id: 'r7', sourceCurrency: 'SAR', targetCurrency: 'BDT', rate: 32.15, fee: 3.00, deliveryTime: '1-2 hours', provider: 'Al Rajhi Bank', providerType: 'bank', markup: 0.25, recommended: false, bestRate: false, fastest: false, lowestFee: false, updatedAt: '2025-05-12T00:55:00Z' },
  { id: 'r8', sourceCurrency: 'AED', targetCurrency: 'BDT', rate: 33.08, fee: 2.50, deliveryTime: '15-30 min', provider: 'Probashi Sheba Direct', providerType: 'treasury', markup: 0.15, recommended: true, bestRate: true, fastest: true, lowestFee: true, updatedAt: '2025-05-12T01:00:00Z' },
  { id: 'r9', sourceCurrency: 'MYR', targetCurrency: 'BDT', rate: 25.87, fee: 2.00, deliveryTime: '1-2 hours', provider: 'Probashi Sheba Direct', providerType: 'treasury', markup: 0.18, recommended: true, bestRate: true, fastest: true, lowestFee: true, updatedAt: '2025-05-12T01:00:00Z' },
  { id: 'r10', sourceCurrency: 'QAR', targetCurrency: 'BDT', rate: 33.38, fee: 2.50, deliveryTime: '15-30 min', provider: 'Probashi Sheba Direct', providerType: 'treasury', markup: 0.15, recommended: true, bestRate: true, fastest: true, lowestFee: true, updatedAt: '2025-05-12T01:00:00Z' },
  { id: 'r11', sourceCurrency: 'KWD', targetCurrency: 'BDT', rate: 395.20, fee: 3.00, deliveryTime: '1-2 hours', provider: 'Probashi Sheba Direct', providerType: 'treasury', markup: 0.20, recommended: true, bestRate: true, fastest: false, lowestFee: true, updatedAt: '2025-05-12T01:00:00Z' },
];

const popularCorridors = [
  { from: 'USD', fromFlag: '🇺🇸', to: 'BDT', toFlag: '🇧🇩' },
  { from: 'SAR', fromFlag: '🇸🇦', to: 'BDT', toFlag: '🇧🇩' },
  { from: 'AED', fromFlag: '🇦🇪', to: 'BDT', toFlag: '🇧🇩' },
  { from: 'MYR', fromFlag: '🇲🇾', to: 'BDT', toFlag: '🇧🇩' },
  { from: 'QAR', fromFlag: '🇶🇦', to: 'BDT', toFlag: '🇧🇩' },
  { from: 'KWD', fromFlag: '🇰🇼', to: 'BDT', toFlag: '🇧🇩' },
];

export default function ExchangeRates() {
  const { setCurrentView } = useAppStore();
  const { t } = useI18n();
  const [selectedCorridor, setSelectedCorridor] = useState('USD');
  const [amount, setAmount] = useState('1000');
  const [sortBy, setSortBy] = useState<'rate' | 'fee' | 'speed'>('rate');
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [alertRate, setAlertRate] = useState('');
  const [alerts, setAlerts] = useState<{ corridor: string; targetRate: number; active: boolean }[]>([
    { corridor: 'USD-BDT', targetRate: 122.00, active: true },
    { corridor: 'SAR-BDT', targetRate: 32.50, active: true },
  ]);

  const filteredRates = mockRates
    .filter(r => r.sourceCurrency === selectedCorridor)
    .sort((a, b) => {
      if (sortBy === 'rate') return b.rate - a.rate;
      if (sortBy === 'fee') return a.fee - b.fee;
      return a.deliveryTime.localeCompare(b.deliveryTime);
    });

  const bestRate = Math.max(...filteredRates.map(r => r.rate));
  const compareAmount = parseFloat(amount) || 1000;

  const getProviderBadge = (type: string) => {
    switch (type) {
      case 'treasury': return { color: 'bg-emerald-100 text-emerald-700', label: t('remittance.pt_direct') };
      case 'bank': return { color: 'bg-blue-100 text-blue-700', label: t('remittance.pt_bank') };
      case 'mobile_wallet': return { color: 'bg-purple-100 text-purple-700', label: t('remittance.pt_wallet') };
      case 'swift_partner': return { color: 'bg-amber-100 text-amber-700', label: t('remittance.pt_swift') };
      default: return { color: 'bg-gray-100 text-gray-700', label: type };
    }
  };

  const addAlert = () => {
    const rate = parseFloat(alertRate);
    if (rate > 0) {
      setAlerts(prev => [...prev, { corridor: `${selectedCorridor}-BDT`, targetRate: rate, active: true }]);
      setAlertRate('');
      setShowAlertDialog(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10" onClick={() => setCurrentView('remittance-landing')}>
              <ArrowLeft className="h-4 w-4 mr-1" /> {t('common.back')}
            </Button>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold">{t('remittance.exchange_rates_title')}</h1>
              <p className="text-emerald-100">{t('remittance.compare_live_rates')}</p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>{t('remittance.live_rates_updated')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Corridor Selection */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-500 mb-3">{t('remittance.select_corridor')}</h3>
          <div className="flex flex-wrap gap-2">
            {popularCorridors.map(c => (
              <button key={c.from}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  selectedCorridor === c.from
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-emerald-50 border border-gray-200'
                }`}
                onClick={() => setSelectedCorridor(c.from)}>
                {c.fromFlag} {c.from} → {c.toFlag} {c.to}
              </button>
            ))}
          </div>
        </div>

        {/* Rate Comparison Cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <Card className="border-0 shadow-sm bg-emerald-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1"><TrendingUp className="h-4 w-4 text-emerald-600" /><span className="text-sm text-emerald-600">{t('remittance.best_rate')}</span></div>
              <p className="text-2xl font-bold text-emerald-700">{bestRate}</p>
              <p className="text-xs text-gray-500">1 {selectedCorridor} = {bestRate} BDT</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-teal-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1"><Zap className="h-4 w-4 text-teal-600" /><span className="text-sm text-teal-600">{t('remittance.fastest_delivery')}</span></div>
              <p className="text-2xl font-bold text-teal-700">15-30 min</p>
              <p className="text-xs text-gray-500">{t('remittance.instant_transfer')}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm bg-amber-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1"><Award className="h-4 w-4 text-amber-600" /><span className="text-sm text-amber-600">{t('remittance.lowest_fee')}</span></div>
              <p className="text-2xl font-bold text-amber-700">${Math.min(...filteredRates.map(r => r.fee)).toFixed(2)}</p>
              <p className="text-xs text-gray-500">{t('remittance.fee_starting')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Amount & Sort */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">{t('remittance.compare_for')}</span>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              className="w-36 h-10" placeholder={t('remittance.amount')} />
            <span className="text-sm font-medium text-gray-700">{selectedCorridor}</span>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-gray-500">{t('remittance.sort_by')}</span>
            <div className="flex gap-1">
              {(['rate', 'fee', 'speed'] as const).map(s => (
                <button key={s}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    sortBy === s ? 'bg-emerald-600 text-white' : 'bg-white text-gray-600 border'
                  }`}
                  onClick={() => setSortBy(s)}>
                  {s === 'rate' ? t('remittance.best_rate') : s === 'fee' ? t('remittance.lowest_fee') : t('remittance.fastest')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Rates Table */}
        <div className="space-y-3 mb-8">
          {filteredRates.map((r, i) => {
            const receive = (compareAmount - r.fee) * r.rate;
            return (
              <Card key={r.id} className={`border-0 shadow-md hover:shadow-lg transition-shadow ${r.recommended ? 'ring-2 ring-emerald-500' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        i === 0 ? 'bg-emerald-600' : 'bg-gray-100'
                      }`}>
                        <span className={`font-bold text-sm ${i === 0 ? 'text-white' : 'text-gray-600'}`}>#{i + 1}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{translateText(r.provider, t)}</p>
                          <Badge className={`text-[10px] h-5 ${getProviderBadge(r.providerType).color}`}>
                            {getProviderBadge(r.providerType).label}
                          </Badge>
                          {r.recommended && <Badge className="bg-emerald-100 text-emerald-700 text-[10px] h-5"><Star className="h-3 w-3 mr-0.5" /> {t('remittance.recommended')}</Badge>}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          {r.bestRate && <Badge className="bg-emerald-100 text-emerald-700 text-[10px] h-5"><TrendingUp className="h-3 w-3 mr-0.5" /> {t('remittance.best_rate')}</Badge>}
                          {r.fastest && <Badge className="bg-teal-100 text-teal-700 text-[10px] h-5"><Zap className="h-3 w-3 mr-0.5" /> {t('remittance.fastest')}</Badge>}
                          {r.lowestFee && <Badge className="bg-amber-100 text-amber-700 text-[10px] h-5"><Award className="h-3 w-3 mr-0.5" /> {t('remittance.lowest_fee')}</Badge>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-xs text-gray-500">{t('remittance.exchange_rate')}</p>
                        <p className="text-lg font-bold text-emerald-700">{r.rate}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500">{t('remittance.fee')}</p>
                        <p className="text-lg font-semibold">${r.fee.toFixed(2)}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500">{t('remittance.delivery')}</p>
                        <p className="text-sm font-medium flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-teal-600" /> {r.deliveryTime}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-500">{t('remittance.you_get')}</p>
                        <p className="text-lg font-bold">৳ {Number(receive.toFixed(0)).toLocaleString()}</p>
                      </div>
                      <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" size="sm"
                        onClick={() => setCurrentView('remittance-send')}>
                        {t('remittance.select_provider')} <Send className="ml-1 h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Rate Alerts Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold">{t('remittance.rate_alerts_title')}</h2>
              <p className="text-sm text-gray-500">{t('remittance.rate_alerts_desc')}</p>
            </div>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setShowAlertDialog(true)}>
              <Bell className="h-4 w-4 mr-1" /> {t('remittance.create_alert')}
            </Button>
          </div>
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${alert.active ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                      <Bell className={`h-5 w-5 ${alert.active ? 'text-emerald-600' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <p className="font-medium">{alert.corridor}</p>
                      <p className="text-sm text-gray-500">{t('remittance.notify_when_rate', 'Notify when rate reaches {rate}').replace('{rate}', String(alert.targetRate))}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={alert.active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                      {alert.active ? t('status.active') : t('status.paused')}
                    </Badge>
                    <Switch checked={alert.active}
                      onCheckedChange={(checked) => setAlerts(prev => prev.map((a, idx) => idx === i ? { ...a, active: checked } : a))} />
                  </div>
                </CardContent>
              </Card>
            ))}
            {alerts.length === 0 && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-8 text-center">
                  <Bell className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">{t('remittance.no_alerts')}</p>
                  <p className="text-sm text-gray-400">{t('remittance.create_alert_desc')}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Market Insights */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">{t('remittance.market_insights')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 bg-emerald-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2"><TrendingUp className="h-5 w-5 text-emerald-600" /><span className="font-medium">{t('remittance.usd_bdt_trend')}</span></div>
                <p className="text-2xl font-bold text-emerald-700">+0.32%</p>
                <p className="text-sm text-gray-500">{t('remittance.up_last_24h')}</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2"><BarChart3 className="h-5 w-5 text-amber-600" /><span className="font-medium">{t('remittance.seven_day_avg')}</span></div>
                <p className="text-2xl font-bold text-amber-700">121.25</p>
                <p className="text-sm text-gray-500">{t('remittance.usd_bdt_avg')}</p>
              </div>
              <div className="p-4 bg-teal-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2"><AlertTriangle className="h-5 w-5 text-teal-600" /><span className="font-medium">{t('remittance.volatility')}</span></div>
                <p className="text-2xl font-bold text-teal-700">{t('remittance.low')}</p>
                <p className="text-sm text-gray-500">{t('remittance.rate_stable')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Alert Dialog */}
      <Dialog open={showAlertDialog} onOpenChange={setShowAlertDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('remittance.create_rate_alert')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t('remittance.corridor')}</Label>
              <div className="h-10 flex items-center px-3 border rounded-md mt-1 bg-gray-50">
                {selectedCorridor} → BDT
              </div>
            </div>
            <div>
              <Label>{t('remittance.target_rate', 'Target Rate (BDT per 1 {currency})').replace('{currency}', selectedCorridor)}</Label>
              <Input type="number" value={alertRate} onChange={e => setAlertRate(e.target.value)}
                className="mt-1" placeholder="e.g., 122.00" />
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
              <Info className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
              <p className="text-xs text-blue-700">{t('remittance.rate_alert_notification')}</p>
            </div>
          </div>
          <DialogFooter className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowAlertDialog(false)}>{t('common.cancel')}</Button>
            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={addAlert}>
              <Bell className="h-4 w-4 mr-1" /> {t('remittance.create_alert')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
