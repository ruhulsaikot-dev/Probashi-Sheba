'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2, Users, ArrowRightLeft, Shield, TrendingUp,
  DollarSign, Clock, CheckCircle, Upload, AlertCircle, FileText, BarChart3
} from 'lucide-react';
import { useI18n, translateText } from '@/lib/i18n';

export default function CorporateDashboard() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    { labelKey: 'remittance.monthly_volume', value: '$125,000', change: '+18%', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { labelKey: 'remittance.active_employees', value: '45', change: t('remittance.corporate_stat_pending', '{count} pending').replace('{count}', '3'), icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { labelKey: 'remittance.avg_transfer_time', value: '2.3 hrs', change: '-15 min', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
    { labelKey: 'remittance.compliance_score', value: '98%', change: t('remittance.excellent'), icon: Shield, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const recentBulk = [
    { id: 'BLK001', employees: 12, total: '$36,000', status: 'completed', date: '2025-05-10' },
    { id: 'BLK002', employees: 8, total: '$24,000', status: 'processing', date: '2025-05-11' },
    { id: 'BLK003', employees: 15, total: '$45,000', status: 'scheduled', date: '2025-05-15' },
  ];

  const signatories = [
    { name: 'Ahmed Rahman', role: 'Primary Approver', status: 'verified' },
    { name: 'Sarah Khan', role: 'Secondary Approver', status: 'verified' },
    { name: 'Mohammad Ali', role: 'Finance Manager', status: 'pending' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('remittance.corporate_title')}</h2>
          <p className="text-gray-500 mt-1">{t('remittance.corporate_subtitle')}</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 gap-2">
          <ArrowRightLeft className="h-4 w-4" /> {t('remittance.new_bulk_transfer')}
        </Button>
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
          <TabsTrigger value="signatories">{t('remittance.signatories')}</TabsTrigger>
          <TabsTrigger value="compliance">{t('remittance.compliance_tab')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t('remittance.recent_bulk_transfers')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentBulk.map(b => (
                <div key={b.id} className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      b.status === 'completed' ? 'bg-emerald-100' : b.status === 'processing' ? 'bg-blue-100' : 'bg-gray-100'
                    }`}>
                      {b.status === 'completed' ? <CheckCircle className="h-5 w-5 text-emerald-600" /> :
                       b.status === 'processing' ? <Clock className="h-5 w-5 text-blue-600" /> :
                       <Clock className="h-5 w-5 text-gray-400" />}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{b.id} · {b.employees} {t('remittance.employees')}</p>
                      <p className="text-xs text-gray-500">{b.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{b.total}</p>
                    <Badge className={`text-xs ${b.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : b.status === 'processing' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                      {translateText(b.status, t)}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatories" className="space-y-4 mt-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{t('remittance.authorized_signatories')}</CardTitle>
                <Button variant="outline" size="sm">{t('remittance.add_signatory')}</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {signatories.map(s => (
                <div key={s.name} className="flex items-center justify-between p-4 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Users className="h-5 w-5 text-gray-400" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{s.name}</p>
                      <p className="text-xs text-gray-500">{s.role}</p>
                    </div>
                  </div>
                  <Badge className={s.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>
                    {translateText(s.status, t)}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4 mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-4">{t('remittance.transfer_limits')}</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                      <span className="text-sm text-gray-600">{t('remittance.monthly_limit')}</span>
                      <span className="font-semibold text-sm">$250,000</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                      <span className="text-sm text-gray-600">{t('remittance.used_this_month')}</span>
                      <span className="font-semibold text-sm text-emerald-600">$125,000</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-gray-50">
                      <span className="text-sm text-gray-600">{t('remittance.single_transfer_limit')}</span>
                      <span className="font-semibold text-sm">$50,000</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-4">{t('remittance.compliance_status')}</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50">
                      <span className="text-sm">{t('remittance.aml_kyc')}</span>
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-emerald-50">
                      <span className="text-sm">{t('remittance.business_license')}</span>
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50">
                      <span className="text-sm">{t('remittance.annual_audit')}</span>
                      <Upload className="h-5 w-5 text-amber-500" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
