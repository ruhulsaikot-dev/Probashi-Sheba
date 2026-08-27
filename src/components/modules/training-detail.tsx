'use client';

import { useState, useMemo } from 'react';
import { useAppStore, countryFlagsMap } from '@/lib/store';
import type { CourseModule, CourseLesson, CourseAssessment } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  ArrowLeft, Clock, MapPin, Users, Award, Building2, Monitor, Wifi, Star, CheckCircle2,
  CreditCard, Calendar, User, BookOpen, Globe, Play, FileText, ClipboardList, ChevronDown,
  ChevronRight, Download, Trophy, AlertCircle
} from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useI18n, translateText } from '@/lib/i18n';

export default function TrainingDetailPage() {
  const { selectedTrainingId, getTrainingCourseById, currentUser, setShowAuthDialog, setAuthMode, setCurrentView,
          addTrainingEnrollment, addNotification, updateTrainingCourse, trainingEnrollments, updateTrainingEnrollment } = useAppStore();
  const { t } = useI18n();
  const [showEnrollConfirm, setShowEnrollConfirm] = useState(false);
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [activeLesson, setActiveLesson] = useState<{ moduleId: string; lessonId: string } | null>(null);
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<{ score: number; passed: boolean } | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [certificateId, setCertificateId] = useState('');
  const [certificateDate, setCertificateDate] = useState('');

  if (!selectedTrainingId) return null;
  const course = getTrainingCourseById(selectedTrainingId);
  if (!course) return null;

  const seatsLeft = course.seatCapacity - course.seatsFilled;
  const enrollment = trainingEnrollments.find(e => e.candidateId === currentUser?.id && e.courseId === course.id);
  const alreadyEnrolled = !!enrollment;
  const isEnrolledActive = alreadyEnrolled && ['approved', 'ongoing'].includes(enrollment.status);
  const allModulesComplete = enrollment && course.curriculum.every(m => enrollment.completedModules.includes(m.id));
  const hasAssessment = !!course.assessment;

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => prev.includes(moduleId) ? prev.filter(id => id !== moduleId) : [...prev, moduleId]);
  };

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
      progress: 0,
      completedLessons: [],
      completedModules: [],
    };
    addTrainingEnrollment(enrollment);
    updateTrainingCourse(course.id, { seatsFilled: course.seatsFilled + 1 });
    addNotification({
      id: 'n' + Date.now(),
      userId: currentUser.id,
      title: t('training.enrollment_confirmed', 'Enrollment Confirmed'),
      message: t('training.enrollment_confirmed_msg', `You have been enrolled in "${course.title}". Your enrollment is pending approval.`),
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    addNotification({
      id: 'na' + Date.now(),
      userId: course.agencyId,
      title: t('training.new_enrollment', 'New Enrollment'),
      message: `${currentUser.name} ${t('training.has_enrolled_in', 'has enrolled in your course')} "${course.title}".`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setShowEnrollConfirm(false);
  };

  const markLessonComplete = (lessonId: string, moduleId: string) => {
    if (!enrollment) return;
    const newCompletedLessons = [...new Set([...enrollment.completedLessons, lessonId])];
    // Check if all lessons in the module are complete
    const moduleData = course.curriculum.find(m => m.id === moduleId);
    const moduleLessons = moduleData?.lessons.map(l => l.id) || [];
    const moduleComplete = moduleLessons.every(id => newCompletedLessons.includes(id));
    const newCompletedModules = moduleComplete ? [...new Set([...enrollment.completedModules, moduleId])] : enrollment.completedModules;
    // Calculate progress
    const totalLessons = course.curriculum.reduce((acc, m) => acc + m.lessons.length, 0);
    const progress = totalLessons > 0 ? Math.round((newCompletedLessons.length / totalLessons) * 100) : 0;
    const updates: any = { completedLessons: newCompletedLessons, completedModules: newCompletedModules, progress };
    if (progress === 100 && enrollment.status === 'ongoing') {
      // Don't auto-complete; let them take assessment first if available
    }
    updateTrainingEnrollment(enrollment.id, updates);
  };

  const submitAssessment = () => {
    if (!enrollment || !course.assessment) return;
    const questions = course.assessment.questions;
    let totalScore = 0;
    questions.forEach(q => {
      if (assessmentAnswers[q.id] === q.correctAnswer) {
        totalScore += q.marks;
      }
    });
    const scorePercent = Math.round((totalScore / course.assessment.totalMarks) * 100);
    const passed = scorePercent >= course.assessment.passMark;
    setAssessmentResult({ score: scorePercent, passed });

    updateTrainingEnrollment(enrollment.id, {
      assessmentScore: scorePercent,
      assessmentAttemptedAt: new Date().toISOString(),
      progress: 100,
      status: passed ? 'completed' : enrollment.status,
    });

    if (passed) {
      addNotification({
        id: 'n' + Date.now(),
        userId: currentUser!.id,
        title: t('training.assessment_passed', 'Assessment Passed!'),
        message: t('training.assessment_passed_msg', `Congratulations! You passed the assessment for "${course.title}" with ${scorePercent}%.`),
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  };

  const generateCertificate = () => {
    if (!enrollment) return;
    const now = new Date();
    setCertificateId(`CERT-${course.id.replace('tc', '')}-${enrollment.id.replace('te', '') || '000'}-${now.getFullYear()}`);
    setCertificateDate(now.toLocaleDateString());
    updateTrainingEnrollment(enrollment.id, {
      status: 'certified',
      certificateUrl: '#',
      certificateGeneratedAt: now.toISOString(),
    });
    addNotification({
      id: 'n' + Date.now(),
      userId: currentUser!.id,
      title: t('training.certificate_generated', 'Certificate Generated'),
      message: t('training.certificate_generated_msg', `Your certificate for "${course.title}" has been generated!`),
      type: 'success',
      read: false,
      createdAt: now.toISOString(),
    });
    setShowCertificate(true);
  };

  const modeIcon = course.mode === 'Online' ? Wifi : course.mode === 'Hybrid' ? Monitor : Building2;

  const levelColor = { Beginner: 'bg-green-100 text-green-700', Intermediate: 'bg-yellow-100 text-yellow-700', Advanced: 'bg-red-100 text-red-700' };
  const levelClass = levelColor[course.level] || 'bg-gray-100 text-gray-700';

  return (
    <div className="max-w-6xl mx-auto">
      <Button variant="ghost" className="mb-4" onClick={() => setCurrentView('training-listing')}>
        <ArrowLeft className="h-4 w-4 mr-2" /> {t('training.back_to_training', 'Back to Training')}
      </Button>

      {/* ===== A. Header Section ===== */}
      <div className="bg-gradient-to-r from-purple-700 to-violet-800 rounded-2xl p-6 md:p-8 text-white mb-6">
        <div className="flex items-start gap-3 mb-3 flex-wrap">
          <Badge className="bg-white/20 text-white border-white/30">{translateText(course.category, t)}</Badge>
          <ModeBadge mode={course.mode} light />
          <Badge className={levelClass}>{translateText(course.level, t)}</Badge>
          {course.featured && <Badge className="bg-yellow-400 text-yellow-900">{t('training.featured_badge', '⭐ Featured')}</Badge>}
        </div>
        <h1 className="text-2xl md:text-3xl font-bold mb-3">{course.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-purple-100 text-sm mb-4">
          <span className="flex items-center gap-1"><Building2 className="h-4 w-4" /> {course.agencyName}</span>
          <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {course.duration}</span>
          {course.destinationCountry && <span className="flex items-center gap-1"><Globe className="h-4 w-4" /> {countryFlagsMap[course.destinationCountry]} {course.destinationCountry}</span>}
          {course.rating && (
            <span className="flex items-center gap-1">
              {[1,2,3,4,5].map(i => (
                <Star key={i} className={`h-4 w-4 ${i <= Math.round(course.rating!) ? 'text-yellow-300 fill-yellow-300' : 'text-white/30'}`} />
              ))}
              <span className="ml-1 font-medium">{course.rating}</span>
              <span className="text-purple-200">({course.ratingCount})</span>
            </span>
          )}
        </div>
        {isEnrolledActive ? (
          <Button className="bg-white text-purple-800 hover:bg-purple-50 font-semibold" onClick={() => setActiveLesson(null)}>
            {t('training.continue_learning', 'Continue Learning')} ({enrollment.progress}% {t('training.complete', 'Complete')})
          </Button>
        ) : alreadyEnrolled ? (
          <div className="bg-white/20 rounded-lg px-4 py-2 inline-block">
            <CheckCircle2 className="h-5 w-5 inline mr-2" />
            <span className="font-medium">{t('training.enrolled_status', 'Enrolled - Status')}: {translateText(enrollment.status, t)}</span>
          </div>
        ) : (
          <Button className="bg-white text-purple-800 hover:bg-purple-50 font-semibold text-lg px-8 h-12" onClick={handleEnrollClick}>
            {t('training.enroll_now', 'Enroll Now')}
          </Button>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* ===== B & C: Main Content ===== */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Lesson View */}
          {activeLesson && isEnrolledActive && (() => {
            const modData = course.curriculum.find(m => m.id === activeLesson.moduleId);
            const lesson = modData?.lessons.find(l => l.id === activeLesson.lessonId);
            if (!lesson || !modData) return null;
            const isCompleted = enrollment.completedLessons.includes(lesson.id);
            return (
              <Card className="border-0 shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Button variant="ghost" size="sm" onClick={() => setActiveLesson(null)}>
                      <ArrowLeft className="h-4 w-4 mr-1" /> {t('training.back_to_curriculum', 'Back to Curriculum')}
                    </Button>
                    <Badge variant="outline" className="text-xs">{modData.title}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-4">
                    {lesson.type === 'video' && <Play className="h-5 w-5 text-purple-500" />}
                    {lesson.type === 'pdf' && <FileText className="h-5 w-5 text-orange-500" />}
                    {lesson.type === 'assignment' && <ClipboardList className="h-5 w-5 text-emerald-500" />}
                    <h3 className="text-lg font-semibold">{lesson.title}</h3>
                  </div>
                  {/* Lesson Content */}
                  <div className="mb-6">
                    {lesson.type === 'video' && (
                      <div className="bg-gray-900 rounded-xl aspect-video flex items-center justify-center">
                        <div className="text-center text-white">
                          <Play className="h-16 w-16 mx-auto mb-3 text-white/60" />
                          <p className="text-white/80">{t('training.video', 'Video')}: {lesson.title}</p>
                          <p className="text-white/50 text-sm mt-1">{t('training.duration', 'Duration')}: {lesson.duration}</p>
                          {lesson.url && <p className="text-purple-400 text-xs mt-2">URL: {lesson.url}</p>}
                        </div>
                      </div>
                    )}
                    {lesson.type === 'pdf' && (
                      <div className="bg-orange-50 border border-orange-200 rounded-xl p-8 text-center">
                        <FileText className="h-12 w-12 text-orange-400 mx-auto mb-3" />
                        <h4 className="font-semibold text-orange-800">{lesson.title}</h4>
                        <p className="text-orange-600 text-sm mt-1">{t('training.pdf_material', 'PDF Material')} • {lesson.duration}</p>
                        <Button variant="outline" className="mt-3 border-orange-300 text-orange-700 hover:bg-orange-100">
                          <Download className="h-4 w-4 mr-2" /> {t('training.download_pdf', 'Download PDF')}
                        </Button>
                      </div>
                    )}
                    {lesson.type === 'assignment' && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-8">
                        <ClipboardList className="h-12 w-12 text-emerald-400 mx-auto mb-3" />
                        <h4 className="font-semibold text-emerald-800 text-center">{lesson.title}</h4>
                        <p className="text-emerald-600 text-sm mt-2 text-center">{t('training.assignment', 'Assignment')} • {t('training.estimated', 'Estimated')}: {lesson.duration}</p>
                        <div className="mt-4 bg-white rounded-lg p-4">
                          <p className="text-sm text-gray-600">{t('training.assignment_instruction', 'Complete the assignment for this lesson. Take your time and ensure quality work.')}</p>
                        </div>
                        <Button className="mt-4 bg-emerald-600 hover:bg-emerald-700 w-full">{t('training.submit_assignment', 'Submit Assignment')}</Button>
                      </div>
                    )}
                  </div>
                  {!isCompleted && (
                    <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={() => markLessonComplete(lesson.id, modData.id)}>
                      <CheckCircle2 className="h-4 w-4 mr-2" /> {t('training.mark_as_complete', 'Mark as Complete')}
                    </Button>
                  )}
                  {isCompleted && (
                    <div className="bg-emerald-50 rounded-lg p-4 text-center">
                      <CheckCircle2 className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
                      <p className="font-medium text-emerald-700">{t('training.lesson_completed', 'Lesson Completed')}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })()}

          {/* ===== D. Assessment Section ===== */}
          {showAssessment && isEnrolledActive && course.assessment && !assessmentResult && (
            <Card className="border-0 shadow-md border-t-4 border-t-amber-400">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  <h3 className="text-lg font-semibold">{course.assessment.title}</h3>
                </div>
                <p className="text-sm text-gray-500 mb-1">{course.assessment.description}</p>
                <p className="text-xs text-gray-400 mb-4">{t('training.pass_mark', 'Pass Mark')}: {course.assessment.passMark}% • {t('training.duration', 'Duration')}: {course.assessment.duration} • {t('training.total', 'Total')}: {course.assessment.totalMarks} {t('training.marks', 'marks')}</p>
                <Separator className="mb-4" />
                <div className="space-y-6">
                  {course.assessment.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-3">
                      <p className="font-medium"><span className="text-purple-600">Q{idx + 1}.</span> {q.question} <span className="text-xs text-gray-400">({q.marks} {t('training.marks', 'marks')})</span></p>
                      <RadioGroup value={assessmentAnswers[q.id]?.toString()} onValueChange={(v) => setAssessmentAnswers(prev => ({ ...prev, [q.id]: parseInt(v) }))}>
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                            <RadioGroupItem value={oi.toString()} id={`${q.id}-${oi}`} />
                            <Label htmlFor={`${q.id}-${oi}`} className="cursor-pointer text-sm">{opt}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  ))}
                </div>
                <Button className="w-full mt-6 bg-amber-600 hover:bg-amber-700"
                  onClick={submitAssessment}
                  disabled={Object.keys(assessmentAnswers).length < course.assessment.questions.length}>
                  {t('training.submit_assessment', 'Submit Assessment')} ({Object.keys(assessmentAnswers).length}/{course.assessment.questions.length} {t('training.answered', 'answered')})
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Assessment Result */}
          {assessmentResult && (
            <Card className={`border-0 shadow-md border-t-4 ${assessmentResult.passed ? 'border-t-emerald-400' : 'border-t-red-400'}`}>
              <CardContent className="p-6 text-center">
                {assessmentResult.passed ? (
                  <>
                    <Trophy className="h-16 w-16 text-emerald-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-emerald-700 mb-2">{t('training.congratulations_passed', 'Congratulations! You Passed!')}</h3>
                    <p className="text-lg text-gray-600">{t('training.your_score', 'Your Score')}: <span className="font-bold text-emerald-600">{assessmentResult.score}%</span></p>
                    <p className="text-sm text-gray-500 mt-2">{t('training.all_modules_passed', 'You have successfully completed all modules and passed the assessment.')}</p>
                    {enrollment?.status !== 'certified' && (
                      <Button className="mt-4 bg-purple-600 hover:bg-purple-700" onClick={generateCertificate}>
                        <Award className="h-4 w-4 mr-2" /> {t('training.generate_certificate', 'Generate Certificate')}
                      </Button>
                    )}
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-16 w-16 text-red-400 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-red-600 mb-2">{t('training.did_not_pass', 'You did not pass')}</h3>
                    <p className="text-lg text-gray-600">{t('training.your_score', 'Your Score')}: <span className="font-bold text-red-600">{assessmentResult.score}%</span></p>
                    <p className="text-sm text-gray-500 mt-2">{t('training.pass_mark', 'Pass mark')}: {course.assessment?.passMark}%. {t('training.try_again', 'Try again after reviewing the materials.')}</p>
                    <Button variant="outline" className="mt-4" onClick={() => { setAssessmentResult(null); setAssessmentAnswers({}); setShowAssessment(false); }}>
                      {t('training.back_to_curriculum', 'Back to Curriculum')}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* ===== C. Curriculum Section ===== */}
          {!activeLesson && !showAssessment && (
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><BookOpen className="h-5 w-5 text-purple-500" /> {t('training.curriculum', 'Curriculum')}</h3>
                <div className="space-y-2">
                  {course.curriculum.map((module, mi) => {
                    const isExpanded = expandedModules.includes(module.id);
                    const completedInModule = enrollment?.completedLessons.filter(lid => module.lessons.some(l => l.id === lid)).length || 0;
                    const moduleComplete = enrollment?.completedModules.includes(module.id) || false;
                    const moduleProgress = module.lessons.length > 0 ? Math.round((completedInModule / module.lessons.length) * 100) : 0;

                    return (
                      <div key={module.id} className="border rounded-xl overflow-hidden">
                        <button
                          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left"
                          onClick={() => toggleModule(module.id)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${moduleComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'}`}>
                              {moduleComplete ? <CheckCircle2 className="h-4 w-4" /> : mi + 1}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{module.title}</p>
                              <p className="text-xs text-gray-500">{module.lessons.length} {t('training.lessons', 'lessons')} • {module.duration || ''}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {isEnrolledActive && (
                              <span className="text-xs text-gray-400">{moduleProgress}%</span>
                            )}
                            {isExpanded ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
                          </div>
                        </button>
                        {isExpanded && (
                          <div className="border-t bg-gray-50/50">
                            {isEnrolledActive && (
                              <div className="px-4 py-2">
                                <Progress value={moduleProgress} className="h-1.5" />
                              </div>
                            )}
                            <div className="divide-y">
                              {module.lessons.map(lesson => {
                                const lessonComplete = enrollment?.completedLessons.includes(lesson.id) || false;
                                return (
                                  <div key={lesson.id}
                                    className={`flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white transition-colors ${isEnrolledActive ? '' : 'pointer-events-none'}`}
                                    onClick={() => isEnrolledActive && setActiveLesson({ moduleId: module.id, lessonId: lesson.id })}
                                  >
                                    <div className="flex items-center gap-3">
                                      {lesson.type === 'video' && <Play className="h-4 w-4 text-purple-500" />}
                                      {lesson.type === 'pdf' && <FileText className="h-4 w-4 text-orange-500" />}
                                      {lesson.type === 'assignment' && <ClipboardList className="h-4 w-4 text-emerald-500" />}
                                      <span className={`text-sm ${lessonComplete ? 'text-emerald-700 line-through' : 'text-gray-700'}`}>{lesson.title}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs text-gray-400">{lesson.duration}</span>
                                      {lessonComplete && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Assessment Button */}
                {isEnrolledActive && allModulesComplete && hasAssessment && !assessmentResult && (
                  <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200 text-center">
                    <Trophy className="h-8 w-8 text-amber-500 mx-auto mb-2" />
                    <h4 className="font-semibold text-amber-800">{t('training.ready_for_assessment', 'Ready for Assessment!')}</h4>
                    <p className="text-sm text-amber-600 mb-3">{t('training.all_modules_complete_desc', 'You have completed all modules. Take the assessment to earn your certification.')}</p>
                    <Button className="bg-amber-600 hover:bg-amber-700" onClick={() => setShowAssessment(true)}>
                      {t('training.start_assessment', 'Start Assessment')}
                    </Button>
                  </div>
                )}

                {/* Certificate Download for certified */}
                {enrollment?.status === 'certified' && (
                  <div className="mt-6 p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                    <Award className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                    <h4 className="font-semibold text-emerald-800">{t('training.certified', 'Certified!')}</h4>
                    <p className="text-sm text-emerald-600 mb-3">{t('training.certification_earned', 'You have earned your certification for this course.')}</p>
                    <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => {
                      if (!certificateId) {
                        setCertificateId(`CERT-${course.id.replace('tc', '')}-${enrollment?.id.replace('te', '') || '000'}-${new Date().getFullYear()}`);
                        setCertificateDate(enrollment?.certificateGeneratedAt ? new Date(enrollment.certificateGeneratedAt).toLocaleDateString() : new Date().toLocaleDateString());
                      }
                      setShowCertificate(true);
                    }}>
                      <Download className="h-4 w-4 mr-2" /> {t('training.view_certificate', 'View Certificate')}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Description */}
          {!activeLesson && !showAssessment && (
            <>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2"><BookOpen className="h-5 w-5 text-purple-500" /> {t('training.course_description', 'Course Description')}</h3>
                  <p className="text-gray-600 leading-relaxed">{course.description}</p>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-3">{t('training.skills_you_will_learn', 'Skills You Will Learn')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {course.skills.map((s: string) => (
                      <Badge key={s} variant="secondary" className="bg-purple-50 text-purple-700">{s}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-lg mb-4">{t('training.schedule_and_trainer', 'Schedule & Trainer')}</h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {course.schedule && (
                      <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-purple-500 mt-0.5" />
                        <div><p className="font-medium text-sm">{t('training.schedule', 'Schedule')}</p><p className="text-sm text-gray-600">{course.schedule}</p></div>
                      </div>
                    )}
                    {course.trainerInfo && (
                      <div className="flex items-start gap-3">
                        <User className="h-5 w-5 text-purple-500 mt-0.5" />
                        <div><p className="font-medium text-sm">{t('training.trainer', 'Trainer')}</p><p className="text-sm text-gray-600">{course.trainerInfo}</p></div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* ===== Sidebar ===== */}
        <div className="space-y-4">
          <Card className="border-0 shadow-sm sticky top-20">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg">{t('training.course_details', 'Course Details')}</h3>
              <Separator />
              <div className="space-y-3">
                <DetailRow icon={Clock} label={t('training.duration', 'Duration')} value={course.duration} />
                <DetailRow icon={modeIcon} label={t('training.mode', 'Mode')} value={translateText(course.mode, t)} />
                <DetailRow icon={MapPin} label={t('training.location', 'Location')} value={course.location} />
                <DetailRow icon={Users} label={t('training.seats_left', 'Seats Left')} value={`${seatsLeft} ${t('training.of', 'of')} ${course.seatCapacity}`} highlight={seatsLeft < 5} />
                <DetailRow icon={CreditCard} label={t('training.fees', 'Fees')} value={course.fees} highlight={course.feesAmount === 0} />
                {course.certification && <DetailRow icon={Award} label={t('training.certification', 'Certification')} value={course.certificationDetails || t('common.yes', 'Yes')} />}
                <DetailRow icon={BookOpen} label={t('training.eligibility', 'Eligibility')} value={course.qualifications} />
                {course.destinationCountry && <DetailRow icon={Globe} label={t('training.target_country', 'Target Country')} value={`${countryFlagsMap[course.destinationCountry]} ${course.destinationCountry}`} />}
                <DetailRow icon={Star} label={t('training.level', 'Level')} value={translateText(course.level, t)} />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{t('training.seats_filled', 'Seats Filled')}</span>
                  <span>{course.seatsFilled}/{course.seatCapacity}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full ${seatsLeft < 5 ? 'bg-red-400' : 'bg-purple-500'}`}
                    style={{ width: `${(course.seatsFilled / course.seatCapacity) * 100}%` }}></div>
                </div>
              </div>

              <Separator />

              {/* Enroll Button or Status */}
              {isEnrolledActive ? (
                <div className="space-y-3">
                  <div className="bg-purple-50 rounded-lg p-3 text-center">
                    <p className="text-sm font-medium text-purple-700">{t('training.your_progress', 'Your Progress')}</p>
                    <p className="text-2xl font-bold text-purple-800">{enrollment.progress}%</p>
                  </div>
                  <Progress value={enrollment.progress} className="h-2" />
                  <p className="text-xs text-gray-500 text-center">{enrollment.completedLessons.length} {t('training.of', 'of')} {course.curriculum.reduce((a, m) => a + m.lessons.length, 0)} {t('training.lessons_completed', 'lessons completed')}</p>
                </div>
              ) : alreadyEnrolled ? (
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <CheckCircle2 className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="font-medium text-purple-700">{t('training.already_enrolled', 'Already Enrolled')}</p>
                  <p className="text-sm text-purple-600">{t('common.status', 'Status')}: {translateText(enrollment.status, t)}</p>
                </div>
              ) : seatsLeft <= 0 ? (
                <div className="bg-red-50 rounded-lg p-4 text-center">
                  <p className="font-medium text-red-700">{t('training.no_seats_available', 'No Seats Available')}</p>
                </div>
              ) : (
                <Button className="w-full bg-purple-600 hover:bg-purple-700 h-12 text-lg" onClick={handleEnrollClick}>
                  {t('training.enroll_now', 'Enroll Now')}
                </Button>
              )}

              {!currentUser && (
                <p className="text-xs text-center text-gray-400">{t('training.login_to_enroll', 'You need to register or login before enrolling')}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Enroll Confirmation Dialog */}
      <Dialog open={showEnrollConfirm} onOpenChange={setShowEnrollConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('training.confirm_enrollment', 'Confirm Enrollment')}</DialogTitle>
            <DialogDescription>{t('training.confirm_enrollment_desc', 'You are about to enroll in the following training program.')}</DialogDescription>
          </DialogHeader>
          <div className="bg-purple-50 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-purple-900">{course.title}</h4>
            <p className="text-sm text-purple-700 mt-1">{course.agencyName} • {course.duration} • {translateText(course.mode, t)}</p>
            <p className="text-sm text-purple-600 mt-1">{t('training.fees', 'Fees')}: <span className="font-semibold">{course.fees}</span></p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowEnrollConfirm(false)}>{t('common.cancel', 'Cancel')}</Button>
            <Button className="flex-1 bg-purple-600 hover:bg-purple-700" onClick={confirmEnrollment}>{t('training.confirm_enrollment_btn', 'Confirm Enrollment')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Certificate Display */}
      <Dialog open={showCertificate} onOpenChange={setShowCertificate}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('training.certificate_of_completion', 'Certificate of Completion')}</DialogTitle>
            <DialogDescription>{t('training.certificate_desc', 'Your verified certificate for this course.')}</DialogDescription>
          </DialogHeader>
          <div className="border-4 border-double border-purple-300 rounded-xl p-8 text-center bg-gradient-to-b from-purple-50 to-white">
            <div className="mb-4">
              <Award className="h-12 w-12 text-purple-500 mx-auto" />
            </div>
            <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">{t('training.certificate_of_completion', 'Certificate of Completion')}</p>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">{course.title}</h3>
            <p className="text-purple-600 font-medium mb-4">{course.agencyName}</p>
            <Separator className="my-4" />
            <p className="text-sm text-gray-500 mb-1">{t('training.certify_that', 'This is to certify that')}</p>
            <p className="text-xl font-bold text-gray-900 mb-1">{currentUser?.name || t('training.candidate', 'Candidate')}</p>
            <p className="text-sm text-gray-500 mb-4">{t('training.has_completed_course', 'has successfully completed the course')}</p>
            <div className="flex justify-center gap-8 text-sm text-gray-500">
              <div><span className="font-medium text-gray-700">{t('training.score', 'Score')}:</span> {enrollment?.assessmentScore || 100}%</div>
              <div><span className="font-medium text-gray-700">{t('common.date', 'Date')}:</span> {certificateDate}</div>
            </div>
            <div className="mt-3">
              <p className="text-xs text-gray-400">{t('training.certificate_id', 'Certificate ID')}: {certificateId}</p>
            </div>
            <div className="mt-6 flex gap-3 justify-center">
              <Button variant="outline" className="border-purple-300 text-purple-700">
                <Download className="h-4 w-4 mr-2" /> {t('training.download_certificate', 'Download Certificate')}
              </Button>
              <Button variant="outline" className="border-gray-300 text-gray-600">
                {t('training.share_certificate', 'Share Certificate')}
              </Button>
            </div>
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
  const { t } = useI18n();
  const config: Record<string, { bg: string; text: string; icon: any }> = {
    Online: { bg: light ? 'bg-blue-500/20' : 'bg-blue-50', text: light ? 'text-blue-100' : 'text-blue-700', icon: Wifi },
    Offline: { bg: light ? 'bg-orange-500/20' : 'bg-orange-50', text: light ? 'text-orange-100' : 'text-orange-700', icon: Building2 },
    Hybrid: { bg: light ? 'bg-teal-500/20' : 'bg-teal-50', text: light ? 'text-teal-100' : 'text-teal-700', icon: Monitor },
  };
  const c = config[mode] || config.Offline;
  const Icon = c.icon;
  return <Badge variant="secondary" className={`${c.bg} ${c.text} text-xs`}><Icon className="h-3 w-3 mr-1" /> {translateText(mode, t)}</Badge>;
}
