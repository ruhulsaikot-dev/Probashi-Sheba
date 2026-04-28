'use client';

import { useState } from 'react';
import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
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
import { GraduationCap, Users, CheckCircle, Clock, Award, BookOpen, Plus, Eye, Star, MessageSquare, Download, Upload, ToggleLeft, ToggleRight, Building2 } from 'lucide-react';
import type { TrainingCourse, TrainingEnrollment } from '@/lib/types';

export default function TrainingDashboard() {
  const { currentUser, getCoursesByAgency, getEnrollmentsByAgency, addTrainingCourse, updateTrainingCourse,
          updateTrainingEnrollment, addNotification, users } = useAppStore();
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<TrainingCourse | null>(null);
  const [selectedEnrollment, setSelectedEnrollment] = useState<TrainingEnrollment | null>(null);

  if (!currentUser) return null;

  const myCourses = getCoursesByAgency(currentUser.id);
  const myEnrollments = getEnrollmentsByAgency(currentUser.id);
  const publishedCourses = myCourses.filter(c => c.published).length;
  const totalEnrolled = myEnrollments.length;
  const ongoingEnrollments = myEnrollments.filter(e => ['approved', 'ongoing'].includes(e.status)).length;
  const completedEnrollments = myEnrollments.filter(e => ['completed', 'certified'].includes(e.status)).length;

  const stats = [
    { label: 'My Courses', value: myCourses.length, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Published', value: publishedCourses, icon: ToggleRight, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Enrolled', value: totalEnrolled, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Completed', value: completedEnrollments, icon: Award, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="bg-gradient-to-r from-purple-600 to-violet-700 rounded-2xl p-6 text-white flex-1">
          <h2 className="text-2xl font-bold mb-1">{currentUser.agency || currentUser.name}</h2>
          <p className="text-purple-100">Manage training courses, enrollments, and certifications.</p>
        </div>
        <Button className="bg-purple-600 hover:bg-purple-700 h-12 px-6" onClick={() => setShowCreateCourse(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create New Course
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

      <Tabs defaultValue="courses" className="space-y-4">
        <TabsList>
          <TabsTrigger value="courses">Course Management ({myCourses.length})</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments ({myEnrollments.length})</TabsTrigger>
        </TabsList>

        {/* ===== Course Management ===== */}
        <TabsContent value="courses">
          <div className="grid md:grid-cols-2 gap-4">
            {myCourses.map(course => (
              <Card key={course.id} className={`border-l-4 ${course.featured ? 'border-l-yellow-400' : 'border-l-purple-400'} hover:shadow-md transition-shadow`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Badge variant="secondary" className="bg-purple-50 text-purple-700 text-xs">{course.category}</Badge>
                        {course.featured && <Badge className="bg-yellow-100 text-yellow-700 text-xs">⭐ Featured</Badge>}
                        <Badge className={course.published ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                          {course.published ? 'Published' : 'Draft'}
                        </Badge>
                      </div>
                      <h4 className="font-semibold">{course.title}</h4>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600 mb-3">
                    <div className="flex justify-between"><span>Duration:</span><span className="font-medium">{course.duration}</span></div>
                    <div className="flex justify-between"><span>Mode:</span><span className="font-medium">{course.mode}</span></div>
                    <div className="flex justify-between"><span>Seats:</span><span className="font-medium">{course.seatsFilled}/{course.seatCapacity}</span></div>
                    <div className="flex justify-between"><span>Fees:</span><span className={`font-medium ${course.feesAmount === 0 ? 'text-emerald-600' : ''}`}>{course.fees}</span></div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${(course.seatsFilled / course.seatCapacity) * 100}%` }}></div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" onClick={() => setSelectedCourse(course)}>
                      <Eye className="h-3 w-3 mr-1" /> Manage
                    </Button>
                    <Button size="sm" variant="outline"
                      className={course.published ? 'text-yellow-600 border-yellow-200' : 'text-emerald-600 border-emerald-200'}
                      onClick={() => updateTrainingCourse(course.id, { published: !course.published })}>
                      {course.published ? <ToggleLeft className="h-3 w-3 mr-1" /> : <ToggleRight className="h-3 w-3 mr-1" />}
                      {course.published ? 'Unpublish' : 'Publish'}
                    </Button>
                    <Button size="sm" variant="outline"
                      className={course.featured ? 'text-gray-500' : 'text-yellow-600 border-yellow-200'}
                      onClick={() => updateTrainingCourse(course.id, { featured: !course.featured })}>
                      <Star className={`h-3 w-3 mr-1 ${course.featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                      {course.featured ? 'Unfeature' : 'Feature'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {myCourses.length === 0 && (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center">
                <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-600">No courses yet</h3>
                <p className="text-gray-400 mb-4">Create your first training course to get started.</p>
                <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setShowCreateCourse(true)}>Create Course</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ===== Enrollment Management ===== */}
        <TabsContent value="enrollments">
          {myEnrollments.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No enrollments yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {myEnrollments.map(enrollment => (
                <Card key={enrollment.id} className="border-0 shadow-sm">
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-semibold text-sm shrink-0">
                          {enrollment.candidate?.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{enrollment.candidate?.name}</h4>
                          <p className="text-sm text-gray-500">{enrollment.course?.title} • {enrollment.enrollmentType === 'self' ? 'Self-enrolled' : 'Assigned'}</p>
                          {enrollment.batch && <p className="text-xs text-gray-400">Batch: {enrollment.batch}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={STATUS_COLORS[enrollment.status] || 'bg-gray-100 text-gray-800'}>
                          {STATUS_LABELS[enrollment.status] || enrollment.status}
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => setSelectedEnrollment(enrollment)}>
                          <Eye className="h-3 w-3 mr-1" /> Manage
                        </Button>
                      </div>
                    </div>

                    {/* Quick stats for ongoing/completed */}
                    {(enrollment.status === 'ongoing' || enrollment.status === 'completed' || enrollment.status === 'certified') && (
                      <div className="flex gap-4 text-sm text-gray-500 mb-2">
                        {enrollment.attendance !== undefined && <span>Attendance: {enrollment.attendance}%</span>}
                        {enrollment.performanceRating !== undefined && enrollment.performanceRating > 0 && (
                          <span className="flex items-center gap-1">Rating: {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-3 w-3 ${i < enrollment.performanceRating! ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                          ))}</span>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Create Course Dialog */}
      <CreateCourseDialog open={showCreateCourse} onClose={() => setShowCreateCourse(false)} agencyId={currentUser.id} agencyName={currentUser.agency || currentUser.name} />

      {/* Manage Course Dialog */}
      {selectedCourse && <ManageCourseDialog course={selectedCourse} onClose={() => setSelectedCourse(null)} />}

      {/* Manage Enrollment Dialog */}
      {selectedEnrollment && <ManageEnrollmentDialog enrollment={selectedEnrollment} onClose={() => setSelectedEnrollment(null)} />}
    </div>
  );
}

// ===== Create Course Dialog =====
function CreateCourseDialog({ open, onClose, agencyId, agencyName }: { open: boolean; onClose: () => void; agencyId: string; agencyName: string }) {
  const { addTrainingCourse } = useAppStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [duration, setDuration] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [mode, setMode] = useState<'Online' | 'Offline' | 'Hybrid'>('Offline');
  const [location, setLocation] = useState('');
  const [seatCapacity, setSeatCapacity] = useState('');
  const [fees, setFees] = useState('');
  const [feesAmount, setFeesAmount] = useState('0');
  const [certification, setCertification] = useState(true);
  const [certificationDetails, setCertificationDetails] = useState('');
  const [schedule, setSchedule] = useState('');
  const [trainerInfo, setTrainerInfo] = useState('');

  const handleCreate = () => {
    if (!title || !category || !duration || !seatCapacity) return;
    const course: TrainingCourse = {
      id: 'tc' + Date.now(),
      title, category, agencyId, agencyName,
      description,
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
      qualifications,
      duration, durationDays: parseInt(durationDays) || 0,
      mode, location,
      seatCapacity: parseInt(seatCapacity), seatsFilled: 0,
      fees: fees || 'Free', feesAmount: parseInt(feesAmount) || 0,
      certification, certificationDetails,
      schedule, trainerInfo,
      featured: false, published: false, status: 'open',
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    addTrainingCourse(course);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Training Course</DialogTitle>
          <DialogDescription>Fill in the details to create a new training program.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Course Title *</Label><Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Advanced Welding Certification" className="mt-1" /></div>
            <div><Label>Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{TRAINING_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div><Label>Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Detailed course description..." className="mt-1" rows={3} /></div>
          <div><Label>Skills Covered (comma-separated)</Label><Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="TIG Welding, MIG Welding, Safety" className="mt-1" /></div>
          <div><Label>Eligibility Criteria</Label><Input value={qualifications} onChange={e => setQualifications(e.target.value)} placeholder="Minimum SSC, 1 year experience" className="mt-1" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><Label>Duration *</Label><Input value={duration} onChange={e => setDuration(e.target.value)} placeholder="30 Days" className="mt-1" /></div>
            <div><Label>Duration (days)</Label><Input type="number" value={durationDays} onChange={e => setDurationDays(e.target.value)} placeholder="30" className="mt-1" /></div>
            <div><Label>Mode *</Label>
              <Select value={mode} onValueChange={v => setMode(v as any)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Online">Online</SelectItem>
                  <SelectItem value="Offline">Offline</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Location</Label><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="Gulshan-2, Dhaka" className="mt-1" /></div>
            <div><Label>Seat Capacity *</Label><Input type="number" value={seatCapacity} onChange={e => setSeatCapacity(e.target.value)} placeholder="20" className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Fees Display</Label><Input value={fees} onChange={e => setFees(e.target.value)} placeholder="BDT 5,000 or Free" className="mt-1" /></div>
            <div><Label>Fees Amount (0=Free)</Label><Input type="number" value={feesAmount} onChange={e => setFeesAmount(e.target.value)} placeholder="0" className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Schedule</Label><Input value={schedule} onChange={e => setSchedule(e.target.value)} placeholder="Mon-Fri, 9AM-5PM" className="mt-1" /></div>
            <div><Label>Trainer Info</Label><Input value={trainerInfo} onChange={e => setTrainerInfo(e.target.value)} placeholder="Name - Qualification" className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2 pt-6">
              <input type="checkbox" checked={certification} onChange={e => setCertification(e.target.checked)} className="rounded" />
              <Label>Certification Available</Label>
            </div>
            {certification && <div><Label>Certification Details</Label><Input value={certificationDetails} onChange={e => setCertificationDetails(e.target.value)} placeholder="Internationally recognized certificate" className="mt-1" /></div>}
          </div>
          <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={handleCreate}>Create Course (Draft)</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== Manage Course Dialog =====
function ManageCourseDialog({ course, onClose }: { course: TrainingCourse; onClose: () => void }) {
  const { getEnrollmentsByCourse } = useAppStore();
  const enrollments = getEnrollmentsByCourse(course.id);

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{course.title}</DialogTitle>
          <DialogDescription>{course.category} • {course.duration} • {course.mode}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Course Info */}
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Agency:</span> <span className="font-medium">{course.agencyName}</span></div>
              <div><span className="text-gray-500">Location:</span> <span className="font-medium">{course.location}</span></div>
              <div><span className="text-gray-500">Seats:</span> <span className="font-medium">{course.seatsFilled}/{course.seatCapacity}</span></div>
              <div><span className="text-gray-500">Fees:</span> <span className="font-medium">{course.fees}</span></div>
              <div><span className="text-gray-500">Certification:</span> <span className="font-medium">{course.certification ? 'Yes' : 'No'}</span></div>
              <div><span className="text-gray-500">Status:</span> <Badge className={course.published ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>{course.published ? 'Published' : 'Draft'}</Badge></div>
            </div>
          </div>

          {/* Enrolled Candidates */}
          <div>
            <h4 className="font-semibold text-sm mb-3">Enrolled Candidates ({enrollments.length})</h4>
            {enrollments.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No enrollments yet</p>
            ) : (
              <div className="divide-y border rounded-lg max-h-60 overflow-y-auto">
                {enrollments.map(e => (
                  <div key={e.id} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-semibold text-xs">
                        {e.candidate?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{e.candidate?.name}</p>
                        <p className="text-xs text-gray-400">{e.candidate?.passportNo} • {e.enrollmentType === 'self' ? 'Self' : 'Assigned'}</p>
                      </div>
                    </div>
                    <Badge className={STATUS_COLORS[e.status] || 'bg-gray-100 text-gray-800'}>{STATUS_LABELS[e.status] || e.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== Manage Enrollment Dialog =====
function ManageEnrollmentDialog({ enrollment, onClose }: { enrollment: TrainingEnrollment; onClose: () => void }) {
  const { updateTrainingEnrollment, addNotification } = useAppStore();
  const [batch, setBatch] = useState(enrollment.batch || '');
  const [remarks, setRemarks] = useState(enrollment.agencyRemarks || '');
  const [rating, setRating] = useState(enrollment.performanceRating || 0);

  const notify = (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    addNotification({ id: 'n' + Date.now() + Math.random(), userId, title, message, type, read: false, createdAt: new Date().toISOString() });
  };

  const approveEnrollment = () => {
    updateTrainingEnrollment(enrollment.id, { status: 'approved', batch: batch || undefined });
    notify(enrollment.candidateId, 'Enrollment Approved', `Your enrollment for "${enrollment.course?.title}" has been approved.`, 'success');
    onClose();
  };

  const rejectEnrollment = () => {
    updateTrainingEnrollment(enrollment.id, { status: 'rejected' });
    notify(enrollment.candidateId, 'Enrollment Rejected', `Your enrollment for "${enrollment.course?.title}" has been rejected.`, 'warning');
    onClose();
  };

  const startTraining = () => {
    updateTrainingEnrollment(enrollment.id, { status: 'ongoing', batch: batch || undefined });
    notify(enrollment.candidateId, 'Training Started', `Your training for "${enrollment.course?.title}" has started.`, 'info');
    onClose();
  };

  const completeTraining = () => {
    updateTrainingEnrollment(enrollment.id, { status: 'completed', agencyRemarks: remarks, performanceRating: rating, completedAt: new Date().toISOString() });
    notify(enrollment.candidateId, 'Training Completed', `Your training for "${enrollment.course?.title}" has been marked as completed.`, 'success');
    // Also notify recruiter if this was recruiter-assigned
    if (enrollment.applicationId) {
      notify(enrollment.candidateId, 'Training Update', `Training for candidate has been completed. You can now proceed with visa processing.`, 'info');
    }
    onClose();
  };

  const certifyCandidate = () => {
    updateTrainingEnrollment(enrollment.id, { status: 'certified', agencyRemarks: remarks, performanceRating: rating, certificateUrl: '#' });
    notify(enrollment.candidateId, 'Certification Issued', `Your certification for "${enrollment.course?.title}" has been issued!`, 'success');
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Manage Enrollment</DialogTitle>
          <DialogDescription>{enrollment.candidate?.name} — {enrollment.course?.title}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Candidate Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">Name:</span> <span className="font-medium">{enrollment.candidate?.name}</span></div>
              <div><span className="text-gray-500">Passport:</span> <span className="font-medium">{enrollment.candidate?.passportNo}</span></div>
              <div><span className="text-gray-500">Type:</span> <span className="font-medium">{enrollment.enrollmentType === 'self' ? 'Self-enrolled' : 'Recruiter assigned'}</span></div>
              <div><span className="text-gray-500">Status:</span> <Badge className={STATUS_COLORS[enrollment.status]}>{STATUS_LABELS[enrollment.status]}</Badge></div>
              <div><span className="text-gray-500">Enrolled:</span> <span className="font-medium">{new Date(enrollment.enrolledAt).toLocaleDateString()}</span></div>
              {enrollment.completedAt && <div><span className="text-gray-500">Completed:</span> <span className="font-medium">{new Date(enrollment.completedAt).toLocaleDateString()}</span></div>}
            </div>
          </div>

          {/* Actions by Status */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700">Actions:</h4>

            {enrollment.status === 'pending' && (
              <div className="space-y-3">
                <div><Label>Assign Batch</Label><Input value={batch} onChange={e => setBatch(e.target.value)} placeholder="e.g. WEL-2025-B2" className="mt-1" /></div>
                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={approveEnrollment}>
                    <CheckCircle className="h-4 w-4 mr-2" /> Approve
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={rejectEnrollment}>Reject</Button>
                </div>
              </div>
            )}

            {enrollment.status === 'approved' && (
              <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={startTraining}>
                <GraduationCap className="h-4 w-4 mr-2" /> Start Training
              </Button>
            )}

            {enrollment.status === 'ongoing' && (
              <div className="space-y-3">
                <div><Label>Agency Remarks</Label><Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Performance notes..." className="mt-1" rows={2} /></div>
                <div><Label>Performance Rating</Label>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button key={i} onClick={() => setRating(i + 1)}>
                        <Star className={`h-6 w-6 ${i < rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'} hover:text-yellow-400 transition-colors`} />
                      </button>
                    ))}
                  </div>
                </div>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={completeTraining}>
                  <CheckCircle className="h-4 w-4 mr-2" /> Mark as Completed
                </Button>
              </div>
            )}

            {enrollment.status === 'completed' && (
              <div className="space-y-3">
                <div><Label>Remarks (optional)</Label><Input value={remarks} onChange={e => setRemarks(e.target.value)} className="mt-1" /></div>
                <div><Label>Performance Rating</Label>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button key={i} onClick={() => setRating(i + 1)}>
                        <Star className={`h-6 w-6 ${i < rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <Button className="w-full bg-amber-600 hover:bg-amber-700" onClick={certifyCandidate}>
                  <Award className="h-4 w-4 mr-2" /> Issue Certificate
                </Button>
              </div>
            )}

            {enrollment.status === 'certified' && (
              <div className="bg-emerald-50 rounded-lg p-4 text-center">
                <Award className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-medium text-emerald-700">Certification Issued</p>
                {enrollment.candidateFeedback && (
                  <div className="mt-3 text-left bg-white rounded-lg p-3">
                    <p className="text-xs font-medium text-gray-600 mb-1">Candidate Feedback:</p>
                    <p className="text-sm text-gray-700">{enrollment.candidateFeedback}</p>
                  </div>
                )}
              </div>
            )}

            {enrollment.status === 'rejected' && (
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <p className="font-medium text-red-700">Enrollment Rejected</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
