'use client';

import { useAppStore, countryFlagsMap, STATUS_COLORS, STATUS_LABELS } from '@/lib/store';
import { useI18n, translateText } from '@/lib/i18n';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Briefcase, FileCheck, Clock, CheckCircle2, AlertCircle, ArrowRight, GraduationCap, Award, Download, MessageSquare, Star, BookOpen, PlayCircle, Globe, UserCheck, XCircle, IdCard, CreditCard, Eye, Printer, Bell, Calendar, Users, AlertTriangle, ClipboardList } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { BMETRegistrationStatus } from '@/components/modules/bmet-smart-card';

export default function CandidateDashboard() {
  const { currentUser, getApplicationsByCandidate, setCurrentView, setSelectedJobId, getJobById,
          getEnrollmentsByCandidate, setSelectedTrainingId, updateTrainingEnrollment, addNotification,
          returnees, bmetRegistrations, getBMETRegistrationsByUser, probashiCards, getProbashiCardsByUser,
          getAssignmentsByCandidate, trainingAssignments } = useAppStore();
  const { t } = useI18n();
  const [showFeedback, setShowFeedback] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [showCert, setShowCert] = useState<{ name: string; course: string; score: number; date: string; certId: string } | null>(null);

  if (!currentUser) return null;

  const applications = getApplicationsByCandidate(currentUser.id);
  const trainingEnrollments = getEnrollmentsByCandidate(currentUser.id);
  const myTrainingAssignments = getAssignmentsByCandidate(currentUser.id);
  const myReturneeProfile = returnees.find(r => r.userId === currentUser.id);
  const myBMETRegistrations = getBMETRegistrationsByUser(currentUser.id);
  const myProbashiCards = getProbashiCardsByUser(currentUser.id);

  const stats = [
    { label: t('candidate.total_applications'), value: applications.length, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('candidate.in_progress'), value: applications.filter(a => !['completed', 'rejected'].includes(a.status)).length, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: t('candidate.training_programs'), value: trainingEnrollments.length, icon: GraduationCap, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: t('common.completed'), value: applications.filter(a => a.status === 'completed').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ];

  const handleDownloadCert = (enrollment: any) => {
    const course = enrollment.course;
    const certId = `CERT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    setShowCert({
      name: currentUser.name,
      course: course?.title || t('training.title'),
      score: enrollment.assessmentScore || 100,
      date: enrollment.certificateGeneratedAt ? new Date(enrollment.certificateGeneratedAt).toLocaleDateString() : new Date().toLocaleDateString(),
      certId,
    });
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">{t('candidate.welcome_back')}, {currentUser.name}!</h2>
        <p className="text-emerald-100">{t('candidate.track_journey')}</p>
      </div>

      {/* Stats */}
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

      <Tabs defaultValue="applications" className="space-y-4">
        <TabsList>
          <TabsTrigger value="applications">{t('candidate.applications')} ({applications.length})</TabsTrigger>
          <TabsTrigger value="training">{t('candidate.my_training')} ({trainingEnrollments.length + myTrainingAssignments.length})</TabsTrigger>
          <TabsTrigger value="bmet">{t('candidate.bmet_registration_tab')} {myBMETRegistrations.length > 0 ? (myBMETRegistrations.some(r => r.status === 'approved') ? '✅' : myBMETRegistrations.some(r => r.status === 'under_review') ? '⏳' : '') : ''}</TabsTrigger>
          <TabsTrigger value="probashi">{t('candidate.probashi_card_tab')} {myProbashiCards.length > 0 ? (myProbashiCards.some(c => c.status === 'card_generated') ? '✅' : myProbashiCards.some(c => c.status === 'under_review' || c.status === 'submitted') ? '⏳' : '') : ''}</TabsTrigger>
          <TabsTrigger value="returnee">{t('candidate.returnee_tab')} {myReturneeProfile ? (myReturneeProfile.approvalStatus === 'pending' ? '⏳' : myReturneeProfile.approvalStatus === 'approved' ? '✅' : '❌') : ''}</TabsTrigger>
        </TabsList>

        {/* ===== Probashi Card Tab ===== */}
        <TabsContent value="probashi">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t('candidate.my_probashi_card')}</h3>
              {myProbashiCards.length === 0 && (
                <Button className="bg-green-600 hover:bg-green-700" onClick={() => setCurrentView('probashi-card')}>
                  <CreditCard className="h-4 w-4 mr-2" /> {t('probashi.apply')}
                </Button>
              )}
            </div>

            {myProbashiCards.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('candidate.no_probashi_card')}</h3>
                  <p className="text-gray-400 mb-4 max-w-md mx-auto">{t('candidate.no_probashi_desc')}</p>
                  <Button className="bg-green-600 hover:bg-green-700" onClick={() => setCurrentView('probashi-card')}>
                    <CreditCard className="h-4 w-4 mr-2" /> {t('probashi.apply')}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {/* Status summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: t('probashi.total'), count: myProbashiCards.length, color: 'bg-gray-100 text-gray-700' },
                    { label: t('probashi.under_review'), count: myProbashiCards.filter(c => c.status === 'submitted' || c.status === 'under_review').length, color: 'bg-purple-100 text-purple-700' },
                    { label: t('common.approved'), count: myProbashiCards.filter(c => c.status === 'approved' || c.status === 'card_generated').length, color: 'bg-emerald-100 text-emerald-700' },
                    { label: t('common.rejected'), count: myProbashiCards.filter(c => c.status === 'rejected').length, color: 'bg-red-100 text-red-700' },
                  ].map(s => (
                    <div key={s.label} className={`${s.color} rounded-lg p-3 text-center`}>
                      <div className="text-2xl font-bold">{s.count}</div>
                      <div className="text-xs font-medium">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Card Applications */}
                {myProbashiCards.map(card => {
                  const statusConfig: Record<string, { color: string; bg: string; icon: any }> = {
                    draft: { color: 'text-gray-700', bg: 'bg-gray-100', icon: FileCheck },
                    submitted: { color: 'text-blue-700', bg: 'bg-blue-100', icon: Clock },
                    under_review: { color: 'text-purple-700', bg: 'bg-purple-100', icon: Eye },
                    approved: { color: 'text-emerald-700', bg: 'bg-emerald-100', icon: CheckCircle2 },
                    rejected: { color: 'text-red-700', bg: 'bg-red-100', icon: XCircle },
                    card_generated: { color: 'text-green-700', bg: 'bg-green-100', icon: CreditCard },
                  };
                  const conf = statusConfig[card.status] || statusConfig.draft;
                  return (
                    <Card key={card.id} className="border-0 shadow-sm border-l-4 border-l-green-500">
                      <CardContent className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                              <CreditCard className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{card.fullName}</h4>
                              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1 flex-wrap">
                                <span>{translateText(card.currentCountry, t)}</span>
                                <span>•</span>
                                <span>{translateText(card.jobCategory, t)}</span>
                                <span>•</span>
                                <span className="font-medium">{translateText(card.cardTier, t)} {t('probashi.tier')}</span>
                              </div>
                              {card.probashiCardId && (
                                <p className="text-xs text-green-700 font-mono mt-1">{card.probashiCardId}</p>
                              )}
                            </div>
                          </div>
                          <Badge className={`${conf.bg} ${conf.color}`}>
                            {card.status === 'card_generated' ? t('probashi.card_generated') :
                             card.status === 'under_review' ? t('probashi.under_review') :
                             card.status.charAt(0).toUpperCase() + card.status.slice(1).replace(/_/g, ' ')}
                          </Badge>
                        </div>

                        {/* Card info */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-3">
                          <div>
                            <span className="text-gray-400 text-xs">{t('probashi.passport_label')}</span>
                            <p className="font-medium font-mono text-xs">{card.passportNumber}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-xs">{t('probashi.remittance_label')}</span>
                            <p className="font-medium">${card.monthlyRemittanceAmount}/mo</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-xs">{t('probashi.channel')}</span>
                            <p className="font-medium text-xs">{card.remittanceChannel.replace(/_/g, ' ')}</p>
                          </div>
                          <div>
                            <span className="text-gray-400 text-xs">{t('probashi.applied_label')}</span>
                            <p className="font-medium text-xs">{card.submittedAt ? new Date(card.submittedAt).toLocaleDateString() : '-'}</p>
                          </div>
                        </div>

                        {/* Rejection reason */}
                        {card.status === 'rejected' && card.rejectionReason && (
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
                            <p className="text-sm text-red-700"><strong>{t('probashi.rejection_reason')}:</strong> {card.rejectionReason}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 flex-wrap">
                          {card.status === 'card_generated' && (
                            <>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => setCurrentView('probashi-card')}>
                                <Eye className="h-3 w-3 mr-1" /> {t('probashi.view_card')}
                              </Button>
                              <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => setCurrentView('probashi-card')}>
                                <Download className="h-3 w-3 mr-1" /> {t('common.download')}
                              </Button>
                              <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => setCurrentView('probashi-card')}>
                                <Printer className="h-3 w-3 mr-1" /> {t('probashi.print')}
                              </Button>
                            </>
                          )}
                          {card.status === 'approved' && !card.probashiCardId && (
                            <Badge className="bg-emerald-100 text-emerald-700">{t('probashi.being_generated')}</Badge>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}

                {/* Apply for new card */}
                {!myProbashiCards.some(c => ['submitted', 'under_review', 'approved', 'card_generated'].includes(c.status)) && (
                  <div className="text-center pt-2">
                    <Button variant="outline" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => setCurrentView('probashi-card')}>
                      <CreditCard className="h-4 w-4 mr-2" /> {t('probashi.apply_new_card')}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg font-semibold">{t('candidate.applications')}</CardTitle>
              <Button variant="ghost" size="sm" className="text-emerald-600" onClick={() => setCurrentView('landing')}>
                {t('candidate.browse_more_jobs')} <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">{t('candidate.no_applications_desc')}</p>
                  <Button className="mt-3 bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('landing')}>{t('candidate.browse_jobs')}</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const job = app.job || getJobById(app.jobId);
                    if (!job) return null;
                    const workflowSteps = ['applied', 'screening', 'training_required', 'training_assigned', 'training_completed', 'visa_assigned', 'visa_completed', 'ticket_assigned', 'ticket_completed', 'completed'];
                    const currentStepIdx = workflowSteps.indexOf(app.status);
                    const progress = app.status === 'completed' ? 100 : app.status === 'rejected' ? 0 : Math.max(10, Math.round((currentStepIdx / (workflowSteps.length - 1)) * 100));

                    return (
                      <div key={app.id} className="border rounded-xl p-4 hover:shadow-sm transition-shadow">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{job.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                              <span>{countryFlagsMap[job.country]} {translateText(job.country, t)}</span>
                              <span>•</span>
                              <span>{translateText(job.category, t)}</span>
                            </div>
                          </div>
                          <Badge className={`${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'}`}>
                            {translateText(STATUS_LABELS[app.status] || app.status, t)}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>{t('candidate.application_progress')}</span>
                            <span>{progress}%</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                        <div className="flex items-center gap-1 mt-3 flex-wrap">
                          <WorkflowStep label={t('status.applied')} done={true} active={app.status === 'applied'} />
                          <WorkflowStep label={t('status.screening')} done={currentStepIdx >= 1} active={app.status === 'screening'} />
                          {app.trainingRequired && (
                            <WorkflowStep
                              label={t('status.training_assigned')}
                              done={['training_completed', 'visa_assigned', 'visa_completed', 'ticket_assigned', 'ticket_completed', 'completed'].includes(app.status)}
                              active={['training_required', 'training_assigned'].includes(app.status)}
                              subText={(() => {
                                const relatedAssignment = myTrainingAssignments.find((a: any) => a.jobId === app.jobId);
                                if (relatedAssignment) {
                                  const agencyName = relatedAssignment.trainingAgency?.name || relatedAssignment.trainingAgency?.agency || relatedAssignment.trainingAgencyId;
                                  return `${t('candidate.agency_colon')} ${agencyName}`;
                                }
                                return undefined;
                              })()}
                            />
                          )}
                          {app.trainingRequired && (
                            <WorkflowStep
                              label={t('status.training_completed')}
                              done={['visa_assigned', 'visa_completed', 'ticket_assigned', 'ticket_completed', 'completed'].includes(app.status)}
                              active={app.status === 'training_completed'}
                            />
                          )}
                          <WorkflowStep label={t('visa.title')} done={['visa_completed', 'ticket_assigned', 'ticket_completed', 'completed'].includes(app.status)} active={['visa_assigned', 'visa_processing'].includes(app.status)} />
                          <WorkflowStep label={t('ticket.title')} done={['ticket_completed', 'completed'].includes(app.status)} active={app.status === 'ticket_assigned'} />
                          <WorkflowStep label={t('common.completed')} done={app.status === 'completed'} active={false} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== Enhanced Training Tab ===== */}
        <TabsContent value="training">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t('candidate.my_training_programs')}</h3>
              <Button variant="outline" size="sm" className="text-purple-600 border-purple-200 hover:bg-purple-50"
                onClick={() => setCurrentView('training-listing')}>
                <GraduationCap className="h-4 w-4 mr-1" /> {t('candidate.browse_training')}
              </Button>
            </div>

            {trainingEnrollments.length === 0 && myTrainingAssignments.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('candidate.no_training_enrollments')}</h3>
                  <p className="text-gray-400 mb-4">{t('candidate.no_training_desc')}</p>
                  <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setCurrentView('training-listing')}>
                    {t('candidate.explore_training')}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {/* ===== Training Assignments Section ===== */}
                {myTrainingAssignments.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <ClipboardList className="h-5 w-5 text-amber-600" />
                      <h4 className="font-semibold text-gray-900">{t('candidate.training_assignments')}</h4>
                      <Badge className="bg-amber-100 text-amber-700">{myTrainingAssignments.length}</Badge>
                    </div>
                    {myTrainingAssignments.map((assignment: any) => {
                      const isDeadlinePassed = assignment.deadline && new Date(assignment.deadline) < new Date();
                      const isDeadlineApproaching = assignment.deadline && !isDeadlinePassed &&
                        (new Date(assignment.deadline).getTime() - new Date().getTime()) < 7 * 24 * 60 * 60 * 1000;
                      const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
                        pending: { label: t('candidate.awaiting_course'), color: 'text-yellow-700', bg: 'bg-yellow-100' },
                        course_assigned: { label: t('candidate.course_assigned'), color: 'text-blue-700', bg: 'bg-blue-100' },
                        in_progress: { label: t('candidate.training_in_progress'), color: 'text-purple-700', bg: 'bg-purple-100' },
                        completed: { label: t('candidate.training_completed_label'), color: 'text-emerald-700', bg: 'bg-emerald-100' },
                      };
                      const statusConf = statusConfig[assignment.status] || statusConfig.pending;
                      const recruiterName = assignment.recruiter?.name || assignment.recruiter?.agency || t('candidate.unknown_agency');
                      const trainingAgencyName = assignment.trainingAgency?.name || assignment.trainingAgency?.agency || t('candidate.pending_assignment');
                      const courseName = assignment.course?.title || assignment.assignedCourseId;

                      return (
                        <Card key={assignment.id} className="border-0 shadow-sm border-l-4 border-l-amber-400 bg-amber-50/30">
                          <CardContent className="p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                                  <ClipboardList className="h-5 w-5 text-amber-600" />
                                </div>
                                <div>
                                  <h4 className="font-semibold text-gray-900">{assignment.requiredSkill}</h4>
                                  <div className="flex items-center gap-2 text-sm text-gray-500 mt-1 flex-wrap">
                                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {t('candidate.recruiter_label')}: {recruiterName}</span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1"><GraduationCap className="h-3 w-3" /> {t('candidate.training_label')}: {trainingAgencyName}</span>
                                  </div>
                                </div>
                              </div>
                              <Badge className={`${statusConf.bg} ${statusConf.color}`}>
                                {statusConf.label}
                              </Badge>
                            </div>

                            {/* Deadline & Warnings */}
                            {assignment.deadline && (
                              <div className={`flex items-center gap-2 text-sm mb-3 ${isDeadlinePassed ? 'text-red-700' : isDeadlineApproaching ? 'text-amber-700' : 'text-gray-600'}`}>
                                <Calendar className="h-4 w-4" />
                                <span>{t('candidate.deadline_label')}: {new Date(assignment.deadline).toLocaleDateString()}</span>
                                {isDeadlinePassed && (
                                  <span className="flex items-center gap-1 text-xs font-semibold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                                    🔴 {t('candidate.deadline_passed')}
                                  </span>
                                )}
                                {isDeadlineApproaching && !isDeadlinePassed && (
                                  <span className="flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">
                                    ⚠️ {t('candidate.deadline_approaching')}
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Remarks */}
                            {assignment.remarks && (
                              <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-3">
                                <p className="text-xs text-amber-800"><strong>{t('candidate.remarks_label')}:</strong> {assignment.remarks}</p>
                              </div>
                            )}

                            {/* Assigned Course Details */}
                            {(assignment.status === 'course_assigned' || assignment.status === 'in_progress' || assignment.status === 'completed') && courseName && (
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                                <div className="bg-white/70 rounded-lg p-2">
                                  <p className="text-xs text-gray-500">{t('candidate.course_label')}</p>
                                  <p className="font-semibold text-sm truncate">{courseName}</p>
                                </div>
                                {assignment.assignedBatch && (
                                  <div className="bg-white/70 rounded-lg p-2">
                                    <p className="text-xs text-gray-500">{t('candidate.batch_label')}</p>
                                    <p className="font-semibold text-sm">{assignment.assignedBatch}</p>
                                  </div>
                                )}
                                {assignment.startDate && (
                                  <div className="bg-white/70 rounded-lg p-2">
                                    <p className="text-xs text-gray-500">{t('candidate.start_date')}</p>
                                    <p className="font-semibold text-sm">{new Date(assignment.startDate).toLocaleDateString()}</p>
                                  </div>
                                )}
                                {assignment.endDate && (
                                  <div className="bg-white/70 rounded-lg p-2">
                                    <p className="text-xs text-gray-500">{t('candidate.end_date')}</p>
                                    <p className="font-semibold text-sm">{new Date(assignment.endDate).toLocaleDateString()}</p>
                                  </div>
                                )}
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                )}

                {/* Status summary */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {[
                    { label: t('common.pending'), count: trainingEnrollments.filter(e => e.status === 'pending').length, color: 'bg-gray-100 text-gray-700' },
                    { label: t('common.approved'), count: trainingEnrollments.filter(e => e.status === 'approved').length, color: 'bg-blue-100 text-blue-700' },
                    { label: t('recruiter.in_progress_short'), count: trainingEnrollments.filter(e => e.status === 'ongoing').length, color: 'bg-purple-100 text-purple-700' },
                    { label: t('common.completed'), count: trainingEnrollments.filter(e => e.status === 'completed').length, color: 'bg-emerald-100 text-emerald-700' },
                    { label: t('common.certified'), count: trainingEnrollments.filter(e => e.status === 'certified').length, color: 'bg-amber-100 text-amber-700' },
                  ].map(s => (
                    <div key={s.label} className={`${s.color} rounded-lg p-3 text-center`}>
                      <div className="text-2xl font-bold">{s.count}</div>
                      <div className="text-xs font-medium">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Enrollment Cards */}
                {trainingEnrollments.map(enrollment => {
                  const course = enrollment.course;
                  const totalLessons = course?.curriculum?.reduce((a: number, m: any) => a + m.lessons.length, 0) || 0;
                  const completedLessonsCount = enrollment.completedLessons?.length || 0;
                  const relatedAssignment = enrollment.enrollmentType === 'recruiter_assigned'
                    ? trainingAssignments.find((a: any) => a.candidateId === currentUser.id && a.assignedCourseId === enrollment.courseId)
                    : null;
                  const recruiterAgencyName = relatedAssignment?.recruiter?.name || relatedAssignment?.recruiter?.agency;

                  return (
                    <Card key={enrollment.id} className="border-0 shadow-sm border-l-4 border-l-purple-400">
                      <CardContent className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                          <div>
                            <h4 className="font-semibold text-gray-900">{course?.title || t('training.title')}</h4>
                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1 flex-wrap">
                              <span>{course?.agencyName}</span>
                              <span>•</span>
                              <span>{course?.duration}</span>
                              <span>•</span>
                              <span>{enrollment.enrollmentType === 'self' ? t('candidate.self_enrolled') : t('candidate.recruiter_assigned')}</span>
                              {course?.level && (
                                <>
                                  <span>•</span>
                                  <Badge variant="outline" className="text-xs">{translateText(course.level, t)}</Badge>
                                </>
                              )}
                            </div>
                            {recruiterAgencyName && (
                              <p className="text-xs text-amber-700 mt-1 flex items-center gap-1">
                                <Users className="h-3 w-3" /> {t('candidate.assigned_by')}: {recruiterAgencyName}
                              </p>
                            )}
                            {enrollment.batch && <p className="text-xs text-gray-400 mt-1">{t('candidate.batch_label')}: {enrollment.batch}</p>}
                          </div>
                          <Badge className={`${STATUS_COLORS[enrollment.status] || 'bg-gray-100 text-gray-800'}`}>
                            {translateText(STATUS_LABELS[enrollment.status] || enrollment.status, t)}
                          </Badge>
                        </div>

                        {/* Progress bar */}
                        {enrollment.progress > 0 && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                              <span>{completedLessonsCount} {t('candidate.lessons_completed')} {totalLessons}</span>
                              <span className="font-medium">{enrollment.progress}%</span>
                            </div>
                            <Progress value={enrollment.progress} className="h-2" />
                          </div>
                        )}

                        {/* Detail stats */}
                        {(enrollment.status === 'ongoing' || enrollment.status === 'completed' || enrollment.status === 'certified') && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                            {enrollment.progress > 0 && (
                              <div className="bg-gray-50 rounded-lg p-2">
                                <p className="text-xs text-gray-500">{t('candidate.progress_label')}</p>
                                <p className="font-semibold text-sm">{enrollment.progress}%</p>
                              </div>
                            )}
                            {enrollment.completedModules && enrollment.completedModules.length > 0 && (
                              <div className="bg-gray-50 rounded-lg p-2">
                                <p className="text-xs text-gray-500">{t('candidate.modules_done')}</p>
                                <p className="font-semibold text-sm">{enrollment.completedModules.length}/{course?.curriculum?.length || 0}</p>
                              </div>
                            )}
                            {enrollment.assessmentScore !== undefined && (
                              <div className="bg-gray-50 rounded-lg p-2">
                                <p className="text-xs text-gray-500">{t('candidate.assessment_label')}</p>
                                <p className="font-semibold text-sm">{enrollment.assessmentScore}%</p>
                              </div>
                            )}
                            {enrollment.attendance !== undefined && enrollment.attendance > 0 && (
                              <div className="bg-gray-50 rounded-lg p-2">
                                <p className="text-xs text-gray-500">{t('candidate.attendance_label')}</p>
                                <p className="font-semibold text-sm">{enrollment.attendance}%</p>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 flex-wrap">
                          {enrollment.status === 'ongoing' && (
                            <Button size="sm" className="bg-purple-600 hover:bg-purple-700"
                              onClick={() => { setSelectedTrainingId(enrollment.courseId); setCurrentView('training-detail'); }}>
                              <PlayCircle className="h-3 w-3 mr-1" /> {t('candidate.continue_learning')}
                            </Button>
                          )}
                          {(enrollment.status === 'approved') && (
                            <Button size="sm" variant="outline" className="text-purple-600 border-purple-200 hover:bg-purple-50"
                              onClick={() => { setSelectedTrainingId(enrollment.courseId); setCurrentView('training-detail'); }}>
                              <BookOpen className="h-3 w-3 mr-1" /> {t('candidate.view_course')}
                            </Button>
                          )}
                          {(enrollment.status === 'certified' || (enrollment.status === 'completed' && enrollment.certificateUrl)) && (
                            <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                              onClick={() => handleDownloadCert(enrollment)}>
                              <Download className="h-3 w-3 mr-1" /> {t('candidate.download_certificate')}
                            </Button>
                          )}
                          {(enrollment.status === 'completed' || enrollment.status === 'certified') && !enrollment.candidateFeedback && (
                            <Button size="sm" variant="outline" className="text-purple-600 border-purple-200 hover:bg-purple-50"
                              onClick={() => { setShowFeedback(enrollment.id); setFeedbackText(''); setFeedbackRating(0); }}>
                              <MessageSquare className="h-3 w-3 mr-1" /> {t('candidate.submit_feedback')}
                            </Button>
                          )}
                          {enrollment.candidateFeedback && (
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" /> {t('candidate.feedback_submitted')}
                            </div>
                          )}
                          {(enrollment.status === 'completed' || enrollment.status === 'certified') && relatedAssignment && (
                            <Button size="sm" variant="outline" className="text-amber-600 border-amber-200 hover:bg-amber-50"
                              onClick={() => {
                                addNotification({
                                  id: `notif-${Date.now()}`,
                                  userId: relatedAssignment.recruiterId,
                                  title: t('candidate.training_completed_label'),
                                  message: `${currentUser.name} ${t('candidate.successfully_completed')} ${course?.title || relatedAssignment?.requiredSkill || ''}`,
                                  type: 'training_completed',
                                  read: false,
                                  createdAt: new Date().toISOString(),
                                });
                              }}>
                              <Bell className="h-3 w-3 mr-1" /> {t('candidate.notify_recruiter')}
                            </Button>
                          )}
                          {enrollment.status !== 'ongoing' && enrollment.status !== 'approved' && enrollment.status !== 'completed' && enrollment.status !== 'certified' && (
                            <Button size="sm" variant="ghost" className="text-purple-600"
                              onClick={() => { setSelectedTrainingId(enrollment.courseId); setCurrentView('training-detail'); }}>
                              {t('candidate.view_course')}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ===== BMET Registration Tab ===== */}
        <TabsContent value="bmet">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t('candidate.my_bmet_registration')}</h3>
              {myBMETRegistrations.length === 0 && (
                <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('bmet-registration')}>
                  <IdCard className="h-4 w-4 mr-2" /> {t('candidate.apply_bmet_registration')}
                </Button>
              )}
            </div>

            {myBMETRegistrations.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <IdCard className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('candidate.no_bmet_registration')}</h3>
                  <p className="text-gray-400 mb-4 max-w-md mx-auto">{t('candidate.no_bmet_desc')}</p>
                  <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('bmet-registration')}>
                    <IdCard className="h-4 w-4 mr-2" /> {t('candidate.apply_bmet_registration')}
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {/* Status summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: t('common.total'), count: myBMETRegistrations.length, color: 'bg-gray-100 text-gray-700' },
                    { label: t('probashi.under_review'), count: myBMETRegistrations.filter(r => r.status === 'under_review' || r.status === 'payment_completed').length, color: 'bg-purple-100 text-purple-700' },
                    { label: t('common.approved'), count: myBMETRegistrations.filter(r => r.status === 'approved').length, color: 'bg-emerald-100 text-emerald-700' },
                    { label: t('common.rejected'), count: myBMETRegistrations.filter(r => r.status === 'rejected').length, color: 'bg-red-100 text-red-700' },
                  ].map(s => (
                    <div key={s.label} className={`${s.color} rounded-lg p-3 text-center`}>
                      <div className="text-2xl font-bold">{s.count}</div>
                      <div className="text-xs font-medium">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Registration Cards */}
                {myBMETRegistrations.map(reg => (
                  <BMETRegistrationStatus key={reg.id} registration={reg} />
                ))}

                {/* Apply for new registration */}
                {!myBMETRegistrations.some(r => ['under_review', 'payment_completed', 'submitted', 'draft'].includes(r.status)) && (
                  <div className="text-center pt-2">
                    <Button variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => setCurrentView('bmet-registration')}>
                      <IdCard className="h-4 w-4 mr-2" /> {t('candidate.apply_new_registration')}
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </TabsContent>

        {/* ===== Returnee Profile Tab ===== */}
        <TabsContent value="returnee">
          <div className="space-y-4">
            {myReturneeProfile ? (
              <Card className="border-0 shadow-sm border-l-4 border-l-amber-500">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold text-xl shrink-0">
                        {myReturneeProfile.fullName?.charAt(0) || '?'}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{myReturneeProfile.fullName}</h3>
                        <p className="text-sm text-gray-500">{myReturneeProfile.previousJobRole} • {myReturneeProfile.experienceYears} {t('candidate.years_experience')}</p>
                        <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                          <Globe className="h-3 w-3" /> {translateText(myReturneeProfile.previousCountry, t)}
                          <span className="mx-1">•</span>
                          <span>{t('candidate.age_label')}: {myReturneeProfile.age}</span>
                          <span className="mx-1">•</span>
                          <span>{t('candidate.passport_label')}: {myReturneeProfile.passportNo}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {myReturneeProfile.approvalStatus === 'approved' && (
                        <Badge className="bg-emerald-100 text-emerald-700 text-sm px-3 py-1"><CheckCircle2 className="h-4 w-4 mr-1" />{t('common.approved')}</Badge>
                      )}
                      {myReturneeProfile.approvalStatus === 'pending' && (
                        <Badge className="bg-yellow-100 text-yellow-700 text-sm px-3 py-1"><Clock className="h-4 w-4 mr-1" />{t('status.pending_approval')}</Badge>
                      )}
                      {myReturneeProfile.approvalStatus === 'rejected' && (
                        <Badge className="bg-red-100 text-red-700 text-sm px-3 py-1"><XCircle className="h-4 w-4 mr-1" />{t('common.rejected')}</Badge>
                      )}
                      {myReturneeProfile.available && myReturneeProfile.approvalStatus === 'approved' && (
                        <Badge className="bg-blue-50 text-blue-700">{t('candidate.available_hiring')}</Badge>
                      )}
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">{t('candidate.experience_details')}</p>
                      <p className="text-sm text-gray-700">{myReturneeProfile.experienceDetails || t('candidate.no_details')}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-2">{t('profile.skills')}</p>
                      <div className="flex flex-wrap gap-1">
                        {myReturneeProfile.skills?.map(s => (
                          <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {myReturneeProfile.certificationFile && (
                    <div className="bg-blue-50 rounded-lg p-3 mb-4 flex items-center gap-2">
                      <Award className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-700">{t('training.certification')}: {myReturneeProfile.certificationFile}</span>
                    </div>
                  )}

                  {myReturneeProfile.approvalStatus === 'pending' && (
                    <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                      <div className="flex items-start gap-2">
                        <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-yellow-800">{t('candidate.registration_review')}</p>
                          <p className="text-sm text-yellow-700 mt-1">{t('candidate.review_desc')}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {myReturneeProfile.approvalStatus === 'approved' && (
                    <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-emerald-800">{t('candidate.registration_approved')}</p>
                          <p className="text-sm text-emerald-700 mt-1">{t('candidate.approved_desc')}</p>
                          {myReturneeProfile.approvedAt && (
                            <p className="text-xs text-emerald-600 mt-1">{t('candidate.approved_on')}: {new Date(myReturneeProfile.approvedAt).toLocaleDateString()}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {myReturneeProfile.approvalStatus === 'rejected' && (
                    <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                      <div className="flex items-start gap-2">
                        <XCircle className="h-5 w-5 text-red-600 mt-0.5" />
                        <div>
                          <p className="font-medium text-red-800">{t('candidate.registration_rejected')}</p>
                          <p className="text-sm text-red-700 mt-1">{t('candidate.rejected_desc')}</p>
                          {myReturneeProfile.approvalRemarks && (
                            <p className="text-sm text-red-600 mt-1"><strong>{t('candidate.reason')}:</strong> {myReturneeProfile.approvalRemarks}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 text-xs text-gray-400">
                    {t('candidate.registered_on')}: {new Date(myReturneeProfile.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-sm">
                <CardContent className="py-12 text-center">
                  <Globe className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-600">{t('candidate.no_returnee')}</h3>
                  <p className="text-gray-400 mb-4 max-w-md mx-auto">{t('candidate.no_returnee_desc')}</p>
                  <Button className="bg-amber-600 hover:bg-amber-700" onClick={() => setCurrentView('returnee-registry')}>
                    <UserCheck className="h-4 w-4 mr-2" /> {t('candidate.register_returnee')}
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Feedback Dialog */}
      <Dialog open={!!showFeedback} onOpenChange={() => setShowFeedback(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('candidate.feedback_title')}</DialogTitle>
            <DialogDescription>{t('candidate.feedback_desc')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">{t('candidate.rating_label')}</label>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <button key={i} onClick={() => setFeedbackRating(i + 1)} className="p-1">
                    <Star className={`h-6 w-6 ${i < feedbackRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'} hover:text-yellow-400 transition-colors`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t('candidate.your_feedback')}</label>
              <Textarea value={feedbackText} onChange={e => setFeedbackText(e.target.value)}
                placeholder={t('candidate.feedback_placeholder')} rows={4} />
            </div>
            <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={() => {
              if (showFeedback) {
                const { updateTrainingEnrollment } = useAppStore.getState();
                updateTrainingEnrollment(showFeedback, { candidateFeedback: feedbackText, performanceRating: feedbackRating });
              }
              setShowFeedback(null);
            }}>{t('candidate.submit_feedback')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Certificate Display */}
      <Dialog open={!!showCert} onOpenChange={() => setShowCert(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('candidate.certificate_of_completion')}</DialogTitle>
            <DialogDescription>{t('candidate.verified_certificate')}</DialogDescription>
          </DialogHeader>
          <div className="border-4 border-double border-purple-300 rounded-xl p-8 text-center bg-gradient-to-b from-purple-50 to-white">
            <Award className="h-12 w-12 text-purple-500 mx-auto mb-4" />
            <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">{t('candidate.certificate_of_completion')}</p>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{showCert?.course}</h3>
            <Separator className="my-4" />
            <p className="text-sm text-gray-500 mb-1">{t('candidate.certify_that')}</p>
            <p className="text-xl font-bold text-gray-900 mb-1">{showCert?.name}</p>
            <p className="text-sm text-gray-500 mb-4">{t('candidate.successfully_completed')}</p>
            <div className="flex justify-center gap-8 text-sm text-gray-500">
              <div><span className="font-medium text-gray-700">{t('candidate.score_label')}:</span> {showCert?.score}%</div>
              <div><span className="font-medium text-gray-700">{t('candidate.date_label')}:</span> {showCert?.date}</div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-400">{t('candidate.certificate_id')}: {showCert?.certId || 'N/A'}</p>
            </div>
            <div className="mt-6 flex gap-3 justify-center">
              <Button variant="outline" className="border-purple-300 text-purple-700">
                <Download className="h-4 w-4 mr-2" /> {t('candidate.download_certificate')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WorkflowStep({ label, done, active, subText }: { label: string; done: boolean; active: boolean; subText?: string }) {
  return (
    <div className={`flex flex-col px-2 py-1 rounded text-xs font-medium transition-all ${
      done ? 'bg-emerald-100 text-emerald-700' :
      active ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-300 animate-pulse' :
      'bg-gray-100 text-gray-400'
    }`} title={subText}>
      <div className="flex items-center gap-1">
        {done ? <CheckCircle2 className="h-3 w-3" /> : <div className="h-3 w-3 rounded-full border border-current" />}
        <span>{label}</span>
      </div>
      {subText && (
        <span className="text-[10px] opacity-70 leading-tight mt-0.5">{subText}</span>
      )}
    </div>
  );
}
