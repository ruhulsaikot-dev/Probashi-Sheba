'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft, Search, Clock, CheckCircle2, Circle, AlertCircle, XCircle,
  Send, Building2, Globe, Shield, ArrowRight, FileText, Copy, Phone,
  MapPin, Calendar, RefreshCw, ChevronDown, ChevronUp
} from 'lucide-react';
import type { TransferStatus, RemittanceTransfer } from '@/lib/types';
import { useI18n, translateText } from '@/lib/i18n';

const mockTransfers: RemittanceTransfer[] = [
  {
    id: 't1', userId: 'u1', direction: 'outbound', sendAmount: 1000, sendCurrency: 'USD',
    receiveAmount: 121085, receiveCurrency: 'BDT', exchangeRate: 121.45, fee: 5, vat: 0.75,
    fxMarkup: 2, govIncentive: 2421.70, promoDiscount: 0, totalDebit: 1005,
    beneficiaryId: 'b1', beneficiaryName: 'Amina Begum', beneficiaryCountry: 'Bangladesh',
    purpose: 'family_maintenance', paymentMethod: 'visa', receivingMethod: 'bank_transfer',
    sourceCountry: 'USA', destinationCountry: 'Bangladesh', status: 'delivered',
    trackingRef: 'REM-2025-A3F8K2', complianceStatus: 'cleared',
    documentIds: [], submittedAt: '2025-05-10T08:30:00Z', processedAt: '2025-05-10T08:31:00Z',
    deliveredAt: '2025-05-10T08:55:00Z', createdAt: '2025-05-10T08:30:00Z', updatedAt: '2025-05-10T08:55:00Z'
  },
  {
    id: 't2', userId: 'u1', direction: 'outbound', sendAmount: 500, sendCurrency: 'SAR',
    receiveAmount: 16115, receiveCurrency: 'BDT', exchangeRate: 32.38, fee: 2.50, vat: 0.38,
    fxMarkup: 1, govIncentive: 322.30, promoDiscount: 2.50, totalDebit: 501.38,
    beneficiaryId: 'b2', beneficiaryName: 'Mohammad Karim', beneficiaryCountry: 'Bangladesh',
    purpose: 'family_maintenance', paymentMethod: 'bank_transfer', receivingMethod: 'bkash',
    sourceCountry: 'Saudi Arabia', destinationCountry: 'Bangladesh', status: 'in_transit',
    trackingRef: 'REM-2025-B7D4M9', complianceStatus: 'cleared',
    documentIds: [], submittedAt: '2025-05-11T14:00:00Z', processedAt: '2025-05-11T14:01:00Z',
    createdAt: '2025-05-11T14:00:00Z', updatedAt: '2025-05-11T15:30:00Z'
  },
  {
    id: 't3', userId: 'u1', direction: 'outbound', sendAmount: 2000, sendCurrency: 'AED',
    receiveAmount: 65940, receiveCurrency: 'BDT', exchangeRate: 33.08, fee: 5, vat: 0.75,
    fxMarkup: 4, govIncentive: 1318.80, promoDiscount: 0, totalDebit: 2009.75,
    beneficiaryId: 'b1', beneficiaryName: 'Amina Begum', beneficiaryCountry: 'Bangladesh',
    purpose: 'tuition_fee', paymentMethod: 'mastercard', receivingMethod: 'bank_transfer',
    sourceCountry: 'UAE', destinationCountry: 'Bangladesh', status: 'compliance_review',
    trackingRef: 'REM-2025-C2E6N5', complianceStatus: 'flagged',
    documentIds: [], submittedAt: '2025-05-11T16:00:00Z',
    createdAt: '2025-05-11T16:00:00Z', updatedAt: '2025-05-11T16:05:00Z'
  },
];

