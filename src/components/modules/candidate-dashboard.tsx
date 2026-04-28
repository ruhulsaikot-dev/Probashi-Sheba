'use client';

import { useAppStore, countryFlagsMap, STATUS_COLORS, STATUS_LABELS } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Briefcase, FileCheck, Clock, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

export default function CandidateDashboard() {
  const { currentUser, getApplicationsByCandidate, setCurrentView, setSelectedJobId, getJobById } = useAppStore();
  if (!currentUser) return null;

  const applications = getApplicationsByCandidate(currentUser.id);

  const stats = [
    { label: 'Total Applications', value: applications.length, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'In Progress', value: applications.filter(a => !['completed', 'rejected'].includes(a.status)).length, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Completed', value: applications.filter(a => a.status === 'completed').length, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Action Required', value: applications.filter(a => ['training_required', 'applied'].includes(a.status)).length, icon: AlertCircle, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">Welcome back, {currentUser.name}!</h2>
        <p className="text-emerald-100">Track your applications and manage your overseas employment journey.</p>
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

      {/* Applications */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-semibold">My Applications</CardTitle>
          <Button variant="ghost" size="sm" className="text-emerald-600"
            onClick={() => setCurrentView('landing')}>
            Browse More Jobs <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <div className="text-center py-8">
              <Briefcase className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No applications yet. Start browsing jobs!</p>
              <Button className="mt-3 bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('landing')}>
                Browse Jobs
              </Button>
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
                          <span>{countryFlagsMap[job.country]} {job.country}</span>
                          <span>•</span>
                          <span>{job.category}</span>
                        </div>
                      </div>
                      <Badge className={`${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'}`}>
                        {STATUS_LABELS[app.status] || app.status}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Application Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>

                    {/* Workflow Steps Mini */}
                    <div className="flex items-center gap-1 mt-3 flex-wrap">
                      <WorkflowStep label="Applied" done={true} active={app.status === 'applied'} />
                      <WorkflowStep label="Screening" done={currentStepIdx >= 1} active={app.status === 'screening'} />
                      {app.trainingRequired && (
                        <>
                          <WorkflowStep label="Training" done={['training_completed', 'visa_assigned', 'visa_completed', 'ticket_assigned', 'ticket_completed', 'completed'].includes(app.status)} active={['training_required', 'training_assigned'].includes(app.status)} />
                        </>
                      )}
                      <WorkflowStep label="Visa" done={['visa_completed', 'ticket_assigned', 'ticket_completed', 'completed'].includes(app.status)} active={app.status === 'visa_assigned'} />
                      <WorkflowStep label="Ticket" done={['ticket_completed', 'completed'].includes(app.status)} active={app.status === 'ticket_assigned'} />
                      <WorkflowStep label="Complete" done={app.status === 'completed'} active={false} />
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

function WorkflowStep({ label, done, active }: { label: string; done: boolean; active: boolean }) {
  return (
    <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
      done ? 'bg-emerald-100 text-emerald-700' :
      active ? 'bg-yellow-100 text-yellow-700 ring-2 ring-yellow-300' :
      'bg-gray-100 text-gray-400'
    }`}>
      {done ? <CheckCircle2 className="h-3 w-3" /> : <div className="h-3 w-3 rounded-full border border-current" />}
      <span>{label}</span>
    </div>
  );
}
