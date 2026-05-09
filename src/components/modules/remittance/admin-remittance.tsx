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

export default function AdminRemittance() {
  const { currentUser } = useAppStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [reviewDialog, setReviewDialog] = useState<{ type: 'kyc' | 'compliance'; id: string; data?: any } | null>(null);

  const stats = [
    { label: 'Total Volume', value: '$2.4M', change: '+22%', icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending KYC', value: '12', change: 'needs review', icon: Shield, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Flagged', value: '3', change: 'compliance', icon: Flag, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Success Rate', value: '98.5%', change: '+0.3%', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  const pendingKYC = [
    { id: 'kyc1', name: 'Rahim Uddin', submitted: '2025-05-10', passport: true, nid: true, selfie: false },
    { id: 'kyc2', name: 'Fatima Begum', submitted: '2025-05-09', passport: true, nid: true, selfie: true },
    { id: 'kyc3', name: 'Alam Mia', submitted: '2025-05-08', passport: true, nid: false, selfie: false },
  ];

  const flaggedTransfers = [
    { id: 'TXF001', from: 'Rahim Uddin', amount: '$5,000', reason: 'Amount exceeds threshold', risk: 'medium' },
    { id: 'TXF002', from: 'Unknown User', amount: '$12,000', reason: 'Multiple rapid transfers', risk: 'high' },
    { id: 'TXF003', from: 'Karim Hossain', amount: '$3,500', reason: 'New beneficiary - high amount', risk: 'low' },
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Remittance Admin</h2>
          <p className="text-gray-500 mt-1">Monitor and manage remittance operations</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(m => (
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

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="kyc">KYC Reviews</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { text: 'KYC approved for Fatima Begum', time: '5 min ago', type: 'success' },
                  { text: 'Transfer TXF001 flagged for review', time: '1 hr ago', type: 'warning' },
                  { text: 'New corporate account registered', time: '3 hrs ago', type: 'info' },
                  { text: 'Monthly compliance report generated', time: '1 day ago', type: 'info' },
                ].map((a, i) => (
                  <div key={i} className="flex items-center gap-3 p-2">
                    <div className={`w-2 h-2 rounded-full ${a.type === 'success' ? 'bg-emerald-500' : a.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                    <span className="text-sm flex-1">{a.text}</span>
                    <span className="text-xs text-gray-400">{a.time}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Top Corridors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {analytics.topCorridors.map(c => (
                  <div key={c.from} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{c.from} → {c.to}</span>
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
                <CardTitle className="text-lg">Pending KYC Reviews</CardTitle>
                <Badge className="bg-amber-100 text-amber-700">{pendingKYC.length} pending</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingKYC.map(k => (
                <div key={k.id} className="flex items-center justify-between p-4 rounded-lg border">
                  <div>
                    <p className="font-medium text-sm">{k.name}</p>
                    <p className="text-xs text-gray-500">Submitted: {k.submitted}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge className={`text-[10px] ${k.passport ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>Passport</Badge>
                      <Badge className={`text-[10px] ${k.nid ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>NID</Badge>
                      <Badge className={`text-[10px] ${k.selfie ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>Selfie</Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setReviewDialog({ type: 'kyc', id: k.id })}>
                      <Eye className="h-4 w-4 mr-1" /> Review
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
                <CardTitle className="text-lg">Flagged Transfers</CardTitle>
                <Badge className="bg-red-100 text-red-700">{flaggedTransfers.length} flagged</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {flaggedTransfers.map(f => (
                <div key={f.id} className="flex items-center justify-between p-4 rounded-lg border border-red-100 bg-red-50/50">
                  <div>
                    <p className="font-medium text-sm">{f.id} · {f.from}</p>
                    <p className="text-xs text-gray-500">{f.reason}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-semibold text-sm">{f.amount}</p>
                      <Badge className={`text-[10px] ${f.risk === 'high' ? 'bg-red-100 text-red-700' : f.risk === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>
                        {f.risk} risk
                      </Badge>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setReviewDialog({ type: 'compliance', id: f.id })}>
                      Review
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
                <CardTitle className="text-lg">Monthly Volume</CardTitle>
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
                <CardTitle className="text-lg">Key Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Revenue (Fees)', value: '$48,200', trend: '+15%' },
                  { label: 'Avg Transfer Size', value: '$1,250', trend: '+5%' },
                  { label: 'Approval Rate', value: '94.2%', trend: '+1.1%' },
                  { label: 'Customer Satisfaction', value: '4.7/5', trend: '+0.2' },
                ].map(m => (
                  <div key={m.label} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <span className="text-sm text-gray-600">{m.label}</span>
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
            <DialogTitle>{reviewDialog?.type === 'kyc' ? 'KYC Review' : 'Compliance Review'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-gray-50 space-y-2">
              <p className="text-sm"><strong>ID:</strong> {reviewDialog?.id}</p>
              <p className="text-sm text-gray-600">Review the submitted documents and approve or reject.</p>
            </div>
            <Textarea placeholder="Add review notes (required for rejection)..." />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="destructive" size="sm" onClick={() => setReviewDialog(null)}>
              <XCircle className="h-4 w-4 mr-1" /> Reject
            </Button>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setReviewDialog(null)}>
              <CheckCircle className="h-4 w-4 mr-1" /> Approve
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
