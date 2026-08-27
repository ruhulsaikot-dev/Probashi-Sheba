'use client';

import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plane, Users, Clock, CheckCircle, Ticket, FileCheck } from 'lucide-react';
import type { Application } from '@/lib/types';
import { useI18n, translateText } from '@/lib/i18n';

export default function TicketingDashboard() {
  const { t } = useI18n();
  const { currentUser, getApplicationsByTicketAgency, updateApplication, addNotification } = useAppStore();
  if (!currentUser) return null;

  const myApps = getApplicationsByTicketAgency(currentUser.id);
  const processing = myApps.filter(a => a.ticketStatus === 'documents_verified').length;
  const issued = myApps.filter(a => a.ticketStatus === 'ticket_issued').length;
  const completed = myApps.filter(a => a.ticketStatus === 'completed').length;

  const stats = [
    { label: t('ticket.total_assigned', 'Total Assigned'), value: myApps.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('ticket.docs_verified', 'Docs Verified'), value: processing, icon: FileCheck, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: t('ticket.tickets_issued', 'Tickets Issued'), value: issued, icon: Ticket, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: t('common.completed', 'Completed'), value: completed, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-cyan-600 to-teal-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">{currentUser.agency || currentUser.name}</h2>
        <p className="text-cyan-100">{t('ticket.subtitle', 'Process travel tickets and manage departure logistics.')}</p>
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
        <CardHeader><CardTitle className="text-lg">{t('ticket.processing', 'Ticket Processing')}</CardTitle></CardHeader>
        <CardContent>
          {myApps.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Plane className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p>{t('ticket.no_assignments', 'No ticketing assignments yet')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myApps.map(app => (
                <TicketCard key={app.id} app={app} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TicketCard({ app }: { app: Application }) {
  const { t } = useI18n();
  const { updateApplication, addNotification } = useAppStore();
  const candidate = app.candidate;
  const job = app.job;

  const updateTicketStatus = (newStatus: string) => {
    const extraUpdates: any = { ticketStatus: newStatus, updatedAt: new Date().toISOString() };
    if (newStatus === 'completed') {
      extraUpdates.status = 'ticket_completed';
    }
    updateApplication(app.id, extraUpdates);
    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: 'Travel Update',
      message: newStatus === 'completed' ? 'Your travel ticket has been issued. Safe travels!' : `Your ticket status has been updated to: ${newStatus.replace(/_/g, ' ')}`,
      type: newStatus === 'completed' ? 'success' : 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="border rounded-xl p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center text-cyan-700 font-semibold text-sm shrink-0">
            {candidate?.name?.charAt(0) || '?'}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{candidate?.name}</h4>
            <p className="text-sm text-gray-500">{job?.title} • {countryFlagsMap[job?.country || '']} {translateText(job?.country || '', t)}</p>
            <p className="text-xs text-gray-400">{t('ticket.passport', 'Passport')}: {candidate?.passportNo}</p>
          </div>
        </div>
        <Badge className={STATUS_COLORS[app.ticketStatus]}>
          {translateText(STATUS_LABELS[app.ticketStatus] || app.ticketStatus, t)}
        </Badge>
      </div>

      {/* Travel Docs */}
      <div className="bg-gray-50 rounded-lg p-3 mb-3">
        <p className="text-xs font-medium text-gray-600 mb-2">{t('ticket.travel_documents', 'Travel Documents:')}</p>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <DocItem label={t('ticket.doc_passport', 'Passport')} verified />
          <DocItem label={t('ticket.doc_visa_approval', 'Visa Approval')} verified />
          <DocItem label={t('ticket.doc_medical', 'Medical Certificate')} verified={app.ticketStatus !== 'pending'} />
          <DocItem label={t('ticket.doc_employment_contract', 'Employment Contract')} verified={app.ticketStatus !== 'pending'} />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {app.ticketStatus === 'pending' && (
          <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700" onClick={() => updateTicketStatus('documents_verified')}>
            <FileCheck className="h-3 w-3 mr-1" /> {t('ticket.verify_documents', 'Verify Documents')}
          </Button>
        )}
        {app.ticketStatus === 'documents_verified' && (
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={() => updateTicketStatus('ticket_issued')}>
            <Ticket className="h-3 w-3 mr-1" /> {t('ticket.issue_ticket', 'Issue Ticket')}
          </Button>
        )}
        {app.ticketStatus === 'ticket_issued' && (
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => updateTicketStatus('completed')}>
            <CheckCircle className="h-3 w-3 mr-1" /> {t('ticket.mark_complete', 'Mark Complete')}
          </Button>
        )}
        {app.ticketStatus === 'completed' && (
          <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
            <CheckCircle className="h-4 w-4" /> {t('ticket.travel_complete', 'Travel Complete')}
          </div>
        )}
      </div>
    </div>
  );
}

function DocItem({ label, verified }: { label: string; verified: boolean }) {
  return (
    <div className="flex items-center gap-1">
      {verified ? <CheckCircle className="h-3 w-3 text-emerald-500" /> : <Clock className="h-3 w-3 text-gray-400" />}
      <span className={verified ? 'text-emerald-700' : 'text-gray-500'}>{label}</span>
    </div>
  );
}
