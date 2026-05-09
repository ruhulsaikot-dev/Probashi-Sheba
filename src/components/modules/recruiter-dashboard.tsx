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
import { Briefcase, Users, FileCheck, Plus, Eye, ArrowRight, UserCheck, GraduationCap, Plane, Ticket, BarChart3, TrendingUp } from 'lucide-react';
import type { Job, Application, TrainingAssignment } from '@/lib/types';

export default function RecruiterDashboard() {
  const { currentUser, jobs, getApplicationsByRecruiter, addJob, updateApplication, addNotification, users } = useAppStore();
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);

  if (!currentUser) return null;

  const myJobs = jobs.filter(j => j.postedBy === currentUser.id);
  const myApps = getApplicationsByRecruiter(currentUser.id);

  const newApps = myApps.filter(a => a.status === 'applied').length;
  const screeningApps = myApps.filter(a => a.status === 'screening').length;
  const inProgress = myApps.filter(a => !['completed', 'rejected'].includes(a.status)).length;
  const completed = myApps.filter(a => a.status === 'completed').length;

  const stats = [
    { label: 'Active Jobs', value: myJobs.filter(j => j.status === 'active').length, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'New Applications', value: newApps, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'In Pipeline', value: inProgress, icon: TrendingUp, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Completed', value: completed, icon: FileCheck, color: 'text-green-600', bg: 'bg-green-50' },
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
          <p className="text-emerald-100">Manage your job postings and recruitment pipeline.</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 h-12 px-6" onClick={() => setShowCreateJob(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create New Job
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
          <TabsTrigger value="applications">Applications ({myApps.length})</TabsTrigger>
          <TabsTrigger value="jobs">My Jobs ({myJobs.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="applications">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="divide-y">
                {myApps.length === 0 ? (
                  <div className="py-12 text-center text-gray-500">No applications yet</div>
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
                              <p className="text-sm text-gray-500">{job?.title} • {countryFlagsMap[job?.country || '']} {job?.country}</p>
                              <p className="text-xs text-gray-400 mt-0.5">Passport: {candidate?.passportNo} • {candidate?.phone}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={`${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'}`}>
                              {STATUS_LABELS[app.status] || app.status}
                            </Badge>
                            <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                              <Eye className="h-3 w-3 mr-1" /> Manage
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

        <TabsContent value="jobs">
          <div className="grid md:grid-cols-2 gap-4">
            {myJobs.map(job => (
              <Card key={job.id} className="border-l-4 border-l-emerald-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold">{job.title}</h4>
                      <p className="text-sm text-gray-500">{countryFlagsMap[job.country]} {job.country} • {job.category}</p>
                    </div>
                    <Badge variant={job.status === 'active' ? 'default' : 'secondary'} className={job.status === 'active' ? 'bg-emerald-100 text-emerald-700' : ''}>
                      {job.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{job.filledCount}/{job.requiredCount} filled</span>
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
    </div>
  );
}

function CreateJobDialog({ open, onClose, recruiterId, recruiterName }: { open: boolean; onClose: () => void; recruiterId: string; recruiterName: string }) {
  const { addJob } = useAppStore();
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
          <DialogTitle>Create New Job Posting</DialogTitle>
          <DialogDescription>Fill in the details to post a new overseas job.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div><Label>Job Title *</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Senior Welder - Oil & Gas" className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{JOB_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Country *</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Required Count *</Label><Input type="number" value={count} onChange={e => setCount(e.target.value)} placeholder="10" className="mt-1" /></div>
            <div><Label>Salary</Label><Input value={salary} onChange={e => setSalary(e.target.value)} placeholder="SAR 3,000-4,000/month" className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Minimum Age</Label><Input type="number" value={ageMin} onChange={e => setAgeMin(e.target.value)} placeholder="e.g. 25" className="mt-1" min={18} max={65} /></div>
            <div><Label>Maximum Age</Label><Input type="number" value={ageMax} onChange={e => setAgeMax(e.target.value)} placeholder="e.g. 45" className="mt-1" min={18} max={65} /></div>
          </div>
          <div><Label>Description</Label><Textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Detailed job description..." className="mt-1" rows={3} /></div>
          <div><Label>Required Skills (comma-separated)</Label><Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Welding, Fabrication, Pipe Fitting" className="mt-1" /></div>
          <div><Label>Qualifications</Label><Input value={qualifications} onChange={e => setQualifications(e.target.value)} placeholder="Vocational certificate, 3 years exp" className="mt-1" /></div>
          <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleCreate}>Create Job Posting</Button>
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
  const [trainingAgencyId, setTrainingAgencyId] = useState('');
  const [trainingRemarks, setTrainingRemarks] = useState('');
  const [trainingSkill, setTrainingSkill] = useState('');
  const [trainingDeadline, setTrainingDeadline] = useState('');

  const handleStatusUpdate = (newStatus: string, extra?: Partial<Application>) => {
    updateApplication(app.id, { status: newStatus as any, ...extra, updatedAt: new Date().toISOString() });
    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: 'Application Update',
      message: `Your application status has been updated to: ${newStatus.replace(/_/g, ' ')}`,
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
      title: 'New Training Assignment',
      message: `A candidate has been assigned to your training center for ${trainingSkill} training.${trainingRemarks ? ' Remarks: ' + trainingRemarks : ''}${trainingDeadline ? ' Deadline: ' + trainingDeadline : ''}`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    // 3. Send notification to Candidate
    addNotification({
      id: 'n' + Date.now() + 'c',
      userId: app.candidateId,
      title: 'Training Assigned',
      message: `You have been assigned to a training program for ${trainingSkill}.${trainingDeadline ? ' Please complete by ' + trainingDeadline + '.' : ''}`,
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
    addNotification({ id: 'n' + Date.now(), userId: agencyId, title: 'New Visa Assignment', message: `A candidate has been assigned for visa processing.`, type: 'info', read: false, createdAt: new Date().toISOString() });
    addNotification({ id: 'n' + Date.now() + 'c', userId: app.candidateId, title: 'Visa Processing Started', message: 'Your application has moved to visa processing.', type: 'success', read: false, createdAt: new Date().toISOString() });
    onClose();
  };

  const handleAssignTicket = (agencyId: string) => {
    updateApplication(app.id, { status: 'ticket_assigned', ticketAgencyId: agencyId, updatedAt: new Date().toISOString() });
    addNotification({ id: 'n' + Date.now(), userId: agencyId, title: 'New Ticket Assignment', message: `A candidate has been assigned for ticketing.`, type: 'info', read: false, createdAt: new Date().toISOString() });
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Application</DialogTitle>
          <DialogDescription>{app.candidate?.name} — {app.job?.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">Status:</span> <Badge className={STATUS_COLORS[app.status]}>{STATUS_LABELS[app.status]}</Badge></div>
              <div><span className="text-gray-500">Passport:</span> {app.candidate?.passportNo}</div>
              <div><span className="text-gray-500">Skills:</span> {app.candidate?.skills?.join(', ')}</div>
              <div><span className="text-gray-500">Experience:</span> {app.candidate?.experience}</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700">Actions:</h4>

            {app.status === 'applied' && (
              <div className="space-y-2">
                <Button className="w-full bg-yellow-600 hover:bg-yellow-700" onClick={() => handleStatusUpdate('screening')}>
                  <Eye className="h-4 w-4 mr-2" /> Start Screening
                </Button>
              </div>
            )}

            {app.status === 'screening' && (
              <div className="space-y-2">
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => handleStatusUpdate('training_required', { trainingRequired: true })}>
                  <GraduationCap className="h-4 w-4 mr-2" /> Require Training
                </Button>
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => {
                  // Assign visa directly
                  if (visaAgencies.length > 0) {
                    handleAssignVisa(visaAgencies[0].id);
                  }
                }}>
                  <ArrowRight className="h-4 w-4 mr-2" /> Skip to Visa (Qualified)
                </Button>
                <Button variant="destructive" className="w-full" onClick={() => handleStatusUpdate('rejected')}>
                  Reject Application
                </Button>
              </div>
            )}

            {app.status === 'training_required' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-600 font-medium">Assign Training:</p>
                <div>
                  <Label className="text-sm">Training Agency *</Label>
                  <Select value={trainingAgencyId} onValueChange={setTrainingAgencyId}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select training agency" /></SelectTrigger>
                    <SelectContent>
                      {trainingAgencies.map(a => (
                        <SelectItem key={a.id} value={a.id}>{a.agency || a.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Required Skill Category *</Label>
                  <Select value={trainingSkill} onValueChange={setTrainingSkill}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select skill category" /></SelectTrigger>
                    <SelectContent>
                      {TRAINING_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm">Remarks</Label>
                  <Textarea value={trainingRemarks} onChange={e => setTrainingRemarks(e.target.value)} placeholder="Add any remarks or special instructions..." className="mt-1" rows={3} />
                </div>
                <div>
                  <Label className="text-sm">Training Deadline</Label>
                  <Input type="date" value={trainingDeadline} onChange={e => setTrainingDeadline(e.target.value)} className="mt-1" />
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleAssignTraining} disabled={!trainingAgencyId || !trainingSkill}>
                  <GraduationCap className="h-4 w-4 mr-2" /> Assign Training
                </Button>
              </div>
            )}

            {app.status === 'training_completed' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">Assign Visa Agency:</p>
                {visaAgencies.map(a => (
                  <Button key={a.id} variant="outline" className="w-full justify-start" onClick={() => handleAssignVisa(a.id)}>
                    <FileCheck className="h-4 w-4 mr-2" /> {a.agency || a.name}
                  </Button>
                ))}
              </div>
            )}

            {app.status === 'visa_completed' && (
              <div className="space-y-2">
                <p className="text-sm text-gray-600 font-medium">Assign Ticketing Agency:</p>
                {ticketAgencies.map(a => (
                  <Button key={a.id} variant="outline" className="w-full justify-start" onClick={() => handleAssignTicket(a.id)}>
                    <Plane className="h-4 w-4 mr-2" /> {a.agency || a.name}
                  </Button>
                ))}
              </div>
            )}

            {app.status === 'ticket_completed' && (
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => handleStatusUpdate('completed')}>
                <CheckCircle2 className="h-4 w-4 mr-2" /> Mark as Completed
              </Button>
            )}

            {app.status === 'completed' && (
              <div className="bg-emerald-50 rounded-lg p-4 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-medium text-emerald-700">Application Completed</p>
                <p className="text-sm text-emerald-600">This candidate has been successfully placed.</p>
              </div>
            )}

            {app.status === 'rejected' && (
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <p className="font-medium text-red-700">Application Rejected</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AnalyticsTab({ apps, jobs }: { apps: Application[]; jobs: Job[] }) {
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
        <CardHeader><CardTitle className="text-base">Jobs by Country</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(countryStats).sort((a, b) => b[1] - a[1]).map(([country, count]) => (
              <div key={country} className="flex items-center justify-between">
                <span className="text-sm">{countryFlagsMap[country]} {country}</span>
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
        <CardHeader><CardTitle className="text-base">Jobs by Category</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(categoryStats).sort((a, b) => b[1] - a[1]).map(([cat, count]) => (
              <div key={cat} className="flex items-center justify-between">
                <span className="text-sm">{cat}</span>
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

function CheckCircle2({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
