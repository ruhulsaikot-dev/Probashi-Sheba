'use client';

import { useState } from 'react';
import { useAppStore, countryFlagsMap, JOB_CATEGORIES, COUNTRIES, STATUS_COLORS, STATUS_LABELS, ROLE_LABELS } from '@/lib/store';
import { TRAINING_CATEGORIES } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Briefcase, Users, FileCheck, Plus, Eye, ArrowRight, UserCheck, GraduationCap, Plane, Ticket, BarChart3, TrendingUp, Clock, Filter, Calendar, Award, BookOpen, AlertCircle, ChevronRight } from 'lucide-react';
import { useI18n, translateText } from '@/lib/i18n';
import type { Job, Application, TrainingAssignment } from '@/lib/types';

export default function RecruiterDashboard() {
  const { currentUser, jobs, getApplicationsByRecruiter, getAssignmentsByRecruiter, addJob, updateApplication, addNotification, users } = useAppStore();
  const { t } = useI18n();
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<TrainingAssignment | null>(null);

  if (!currentUser) return null;

  const myJobs = jobs.filter(j => j.postedBy === currentUser.id);
  const myApps = getApplicationsByRecruiter(currentUser.id);

  const newApps = myApps.filter(a => a.status === 'applied').length;
  const screeningApps = myApps.filter(a => a.status === 'screening').length;
  const inProgress = myApps.filter(a => !['completed', 'rejected'].includes(a.status)).length;
  const completed = myApps.filter(a => a.status === 'completed').length;

  const stats = [
    { label: t('recruiter.active_jobs'), value: myJobs.filter(j => j.status === 'active').length, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: t('job.new_application'), value: newApps, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('candidate.application_pipeline'), value: inProgress, icon: TrendingUp, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: t('common.completed'), value: completed, icon: FileCheck, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  // Agency lists for assignment
  const trainingAgencies = users.filter(u => u.role === 'training_agency');
  const visaAgencies = users.filter(u => u.role === 'visa_agency');
  const ticketAgencies = users.filter(u => u.role === 'ticketing_agency');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white flex-1">
          <h2 className="text-2xl font-bold mb-1">{currentUser.agency || currentUser.name}</h2>
          <p className="text-emerald-100">{t('recruiter.manage_pipeline')}</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 h-12 px-6" onClick={() => setShowCreateJob(true)}>
          <Plus className="h-4 w-4 mr-2" /> {t('recruiter.create_new_job')}
        </Button>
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

      <Tabs defaultValue="applications" className="space-y-4">
        <TabsList>
          <TabsTrigger value="applications">{t('recruiter.applications_tab')} ({myApps.length})</TabsTrigger>
          <TabsTrigger value="training-assignments">{t('recruiter.training_assignments_tab')}</TabsTrigger>
          <TabsTrigger value="jobs">{t('recruiter.my_jobs_tab')} ({myJobs.length})</TabsTrigger>
          <TabsTrigger value="analytics">{t('recruiter.analytics_tab')}</TabsTrigger>
        </TabsList>

        <TabsContent value="applications">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="divide-y">
                {myApps.length === 0 ? (
                  <div className="py-12 text-center text-gray-500">{t('recruiter.no_applications')}</div>
                ) : (
                  myApps.map((app) => {
                    const job = app.job;
                    const candidate = app.candidate;
                    return (
                      <div key={app.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm shrink-0">
                              {candidate?.name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{candidate?.name || 'Unknown'}</h4>
                              <p className="text-sm text-gray-500">{job?.title} • {countryFlagsMap[job?.country || '']} {translateText(job?.country || '', t)}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{t('profile.passport_number')}: {candidate?.passportNo} • {candidate?.phone}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'}`}>
                              {translateText(STATUS_LABELS[app.status] || app.status, t)}
                            </Badge>
                            <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                              <Eye className="h-3 w-3 mr-1" /> {t('recruiter.manage')}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="training-assignments">
          <TrainingAssignmentsTab recruiterId={currentUser.id} onSelectAssignment={setSelectedAssignment} />
        </TabsContent>

        <TabsContent value="jobs">
          <div className="grid md:grid-cols-2 gap-4">
            {myJobs.map(job => (
              <Card key={job.id} className="border-l-4 border-l-emerald-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold">{job.title}</h4>
                      <p className="text-sm text-gray-500">{countryFlagsMap[job.country]} {translateText(job.country, t)} • {translateText(job.category, t)}</p>
                    </div>
                    <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className={job.status === 'active' ? 'bg-emerald-100 text-emerald-700' : ''}>
                      {translateText(job.status, t)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{job.filledCount}/{job.requiredCount} {t('recruiter.filled')}</span>
                    <span className="font-medium">{job.salary}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(job.filledCount / job.requiredCount) * 100}%` }}></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics">
          <AnalyticsTab apps={myApps} jobs={myJobs} />
        </TabsContent>
      </Tabs>

      {/* Create Job Dialog */}
      <CreateJobDialog open={showCreateJob} onClose={() => setShowCreateJob(false)} recruiterId={currentUser.id} recruiterName={currentUser.agency || currentUser.name} />

      {/* Manage Application Dialog */}
      {selectedApp && (
        <ManageAppDialog
          app={selectedApp}
          onClose={() => setSelectedApp(null)}
          trainingAgencies={trainingAgencies}
          visaAgencies={visaAgencies}
          ticketAgencies={ticketAgencies}
        />
      )}

      {/* Training Assignment Detail Dialog */}
      {selectedAssignment && (
        <TrainingAssignmentDetailDialog
          assignment={selectedAssignment}
          onClose={() => setSelectedAssignment(null)}
        />
      )}
    </div>
  );
}

function CreateJobDialog({ open, onClose, recruiterId, recruiterName }: { open: boolean; onClose: () => void; recruiterId: string; recruiterName: string }) {
  const { addJob } = useAppStore();
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [country, setCountry] = useState('');
  const [count, setCount] = useState('');
  const [salary, setSalary] = useState('');
  const [desc, setDesc] = useState('');
  const [skills, setSkills] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');

  const handleCreate = () => {
    if (!title || !category || !country || !count) return;
    const job: Job = {
      id: 'j' + Date.now(),
      title, category, country,
      requiredCount: parseInt(count),
      filledCount: 0,
      description: desc,
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
      qualifications,
      salary: salary || undefined,
      ageMin: ageMin ? parseInt(ageMin) : undefined,
      ageMax: ageMax ? parseInt(ageMax) : undefined,
      status: 'active',
      postedBy: recruiterId,
      postedByName: recruiterName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addJob(job);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('recruiter.create_job_title')}</DialogTitle>
          <DialogDescription>{t('recruiter.create_job_desc')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div><Label>{t('recruiter.job_title_label')}</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Welder - Oil & Gas" className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>{t('recruiter.category_label')} *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{JOB_CATEGORIES.map(c => <SelectItem key={c} value={c}>{translateText(c, t)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>{t('recruiter.country_label')} *</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{translateText(c, t)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>{t('recruiter.required_count')}</Label><Input type="number" value={count} onChange={e => setCount(e.target.value)} placeholder="10" className="mt-1" /></div>
            <div><Label>{t('recruiter.salary_label')}</Label><Input value={salary} onChange={e => setSalary(e.target.value)} placeholder="SAR 3,000-4,000/month" className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>{t('recruiter.minimum_age')}</Label><Input type="number" value={ageMin} onChange={e => setAgeMin(e.target.value)} placeholder="e.g. 25" className="mt-1" min={18} max={65} /></div>
            <div><Label>{t('recruiter.maximum_age')}</Label><Input type="number" value={ageMax} onChange={e => setAgeMax(e.target.value)} placeholder="e.g. 45" className="mt-1" min={18} max={65} /></div>
          </div>
          <div><Label>{t('recruiter.description_label')}</Label><Textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Detailed job description..." className="mt-1" rows={3} /></div>
          <div><Label>{t('recruiter.required_skills')}</Label><Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Welding, Fabrication, Pipe Fitting" className="mt-1" /></div>
          <div><Label>{t('recruiter.qualifications_label')}</Label><Input value={qualifications} onChange={e => setQualifications(e.target.value)} placeholder="Vocational certificate, 3 years exp" className="mt-1" /></div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>{t('recruiter.create_job_btn')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ManageAppDialog({ app, onClose, trainingAgencies, visaAgencies, ticketAgencies }: {
  app: Application; onClose: () => void;
  trainingAgencies: any[]; visaAgencies: any[]; ticketAgencies: any[];
}) {
  const { updateApplication, addNotification, addTrainingAssignment, currentUser } = useAppStore();
  const { t } = useI18n();
  const [trainingAgencyId, setTrainingAgencyId] = useState('');
  const [trainingRemarks, setTrainingRemarks] = useState('');
  const [trainingSkill, setTrainingSkill] = useState('');
  const [trainingDeadline, setTrainingDeadline] = useState('');

  const handleStatusUpdate = (newStatus: string, extra?: Partial<Application>) => {
    updateApplication(app.id, { status: newStatus as any, ...extra, updatedAt: new Date().toISOString() });
    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: t('recruiter.application_update'),
      message: `${t('recruiter.status_updated')} ${translateText(STATUS_LABELS[newStatus] || newStatus, t)}`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  const handleAssignTraining = () => {
    if (!trainingAgencyId || !trainingSkill) return;
    const now = new Date().toISOString();
    // 1. Create TrainingAssignment record
    const assignment: TrainingAssignment = {
      id: 'ta' + Date.now(),
      candidateId: app.candidateId,
      jobId: app.jobId,
      recruiterId: currentUser?.id || '',
      trainingAgencyId,
      requiredSkill: trainingSkill,
      remarks: trainingRemarks || undefined,
      deadline: trainingDeadline || undefined,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    addTrainingAssignment(assignment);
    // 2. Send notification to Training Agency
    addNotification({
      id: 'n' + Date.now(),
      userId: trainingAgencyId,
      title: t('recruiter.new_training_assignment'),
      message: `${t('recruiter.candidate_assigned')} ${trainingSkill}.${trainingRemarks ? ' ' + t('candidate.remarks_label') + ': ' + trainingRemarks : ''}${trainingDeadline ? ' ' + t('candidate.deadline_label') + ': ' + trainingDeadline : ''}`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    // 3. Send notification to Candidate
    addNotification({
      id: 'n' + Date.now() + 'c',
      userId: app.candidateId,
      title: t('recruiter.training_assigned_notify'),
      message: `${t('recruiter.you_assigned')} ${trainingSkill}.${trainingDeadline ? ' ' + t('recruiter.complete_by') + ' ' + trainingDeadline + '.' : ''}`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    // 4. Update application status to training_assigned
    updateApplication(app.id, { status: 'training_assigned', trainingAgencyId, trainingRequired: true, updatedAt: new Date().toISOString() });
    onClose();
  };

  const handleAssignVisa = (agencyId: string) => {
    updateApplication(app.id, { status: 'visa_assigned', visaAgencyId: agencyId, updatedAt: new Date().toISOString() });
    addNotification({ id: 'n' + Date.now(), userId: agencyId, title: t('recruiter.new_visa_assignment'), message: `${t('recruiter.candidate_visa')}`, type: 'info', read: false, createdAt: new Date().toISOString() });
    addNotification({ id: 'n' + Date.now() + 'c', userId: app.candidateId, title: t('recruiter.visa_started'), message: t('recruiter.visa_started_msg'), type: 'success', read: false, createdAt: new Date().toISOString() });
    onClose();
  };

  const handleAssignTicket = (agencyId: string) => {
    updateApplication(app.id, { status: 'ticket_assigned', ticketAgencyId: agencyId, updatedAt: new Date().toISOString() });
    addNotification({ id: 'n' + Date.now(), userId: agencyId, title: t('recruiter.new_ticket_assignment'), message: `${t('recruiter.candidate_ticket')}`, type: 'info', read: false, createdAt: new Date().toISOString() });
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('recruiter.manage_application')}</DialogTitle>
          <DialogDescription>{app.candidate?.name} — {app.job?.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">{t('common.status')}:</span> <Badge className={STATUS_COLORS[app.status]}>{translateText(STATUS_LABELS[app.status], t)}</Badge></div>
              <div><span className="text-gray-500">{t('profile.passport_number')}:</span> {app.candidate?.passportNo}</div>
              <div><span className="text-gray-500">{t('recruiter.skills_label')}:</span> {app.candidate?.skills?.join(', ')}</div>
              <div><span className="text-gray-500">{t('recruiter.experience_label')}:</span> {app.candidate?.experience}</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700">{t('common.actions')}:</h4>

            {app.status === 'applied' && (
              <div className="space-y-2">
                <Button className="w-full bg-yellow-600 hover:bg-yellow-700" onClick={() => handleStatusUpdate('screening')}>
                  <Eye className="h-4 w-4 mr-2" /> {t('recruiter.start_screening')}
                </Button>
              </div>
            )}

            {app.status === 'screening' && (
              <div className="space-y-2">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => handleStatusUpdate('training_required', { trainingRequired: true })}>
                  <GraduationCap className="h-4 w-4 mr-2" /> {t('recruiter.require_training')}
                </Button>
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => {
                  // Assign visa directly
                  if (visaAgencies.length > 0) {
                    handleAssignVisa(visaAgencies[0].id);
                  }
                }}>
                  <ArrowRight className="h-4 w-4 mr-2" /> {t('recruiter.skip_to_visa')}
                </Button>
                <Button variant="destructive" className="w-full" onClick={() => handleStatusUpdate('rejected')}>
                  {t('recruiter.reject_application')}
                </Button>
              </div>
            )}

            {app.status === 'training_required' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 font-medium">{t('recruiter.assign_training_label')}</p>
                <div>
                  <Label className="text-sm">{t('recruiter.training_agency_label')}</Label>
                  <Select value={trainingAgencyId} onValueChange={setTrainingAgencyId}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder={t('recruiter.select_training_agency')} /></SelectTrigger>
                    <SelectContent>
                      {trainingAgencies.map(a => (
                        <SelectItem key={a.id} value={a.id}>{a.agency || a.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">{t('recruiter.required_skill_category')}</Label>
                  <Select value={trainingSkill} onValueChange={setTrainingSkill}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder={t('recruiter.select_skill_category')} /></SelectTrigger>
                    <SelectContent>
                      {TRAINING_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{translateText(cat, t)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">{t('recruiter.remarks_label')}</Label>
                  <Textarea value={trainingRemarks} onChange={e => setTrainingRemarks(e.target.value)} placeholder="Add any remarks or special instructions..." className="mt-1" rows={3} />
                </div>
                <div>
                  <Label className="text-sm">{t('recruiter.training_deadline')}</Label>
                  <Input type="date" value={trainingDeadline} onChange={e => setTrainingDeadline(e.target.value)} className="mt-1" />
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleAssignTraining} disabled={!trainingAgencyId || !trainingSkill}>
                  <GraduationCap className="h-4 w-4 mr-2" /> {t('recruiter.assign_training_label')}
                </Button>
              </div>
            )}

            {app.status === 'training_completed' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">{t('recruiter.assign_visa_agency')}</p>
                {visaAgencies.map(a => (
                  <Button key={a.id} variant="outline" className="w-full justify-start" onClick={() => handleAssignVisa(a.id)}>
                    <FileCheck className="h-4 w-4 mr-2" /> {a.agency || a.name}
                  </Button>
                ))}
              </div>
            )}

            {app.status === 'visa_completed' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">{t('recruiter.assign_ticket_agency')}</p>
                {ticketAgencies.map(a => (
                  <Button key={a.id} variant="outline" className="w-full justify-start" onClick={() => handleAssignTicket(a.id)}>
                    <Plane className="h-4 w-4 mr-2" /> {a.agency || a.name}
                  </Button>
                ))}
              </div>
            )}

            {app.status === 'ticket_completed' && (
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => handleStatusUpdate('completed')}>
                <CheckCircle2 className="h-4 w-4 mr-2" /> {t('recruiter.mark_completed')}
              </Button>
            )}

            {app.status === 'completed' && (
              <div className="bg-emerald-50 rounded-lg p-4 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-medium text-emerald-700">{t('recruiter.application_completed')}</p>
                <p className="text-sm text-emerald-600">{t('recruiter.successfully_placed')}</p>
              </div>
            )}

            {app.status === 'rejected' && (
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <p className="font-medium text-red-700">{t('recruiter.application_rejected')}</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AnalyticsTab({ apps, jobs }: { apps: Application[]; jobs: Job[] }) {
  const { t } = useI18n();
  const countryStats = jobs.reduce((acc, j) => {
    acc[j.country] = (acc[j.country] || 0) + j.requiredCount;
    return acc;
  }, {} as Record<string, number>);

  const categoryStats = jobs.reduce((acc, j) => {
    acc[j.category] = (acc[j.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">{t('recruiter.jobs_by_country')}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(countryStats).sort((a, b) => b[1] - a[1]).map(([country, count]) => (
              <div key={country} className="flex items-center justify-between">
                <span className="text-sm">{countryFlagsMap[country]} {translateText(country, t)}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-100 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${Math.min(100, (count / Math.max(...Object.values(countryStats))) * 100)}%` }}></div>
                  </div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">{t('recruiter.jobs_by_category')}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(categoryStats).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
              <div key={cat} className="flex items-center justify-between">
                <span className="text-sm">{translateText(cat, t)}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-100 rounded-full h-2">
                    <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${Math.min(100, (count / Math.max(...Object.values(categoryStats))) * 100)}%` }}></div>
                  </div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TrainingAssignmentsTab({ recruiterId, onSelectAssignment }: { recruiterId: string; onSelectAssignment: (a: TrainingAssignment) => void }) {
  const { getAssignmentsByRecruiter } = useAppStore();
  const { t } = useI18n();
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const allAssignments = getAssignmentsByRecruiter(recruiterId);

  const filteredAssignments = allAssignments
    .filter(a => statusFilter === 'all' || a.status === statusFilter)
    .sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });

  const totalCount = allAssignments.length;
  const pendingCount = allAssignments.filter(a => a.status === 'pending').length;
  const courseAssignedCount = allAssignments.filter(a => a.status === 'course_assigned').length;
  const inProgressCount = allAssignments.filter(a => a.status === 'in_progress').length;
  const completedCount = allAssignments.filter(a => a.status === 'completed').length;

  const trainingStats = [
    { label: t('recruiter.training_total'), value: totalCount, icon: GraduationCap, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: t('common.pending'), value: pendingCount, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: t('recruiter.course_assigned_short'), value: courseAssignedCount, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('recruiter.in_progress_short'), value: inProgressCount, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: t('common.completed'), value: completedCount, icon: Award, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  const statusBadgeMap: Record<string, string> = {
    'pending': 'bg-amber-100 text-amber-800',
    'course_assigned': 'bg-blue-100 text-blue-800',
    'in_progress': 'bg-purple-100 text-purple-800',
    'completed': 'bg-green-100 text-green-800',
  };

  const statusLabelMap: Record<string, string> = {
    'pending': t('common.pending'),
    'course_assigned': t('recruiter.course_assigned_short'),
    'in_progress': t('recruiter.in_progress_short'),
    'completed': t('common.completed'),
  };

  const filterOptions = [
    { value: 'all', label: t('common.all') },
    { value: 'pending', label: t('common.pending') },
    { value: 'course_assigned', label: t('recruiter.course_assigned_short') },
    { value: 'in_progress', label: t('recruiter.in_progress_short') },
    { value: 'completed', label: t('common.completed') },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {trainingStats.map((s, i) => (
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
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base">{t('recruiter.training_assignments_tab')}</CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px] h-8 text-sm">
                  <SelectValue placeholder={t('recruiter.filter_status')} />
                </SelectTrigger>
                <SelectContent>
                  {filterOptions.map(opt => (
                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {filteredAssignments.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <GraduationCap className="h-10 w-10 mx-auto mb-2 text-gray-300" />
              <p>{t('recruiter.no_assignments')}</p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredAssignments.map((assignment) => {
                const isOverdue = assignment.deadline && new Date(assignment.deadline) < new Date() && assignment.status !== 'completed';
                return (
                  <div
                    key={assignment.id}
                    className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => onSelectAssignment(assignment)}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm shrink-0">
                          {assignment.candidate?.name?.charAt(0) || '?'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-gray-900 truncate">{assignment.candidate?.name || 'Unknown'}</h4>
                          <p className="text-sm text-gray-500 truncate">{assignment.job?.title} • {assignment.trainingAgency?.agency || assignment.trainingAgency?.name}</p>
                          <div className="flex items-center gap-3 mt-1 flex-wrap">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <BookOpen className="h-3 w-3" /> {assignment.requiredSkill}
                            </span>
                            {assignment.deadline && (
                              <span className={`text-xs flex items-center gap-1 ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
                                <Calendar className="h-3 w-3" /> {isOverdue ? t('recruiter.overdue') + ': ' : ''}{assignment.deadline}
                              </span>
                            )}
                            {assignment.course && (
                              <span className="text-xs text-blue-500 flex items-center gap-1">
                                <Award className="h-3 w-3" /> {assignment.course.title}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className={statusBadgeMap[assignment.status] || 'bg-gray-100 text-gray-800'}>
                          {statusLabelMap[assignment.status] || assignment.status}
                        </Badge>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TrainingAssignmentDetailDialog({ assignment, onClose }: { assignment: TrainingAssignment; onClose: () => void }) {
  const { t } = useI18n();
  const statusBadgeMap: Record<string, string> = {
    'pending': 'bg-amber-100 text-amber-800',
    'course_assigned': 'bg-blue-100 text-blue-800',
    'in_progress': 'bg-purple-100 text-purple-800',
    'completed': 'bg-green-100 text-green-800',
  };

  const statusLabelMap: Record<string, string> = {
    'pending': t('common.pending'),
    'course_assigned': t('recruiter.course_assigned_short'),
    'in_progress': t('recruiter.in_progress_short'),
    'completed': t('common.completed'),
  };

  const isOverdue = assignment.deadline && new Date(assignment.deadline) < new Date() && assignment.status !== 'completed';

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('recruiter.assignment_details')}</DialogTitle>
          <DialogDescription>{assignment.candidate?.name} — {assignment.job?.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Status & Basic Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">{t('common.status')}:</span>{' '}
                <Badge className={statusBadgeMap[assignment.status]}>{statusLabelMap[assignment.status]}</Badge>
              </div>
              <div>
                <span className="text-gray-500">{t('recruiter.required_skill_label')}:</span>{' '}
                <span className="font-medium">{assignment.requiredSkill}</span>
              </div>
              <div>
                <span className="text-gray-500">{t('recruiter.deadline_label')}:</span>{' '}
                <span className={isOverdue ? 'text-red-600 font-medium' : ''}>
                  {assignment.deadline || t('recruiter.not_set')}{isOverdue ? ' (' + t('recruiter.overdue') + ')' : ''}
                </span>
              </div>
              <div>
                <span className="text-gray-500">{t('recruiter.created_label')}:</span>{' '}
                {new Date(assignment.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Candidate Info */}
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">{t('recruiter.candidate_info')}</h4>
            <div className="bg-white border rounded-lg p-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">{t('recruiter.name_label')}:</span> {assignment.candidate?.name}</div>
                <div><span className="text-gray-500">{t('recruiter.passport_label')}:</span> {assignment.candidate?.passportNo}</div>
                <div><span className="text-gray-500">{t('recruiter.phone_label')}:</span> {assignment.candidate?.phone}</div>
                <div><span className="text-gray-500">{t('recruiter.skills_label')}:</span> {assignment.candidate?.skills?.join(', ')}</div>
              </div>
            </div>
          </div>

          {/* Job Info */}
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">{t('recruiter.job_info')}</h4>
            <div className="bg-white border rounded-lg p-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">{t('recruiter.title_label')}:</span> {assignment.job?.title}</div>
                <div><span className="text-gray-500">{t('recruiter.country_label')}:</span> {translateText(assignment.job?.country || '', t)}</div>
                <div><span className="text-gray-500">{t('recruiter.category_label')}:</span> {translateText(assignment.job?.category || '', t)}</div>
                <div><span className="text-gray-500">{t('recruiter.salary_label')}:</span> {assignment.job?.salary || t('recruiter.na')}</div>
              </div>
            </div>
          </div>

          {/* Training Agency Info */}
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">{t('recruiter.training_agency_info')}</h4>
            <div className="bg-white border rounded-lg p-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-gray-500">{t('recruiter.agency_label')}:</span> {assignment.trainingAgency?.agency || assignment.trainingAgency?.name}</div>
                <div><span className="text-gray-500">{t('recruiter.email_label')}:</span> {assignment.trainingAgency?.email}</div>
              </div>
            </div>
          </div>

          {/* Remarks */}
          {assignment.remarks && (
            <div>
              <h4 className="font-medium text-sm text-gray-700 mb-2">{t('recruiter.remarks_label')}</h4>
              <div className="bg-white border rounded-lg p-4 text-sm text-gray-600">
                {assignment.remarks}
              </div>
            </div>
          )}

          {/* Status-Specific Info */}
          <div>
            <h4 className="font-medium text-sm text-gray-700 mb-2">{t('recruiter.current_status')}</h4>

            {assignment.status === 'pending' && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-amber-800">{t('recruiter.awaiting_assignment')}</p>
                    <p className="text-sm text-amber-600 mt-1">{t('recruiter.awaiting_desc')} {assignment.requiredSkill}.</p>
                  </div>
                </div>
              </div>
            )}

            {assignment.status === 'course_assigned' && assignment.course && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <BookOpen className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-blue-800">{t('recruiter.course_assigned_detail')}</p>
                    <p className="text-sm text-blue-600 mt-1">{t('recruiter.course_assigned_desc')}</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div><span className="text-gray-500">{t('candidate.course_label')}:</span> {assignment.course.title}</div>
                    <div><span className="text-gray-500">{t('recruiter.duration_label')}:</span> {assignment.course.duration}</div>
                    <div><span className="text-gray-500">{t('recruiter.mode_label')}:</span> {translateText(assignment.course.mode || '', t)}</div>
                    <div><span className="text-gray-500">{t('recruiter.location_label')}:</span> {assignment.course.location}</div>
                    {assignment.assignedBatch && <div><span className="text-gray-500">{t('recruiter.batch_label')}:</span> {assignment.assignedBatch}</div>}
                    {assignment.startDate && <div><span className="text-gray-500">{t('recruiter.start_label')}:</span> {assignment.startDate}</div>}
                    {assignment.endDate && <div><span className="text-gray-500">{t('recruiter.end_label')}:</span> {assignment.endDate}</div>}
                  </div>
                </div>
              </div>
            )}

            {assignment.status === 'in_progress' && assignment.course && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-purple-800">{t('recruiter.training_progress')}</p>
                    <p className="text-sm text-purple-600 mt-1">{t('recruiter.training_progress_desc')}</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div><span className="text-gray-500">{t('candidate.course_label')}:</span> {assignment.course.title}</div>
                    <div><span className="text-gray-500">{t('recruiter.duration_label')}:</span> {assignment.course.duration}</div>
                    <div><span className="text-gray-500">{t('recruiter.mode_label')}:</span> {translateText(assignment.course.mode || '', t)}</div>
                    <div><span className="text-gray-500">{t('recruiter.schedule_label')}:</span> {assignment.course.schedule || t('recruiter.na')}</div>
                    {assignment.assignedBatch && <div><span className="text-gray-500">{t('recruiter.batch_label')}:</span> {assignment.assignedBatch}</div>}
                    {assignment.startDate && <div><span className="text-gray-500">{t('recruiter.start_label')}:</span> {assignment.startDate}</div>}
                    {assignment.endDate && <div><span className="text-gray-500">{t('recruiter.end_label')}:</span> {assignment.endDate}</div>}
                    {assignment.course.certification && <div><span className="text-gray-500">{t('recruiter.certification_label')}:</span> {assignment.course.certificationDetails || t('common.yes')}</div>}
                  </div>
                </div>
              </div>
            )}

            {assignment.status === 'completed' && assignment.course && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <Award className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-green-800">{t('recruiter.training_completed_detail')}</p>
                    <p className="text-sm text-green-600 mt-1">{t('recruiter.training_completed_desc')}</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 text-sm">
                  <div className="grid grid-cols-2 gap-2">
                    <div><span className="text-gray-500">{t('candidate.course_label')}:</span> {assignment.course.title}</div>
                    <div><span className="text-gray-500">{t('recruiter.duration_label')}:</span> {assignment.course.duration}</div>
                    {assignment.course.certification && (
                      <div className="col-span-2">
                        <span className="text-gray-500">{t('recruiter.certificate_label')}:</span>{' '}
                        <Badge className="bg-green-100 text-green-800 ml-1">
                          <Award className="h-3 w-3 mr-1" /> {assignment.course.certificationDetails || t('recruiter.certified_label')}
                        </Badge>
                      </div>
                    )}
                    {assignment.endDate && <div><span className="text-gray-500">{t('recruiter.completed_date')}:</span> {assignment.endDate}</div>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CheckCircle2({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
