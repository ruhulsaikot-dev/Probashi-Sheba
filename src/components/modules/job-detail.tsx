'use client';

import { useAppStore, countryFlagsMap, STATUS_COLORS, STATUS_LABELS } from '@/lib/store';
import { useI18n, translateText } from '@/lib/i18n';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Briefcase, Users, ArrowLeft, Clock, CreditCard, CheckCircle2, AlertTriangle, GraduationCap } from 'lucide-react';

export default function JobDetail() {
  const { selectedJobId, getJobById, currentUser, addApplication, addNotification, setShowAuthDialog, setAuthMode, setCurrentView, applications } = useAppStore();
  const { t } = useI18n();

  if (!selectedJobId) return null;
  const job = getJobById(selectedJobId);
  if (!job) return null;

  const hasApplied = applications.some(a => a.candidateId === currentUser?.id && a.jobId === job.id);
  const filledPercent = Math.round((job.filledCount / job.requiredCount) * 100);

  const handleApply = () => {
    if (!currentUser) {
      setShowAuthDialog(true);
      setAuthMode('register');
      return;
    }
    if (currentUser.role !== 'candidate') return;

    const newApp = {
      id: 'a' + Date.now(),
      candidateId: currentUser.id,
      jobId: job.id,
      status: 'applied' as const,
      trainingRequired: false,
      trainingStatus: 'pending' as const,
      visaStatus: 'pending' as const,
      ticketStatus: 'pending' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addApplication(newApp);
    addNotification({
      id: 'n' + Date.now(),
      userId: job.postedBy,
      title: t('job.new_application'),
      message: `${currentUser.name} ${t('job.has_applied_for')} ${job.title}`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Button variant="ghost" className="mb-4" onClick={() => setCurrentView(currentUser ? (currentUser.role === 'candidate' ? 'candidate-dashboard' : 'landing') : 'landing')}>
        <ArrowLeft className="h-4 w-4 mr-2" /> {t('common.back')}
      </Button>

      <div className="space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
          <div className="flex items-start gap-3 mb-3">
            <Badge className="bg-white/20 text-white border-white/30">{translateText(job.category, t)}</Badge>
            <Badge className={`${job.status === 'active' ? 'bg-yellow-400 text-yellow-900' : 'bg-white/20 text-white'}`}>
              {translateText(job.status, t)}
            </Badge>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{job.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-emerald-100 text-sm">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {countryFlagsMap[job.country]} {translateText(job.country, t)}</span>
            {job.salary && <span className="flex items-center gap-1"><CreditCard className="h-4 w-4" /> {job.salary}</span>}
            <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {t('landing.posted')} {new Date(job.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">{t('job.description')}</h3>
                <p className="text-gray-600 leading-relaxed">{job.description}</p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-3">{t('job.skills')}</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map(s => (
                    <Badge key={s} variant="secondary" className="bg-emerald-50 text-emerald-700">{s}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {job.qualifications && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-3">{t('job.qualification')}</h3>
                  <p className="text-gray-600">{job.qualifications}</p>
                </CardContent>
              </Card>
            )}

            {/* Workflow Preview */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">{t('job.process_title')}</h3>
                <div className="space-y-3">
                  {[
                    { step: 1, title: t('job.apply'), desc: t('job.process.apply_desc'), icon: Briefcase },
                    { step: 2, title: t('job.process.screening'), desc: t('job.process.screening_desc'), icon: Users },
                    { step: 3, title: t('job.process.training'), desc: t('job.process.training_desc'), icon: GraduationCap },
                    { step: 4, title: t('job.process.visa'), desc: t('job.process.visa_desc'), icon: CreditCard },
                    { step: 5, title: t('job.process.ticket'), desc: t('job.process.ticket_desc'), icon: CheckCircle2 },
                  ].map(s => (
                    <div key={s.step} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm shrink-0">
                        {s.step}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{s.title}</p>
                        <p className="text-sm text-gray-500">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">{t('job.position_details', 'Position Details')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('job.positions')}</span>
                    <span className="font-medium">{job.filledCount}/{job.requiredCount}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-3">
                    <div className="bg-emerald-500 h-3 rounded-full" style={{ width: `${filledPercent}%` }}></div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('job.category_label')}</span>
                    <span className="font-medium">{translateText(job.category, t)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('job.location')}</span>
                    <span className="font-medium">{countryFlagsMap[job.country]} {translateText(job.country, t)}</span>
                  </div>
                  {job.salary && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{t('job.salary')}</span>
                      <span className="font-medium text-emerald-600">{job.salary}</span>
                    </div>
                  )}
                  {job.ageMin && job.ageMax && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">{t('job.age_range')}</span>
                      <span className="font-medium">{job.ageMin}-{job.ageMax} {t('job.years')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('job.posted_by')}</span>
                    <span className="font-medium">{job.postedByName}</span>
                  </div>
                </div>

                <div className="mt-6">
                  {hasApplied ? (
                    <div className="bg-emerald-50 rounded-lg p-4 text-center">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                      <p className="font-medium text-emerald-700">{t('job.applied')}</p>
                      <p className="text-sm text-emerald-600">{t('common.processing')}</p>
                    </div>
                  ) : job.filledCount >= job.requiredCount ? (
                    <div className="bg-yellow-50 rounded-lg p-4 text-center">
                      <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                      <p className="font-medium text-yellow-700">{t('landing.filled')}</p>
                    </div>
                  ) : (
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 h-12 text-lg" onClick={handleApply}>
                      {t('landing.apply_now')}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {currentUser?.role === 'candidate' && (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">{t('job.profile_match')}</h3>
                  <div className="text-3xl font-bold text-emerald-600 mb-1">
                    {Math.round(job.skills.filter(s => currentUser.skills?.includes(s)).length / job.skills.length * 100)}%
                  </div>
                  <p className="text-sm text-gray-500">{t('job.skills_match')}</p>
                  <div className="mt-3 space-y-1">
                    {job.skills.map(s => (
                      <div key={s} className="flex items-center gap-2 text-sm">
                        <span className={currentUser.skills?.includes(s) ? 'text-emerald-600' : 'text-gray-400'}>
                          {currentUser.skills?.includes(s) ? '✓' : '○'}
                        </span>
                        <span className={currentUser.skills?.includes(s) ? 'font-medium' : 'text-gray-400'}>{s}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
