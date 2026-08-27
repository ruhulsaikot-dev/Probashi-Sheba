'use client';

import { useState } from 'react';
import { useAppStore, ROLE_LABELS, countryFlagsMap, STATUS_LABELS, STATUS_COLORS } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Briefcase, FileCheck, BarChart3, Shield, Globe, TrendingUp, Activity, CheckCircle2, XCircle, Clock, MessageSquare, IdCard, CreditCard, QrCode } from 'lucide-react';
import type { BMETRegistration, ProbashiCardApplication } from '@/lib/types';
import { useI18n, translateText } from '@/lib/i18n';

export default function AdminDashboard() {
  const { t } = useI18n();
  const { users, jobs, applications, returnees, notifications, updateReturnee, addNotification, currentUser,
          bmetRegistrations, updateBMETRegistration, probashiCards, updateProbashiCard, getProbashiCardsByStatus } = useAppStore();
  const [selectedReturnee, setSelectedReturnee] = useState<string | null>(null);
  const [selectedBMET, setSelectedBMET] = useState<string | null>(null);
  const [selectedProbashi, setSelectedProbashi] = useState<string | null>(null);
  const [bmetRejectRemarks, setBmetRejectRemarks] = useState('');
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [probashiRejectRemarks, setProbashiRejectRemarks] = useState('');

  const totalCandidates = users.filter(u => u.role === 'candidate').length;
  const activeJobs = jobs.filter(j => j.status === 'active').length;
  const totalApps = applications.length;
  const completedApps = applications.filter(a => a.status === 'completed').length;
  const successRate = totalApps > 0 ? Math.round((completedApps / totalApps) * 100) : 0;

  const pendingReturnees = returnees.filter(r => r.approvalStatus === 'pending');
  const approvedReturnees = returnees.filter(r => r.approvalStatus === 'approved');
  const rejectedReturnees = returnees.filter(r => r.approvalStatus === 'rejected');

  // BMET Registration stats
  const totalBMETRegistrations = bmetRegistrations.length;
  const pendingBMETRegistrations = bmetRegistrations.filter(r => r.status === 'under_review' || r.status === 'payment_completed');
  const approvedBMETRegistrations = bmetRegistrations.filter(r => r.status === 'approved');
  const rejectedBMETRegistrations = bmetRegistrations.filter(r => r.status === 'rejected');

  // Probashi Card stats
  const pendingProbashi = probashiCards.filter(c => c.status === 'submitted' || c.status === 'under_review');
  const approvedProbashi = probashiCards.filter(c => c.status === 'approved' || c.status === 'card_generated');
  const rejectedProbashi = probashiCards.filter(c => c.status === 'rejected');
  const totalProbashi = probashiCards.length;

  const handleBMETApprove = (regId: string) => {
    const reg = bmetRegistrations.find(r => r.id === regId);
    if (!reg) return;
    const regIdStr = reg.registrationId || `BMET-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}`;
    updateBMETRegistration(regId, {
      status: 'approved',
      reviewedBy: currentUser?.id,
      reviewedAt: new Date().toISOString(),
      registrationId: regIdStr,
      smartCardGenerated: true,
      smartCardGeneratedAt: new Date().toISOString(),
      qrCodeData: `${regIdStr}|${reg.fullNameEnglish.toUpperCase()}|${reg.passportNumber}|https://verify.bmet.gov.bd/${regIdStr}`,
      registrationValidity: new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString().split('T')[0],
    });
    addNotification({
      id: 'n' + Date.now(),
      userId: reg.userId,
      title: 'BMET Registration Approved',
      message: `Your BMET registration (${regIdStr}) has been approved. Your Smart Card is now ready for download.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setSelectedBMET(null);
  };

  const handleProbashiApprove = (cardId: string) => {
    const card = probashiCards.find(c => c.id === cardId);
    if (!card) return;
    const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
    const probashiCardId = `PC-${seg()}-${seg()}-${seg()}-${seg()}`;
    const validityDate = new Date(new Date().setFullYear(new Date().getFullYear() + 3)).toISOString().split('T')[0];
    updateProbashiCard(cardId, {
      status: 'card_generated',
      reviewedBy: currentUser?.id,
      reviewedAt: new Date().toISOString(),
      probashiCardId,
      qrCodeData: `${probashiCardId}|${card.fullName.toUpperCase()}|${card.passportNumber}|${card.currentCountry}|${card.jobCategory}|${validityDate}`,
      cardGeneratedAt: new Date().toISOString(),
      cardValidity: validityDate,
      cardBenefits: 'Fast-track immigration, Airport assistance, Priority government services, Investment facilities, Welfare benefits',
    });
    addNotification({
      id: 'n' + Date.now(),
      userId: card.userId,
      title: 'Probashi Card Generated!',
      message: `Your Probashi Card (${probashiCardId}) has been generated. You can now download and print your card.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setSelectedProbashi(null);
  };

  const handleProbashiReject = (cardId: string) => {
    const card = probashiCards.find(c => c.id === cardId);
    if (!card) return;
    updateProbashiCard(cardId, {
      status: 'rejected',
      reviewedBy: currentUser?.id,
      reviewedAt: new Date().toISOString(),
      rejectionReason: probashiRejectRemarks || 'Rejected by admin',
    });
    addNotification({
      id: 'n' + Date.now(),
      userId: card.userId,
      title: 'Probashi Card Application Rejected',
      message: `Your Probashi Card application has been rejected. Reason: ${probashiRejectRemarks || 'Did not meet requirements'}`,
      type: 'warning',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setSelectedProbashi(null);
    setProbashiRejectRemarks('');
  };

  const handleBMETReject = (regId: string) => {
    const reg = bmetRegistrations.find(r => r.id === regId);
    if (!reg) return;
    updateBMETRegistration(regId, {
      status: 'rejected',
      reviewedBy: currentUser?.id,
      reviewedAt: new Date().toISOString(),
      rejectionReason: bmetRejectRemarks || 'Rejected by admin',
    });
    addNotification({
      id: 'n' + Date.now(),
      userId: reg.userId,
      title: 'BMET Registration Rejected',
      message: `Your BMET registration has been rejected. Reason: ${bmetRejectRemarks || 'Did not meet requirements'}`,
      type: 'warning',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setSelectedBMET(null);
    setBmetRejectRemarks('');
  };

  const handleApprove = (returneeId: string) => {
    const returnee = returnees.find(r => r.id === returneeId);
    if (!returnee) return;
    updateReturnee(returneeId, {
      approvalStatus: 'approved',
      available: true,
      approvedBy: currentUser?.id,
      approvedAt: new Date().toISOString(),
      approvalRemarks: 'Approved by admin'
    });
    if (returnee.userId) {
      addNotification({
        id: 'n' + Date.now(),
        userId: returnee.userId,
        title: 'Returnee Registration Approved',
        message: `Your returnee registration has been approved. You are now listed as an available returnee migrant.`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    setSelectedReturnee(null);
  };

  const handleReject = (returneeId: string) => {
    const returnee = returnees.find(r => r.id === returneeId);
    if (!returnee) return;
    updateReturnee(returneeId, {
      approvalStatus: 'rejected',
      approvedBy: currentUser?.id,
      approvedAt: new Date().toISOString(),
      approvalRemarks: rejectRemarks || 'Rejected by admin'
    });
    if (returnee.userId) {
      addNotification({
        id: 'n' + Date.now(),
        userId: returnee.userId,
        title: 'Returnee Registration Rejected',
        message: `Your returnee registration has been rejected. Reason: ${rejectRemarks || 'Did not meet requirements'}`,
        type: 'warning',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
    setSelectedReturnee(null);
    setRejectRemarks('');
  };

  const overviewStats = [
    { label: t('admin.total_users', 'Total Users'), value: users.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('admin.active_jobs', 'Active Jobs'), value: activeJobs, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: t('admin.applications_label', 'Applications'), value: totalApps, icon: FileCheck, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: t('admin.success_rate', 'Success Rate'), value: `${successRate}%`, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const roleDistribution = users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pipelineStats = [
    { stage: t('admin.pipeline_applied', 'Applied'), count: applications.filter(a => a.status === 'applied').length, color: 'bg-blue-500' },
    { stage: t('admin.pipeline_screening', 'Screening'), count: applications.filter(a => a.status === 'screening').length, color: 'bg-yellow-500' },
    { stage: t('admin.pipeline_training', 'Training'), count: applications.filter(a => ['training_required', 'training_assigned', 'training_completed'].includes(a.status)).length, color: 'bg-purple-500' },
    { stage: t('admin.pipeline_visa', 'Visa'), count: applications.filter(a => ['visa_assigned', 'visa_completed'].includes(a.status)).length, color: 'bg-indigo-500' },
    { stage: t('admin.pipeline_ticketing', 'Ticketing'), count: applications.filter(a => ['ticket_assigned', 'ticket_completed'].includes(a.status)).length, color: 'bg-cyan-500' },
    { stage: t('admin.pipeline_completed', 'Completed'), count: completedApps, color: 'bg-emerald-500' },
  ];

  const maxPipelineCount = Math.max(...pipelineStats.map(p => p.count), 1);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">{t('admin.system_administration', 'System Administration')}</h2>
        <p className="text-gray-300">{t('admin.subtitle', 'Monitor platform performance and manage all stakeholders.')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {overviewStats.map((s, i) => (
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

      <Tabs defaultValue="pipeline" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pipeline">{t('admin.tab_pipeline', 'Pipeline')}</TabsTrigger>
          <TabsTrigger value="users">{t('admin.tab_users', 'Users')}</TabsTrigger>
          <TabsTrigger value="jobs">{t('admin.tab_jobs', 'Jobs')}</TabsTrigger>
          <TabsTrigger value="returnees">{t('admin.tab_returnees', 'Returnees')}</TabsTrigger>
          <TabsTrigger value="approvals">{t('admin.tab_approvals', 'Approvals')} {pendingReturnees.length > 0 && <Badge className="ml-1 bg-yellow-100 text-yellow-700 text-xs">{pendingReturnees.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="bmet">{t('admin.tab_bmet', 'BMET')} {pendingBMETRegistrations.length > 0 && <Badge className="ml-1 bg-yellow-100 text-yellow-700 text-xs">{pendingBMETRegistrations.length}</Badge>}</TabsTrigger>
          <TabsTrigger value="probashi">{t('admin.tab_probashi', 'Probashi Card')} {pendingProbashi.length > 0 && <Badge className="ml-1 bg-green-100 text-green-700 text-xs">{pendingProbashi.length}</Badge>}</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-emerald-500" /> {t('admin.recruitment_pipeline', 'Recruitment Pipeline')}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pipelineStats.map(p => (
                    <div key={p.stage}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-700">{p.stage}</span>
                        <span className="font-medium">{p.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div className={`${p.color} h-3 rounded-full transition-all`} style={{ width: `${(p.count / maxPipelineCount) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-blue-500" /> {t('admin.user_roles', 'User Roles')}</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(roleDistribution).map(([role, count]) => (
                    <div key={role} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{translateText((ROLE_LABELS as any)[role] || role, t)}</Badge>
                      </div>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 font-medium text-gray-600">{t('common.name', 'Name')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('common.email', 'Email')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('admin.role', 'Role')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('admin.agency', 'Agency')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium">{u.name}</td>
                        <td className="p-3 text-gray-500">{u.email}</td>
                        <td className="p-3"><Badge variant="secondary" className="text-xs">{translateText((ROLE_LABELS as any)[u.role] || u.role, t)}</Badge></td>
                        <td className="p-3 text-gray-500">{u.agency || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 font-medium text-gray-600">{t('admin.title', 'Title')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('admin.country', 'Country')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('admin.category', 'Category')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('admin.vacancies', 'Vacancies')}</th>
                      <th className="text-left p-3 font-medium text-gray-600">{t('common.status', 'Status')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {jobs.map(j => (
                      <tr key={j.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium">{j.title}</td>
                        <td className="p-3">{countryFlagsMap[j.country]} {translateText(j.country, t)}</td>
                        <td className="p-3"><Badge variant="outline" className="text-xs">{translateText(j.category, t)}</Badge></td>
                        <td className="p-3">{j.filledCount}/{j.requiredCount}</td>
                        <td className="p-3"><Badge className={j.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>{translateText(j.status, t)}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="returnees">
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4 text-emerald-500" /> {t('admin.returnee_migrant_registry', 'Returnee Migrant Registry')} ({returnees.length})</CardTitle></CardHeader>
            <CardContent>
              {returnees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">{t('admin.no_returnee_migrants', 'No returnee migrants registered')}</div>
              ) : (
                <div className="space-y-3">
                  {returnees.map(r => (
                    <div key={r.id} className="border rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{r.fullName || r.user?.name || t('common.no_data', 'Unknown')}</h4>
                          <p className="text-sm text-gray-500">{r.previousJobRole} {t('admin.in_country', 'in')} {countryFlagsMap[r.previousCountry]} {translateText(r.previousCountry, t)}</p>
                          <p className="text-xs text-gray-400">{t('visa.passport', 'Passport')}: {r.passportNo} • {t('candidate.age_label', 'Age')}: {r.age}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {r.approvalStatus === 'approved' && <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-3 w-3 mr-1" />{t('common.approved', 'Approved')}</Badge>}
                          {r.approvalStatus === 'pending' && <Badge className="bg-yellow-100 text-yellow-700"><Clock className="h-3 w-3 mr-1" />{t('common.pending', 'Pending')}</Badge>}
                          {r.approvalStatus === 'rejected' && <Badge className="bg-red-100 text-red-700"><XCircle className="h-3 w-3 mr-1" />{t('common.rejected', 'Rejected')}</Badge>}
                          {r.available && r.approvalStatus === 'approved' && <Badge className="bg-blue-50 text-blue-700">{t('returnee.available', 'Available')}</Badge>}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{r.experienceDetails}</p>
                      <div className="flex flex-wrap gap-1">
                        {r.skills?.map(s => (
                          <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== NEW: Returnee Approvals Tab ===== */}
        <TabsContent value="approvals">
          <div className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="border-0 shadow-sm border-l-4 border-l-yellow-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{pendingReturnees.length}</div>
                  <div className="text-sm text-gray-500">{t('admin.pending_review', 'Pending Review')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-emerald-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-emerald-600">{approvedReturnees.length}</div>
                  <div className="text-sm text-gray-500">{t('common.approved', 'Approved')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-red-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">{rejectedReturnees.length}</div>
                  <div className="text-sm text-gray-500">{t('common.rejected', 'Rejected')}</div>
                </CardContent>
              </Card>
            </div>

            {/* Pending Returnees */}
            {pendingReturnees.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <CheckCircle2 className="h-12 w-12 text-emerald-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('admin.no_pending_approvals', 'No pending approvals')}</h3>
                  <p className="text-gray-400">{t('admin.all_returnees_reviewed', 'All returnee registrations have been reviewed.')}</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><Clock className="h-5 w-5 text-yellow-500" /> {t('admin.pending_approvals_title', 'Pending Approvals')}</h3>
                {pendingReturnees.map(r => (
                  <Card key={r.id} className="border-l-4 border-l-yellow-400 shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 font-bold shrink-0">
                              {r.fullName?.charAt(0) || '?'}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{r.fullName}</h4>
                              <p className="text-sm text-gray-500">{r.previousJobRole} {t('admin.in_country', 'in')} {countryFlagsMap[r.previousCountry]} {translateText(r.previousCountry, t)}</p>
                              <div className="flex gap-3 text-xs text-gray-400 mt-1">
                                <span>{t('visa.passport', 'Passport')}: {r.passportNo}</span>
                                <span>{t('candidate.age_label', 'Age')}: {r.age}</span>
                                <span>{t('returnee.experience', 'Experience')}: {r.experienceYears} {t('candidate.years_experience', 'years experience')}</span>
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">{r.experienceDetails}</p>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {r.skills?.map(s => <Badge key={s} variant="outline" className="text-xs">{s}</Badge>)}
                          </div>
                          {r.certificationFile && (
                            <p className="text-xs text-gray-400 flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" /> {t('admin.certification', 'Certification')}: {r.certificationFile}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">{t('admin.registered', 'Registered')}: {new Date(r.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleApprove(r.id)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" /> {t('common.approved', 'Approve')}
                          </Button>
                          <Button variant="destructive" onClick={() => setSelectedReturnee(r.id)}>
                            <XCircle className="h-4 w-4 mr-2" /> {t('common.rejected', 'Reject')}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Approved & Rejected summary */}
            {(approvedReturnees.length > 0 || rejectedReturnees.length > 0) && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base">{t('admin.review_history', 'Review History')}</CardTitle></CardHeader>
                <CardContent>
                  <div className="divide-y max-h-60 overflow-y-auto">
                    {[...approvedReturnees.map(r => ({ ...r, status: 'approved' })), ...rejectedReturnees.map(r => ({ ...r, status: 'rejected' }))].map(r => (
                      <div key={r.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{r.fullName}</p>
                          <p className="text-xs text-gray-500">{r.previousJobRole} • {translateText(r.previousCountry, t)}</p>
                          {r.approvalRemarks && <p className="text-xs text-gray-400 mt-0.5">{t('admin.remarks', 'Remarks')}: {r.approvalRemarks}</p>}
                        </div>
                        <Badge className={r.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                          {r.status === 'approved' ? <CheckCircle2 className="h-3 w-3 mr-1" /> : <XCircle className="h-3 w-3 mr-1" />}
                          {r.status === 'approved' ? t('common.approved', 'Approved') : t('common.rejected', 'Rejected')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ===== BMET Registration Tab ===== */}
        <TabsContent value="bmet">
          <div className="space-y-4">
            {/* BMET Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-0 shadow-sm border-l-4 border-l-blue-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">{totalBMETRegistrations}</div>
                  <div className="text-sm text-gray-500">{t('admin.total_registrations', 'Total Registrations')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-yellow-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{pendingBMETRegistrations.length}</div>
                  <div className="text-sm text-gray-500">{t('admin.pending_approval', 'Pending Approval')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-emerald-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-emerald-600">{approvedBMETRegistrations.length}</div>
                  <div className="text-sm text-gray-500">{t('common.approved', 'Approved')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-red-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">{rejectedBMETRegistrations.length}</div>
                  <div className="text-sm text-gray-500">{t('common.rejected', 'Rejected')}</div>
                </CardContent>
              </Card>
            </div>

            {/* Pending BMET Registrations */}
            {pendingBMETRegistrations.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><Clock className="h-5 w-5 text-yellow-500" /> {t('admin.pending_bmet_registrations', 'Pending BMET Registrations')} ({pendingBMETRegistrations.length})</h3>
                {pendingBMETRegistrations.map(reg => (
                  <Card key={reg.id} className="border-l-4 border-l-yellow-400 shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                              {reg.fullNameEnglish?.charAt(0) || '?'}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{reg.fullNameEnglish}</h4>
                              <p className="text-sm text-gray-500">{translateText(reg.occupationCategory, t)} - {translateText(reg.preferredCountry, t)}</p>
                              <div className="flex gap-3 text-xs text-gray-400 mt-1 flex-wrap">
                                <span>{t('visa.passport', 'Passport')}: {reg.passportNumber}</span>
                                <span>{t('probashi.gender', 'Gender')}: {reg.gender}</span>
                                <span>{t('admin.exp_short', 'Exp')}: {reg.yearsOfExperience} {t('admin.yrs', 'yrs')}</span>
                                <span>{t('admin.overseas_exp', 'Overseas')}: {reg.previousOverseasExperience ? t('common.yes', 'Yes') : t('common.no', 'No')}</span>
                              </div>
                            </div>
                          </div>

                          {/* Details Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.father_name', 'Father')}</p>
                              <p className="text-sm font-medium">{reg.fatherName}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.mother_name', 'Mother')}</p>
                              <p className="text-sm font-medium">{reg.motherName}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.nid', 'NID')}</p>
                              <p className="text-sm font-medium">{reg.nidNumber}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('admin.dob', 'DOB')}</p>
                              <p className="text-sm font-medium">{reg.dateOfBirth}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('bmet.skill_type', 'Skill Type')}</p>
                              <p className="text-sm font-medium">{reg.skillType}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('bmet.payment', 'Payment')}</p>
                              <p className="text-sm font-medium flex items-center gap-1">
                                {reg.paymentStatus === 'completed' ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <Clock className="h-3 w-3 text-yellow-500" />}
                                {reg.paymentStatus === 'completed' ? t('admin.paid', 'Paid') : t('common.pending', 'Pending')} BDT {reg.paymentAmount}
                              </p>
                            </div>
                          </div>

                          {/* Documents */}
                          <div className="flex flex-wrap gap-1 mb-2">
                            {reg.passportCopy && <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700">{t('admin.doc_passport_check', 'Passport ✓')}</Badge>}
                            {reg.nidCopy && <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700">{t('admin.doc_nid_check', 'NID ✓')}</Badge>}
                            {reg.passportPhoto && <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700">{t('admin.doc_photo_check', 'Photo ✓')}</Badge>}
                            {reg.trainingCertificate && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">{t('admin.doc_training_cert_check', 'Training Cert ✓')}</Badge>}
                            {reg.experienceCertificate && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">{t('admin.doc_exp_cert_check', 'Exp Cert ✓')}</Badge>}
                          </div>

                          <p className="text-xs text-gray-400">{t('admin.submitted', 'Submitted')}: {reg.submittedAt ? new Date(reg.submittedAt).toLocaleDateString() : '-'} • {t('admin.reg_id', 'Reg ID')}: {reg.registrationId || t('common.pending', 'Pending')}</p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => handleBMETApprove(reg.id)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" /> {t('admin.approve_generate_card', 'Approve & Generate Card')}
                          </Button>
                          <Button variant="destructive" onClick={() => setSelectedBMET(reg.id)}>
                            <XCircle className="h-4 w-4 mr-2" /> {t('common.rejected', 'Reject')}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Approved BMET Registrations */}
            {approvedBMETRegistrations.length > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><IdCard className="h-4 w-4 text-emerald-500" /> {t('admin.approved_registrations', 'Approved Registrations')} ({approvedBMETRegistrations.length})</CardTitle></CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {approvedBMETRegistrations.map(reg => (
                      <div key={reg.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{reg.fullNameEnglish}</p>
                          <p className="text-xs text-gray-500">{translateText(reg.occupationCategory, t)} - {translateText(reg.preferredCountry, t)} | {reg.registrationId}</p>
                          {reg.smartCardGenerated && <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><QrCode className="h-3 w-3" /> {t('admin.smart_card_generated', 'Smart Card Generated')}</p>}
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-3 w-3 mr-1" />{t('common.approved', 'Approved')}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Rejected BMET Registrations */}
            {rejectedBMETRegistrations.length > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><XCircle className="h-4 w-4 text-red-500" /> {t('admin.rejected_registrations', 'Rejected Registrations')} ({rejectedBMETRegistrations.length})</CardTitle></CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {rejectedBMETRegistrations.map(reg => (
                      <div key={reg.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{reg.fullNameEnglish}</p>
                          <p className="text-xs text-gray-500">{translateText(reg.occupationCategory, t)} - {translateText(reg.preferredCountry, t)}</p>
                          {reg.rejectionReason && <p className="text-xs text-red-500 mt-0.5">{t('admin.reason', 'Reason')}: {reg.rejectionReason}</p>}
                        </div>
                        <Badge className="bg-red-100 text-red-700"><XCircle className="h-3 w-3 mr-1" />{t('common.rejected', 'Rejected')}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* BMET Reports */}
            {totalBMETRegistrations > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-blue-500" /> {t('admin.bmet_analytics', 'BMET Analytics')}</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-2">{t('admin.occupation_registrations', 'Occupation-wise Registrations')}</p>
                      <div className="space-y-2">
                        {Object.entries(bmetRegistrations.reduce((acc, r) => { acc[r.occupationCategory] = (acc[r.occupationCategory] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
                          <div key={cat} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{translateText(cat, t)}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-100 rounded-full h-2">
                                <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(count / totalBMETRegistrations) * 100}%` }} />
                              </div>
                              <span className="font-medium w-6 text-right">{count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">{t('admin.country_preference', 'Country Preference')}</p>
                      <div className="space-y-2">
                        {Object.entries(bmetRegistrations.reduce((acc, r) => { acc[r.preferredCountry] = (acc[r.preferredCountry] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([country, count]) => (
                          <div key={country} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{countryFlagsMap[country] || ''} {translateText(country, t)}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-100 rounded-full h-2">
                                <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${(count / totalBMETRegistrations) * 100}%` }} />
                              </div>
                              <span className="font-medium w-6 text-right">{count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{t('admin.payment_collected', 'Payment Collected')}</span>
                      <span className="font-semibold">BDT {bmetRegistrations.filter(r => r.paymentStatus === 'completed').reduce((s, r) => s + r.paymentAmount, 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm mt-1">
                      <span className="text-gray-600">{t('admin.approval_rate', 'Approval Rate')}</span>
                      <span className="font-semibold">{totalBMETRegistrations > 0 ? Math.round((approvedBMETRegistrations.length / totalBMETRegistrations) * 100) : 0}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {totalBMETRegistrations === 0 && (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <IdCard className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('admin.no_bmet_registrations', 'No BMET Registrations')}</h3>
                  <p className="text-gray-400">{t('admin.no_bmet_desc', 'No BMET registration applications have been submitted yet.')}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* ===== Probashi Card Tab ===== */}
        <TabsContent value="probashi">
          <div className="space-y-4">
            {/* Probashi Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-0 shadow-sm border-l-4 border-l-green-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">{totalProbashi}</div>
                  <div className="text-sm text-gray-500">{t('admin.total_applications', 'Total Applications')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-yellow-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-600">{pendingProbashi.length}</div>
                  <div className="text-sm text-gray-500">{t('admin.pending_approval', 'Pending Approval')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-emerald-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-emerald-600">{approvedProbashi.length}</div>
                  <div className="text-sm text-gray-500">{t('admin.cards_generated', 'Cards Generated')}</div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm border-l-4 border-l-red-400">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">{rejectedProbashi.length}</div>
                  <div className="text-sm text-gray-500">{t('common.rejected', 'Rejected')}</div>
                </CardContent>
              </Card>
            </div>

            {/* Pending Probashi Card Applications */}
            {pendingProbashi.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2"><Clock className="h-5 w-5 text-yellow-500" /> {t('admin.pending_probashi_applications', 'Pending Probashi Card Applications')} ({pendingProbashi.length})</h3>
                {pendingProbashi.map(card => (
                  <Card key={card.id} className="border-l-4 border-l-green-400 shadow-sm">
                    <CardContent className="p-5">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold shrink-0">
                              {card.fullName?.charAt(0) || '?'}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{card.fullName}</h4>
                              <p className="text-sm text-gray-500">{translateText(card.jobCategory, t)} - {translateText(card.currentCountry, t)}</p>
                              <div className="flex gap-3 text-xs text-gray-400 mt-1 flex-wrap">
                                <span>{t('visa.passport', 'Passport')}: {card.passportNumber}</span>
                                <span>{t('probashi.gender', 'Gender')}: {card.gender}</span>
                                <span>{t('probashi.nid', 'NID')}: {card.nidNumber}</span>
                              </div>
                            </div>
                          </div>

                          {/* Details Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3">
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.father_name', 'Father')}</p>
                              <p className="text-sm font-medium">{card.fatherName}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('admin.current_country', 'Current Country')}</p>
                              <p className="text-sm font-medium">{translateText(card.currentCountry, t)}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.employer_name', 'Employer')}</p>
                              <p className="text-sm font-medium">{card.employerName}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.remittance_label', 'Remittance')}</p>
                              <p className="text-sm font-medium">${card.monthlyRemittanceAmount}/mo</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('probashi.channel', 'Channel')}</p>
                              <p className="text-sm font-medium">{card.remittanceChannel.replace(/_/g, ' ')}</p>
                            </div>
                            <div className="bg-gray-50 rounded p-2">
                              <p className="text-xs text-gray-500">{t('admin.card_tier', 'Card Tier')}</p>
                              <p className="text-sm font-bold text-green-700">{translateText(card.cardTier, t)}</p>
                            </div>
                          </div>

                          {/* Documents */}
                          <div className="flex flex-wrap gap-1 mb-2">
                            {card.passportCopy && <Badge variant="outline" className="text-xs bg-green-50 text-green-700">{t('admin.doc_passport_check', 'Passport ✓')}</Badge>}
                            {card.visaWorkPermitCopy && <Badge variant="outline" className="text-xs bg-green-50 text-green-700">{t('admin.doc_visa_wp_check', 'Visa/WP ✓')}</Badge>}
                            {card.nidCopy && <Badge variant="outline" className="text-xs bg-green-50 text-green-700">{t('admin.doc_nid_check', 'NID ✓')}</Badge>}
                            {card.passportSizePhoto && <Badge variant="outline" className="text-xs bg-green-50 text-green-700">{t('admin.doc_photo_check', 'Photo ✓')}</Badge>}
                            {card.bmetCertificateCopy && <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700">{t('admin.doc_bmet_cert_check', 'BMET Cert ✓')}</Badge>}
                          </div>

                          <p className="text-xs text-gray-400">{t('admin.submitted', 'Submitted')}: {card.submittedAt ? new Date(card.submittedAt).toLocaleDateString() : '-'} • {t('common.status', 'Status')}: <span className="font-medium text-yellow-600">{translateText(card.status.replace(/_/g, ' '), t)}</span></p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                          <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleProbashiApprove(card.id)}>
                            <CheckCircle2 className="h-4 w-4 mr-2" /> {t('admin.approve_generate_card', 'Approve & Generate Card')}
                          </Button>
                          <Button variant="destructive" onClick={() => setSelectedProbashi(card.id)}>
                            <XCircle className="h-4 w-4 mr-2" /> {t('common.rejected', 'Reject')}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Approved Probashi Cards */}
            {approvedProbashi.length > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><CreditCard className="h-4 w-4 text-green-500" /> {t('admin.approved_generated_cards', 'Approved & Generated Cards')} ({approvedProbashi.length})</CardTitle></CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {approvedProbashi.map(card => (
                      <div key={card.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{card.fullName}</p>
                          <p className="text-xs text-gray-500">{translateText(card.jobCategory, t)} - {translateText(card.currentCountry, t)} | {card.probashiCardId || t('common.pending', 'Pending')}</p>
                          {card.probashiCardId && <p className="text-xs text-green-600 flex items-center gap-1 mt-0.5"><QrCode className="h-3 w-3" /> {t('admin.card_generated_label', 'Card Generated')} • {t('probashi.tier', 'Tier')}: {translateText(card.cardTier, t)}</p>}
                        </div>
                        <Badge className={card.status === 'card_generated' ? 'bg-green-100 text-green-700' : 'bg-emerald-100 text-emerald-700'}>
                          <CreditCard className="h-3 w-3 mr-1" />{card.status === 'card_generated' ? t('admin.card_generated_label', 'Card Generated') : t('common.approved', 'Approved')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Rejected Probashi Cards */}
            {rejectedProbashi.length > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><XCircle className="h-4 w-4 text-red-500" /> {t('admin.rejected_applications', 'Rejected Applications')} ({rejectedProbashi.length})</CardTitle></CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {rejectedProbashi.map(card => (
                      <div key={card.id} className="py-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-sm">{card.fullName}</p>
                          <p className="text-xs text-gray-500">{translateText(card.jobCategory, t)} - {translateText(card.currentCountry, t)}</p>
                          {card.rejectionReason && <p className="text-xs text-red-500 mt-0.5">{t('admin.reason', 'Reason')}: {card.rejectionReason}</p>}
                        </div>
                        <Badge className="bg-red-100 text-red-700"><XCircle className="h-3 w-3 mr-1" />{t('common.rejected', 'Rejected')}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Probashi Analytics */}
            {totalProbashi > 0 && (
              <Card className="border-0 shadow-sm">
                <CardHeader><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-green-500" /> {t('admin.probashi_card_analytics', 'Probashi Card Analytics')}</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium mb-2">{t('admin.country_expatriates', 'Country-wise Expatriates')}</p>
                      <div className="space-y-2">
                        {Object.entries(probashiCards.reduce((acc, c) => { acc[c.currentCountry] = (acc[c.currentCountry] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([country, count]) => (
                          <div key={country} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{countryFlagsMap[country] || ''} {translateText(country, t)}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-100 rounded-full h-2">
                                <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(count / totalProbashi) * 100}%` }} />
                              </div>
                              <span className="font-medium w-6 text-right">{count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-2">{t('admin.occupation_distribution', 'Occupation Distribution')}</p>
                      <div className="space-y-2">
                        {Object.entries(probashiCards.reduce((acc, c) => { acc[c.jobCategory] = (acc[c.jobCategory] || 0) + 1; return acc; }, {} as Record<string, number>)).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
                          <div key={cat} className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{translateText(cat, t)}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-100 rounded-full h-2">
                                <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${(count / totalProbashi) * 100}%` }} />
                              </div>
                              <span className="font-medium w-6 text-right">{count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('admin.approval_rate', 'Approval Rate')}</p>
                      <p className="font-semibold text-green-700">{totalProbashi > 0 ? Math.round((approvedProbashi.length / totalProbashi) * 100) : 0}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('admin.avg_remittance', 'Avg Remittance')}</p>
                      <p className="font-semibold">${probashiCards.length > 0 ? Math.round(probashiCards.reduce((s, c) => s + c.monthlyRemittanceAmount, 0) / probashiCards.length) : 0}/mo</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('admin.tier_breakdown', 'Tier Breakdown')}</p>
                      <div className="text-xs space-y-0.5 mt-1">
                        {Object.entries(probashiCards.reduce((acc, c) => { acc[c.cardTier] = (acc[c.cardTier] || 0) + 1; return acc; }, {} as Record<string, number>)).map(([tier, count]) => (
                          <p key={tier}><span className="font-medium">{translateText(tier, t)}:</span> {count}</p>
                        ))}
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">{t('admin.active_cards', 'Active Cards')}</p>
                      <p className="font-semibold text-green-700">{probashiCards.filter(c => c.status === 'card_generated').length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {totalProbashi === 0 && (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('admin.no_probashi_applications', 'No Probashi Card Applications')}</h3>
                  <p className="text-gray-400">{t('admin.no_probashi_desc', 'No Probashi Card applications have been submitted yet.')}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Reject Dialog */}
      <Dialog open={!!selectedReturnee} onOpenChange={() => { setSelectedReturnee(null); setRejectRemarks(''); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('admin.reject_returnee_title', 'Reject Returnee Registration')}</DialogTitle>
            <DialogDescription>{t('admin.reject_returnee_desc', 'Please provide a reason for rejecting this registration.')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t('admin.rejection_reason', 'Rejection Reason')} *</Label>
              <Textarea value={rejectRemarks} onChange={e => setRejectRemarks(e.target.value)} placeholder={t('admin.reject_returnee_placeholder', 'Explain why this registration is being rejected...')} className="mt-1" rows={3} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setSelectedReturnee(null); setRejectRemarks(''); }}>{t('common.cancel', 'Cancel')}</Button>
              <Button variant="destructive" className="flex-1" onClick={() => selectedReturnee && handleReject(selectedReturnee)} disabled={!rejectRemarks.trim()}>
                <XCircle className="h-4 w-4 mr-2" /> {t('common.rejected', 'Reject')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* BMET Reject Dialog */}
      <Dialog open={!!selectedBMET} onOpenChange={() => { setSelectedBMET(null); setBmetRejectRemarks(''); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('admin.reject_bmet_title', 'Reject BMET Registration')}</DialogTitle>
            <DialogDescription>{t('admin.reject_bmet_desc', 'Please provide a reason for rejecting this BMET registration.')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t('admin.rejection_reason', 'Rejection Reason')} *</Label>
              <Textarea value={bmetRejectRemarks} onChange={e => setBmetRejectRemarks(e.target.value)} placeholder={t('admin.reject_bmet_placeholder', 'Explain why this BMET registration is being rejected...')} className="mt-1" rows={3} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setSelectedBMET(null); setBmetRejectRemarks(''); }}>{t('common.cancel', 'Cancel')}</Button>
              <Button variant="destructive" className="flex-1" onClick={() => selectedBMET && handleBMETReject(selectedBMET)} disabled={!bmetRejectRemarks.trim()}>
                <XCircle className="h-4 w-4 mr-2" /> {t('common.rejected', 'Reject')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Probashi Card Reject Dialog */}
      <Dialog open={!!selectedProbashi} onOpenChange={() => { setSelectedProbashi(null); setProbashiRejectRemarks(''); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('admin.reject_probashi_title', 'Reject Probashi Card Application')}</DialogTitle>
            <DialogDescription>{t('admin.reject_probashi_desc', 'Please provide a reason for rejecting this Probashi Card application.')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{t('admin.rejection_reason', 'Rejection Reason')} *</Label>
              <Textarea value={probashiRejectRemarks} onChange={e => setProbashiRejectRemarks(e.target.value)} placeholder={t('admin.reject_probashi_placeholder', 'Explain why this application is being rejected...')} className="mt-1" rows={3} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setSelectedProbashi(null); setProbashiRejectRemarks(''); }}>{t('common.cancel', 'Cancel')}</Button>
              <Button variant="destructive" className="flex-1" onClick={() => selectedProbashi && handleProbashiReject(selectedProbashi)} disabled={!probashiRejectRemarks.trim()}>
                <XCircle className="h-4 w-4 mr-2" /> {t('common.rejected', 'Reject')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
