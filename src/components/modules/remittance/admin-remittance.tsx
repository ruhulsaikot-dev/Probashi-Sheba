'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  Shield, CheckCircle, Clock, AlertCircle, Flag, Users,
  DollarSign, TrendingUp, BarChart3, Eye, XCircle, FileText,
  Search, ChevronRight
} from 'lucide-react';
import { useI18n, translateText } from '@/lib/i18n';

export default function AdminRemittance() {
  const { currentUser } = useAppStore();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('overview');
  const [reviewDialog, setReviewDialog] = useState<{ type: 'kyc' | 'compliance'; id: string; data?: any } | null>(null);

  const stats = [
    { labelKey: 'remittance.total_volume', value: '$2.4M', change: '+22%', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { labelKey: 'remittance.pending_kyc', value: '12', change: t('remittance.needs_review'), icon: Shield, color: 'text-amber-600', bg: 'bg-amber-50' },
    { labelKey: 'status.flagged', value: '3', change: t('remittance.compliance_tab'), icon: Flag, color: 'text-red-600', bg: 'bg-red-50' },
    { labelKey: 'remittance.success_rate', value: '98.5%', change: '+0.3%', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  const pendingKYC = [
    { id: 'kyc1', name: 'Rahim Uddin', submitted: '2025-05-10', passport: true, nid: true, selfie: false },
    { id: 'kyc2', name: 'Fatima Begum', submitted: '2025-05-09', passport: true, nid: true, selfie: true },
    { id: 'kyc3', name: 'Alam Mia', submitted: '2025-05-08', passport: true, nid: false, selfie: false },
  ];

  const flaggedTransfers = [
    { id: 'TXF001', from: 'Rahim Uddin', amount: '$5,000', reasonKey: 'remittance.amount_exceeds_threshold', risk: 'medium' },
    { id: 'TXF002', from: 'Unknown User', amount: '$12,000', reasonKey: 'remittance.multiple_rapid_transfers', risk: 'high' },
    { id: 'TXF003', from: 'Karim Hossain', amount: '$3,500', reasonKey: 'remittance.new_beneficiary_high_amount', risk: 'low' },
  ];

  const analytics = {
    monthlyVolume: [
      { month: 'Jan', amount: 180000 }, { month: 'Feb', amount: 210000 },
      { month: 'Mar', amount: 195000 }, { month: 'Apr', amount: 240000 },
      { month: 'May', amount: 280000 },
    ],
    topCorridors: [
      { from: 'Saudi Arabia', to: 'Bangladesh', volume: '$980K', pct: 41 },
      { from: 'UAE', to: 'Bangladesh', volume: '$720K', pct: 30 },
      { from: 'Malaysia', to: 'Bangladesh', volume: '$380K', pct: 16 },
      { from: 'Others', to: 'Bangladesh', volume: '$320K', pct: 13 },
    ],
  };

  const activityItems = [
    { textKey: 'remittance.kyc_activity_approved', textParams: { name: 'Fatima Begum' }, timeKey: 'admin.5_min_ago', time: '5 min ago', type: 'success' },
    { textKey: 'remittance.transfer_flagged_activity', textParams: { id: 'TXF001' }, timeKey: 'admin.1_hr_ago', time: '1 hr ago', type: 'warning' },
    { textKey: 'remittance.new_corporate_account', textParams: {}, timeKey: 'admin.3_hrs_ago', time: '3 hrs ago', type: 'info' },
    { textKey: 'remittance.monthly_compliance_report', textParams: {}, timeKey: 'admin.1_day_ago', time: '1 day ago', type: 'info' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('remittance.admin_remit_title')}</h2>
          <p className="text-gray-500 mt-1">{t('remittance.admin_subtitle')}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(m => (
          <Card key={m.labelKey} className="border-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`h-5 w-5 ${m.color}`} />
                </div>
                <Badge variant="secondary" className="text-xs">{m.change}</Badge>
              </div>
              <p className="text-2xl font-bold text-gray-900">{m.value}</p>
              <p className="text-sm text-gray-500">{t(m.labelKey)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">{t('remittance.overview')}</TabsTrigger>
          <TabsTrigger value="kyc">{t('remittance.kyc_reviews')}</TabsTrigger>
          <TabsTrigger value="compliance">{t('remittance.compliance_tab')}</TabsTrigger>
          <TabsTrigger value="analytics">{t('remittance.analytics')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{t('remittance.recent_activity')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {activityItems.map((a, i) => {
                  let text = t(a.textKey, a.text);
                  Object.entries(a.textParams).forEach(([key, val]) => {
                    text = text.replace(`{${key}}`, val as string);
                  });
                  return (
                    <div key={i} className="flex items-center gap-3 p-2">
                      <div className={`w-2 h-2 rounded-full ${a.type === 'success' ? 'bg-emerald-500' : a.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                      <span className="text-sm flex-1">{text}</span>
                      <span className="text-xs text-gray-400">{a.time}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{t('remittance.top_corridors')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {analytics.topCorridors.map(c => (
                  <div key={c.from} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{translateText(c.from, t)} {t('remittance.corridor_to')}</span>
                      <span className="font-medium">{c.volume}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${c.pct}%` }} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="kyc" className="space-y-4 mt-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{t('remittance.pending_kyc_reviews')}</CardTitle>
                <Badge className="bg-amber-100 text-amber-700">{t('remittance.corporate_stat_pending', '{count} pending').replace('{count}', String(pendingKYC.length))}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingKYC.map(k => (
                <div key={k.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div>
                    <p className="font-medium text-sm">{k.name}</p>
                    <p className="text-xs text-gray-500">{t('remittance.submitted')}: {k.submitted}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge className={`text-[10px] ${k.passport ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{t('remittance.passport_doc')}</Badge>
                      <Badge className={`text-[10px] ${k.nid ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{t('remittance.nid_doc')}</Badge>
                      <Badge className={`text-[10px] ${k.selfie ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>{t('remittance.selfie_doc')}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setReviewDialog({ type: 'kyc', id: k.id })}>
                      <Eye className="h-4 w-4 mr-1" /> {t('remittance.review_btn')}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4 mt-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{t('remittance.flagged_transfers')}</CardTitle>
                <Badge className="bg-red-100 text-red-700">{t('remittance.flagged_count', '{count} flagged').replace('{count}', String(flaggedTransfers.length))}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {flaggedTransfers.map(f => (
                <div key={f.id} className="flex items-center justify-between p-4 rounded-lg border border-red-100 bg-red-50/50">
                  <div>
                    <p className="font-medium text-sm">{f.id} · {f.from}</p>
                    <p className="text-xs text-gray-500">{t(f.reasonKey)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-semibold text-sm">{f.amount}</p>
                      <Badge className={`text-[10px] ${f.risk === 'high' ? 'bg-red-100 text-red-700' : f.risk === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>
                        {t('remittance.risk_label', '{risk} risk').replace('{risk}', translateText(f.risk, t))}
                      </Badge>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setReviewDialog({ type: 'compliance', id: f.id })}>
                      {t('remittance.review_btn')}
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{t('remittance.monthly_volume_chart')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analytics.monthlyVolume.map(m => (
                    <div key={m.month} className="flex items-center gap-3">
                      <span className="text-sm text-gray-500 w-8">{m.month}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4">
                        <div className="bg-emerald-500 h-4 rounded-full" style={{ width: `${(m.amount / 300000) * 100}%` }} />
                      </div>
                      <span className="text-sm font-medium w-20 text-right">${(m.amount / 1000).toFixed(0)}K</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{t('remittance.key_metrics')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { labelKey: 'remittance.revenue_fees', value: '$48,200', trend: '+15%' },
                  { labelKey: 'remittance.avg_transfer_size', value: '$1,250', trend: '+5%' },
                  { labelKey: 'remittance.approval_rate', value: '94.2%', trend: '+1.1%' },
                  { labelKey: 'remittance.customer_satisfaction', value: '4.7/5', trend: '+0.2' },
                ].map(m => (
                  <div key={m.labelKey} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-600">{t(m.labelKey)}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{m.value}</span>
                      <Badge className="text-[10px] bg-emerald-100 text-emerald-700">{m.trend}</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={!!reviewDialog} onOpenChange={() => setReviewDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{reviewDialog?.type === 'kyc' ? t('remittance.kyc_review_title') : t('remittance.compliance_review_title')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-gray-50 space-y-2">
              <p className="text-sm"><strong>{t('remittance.id_label')}:</strong> {reviewDialog?.id}</p>
              <p className="text-sm text-gray-600">{t('remittance.review_docs_note')}</p>
            </div>
            <Textarea placeholder={t('remittance.review_notes_placeholder')} />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="destructive" size="sm" onClick={() => setReviewDialog(null)}>
              <XCircle className="h-4 w-4 mr-1" /> {t('remittance.reject')}
            </Button>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setReviewDialog(null)}>
              <CheckCircle className="h-4 w-4 mr-1" /> {t('remittance.approve')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
