'use client';

import { useAppStore, countryFlagsMap, STATUS_COLORS, STATUS_LABELS } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ArrowLeft, Clock, MapPin, Users, Award, Building2, Monitor, Wifi, Star, CheckCircle2, CreditCard, Calendar, User, BookOpen, Globe } from 'lucide-react';
import { useState } from 'react';

export default function TrainingDetailPage() {
  const { selectedTrainingId, getTrainingCourseById, currentUser, setShowAuthDialog, setAuthMode, setCurrentView,
          addTrainingEnrollment, addNotification, updateTrainingCourse, trainingEnrollments } = useAppStore();
  const [showEnrollConfirm, setShowEnrollConfirm] = useState(false);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackRating, setFeedbackRating] = useState(0);

  if (!selectedTrainingId) return null;
  const course = getTrainingCourseById(selectedTrainingId);
  if (!course) return null;

  const seatsLeft = course.seatCapacity - course.seatsFilled;
  const alreadyEnrolled = trainingEnrollments.some(e => e.candidateId === currentUser?.id && e.courseId === course.id);

  const handleEnrollClick = () => {
    if (!currentUser) {
      setShowAuthDialog(true);
      setAuthMode('register');
      return;
    }
    if (currentUser.role !== 'candidate') return;
    setShowEnrollConfirm(true);
  };

  const confirmEnrollment = () => {
    if (!currentUser) return;
    const enrollment = {
      id: 'te' + Date.now(),
      courseId: course.id,
      candidateId: currentUser.id,
      agencyId: course.agencyId,
      status: 'pending' as const,
      enrollmentType: 'self' as const,
      enrolledAt: new Date().toISOString(),
    };
    addTrainingEnrollment(enrollment);
    updateTrainingCourse(course.id, { seatsFilled: course.seatsFilled + 1 });
    addNotification({
      id: 'n' + Date.now(),
      userId: currentUser.id,
      title: 'Enrollment Confirmed',
      message: `You have been enrolled in "${course.title}". Your enrollment is pending approval.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    addNotification({
      id: 'na' + Date.now(),
      userId: course.agencyId,
      title: 'New Enrollment',
      message: `${currentUser.name} has enrolled in your course "${course.title}".`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setShowEnrollConfirm(false);
  };

  const modeIcon = course.mode === 'Online' ? Wifi : course.mode === 'Hybrid' ? Monitor : Building2;

  return (
    <div className="max-w-5xl mx-auto">
      <Button variant="ghost" className="mb-4" onClick={() => setCurrentView('training-listing')}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Training
      </Button>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-700 to-violet-800 rounded-2xl p-6 text-white">
            <div className="flex items-start gap-3 mb-3 flex-wrap">
              <Badge className="bg-white/20 text-white border-white/30">{course.category}</Badge>
              <ModeBadge mode={course.mode} light />
              {course.featured && <Badge className="bg-yellow-400 text-yellow-900">⭐ Featured</Badge>}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-3">{course.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-purple-100 text-sm">
              <span className="flex items-center gap-1"><Building2 className="h-4 w-4" /> {course.agencyName}</span>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {course.duration}</span>
              {course.destinationCountry && <span className="flex items-center gap-1"><Globe className="h-4 w-4" /> {countryFlagsMap[course.destinationCountry]} {course.destinationCountry}</span>}
            </div>
          </div>

          {/* Description */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2"><BookOpen className="h-5 w-5 text-purple-500" /> Course Description</h3>
              <p className="text-gray-600 leading-relaxed">{course.description}</p>
            </CardContent>
          </Card>

          {/* Skills Covered */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-3">Skills Covered</h3>
              <div className="flex flex-wrap gap-2">
                {course.skills.map((s: string) => (
                  <Badge key={s} variant="secondary" className="bg-purple-50 text-purple-700">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Training Schedule & Trainer */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4">Schedule & Trainer</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {course.schedule && (
                  <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-purple-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Schedule</p>
                      <p className="text-sm text-gray-600">{course.schedule}</p>
                    </div>
                  </div>
                )}
                {course.trainerInfo && (
                  <div className="flex items-start gap-3">
                    <User className="h-5 w-5 text-purple-500 mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Trainer</p>
                      <p className="text-sm text-gray-600">{course.trainerInfo}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Application Process */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-lg mb-4">Training Process</h3>
              <div className="space-y-3">
                {[
                  { step: 1, title: 'Enroll', desc: 'Submit your enrollment request' },
                  { step: 2, title: 'Approval', desc: 'Training agency reviews and approves your enrollment' },
                  { step: 3, title: 'Training', desc: 'Attend training sessions as per schedule' },
                  { step: 4, title: 'Completion', desc: 'Complete all course requirements' },
                  { step: 5, title: 'Certification', desc: 'Receive your verified certification' },
                ].map(s => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-sm shrink-0">{s.step}</div>
                    <div><p className="font-medium text-gray-900">{s.title}</p><p className="text-sm text-gray-500">{s.desc}</p></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card className="border-0 shadow-sm sticky top-20">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg">Course Details</h3>
              <Separator />
              <div className="space-y-3">
                <DetailRow icon={Clock} label="Duration" value={course.duration} />
                <DetailRow icon={modeIcon} label="Mode" value={course.mode} />
                <DetailRow icon={MapPin} label="Location" value={course.location} />
                <DetailRow icon={Users} label="Seats Left" value={`${seatsLeft} of ${course.seatCapacity}`} highlight={seatsLeft < 5} />
                <DetailRow icon={CreditCard} label="Fees" value={course.fees} highlight={course.feesAmount === 0} />
                {course.certification && <DetailRow icon={Award} label="Certification" value={course.certificationDetails || 'Yes'} />}
                <DetailRow icon={BookOpen} label="Eligibility" value={course.qualifications} />
                {course.destinationCountry && <DetailRow icon={Globe} label="Target Country" value={`${countryFlagsMap[course.destinationCountry]} ${course.destinationCountry}`} />}
              </div>

              {/* Seat Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Seats Filled</span>
                  <span>{course.seatsFilled}/{course.seatCapacity}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full ${seatsLeft < 5 ? 'bg-red-400' : 'bg-purple-500'}`}
                    style={{ width: `${(course.seatsFilled / course.seatCapacity) * 100}%` }}></div>
                </div>
              </div>

              <Separator />

              {/* Enroll Button */}
              {alreadyEnrolled ? (
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <CheckCircle2 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="font-medium text-purple-700">Already Enrolled</p>
                  <p className="text-sm text-purple-600">Check your dashboard for status updates</p>
                </div>
              ) : seatsLeft <= 0 ? (
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <p className="font-medium text-red-700">No Seats Available</p>
                </div>
              ) : (
                <Button className="w-full bg-purple-600 hover:bg-purple-700 h-12 text-lg" onClick={handleEnrollClick}>
                  Enroll Now
                </Button>
              )}

              {!currentUser && (
                <p className="text-xs text-center text-gray-400">You need to register or login before enrolling</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Enroll Confirmation Dialog */}
      <Dialog open={showEnrollConfirm} onOpenChange={setShowEnrollConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Enrollment</DialogTitle>
            <DialogDescription>You are about to enroll in the following training program.</DialogDescription>
          </DialogHeader>
          <div className="bg-purple-50 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-purple-900">{course.title}</h4>
            <p className="text-sm text-purple-700 mt-1">{course.agencyName} • {course.duration} • {course.mode}</p>
            <p className="text-sm text-purple-600 mt-1">Fees: <span className="font-semibold">{course.fees}</span></p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowEnrollConfirm(false)}>Cancel</Button>
            <Button className="flex-1 bg-purple-600 hover:bg-purple-700" onClick={confirmEnrollment}>Confirm Enrollment</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value, highlight }: { icon: any; label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-sm font-medium ${highlight ? 'text-emerald-600' : 'text-gray-900'}`}>{value}</p>
      </div>
    </div>
  );
}

function ModeBadge({ mode, light }: { mode: string; light?: boolean }) {
  const config: Record<string, { bg: string; text: string; icon: any }> = {
    Online: { bg: light ? 'bg-blue-500/20' : 'bg-blue-50', text: light ? 'text-blue-100' : 'text-blue-700', icon: Wifi },
    Offline: { bg: light ? 'bg-orange-500/20' : 'bg-orange-50', text: light ? 'text-orange-100' : 'text-orange-700', icon: Building2 },
    Hybrid: { bg: light ? 'bg-teal-500/20' : 'bg-teal-50', text: light ? 'text-teal-100' : 'text-teal-700', icon: Monitor },
  };
  const c = config[mode] || config.Offline;
  const Icon = c.icon;
  return <Badge variant="secondary" className={`${c.bg} ${c.text} text-xs`}><Icon className="h-3 w-3 mr-1" /> {mode}</Badge>;
}
