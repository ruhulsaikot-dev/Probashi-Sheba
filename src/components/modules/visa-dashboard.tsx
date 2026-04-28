'use client';

import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileCheck, Users, Clock, CheckCircle, XCircle, Shield } from 'lucide-react';
import type { Application } from '@/lib/types';

export default function VisaDashboard() {
  const { currentUser, getApplicationsByVisaAgency, updateApplication, addNotification } = useAppStore();
  if (!currentUser) return null;

  const myApps = getApplicationsByVisaAgency(currentUser.id);
  const processing = myApps.filter(a => a.visaStatus === 'processing').length;
  const approved = myApps.filter(a => a.visaStatus === 'approved').length;
  const pending = myApps.filter(a => a.visaStatus === 'pending' || a.visaStatus === 'submitted').length;

  const stats = [
    { label: 'Total Assigned', value: myApps.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Processing', value: processing, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Approved', value: approved, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending', value: pending, icon: FileCheck, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">{currentUser.agency || currentUser.name}</h2>
        <p className="text-indigo-100">Process visa applications and manage document verification.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-lg">Visa Applications</CardTitle></CardHeader>
        <CardContent>
          {myApps.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p>No visa applications assigned yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myApps.map(app => (
                <VisaCard key={app.id} app={app} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function VisaCard({ app }: { app: Application }) {
  const { updateApplication, addNotification } = useAppStore();
  const candidate = app.candidate;
  const job = app.job;

  const updateVisaStatus = (newStatus: string) => {
    const extraUpdates: any = { visaStatus: newStatus, updatedAt: new Date().toISOString() };
    if (newStatus === 'approved') {
      extraUpdates.status = 'visa_completed';
    }
    if (newStatus === 'rejected') {
      extraUpdates.status = 'rejected';
    }
    updateApplication(app.id, extraUpdates);
    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: 'Visa Update',
      message: newStatus === 'approved' ? 'Your visa has been approved!' : `Your visa status has been updated to: ${newStatus}`,
      type: newStatus === 'approved' ? 'success' : newStatus === 'rejected' ? 'error' : 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="border rounded-xl p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-sm shrink-0">
            {candidate?.name?.charAt(0) || '?'}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{candidate?.name}</h4>
            <p className="text-sm text-gray-500">{job?.title} • {countryFlagsMap[job?.country || '']} {job?.country}</p>
            <p className="text-xs text-gray-400">Passport: {candidate?.passportNo}</p>
          </div>
        </div>
        <Badge className={STATUS_COLORS[app.visaStatus]}>
          {STATUS_LABELS[app.visaStatus]}
        </Badge>
      </div>

      {/* Document Checklist */}
      <div className="bg-gray-50 rounded-lg p-3 mb-3">
        <p className="text-xs font-medium text-gray-600 mb-2">Document Checklist:</p>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <DocItem label="Passport Copy" verified />
          <DocItem label="Job Offer Letter" verified />
          <DocItem label="Medical Certificate" verified={app.visaStatus !== 'pending'} />
          <DocItem label="Police Clearance" verified={app.visaStatus === 'approved'} />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(app.visaStatus === 'pending' || app.visaStatus === 'submitted') && (
          <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700" onClick={() => updateVisaStatus('processing')}>
            Start Processing
          </Button>
        )}
        {app.visaStatus === 'processing' && (
          <>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => updateVisaStatus('approved')}>
              <CheckCircle className="h-3 w-3 mr-1" /> Approve Visa
            </Button>
            <Button size="sm" variant="destructive" onClick={() => updateVisaStatus('rejected')}>
              <XCircle className="h-3 w-3 mr-1" /> Reject
            </Button>
          </>
        )}
        {app.visaStatus === 'approved' && (
          <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
            <CheckCircle className="h-4 w-4" /> Visa Approved
          </div>
        )}
        {app.visaStatus === 'rejected' && (
          <div className="flex items-center gap-1 text-red-600 text-sm font-medium">
            <XCircle className="h-4 w-4" /> Visa Rejected
          </div>
        )}
      </div>
    </div>
  );
}

function DocItem({ label, verified }: { label: string; verified: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {verified ? (
        <CheckCircle className="h-3 w-3 text-emerald-500" />
      ) : (
        <Clock className="h-3 w-3 text-gray-400" />
      )}
      <span className={verified ? 'text-emerald-700' : 'text-gray-500'}>{label}</span>
    </div>
  );
}