const getStatusConfig = (t: (key: string, fallback?: string) => string): Record<string, { labelKey: string; color: string; icon: typeof CheckCircle2 }> => ({
  draft: { labelKey: 'status.draft', color: 'bg-gray-100 text-gray-700', icon: Circle },
  submitted: { labelKey: 'status.submitted', color: 'bg-blue-100 text-blue-700', icon: Send },
  payment_processing: { labelKey: 'status.payment_processing', color: 'bg-blue-100 text-blue-700', icon: RefreshCw },
  compliance_review: { labelKey: 'status.compliance_review', color: 'bg-yellow-100 text-yellow-700', icon: Shield },
  fx_conversion: { labelKey: 'status.fx_conversion', color: 'bg-purple-100 text-purple-700', icon: Globe },
  swift_initiated: { labelKey: 'status.swift_initiated', color: 'bg-indigo-100 text-indigo-700', icon: Building2 },
  in_transit: { labelKey: 'status.in_transit', color: 'bg-teal-100 text-teal-700', icon: ArrowRight },
  bank_processing: { labelKey: 'status.bank_processing', color: 'bg-cyan-100 text-cyan-700', icon: Building2 },
  delivered: { labelKey: 'status.delivered', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  failed: { labelKey: 'status.failed', color: 'bg-red-100 text-red-700', icon: XCircle },
  returned: { labelKey: 'status.returned', color: 'bg-orange-100 text-orange-700', icon: ArrowLeft },
});

const getTimelineStages = (t: (key: string, fallback?: string) => string): { key: TransferStatus; labelKey: string; icon: typeof Send }[] => [
  { key: 'submitted', labelKey: 'remittance.timeline_submitted', icon: Send },
  { key: 'payment_processing', labelKey: 'remittance.timeline_payment_processing', icon: RefreshCw },
  { key: 'compliance_review', labelKey: 'remittance.timeline_compliance_check', icon: Shield },
  { key: 'fx_conversion', labelKey: 'remittance.timeline_fx_conversion', icon: Globe },
  { key: 'in_transit', labelKey: 'remittance.timeline_in_transit', icon: ArrowRight },
  { key: 'bank_processing', labelKey: 'remittance.timeline_bank_processing', icon: Building2 },
  { key: 'delivered', labelKey: 'remittance.timeline_delivered', icon: CheckCircle2 },
];

export default function TransferTracking() {
  const { setCurrentView } = useAppStore();
  const { t } = useI18n();
  const [searchRef, setSearchRef] = useState('');
  const [searchedTransfer, setSearchedTransfer] = useState<RemittanceTransfer | null>(null);
  const [selectedTransfer, setSelectedTransfer] = useState<RemittanceTransfer | null>(mockTransfers[0]);
  const [expandedTransfer, setExpandedTransfer] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const statusConfig = getStatusConfig(t);
  const timelineStages = getTimelineStages(t);

  const handleSearch = () => {
    const found = mockTransfers.find(tx => tx.trackingRef.toLowerCase() === searchRef.toLowerCase());
    setSearchedTransfer(found || null);
    if (found) setSelectedTransfer(found);
  };

  const getStageIndex = (status: TransferStatus) => {
    const idx = timelineStages.findIndex(s => s.key === status);
    if (status === 'delivered') return timelineStages.length;
    if (status === 'failed' || status === 'returned') return 0;
    return idx >= 0 ? idx + 1 : 0;
  };

  const activeTransfer = searchedTransfer || selectedTransfer;
  const currentStageIndex = activeTransfer ? getStageIndex(activeTransfer.status) : 0;

  const copyRef = (ref: string) => {
    navigator.clipboard?.writeText(ref);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10" onClick={() => setCurrentView('remittance-dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-1" /> {t('common.back')}
            </Button>
          </div>
          <h1 className="text-2xl font-bold">{t('remittance.track_transfer_title')}</h1>
          <p className="text-emerald-100">{t('remittance.track_subtitle')}</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Search */}
        <Card className="border-0 shadow-md mb-6">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input placeholder={t('remittance.enter_reference')}
                  value={searchRef} onChange={e => setSearchRef(e.target.value)}
                  className="pl-10 h-11" onKeyDown={e => e.key === 'Enter' && handleSearch()} />
              </div>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white h-11 px-6" onClick={handleSearch}>
                <Search className="h-4 w-4 mr-1" /> {t('remittance.track_btn')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {activeTransfer && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Timeline */}
            <div className="lg:col-span-2 space-y-6">
              {/* Transfer Summary Card */}
              <Card className="border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm text-gray-500">{t('remittance.tracking_reference')}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-lg font-mono font-bold text-emerald-700">{activeTransfer.trackingRef}</p>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => copyRef(activeTransfer.trackingRef)}>
                          <Copy className={`h-3.5 w-3.5 ${copiedRef ? 'text-emerald-600' : 'text-gray-400'}`} />
                        </Button>
                      </div>
                    </div>
                    <Badge className={statusConfig[activeTransfer.status]?.color || 'bg-gray-100 text-gray-700'}>
                      {statusConfig[activeTransfer.status] ? t(statusConfig[activeTransfer.status].labelKey) : translateText(activeTransfer.status, t)}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-red-50 rounded-xl p-4 text-center">
                      <p className="text-sm text-red-600 mb-1">{t('remittance.you_sent')}</p>
                      <p className="text-2xl font-bold text-red-700">{activeTransfer.sendCurrency} {activeTransfer.sendAmount.toLocaleString()}</p>
                    </div>
                    <div className="bg-emerald-50 rounded-xl p-4 text-center">
                      <p className="text-sm text-emerald-600 mb-1">{t('remittance.they_receive_side')}</p>
                      <p className="text-2xl font-bold text-emerald-700">৳ {activeTransfer.receiveAmount.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <ArrowRight className="h-4 w-4" />
                    <span>{activeTransfer.beneficiaryName}</span>
                    <span>•</span>
                    <span>{translateText(activeTransfer.destinationCountry, t)}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline Visualization */}
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">{t('remittance.transfer_timeline')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-0">
                    {timelineStages.map((stage, i) => {
                      const isCompleted = i < currentStageIndex;
                      const isCurrent = i === currentStageIndex - 1 || (activeTransfer.status === stage.key);
                      const isPending = i >= currentStageIndex;

                      return (
                        <div key={stage.key} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              isCompleted ? 'bg-emerald-600' :
                              isCurrent ? 'bg-emerald-100 ring-2 ring-emerald-600' :
                              'bg-gray-100'
                            }`}>
                              {isCompleted ? (
                                <CheckCircle2 className="h-5 w-5 text-white" />
                              ) : isCurrent ? (
                                <stage.icon className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <Circle className="h-4 w-4 text-gray-300" />
                              )}
                            </div>
                            {i < timelineStages.length - 1 && (
                              <div className={`w-0.5 h-12 ${isCompleted ? 'bg-emerald-600' : 'bg-gray-200'}`} />
                            )}
                          </div>
                          <div className="pb-6">
                            <p className={`font-medium ${isCompleted ? 'text-emerald-700' : isCurrent ? 'text-emerald-600' : 'text-gray-400'}`}>
                              {t(stage.labelKey)}
                            </p>
                            {isCurrent && (
                              <p className="text-xs text-emerald-500 mt-0.5 flex items-center gap-1">
                                <RefreshCw className="h-3 w-3 animate-spin" /> {t('remittance.processing_ellipsis')}
                              </p>
                            )}
                            {isCompleted && i === 0 && activeTransfer.submittedAt && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                {new Date(activeTransfer.submittedAt).toLocaleString()}
                              </p>
                            )}
                            {isCompleted && stage.key === 'delivered' && activeTransfer.deliveredAt && (
                              <p className="text-xs text-gray-400 mt-0.5">
                                {new Date(activeTransfer.deliveredAt).toLocaleString()}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Transfer Details Sidebar */}
            <div className="space-y-4">
              <Card className="border-0 shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">{t('remittance.transfer_details_title')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.beneficiary')}</span><span className="font-medium">{activeTransfer.beneficiaryName}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.country')}</span><span className="font-medium">{translateText(activeTransfer.destinationCountry, t)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.purpose')}</span><span className="font-medium">{translateText(activeTransfer.purpose.replace(/_/g, ' '), t)}</span></div>
                  <Separator />
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.exchange_rate')}</span><span className="font-medium">1 {activeTransfer.sendCurrency} = {activeTransfer.exchangeRate} BDT</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.transfer_fee')}</span><span className="font-medium">{activeTransfer.sendCurrency} {activeTransfer.fee.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.vat')}</span><span className="font-medium">{activeTransfer.sendCurrency} {activeTransfer.vat.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.fx_markup')}</span><span className="font-medium">{activeTransfer.sendCurrency} {activeTransfer.fxMarkup.toFixed(2)}</span></div>
                  {activeTransfer.promoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600"><span>{t('remittance.promo_discount')}</span><span className="font-medium">-{activeTransfer.sendCurrency} {activeTransfer.promoDiscount.toFixed(2)}</span></div>
                  )}
                  <Separator />
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.total_debit')}</span><span className="font-bold text-emerald-700">{activeTransfer.sendCurrency} {activeTransfer.totalDebit.toFixed(2)}</span></div>
                  <div className="flex justify-between text-emerald-600"><span>{t('remittance.govt_incentive')}</span><span className="font-semibold">+৳ {activeTransfer.govIncentive.toFixed(2)}</span></div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">{t('remittance.payment_info')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.payment_method_label')}</span><span className="font-medium">{translateText(activeTransfer.paymentMethod.replace(/_/g, ' '), t)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.receiving_method_label')}</span><span className="font-medium">{translateText(String(activeTransfer.receivingMethod).replace(/_/g, ' '), t)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.compliance')}</span>
                    <Badge className={activeTransfer.complianceStatus === 'cleared' ? 'bg-emerald-100 text-emerald-700' : activeTransfer.complianceStatus === 'flagged' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'}>
                      {translateText(activeTransfer.complianceStatus, t)}
                    </Badge>
                  </div>
                  <Separator />
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.submitted_label')}</span><span className="font-medium">{activeTransfer.submittedAt ? new Date(activeTransfer.submittedAt).toLocaleString() : '-'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.processed_label')}</span><span className="font-medium">{activeTransfer.processedAt ? new Date(activeTransfer.processedAt).toLocaleString() : '-'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">{t('remittance.delivered_label')}</span><span className="font-medium">{activeTransfer.deliveredAt ? new Date(activeTransfer.deliveredAt).toLocaleString() : '-'}</span></div>
                </CardContent>
              </Card>

              {activeTransfer.complianceStatus === 'flagged' && (
                <Card className="border-0 shadow-md border-l-4 border-l-yellow-400">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-yellow-800">{t('remittance.compliance_review_alert_title')}</p>
                        <p className="text-sm text-yellow-700">{t('remittance.compliance_review_alert')}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Recent Transfers List */}
        {!searchedTransfer && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-4">{t('remittance.recent_transfers')}</h2>
            <div className="space-y-3">
              {mockTransfers.map(tx => (
                <Card key={tx.id} className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => { setSelectedTransfer(tx); setExpandedTransfer(expandedTransfer === tx.id ? null : tx.id); }}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          tx.status === 'delivered' ? 'bg-emerald-100' :
                          tx.status === 'in_transit' ? 'bg-teal-100' :
                          'bg-yellow-100'
                        }`}>
                          {tx.status === 'delivered' ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> :
                           tx.status === 'in_transit' ? <ArrowRight className="h-5 w-5 text-teal-600" /> :
                           <Shield className="h-5 w-5 text-yellow-600" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{tx.beneficiaryName}</p>
                            <Badge className={statusConfig[tx.status]?.color || ''}>
                              {statusConfig[tx.status] ? t(statusConfig[tx.status].labelKey) : translateText(tx.status, t)}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500">{tx.trackingRef} • {new Date(tx.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{tx.sendCurrency} {tx.sendAmount.toLocaleString()}</p>
                        <p className="text-sm text-emerald-600">৳ {tx.receiveAmount.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {searchRef && !searchedTransfer && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600">{t('remittance.no_transfer_found')}</h3>
            <p className="text-gray-400">{t('remittance.check_ref_again')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
