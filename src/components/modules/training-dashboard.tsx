'use client';

import { useState } from 'react';
import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GraduationCap, Users, CheckCircle, Clock, Award, BookOpen } from 'lucide-react';
import type { Application } from '@/lib/types';

export default function TrainingDashboard() {
  const { currentUser, getApplicationsByTrainingAgency, updateApplication, addNotification, trainingProviders } = useAppStore();
  if (!currentUser) return null;

  const myApps = getApplicationsByTrainingAgency(currentUser.id);
  const enrolled = myApps.filter(a => a.trainingStatus === 'enrolled' || a.trainingStatus === 'in_progress').length;
  const completed = myApps.filter(a => a.trainingStatus === 'completed' || a.trainingStatus === 'certified').length;
  const pending = myApps.filter(a => a.trainingStatus === 'pending').length;

  const stats = [
    { label: 'Assigned Trainees', value: myApps.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'In Training', value: enrolled, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Completed', value: completed, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending', value: pending, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-violet-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">{currentUser.agency || currentUser.name}</h2>
        <p className="text-purple-100">Manage training programs and candidate certifications.</p>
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

      {/* Training Provider Directory */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-lg">Training Provider Directory</CardTitle></CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {trainingProviders.map(tp => (
              <div key={tp.id} className="border rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold">{tp.name}</h4>
                    <Badge variant="secondary" className={tp.type === 'govt' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}>
                      {tp.type === 'govt' ? 'Government' : 'Private'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <span className="text-yellow-500">★</span>
                    <span className="font-medium">{tp.rating}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500">{tp.address}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {tp.categories?.map(c => (
                    <Badge key={c} variant="outline" className="text-xs">{c}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Assigned Trainees */}
      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-lg">Assigned Trainees</CardTitle></CardHeader>
        <CardContent>
          {myApps.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <GraduationCap className="h-10 w-10 text-gray-300 mx-auto mb-3" />
              <p>No trainees assigned yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myApps.map(app => (
                <TraineeCard key={app.id} app={app} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TraineeCard({ app }: { app: Application }) {
  const { updateApplication, addNotification } = useAppStore();
  const candidate = app.candidate;
  const job = app.job;

  const updateTrainingStatus = (newStatus: string) => {
    const extraUpdates: any = { trainingStatus: newStatus, updatedAt: new Date().toISOString() };
    if (newStatus === 'completed') {
      extraUpdates.status = 'training_completed';
    }
    if (newStatus === 'certified') {
      extraUpdates.status = 'training_completed';
    }
    updateApplication(app.id, extraUpdates);
    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: 'Training Update',
      message: `Your training status has been updated to: ${newStatus}`,
      type: newStatus === 'certified' ? 'success' : 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="border rounded-xl p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-semibold text-sm shrink-0">
            {candidate?.name?.charAt(0) || '?'}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{candidate?.name}</h4>
            <p className="text-sm text-gray-500">{job?.title} • {countryFlagsMap[job?.country || '']} {job?.country}</p>
            <p className="text-xs text-gray-400">Skills: {candidate?.skills?.join(', ')}</p>
          </div>
        </div>
        <Badge className={STATUS_COLORS[app.trainingStatus]}>
          {STATUS_LABELS[app.trainingStatus]}
        </Badge>
      </div>
      <div className="flex gap-2 flex-wrap">
        {app.trainingStatus === 'pending' && (
          <Button size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={() => updateTrainingStatus('enrolled')}>
            Enroll
          </Button>
        )}
        {app.trainingStatus === 'enrolled' && (
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => updateTrainingStatus('in_progress')}>
            Start Training
          </Button>
        )}
        {app.trainingStatus === 'in_progress' && (
          <>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => updateTrainingStatus('completed')}>
              Mark Complete
            </Button>
          </>
        )}
        {app.trainingStatus === 'completed' && (
          <Button size="sm" className="bg-amber-600 hover:bg-amber-700" onClick={() => updateTrainingStatus('certified')}>
            <Award className="h-3 w-3 mr-1" /> Issue Certificate
          </Button>
        )}
        {app.trainingStatus === 'certified' && (
          <div className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
            <CheckCircle className="h-4 w-4" /> Certified
          </div>
        )}
      </div>
    </div>
  );
}
