'use client';

import { useState } from 'react';
import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { TRAINING_CATEGORIES } from '@/lib/types';
import type { TrainingCourse, TrainingEnrollment, TrainingAssignment, CourseModule, CourseLesson, AssessmentQuestion } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, Users, CheckCircle, Clock, Award, BookOpen, Plus, Eye, Star, MessageSquare, Download, Upload, ToggleLeft, ToggleRight, Building2, Play, FileText, ClipboardList, Trash2, PlusCircle, LayoutGrid, List, Search, ArrowUpDown, AlertTriangle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function TrainingDashboard() {
  const { currentUser, getCoursesByAgency, getEnrollmentsByAgency, getAssignmentsByAgency, addTrainingCourse, updateTrainingCourse,
          updateTrainingEnrollment, updateTrainingAssignment, addTrainingEnrollment, addNotification, users,
          trainingEnrollments, updateApplication, applications, jobs } = useAppStore();
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<TrainingCourse | null>(null);
  const [selectedEnrollment, setSelectedEnrollment] = useState<TrainingEnrollment | null>(null);
  const [editingCourse, setEditingCourse] = useState<TrainingCourse | null>(null);
  const [selectedAssignment, setSelectedAssignment] = useState<TrainingAssignment | null>(null);
  const [activeTab, setActiveTab] = useState('assigned');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [confirmAction, setConfirmAction] = useState<{ type: 'start' | 'complete'; assignmentId: string; assignmentName: string } | null>(null);

  if (!currentUser) return null;

  const myCourses = getCoursesByAgency(currentUser.id);
  const myEnrollments = getEnrollmentsByAgency(currentUser.id);
  const myAssignments = getAssignmentsByAgency(currentUser.id);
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

  // --- Assignment Lifecycle Handlers ---
  const notify = (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    addNotification({ id: 'n' + Date.now() + Math.random(), userId, title, message, type, read: false, createdAt: new Date().toISOString() });
  };

  const handleStartTraining = (assignmentId: string) => {
    const now = new Date().toISOString();
    updateTrainingAssignment(assignmentId, {
      status: 'in_progress',
      startDate: now,
      updatedAt: now,
    });
    const assignment = myAssignments.find(a => a.id === assignmentId);
    if (assignment) {
      notify(assignment.candidateId, 'Training Started', `Your training for "${assignment.course?.title || assignment.requiredSkill}" has started.`, 'info');
      notify(assignment.recruiterId, 'Candidate Training Started', `${assignment.candidate?.name || 'Candidate'} has started training for "${assignment.course?.title || assignment.requiredSkill}".`, 'info');
    }
    setConfirmAction(null);
  };

  const handleMarkCompleted = (assignmentId: string) => {
    const now = new Date().toISOString();
    updateTrainingAssignment(assignmentId, {
      status: 'completed',
      endDate: now,
      updatedAt: now,
    });
    const assignment = myAssignments.find(a => a.id === assignmentId);
    if (assignment) {
      notify(assignment.candidateId, 'Training Completed', `Your training for "${assignment.course?.title || assignment.requiredSkill}" has been marked as completed.`, 'success');
      notify(assignment.recruiterId, 'Candidate Training Completed', `${assignment.candidate?.name || 'Candidate'} has completed training for "${assignment.course?.title || assignment.requiredSkill}". You can now proceed with visa processing.`, 'success');
      // Update related application status to training_completed
      const relatedApp = applications.find(a => a.candidateId === assignment.candidateId && a.trainingAgencyId === currentUser.id);
      if (relatedApp) {
        updateApplication(relatedApp.id, { status: 'training_completed', trainingStatus: 'completed', updatedAt: now });
      }
    }
    setConfirmAction(null);
  };

  const handleViewEnrollment = (assignment: TrainingAssignment) => {
    const enrollment = myEnrollments.find(e => e.candidateId === assignment.candidateId && e.courseId === assignment.assignedCourseId);
    if (enrollment) {
      setSelectedEnrollment(enrollment);
      setActiveTab('enrollments');
    }
  };

  const getRelatedEnrollment = (assignment: TrainingAssignment) => {
    if (!assignment.assignedCourseId) return null;
    return myEnrollments.find(e => e.candidateId === assignment.candidateId && e.courseId === assignment.assignedCourseId) || null;
  };

  // --- Filtered & Sorted Assignments ---
  const filteredAssignments = (() => {
    let result = [...myAssignments];
    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(a => a.status === statusFilter);
    }
    // Search by candidate name
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a => a.candidate?.name?.toLowerCase().includes(q));
    }
    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === 'deadline') {
        const da = a.deadline ? new Date(a.deadline).getTime() : Infinity;
        const db = b.deadline ? new Date(b.deadline).getTime() : Infinity;
        return da - db;
      } else if (sortBy === 'status') {
        const order = ['pending', 'course_assigned', 'in_progress', 'completed'];
        return order.indexOf(a.status) - order.indexOf(b.status);
      }
      return 0;
    });
    return result;
  })();

  // --- Assignment Status Helpers ---
  const statusLabel = (status: string) => {
    if (status === 'course_assigned') return 'Course Assigned';
    if (status === 'in_progress') return 'In Progress';
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const statusBadgeClass = (status: string) => {
    if (status === 'pending') return 'bg-yellow-100 text-yellow-800';
    if (status === 'course_assigned') return 'bg-blue-100 text-blue-800';
    if (status === 'in_progress') return 'bg-purple-100 text-purple-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  const statusColumnBg = (status: string) => {
    if (status === 'pending') return 'bg-yellow-50 text-yellow-800';
    if (status === 'course_assigned') return 'bg-blue-50 text-blue-800';
    if (status === 'in_progress') return 'bg-purple-50 text-purple-800';
    return 'bg-emerald-50 text-emerald-800';
  };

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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="assigned">Assigned Candidates ({myAssignments.length})</TabsTrigger>
          <TabsTrigger value="courses">Course Management ({myCourses.length})</TabsTrigger>
          <TabsTrigger value="enrollments">Enrollments ({myEnrollments.length})</TabsTrigger>
          <TabsTrigger value="content">Content & Curriculum</TabsTrigger>
          <TabsTrigger value="assessment">Assessment Setup</TabsTrigger>
        </TabsList>

        {/* ===== Assigned Candidates ===== */}
        <TabsContent value="assigned">
          {myAssignments.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-gray-600">No assigned candidates</h3>
                <p className="text-gray-400">Candidates assigned by recruiters will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Filter & View Controls */}
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="flex-1 flex flex-wrap gap-2 items-center">
                  <div className="relative flex-1 min-w-[180px] max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search candidates..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 h-9"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[170px] h-9">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="course_assigned">Course Assigned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[160px] h-9">
                      <ArrowUpDown className="h-3 w-3 mr-1" />
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="date">Date (Newest)</SelectItem>
                      <SelectItem value="deadline">Deadline (Soonest)</SelectItem>
                      <SelectItem value="status">Status</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                  <Button
                    size="sm"
                    variant={viewMode === 'list' ? 'default' : 'ghost'}
                    className={`h-8 px-3 ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-4 w-4 mr-1" /> List
                  </Button>
                  <Button
                    size="sm"
                    variant={viewMode === 'kanban' ? 'default' : 'ghost'}
                    className={`h-8 px-3 ${viewMode === 'kanban' ? 'bg-white shadow-sm' : ''}`}
                    onClick={() => setViewMode('kanban')}
                  >
                    <LayoutGrid className="h-4 w-4 mr-1" /> Kanban
                  </Button>
                </div>
              </div>

              {/* List View */}
              {viewMode === 'list' && (
                <div className="space-y-3">
                  {filteredAssignments.map(assignment => {
                    const enrollment = getRelatedEnrollment(assignment);
                    return (
                      <Card key={assignment.id} className="border-0 shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                            <div className="flex items-start gap-3">
                              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-semibold text-sm shrink-0">
                                {assignment.candidate?.name?.charAt(0) || '?'}
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900">{assignment.candidate?.name || 'Unknown'}</h4>
                                <p className="text-sm text-gray-500">{assignment.candidate?.passportNo && `Passport: ${assignment.candidate.passportNo}`}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge className={statusBadgeClass(assignment.status)}>
                                {statusLabel(assignment.status)}
                              </Badge>
                              {assignment.status === 'pending' && (
                                <Button size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={() => setSelectedAssignment(assignment)}>
                                  <BookOpen className="h-3 w-3 mr-1" /> Assign Course
                                </Button>
                              )}
                              {assignment.status === 'course_assigned' && (
                                <Button size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={() => setConfirmAction({ type: 'start', assignmentId: assignment.id, assignmentName: assignment.candidate?.name || 'Unknown' })}>
                                  <Play className="h-3 w-3 mr-1" /> Start Training
                                </Button>
                              )}
                              {assignment.status === 'in_progress' && (
                                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setConfirmAction({ type: 'complete', assignmentId: assignment.id, assignmentName: assignment.candidate?.name || 'Unknown' })}>
                                  <CheckCircle className="h-3 w-3 mr-1" /> Mark Completed
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                            <div>
                              <span className="text-gray-400 text-xs">Job Category</span>
                              <p className="font-medium">{assignment.job?.category || assignment.job?.title || '-'}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-xs">Applied Position</span>
                              <p className="font-medium">{assignment.job?.title || '-'}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-xs">Recruiter Agency</span>
                              <p className="font-medium">{assignment.recruiter?.agency || assignment.recruiter?.name || '-'}</p>
                            </div>
                            <div>
                              <span className="text-gray-400 text-xs">Required Skill</span>
                              <p className="font-medium">{assignment.requiredSkill}</p>
                            </div>
                          </div>
                          {(assignment.deadline || assignment.assignedBatch || assignment.course) && (
                            <div className="flex gap-4 text-sm text-gray-500 mt-2 pt-2 border-t">
                              {assignment.deadline && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Deadline: {new Date(assignment.deadline).toLocaleDateString()}</span>}
                              {assignment.assignedBatch && <span>Batch: {assignment.assignedBatch}</span>}
                              {assignment.course && <span>Course: {assignment.course.title}</span>}
                            </div>
                          )}
                          {/* Enrollment Progress Cross-Reference */}
                          {enrollment && (
                            <div className="flex items-center gap-3 mt-3 pt-3 border-t">
                              <span className="text-xs text-gray-500 shrink-0">Enrollment:</span>
                              <div className="flex-1 flex items-center gap-2">
                                <div className="flex-1 bg-gray-100 rounded-full h-2 max-w-[120px]">
                                  <div className={`h-2 rounded-full ${enrollment.progress === 100 ? 'bg-emerald-500' : 'bg-purple-500'}`} style={{ width: `${enrollment.progress}%` }}></div>
                                </div>
                                <span className="text-xs font-medium text-gray-600">{enrollment.progress}%</span>
                                <Badge className={`${STATUS_COLORS[enrollment.status] || 'bg-gray-100 text-gray-800'} text-[10px] px-1.5 py-0`}>
                                  {STATUS_LABELS[enrollment.status] || enrollment.status}
                                </Badge>
                              </div>
                              <Button size="sm" variant="ghost" className="h-7 text-xs text-purple-600 hover:text-purple-800" onClick={() => handleViewEnrollment(assignment)}>
                                <Eye className="h-3 w-3 mr-1" /> View Enrollment
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                  {filteredAssignments.length === 0 && (
                    <Card className="border-0 shadow-sm">
                      <CardContent className="py-8 text-center">
                        <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-400">No assignments match your filters.</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* Kanban View */}
              {viewMode === 'kanban' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {(['pending', 'course_assigned', 'in_progress', 'completed'] as const).map(status => {
                    const statusAssignments = filteredAssignments.filter(a => a.status === status);
                    return (
                      <div key={status} className="flex flex-col">
                        <div className={`rounded-t-xl px-4 py-3 font-semibold text-sm flex items-center justify-between ${statusColumnBg(status)}`}>
                          <span>{statusLabel(status)}</span>
                          <Badge variant="secondary" className="text-xs bg-white/60">{statusAssignments.length}</Badge>
                        </div>
                        <div className="border border-t-0 rounded-b-xl p-3 space-y-3 min-h-[200px] bg-gray-50/50 max-h-[70vh] overflow-y-auto">
                          {statusAssignments.length === 0 ? (
                            <p className="text-xs text-gray-400 text-center py-4">No assignments</p>
                          ) : (
                            statusAssignments.map(assignment => {
                              const enrollment = getRelatedEnrollment(assignment);
                              return (
                                <Card key={assignment.id} className="shadow-sm border">
                                  <CardContent className="p-3">
                                    <div className="flex items-center gap-2 mb-2">
                                      <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-semibold text-xs shrink-0">
                                        {assignment.candidate?.name?.charAt(0) || '?'}
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="font-medium text-sm truncate">{assignment.candidate?.name || 'Unknown'}</p>
                                      </div>
                                    </div>
                                    <div className="space-y-1 text-xs text-gray-600 mb-2">
                                      <p><span className="text-gray-400">Skill:</span> {assignment.requiredSkill}</p>
                                      {assignment.deadline && <p className="flex items-center gap-1"><Clock className="h-3 w-3" /> {new Date(assignment.deadline).toLocaleDateString()}</p>}
                                      <p><span className="text-gray-400">Recruiter:</span> {assignment.recruiter?.agency || assignment.recruiter?.name || '-'}</p>
                                    </div>
                                    {/* Enrollment progress in Kanban card */}
                                    {enrollment && (
                                      <div className="flex items-center gap-2 mb-2">
                                        <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                                          <div className={`h-1.5 rounded-full ${enrollment.progress === 100 ? 'bg-emerald-500' : 'bg-purple-500'}`} style={{ width: `${enrollment.progress}%` }}></div>
                                        </div>
                                        <span className="text-[10px] font-medium text-gray-500">{enrollment.progress}%</span>
                                      </div>
                                    )}
                                    {/* Status transition buttons */}
                                    <div className="flex flex-wrap gap-1 pt-2 border-t">
                                      {assignment.status === 'pending' && (
                                        <Button size="sm" className="h-7 text-xs bg-purple-600 hover:bg-purple-700 flex-1" onClick={() => setSelectedAssignment(assignment)}>
                                          <BookOpen className="h-3 w-3 mr-1" /> Assign
                                        </Button>
                                      )}
                                      {assignment.status === 'course_assigned' && (
                                        <Button size="sm" className="h-7 text-xs bg-purple-600 hover:bg-purple-700 flex-1" onClick={() => setConfirmAction({ type: 'start', assignmentId: assignment.id, assignmentName: assignment.candidate?.name || 'Unknown' })}>
                                          <Play className="h-3 w-3 mr-1" /> Start
                                        </Button>
                                      )}
                                      {assignment.status === 'in_progress' && (
                                        <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 flex-1" onClick={() => setConfirmAction({ type: 'complete', assignmentId: assignment.id, assignmentName: assignment.candidate?.name || 'Unknown' })}>
                                          <CheckCircle className="h-3 w-3 mr-1" /> Complete
                                        </Button>
                                      )}
                                      {assignment.status === 'completed' && (
                                        <span className="text-xs text-emerald-600 flex items-center gap-1 py-1"><Award className="h-3 w-3" /> Done</span>
                                      )}
                                      {enrollment && (
                                        <Button size="sm" variant="ghost" className="h-7 text-xs text-purple-600" onClick={() => handleViewEnrollment(assignment)}>
                                          <Eye className="h-3 w-3" />
                                        </Button>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </TabsContent>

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
                        <Badge variant="outline" className="text-xs">{course.level}</Badge>
                      </div>
                      <h4 className="font-semibold">{course.title}</h4>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600 mb-3">
                    <div className="flex justify-between"><span>Duration:</span><span className="font-medium">{course.duration}</span></div>
                    <div className="flex justify-between"><span>Mode:</span><span className="font-medium">{course.mode}</span></div>
                    <div className="flex justify-between"><span>Seats:</span><span className="font-medium">{course.seatsFilled}/{course.seatCapacity}</span></div>
                    <div className="flex justify-between"><span>Fees:</span><span className={`font-medium ${course.feesAmount === 0 ? 'text-emerald-600' : ''}`}>{course.fees}</span></div>
                    <div className="flex justify-between"><span>Curriculum:</span><span className="font-medium">{course.curriculum?.length || 0} modules</span></div>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 mb-3">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: `${(course.seatsFilled / course.seatCapacity) * 100}%` }}></div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <Button size="sm" variant="outline" onClick={() => setSelectedCourse(course)}>
                      <Eye className="h-3 w-3 mr-1" /> View
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingCourse(course)}>
                      <BookOpen className="h-3 w-3 mr-1" /> Edit Content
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

                    {(enrollment.status === 'ongoing' || enrollment.status === 'completed' || enrollment.status === 'certified') && (
                      <div className="flex gap-4 text-sm text-gray-500 mb-2">
                        {enrollment.attendance !== undefined && enrollment.attendance > 0 && <span>Attendance: {enrollment.attendance}%</span>}
                        {enrollment.progress > 0 && <span>Progress: {enrollment.progress}%</span>}
                        {enrollment.assessmentScore !== undefined && <span>Score: {enrollment.assessmentScore}%</span>}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ===== Content Management ===== */}
        <TabsContent value="content">
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base">Course Content Management</CardTitle></CardHeader>
            <CardContent>
              {myCourses.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No courses to manage content for.</p>
              ) : (
                <div className="space-y-3">
                  {myCourses.map(course => (
                    <div key={course.id} className="border rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{course.title}</h4>
                          <p className="text-sm text-gray-500">{course.curriculum?.length || 0} modules • {course.curriculum?.reduce((a, m) => a + m.lessons.length, 0) || 0} lessons</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => setEditingCourse(course)}>
                          <BookOpen className="h-3 w-3 mr-1" /> Edit Curriculum
                        </Button>
                      </div>
                      {course.curriculum && course.curriculum.length > 0 && (
                        <div className="space-y-2">
                          {course.curriculum.map(m => (
                            <div key={m.id} className="bg-gray-50 rounded-lg p-3">
                              <p className="font-medium text-sm">{m.title}</p>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {m.lessons.map(l => (
                                  <Badge key={l.id} variant="outline" className="text-xs flex items-center gap-1">
                                    {l.type === 'video' && <Play className="h-3 w-3" />}
                                    {l.type === 'pdf' && <FileText className="h-3 w-3" />}
                                    {l.type === 'assignment' && <ClipboardList className="h-3 w-3" />}
                                    {l.title}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== Assessment Setup ===== */}
        <TabsContent value="assessment">
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base">Assessment Setup</CardTitle></CardHeader>
            <CardContent>
              {myCourses.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No courses to set up assessments for.</p>
              ) : (
                <div className="space-y-4">
                  {myCourses.map(course => (
                    <div key={course.id} className="border rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{course.title}</h4>
                          {course.assessment ? (
                            <p className="text-sm text-emerald-600">Assessment configured • {course.assessment.questions.length} questions • Pass: {course.assessment.passMark}%</p>
                          ) : (
                            <p className="text-sm text-yellow-600">No assessment configured</p>
                          )}
                        </div>
                        <Button size="sm" variant="outline" onClick={() => setEditingCourse(course)}>
                          {course.assessment ? <Eye className="h-3 w-3 mr-1" /> : <Plus className="h-3 w-3 mr-1" />}
                          {course.assessment ? 'View' : 'Create Assessment'}
                        </Button>
                      </div>
                      {course.assessment && (
                        <div className="mt-2 space-y-1">
                          {course.assessment.questions.map((q, i) => (
                            <div key={q.id} className="text-xs text-gray-500 bg-gray-50 rounded p-2">
                              Q{i + 1}: {q.question} ({q.marks} marks)
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Course Dialog */}
      <CreateCourseDialog open={showCreateCourse} onClose={() => setShowCreateCourse(false)} agencyId={currentUser.id} agencyName={currentUser.agency || currentUser.name} />

      {/* Assign Course Dialog */}
      {selectedAssignment && <AssignCourseDialog assignment={selectedAssignment} onClose={() => setSelectedAssignment(null)} agencyId={currentUser.id} agencyName={currentUser.agency || currentUser.name} />}

      {/* Manage Course Dialog */}
      {selectedCourse && <ManageCourseDialog course={selectedCourse} onClose={() => setSelectedCourse(null)} />}

      {/* Manage Enrollment Dialog */}
      {selectedEnrollment && <ManageEnrollmentDialog enrollment={selectedEnrollment} onClose={() => setSelectedEnrollment(null)} />}

      {/* Edit Course Content/Assessment Dialog */}
      {editingCourse && <EditCourseDialog course={editingCourse} onClose={() => setEditingCourse(null)} />}

      {/* Confirmation Dialog for Status Transitions */}
      <Dialog open={!!confirmAction} onOpenChange={(open) => { if (!open) setConfirmAction(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              {confirmAction?.type === 'start' ? 'Start Training' : 'Mark Training Completed'}
            </DialogTitle>
            <DialogDescription>
              {confirmAction?.type === 'start'
                ? `Are you sure you want to start training for ${confirmAction?.assignmentName}? This will change the status to "In Progress" and notify the candidate and recruiter.`
                : `Are you sure you want to mark training as completed for ${confirmAction?.assignmentName}? This will change the status to "Completed", notify the candidate and recruiter, and update the application status.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              className={confirmAction?.type === 'start' ? 'bg-purple-600 hover:bg-purple-700' : 'bg-emerald-600 hover:bg-emerald-700'}
              onClick={() => {
                if (confirmAction) {
                  if (confirmAction.type === 'start') {
                    handleStartTraining(confirmAction.assignmentId);
                  } else {
                    handleMarkCompleted(confirmAction.assignmentId);
                  }
                }
              }}
            >
              {confirmAction?.type === 'start' ? <><Play className="h-4 w-4 mr-2" /> Start Training</> : <><CheckCircle className="h-4 w-4 mr-2" /> Mark Completed</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');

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
      level,
      curriculum: [],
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
            <div><Label>Level *</Label>
              <Select value={level} onValueChange={v => setLevel(v as any)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Beginner">Beginner</SelectItem>
                  <SelectItem value="Intermediate">Intermediate</SelectItem>
                  <SelectItem value="Advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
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
          <DialogDescription>{course.category} • {course.duration} • {course.mode} • {course.level}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Agency:</span> <span className="font-medium">{course.agencyName}</span></div>
              <div><span className="text-gray-500">Location:</span> <span className="font-medium">{course.location}</span></div>
              <div><span className="text-gray-500">Seats:</span> <span className="font-medium">{course.seatsFilled}/{course.seatCapacity}</span></div>
              <div><span className="text-gray-500">Fees:</span> <span className="font-medium">{course.fees}</span></div>
              <div><span className="text-gray-500">Certification:</span> <span className="font-medium">{course.certification ? 'Yes' : 'No'}</span></div>
              <div><span className="text-gray-500">Curriculum:</span> <span className="font-medium">{course.curriculum?.length || 0} modules</span></div>
            </div>
          </div>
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
                        <p className="text-xs text-gray-400">{e.candidate?.passportNo} • {e.enrollmentType === 'self' ? 'Self' : 'Assigned'} • Progress: {e.progress}%</p>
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
    updateTrainingEnrollment(enrollment.id, { status: 'completed', agencyRemarks: remarks, performanceRating: rating, completedAt: new Date().toISOString(), progress: 100 });
    notify(enrollment.candidateId, 'Training Completed', `Your training for "${enrollment.course?.title}" has been marked as completed.`, 'success');
    // Notify recruiter about training completion
    const { applications, users } = useAppStore.getState();
    const relatedApp = applications.find(a => a.candidateId === enrollment.candidateId && a.trainingAgencyId === enrollment.agencyId);
    if (relatedApp) {
      const job = useAppStore.getState().jobs.find(j => j.id === relatedApp.jobId);
      const recruiter = users.find(u => u.id === job?.postedBy);
      if (recruiter) {
        notify(recruiter.id, 'Training Completed', `${enrollment.candidate?.name} has completed training for "${enrollment.course?.title}". You can now proceed with visa processing.`, 'success');
      }
      // Update application status to training_completed
      useAppStore.getState().updateApplication(relatedApp.id, { status: 'training_completed', trainingStatus: 'completed', updatedAt: new Date().toISOString() });
    }
    onClose();
  };

  const certifyCandidate = () => {
    updateTrainingEnrollment(enrollment.id, { status: 'certified', agencyRemarks: remarks, performanceRating: rating, certificateUrl: '#', certificateGeneratedAt: new Date().toISOString() });
    notify(enrollment.candidateId, 'Certification Issued', `Your certification for "${enrollment.course?.title}" has been issued!`, 'success');
    // Notify recruiter about certification
    const { applications, users } = useAppStore.getState();
    const relatedApp = applications.find(a => a.candidateId === enrollment.candidateId && a.trainingAgencyId === enrollment.agencyId);
    if (relatedApp) {
      const job = useAppStore.getState().jobs.find(j => j.id === relatedApp.jobId);
      const recruiter = users.find(u => u.id === job?.postedBy);
      if (recruiter) {
        notify(recruiter.id, 'Certificate Issued', `${enrollment.candidate?.name} has been certified for "${enrollment.course?.title}". VISA process can now be activated.`, 'success');
      }
    }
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
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">Name:</span> <span className="font-medium">{enrollment.candidate?.name}</span></div>
              <div><span className="text-gray-500">Passport:</span> <span className="font-medium">{enrollment.candidate?.passportNo}</span></div>
              <div><span className="text-gray-500">Status:</span> <Badge className={STATUS_COLORS[enrollment.status]}>{STATUS_LABELS[enrollment.status]}</Badge></div>
              <div><span className="text-gray-500">Progress:</span> <span className="font-medium">{enrollment.progress}%</span></div>
              {enrollment.assessmentScore !== undefined && <div><span className="text-gray-500">Score:</span> <span className="font-medium">{enrollment.assessmentScore}%</span></div>}
              <div><span className="text-gray-500">Enrolled:</span> <span className="font-medium">{new Date(enrollment.enrolledAt).toLocaleDateString()}</span></div>
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700">Actions:</h4>
            {enrollment.status === 'pending' && (
              <div className="space-y-3">
                <div><Label>Assign Batch</Label><Input value={batch} onChange={e => setBatch(e.target.value)} placeholder="e.g. WEL-2025-B2" className="mt-1" /></div>
                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={approveEnrollment}><CheckCircle className="h-4 w-4 mr-2" /> Approve</Button>
                  <Button variant="destructive" className="flex-1" onClick={rejectEnrollment}>Reject</Button>
                </div>
              </div>
            )}
            {enrollment.status === 'approved' && (
              <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={startTraining}><GraduationCap className="h-4 w-4 mr-2" /> Start Training</Button>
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
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={completeTraining}><CheckCircle className="h-4 w-4 mr-2" /> Mark as Completed</Button>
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
                <Button className="w-full bg-amber-600 hover:bg-amber-700" onClick={certifyCandidate}><Award className="h-4 w-4 mr-2" /> Generate Certificate</Button>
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
              <div className="bg-red-50 rounded-lg p-4 text-center"><p className="font-medium text-red-700">Enrollment Rejected</p></div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== Edit Course Content & Assessment Dialog =====
function EditCourseDialog({ course, onClose }: { course: TrainingCourse; onClose: () => void }) {
  const { updateTrainingCourse } = useAppStore();
  const [modules, setModules] = useState<CourseModule[]>(course.curriculum || []);
  const [assessment, setAssessment] = useState<CourseAssessment | null>(course.assessment || null);
  const [activeTab, setActiveTab] = useState<'curriculum' | 'assessment'>('curriculum');

  const addModule = () => {
    const newModule: CourseModule = {
      id: 'm' + Date.now(),
      title: '',
      description: '',
      order: modules.length + 1,
      lessons: [],
    };
    setModules([...modules, newModule]);
  };

  const updateModule = (idx: number, updates: Partial<CourseModule>) => {
    const newModules = [...modules];
    newModules[idx] = { ...newModules[idx], ...updates };
    setModules(newModules);
  };

  const removeModule = (idx: number) => {
    setModules(modules.filter((_, i) => i !== idx));
  };

  const addLesson = (moduleIdx: number, type: 'video' | 'pdf' | 'assignment') => {
    const newLesson: CourseLesson = {
      id: 'l' + Date.now(),
      title: '',
      type,
      duration: type === 'video' ? '30 min' : type === 'pdf' ? '15 min' : '60 min',
    };
    const newModules = [...modules];
    newModules[moduleIdx] = {
      ...newModules[moduleIdx],
      lessons: [...newModules[moduleIdx].lessons, newLesson],
    };
    setModules(newModules);
  };

  const updateLesson = (moduleIdx: number, lessonIdx: number, updates: Partial<CourseLesson>) => {
    const newModules = [...modules];
    newModules[moduleIdx].lessons[lessonIdx] = { ...newModules[moduleIdx].lessons[lessonIdx], ...updates };
    setModules(newModules);
  };

  const removeLesson = (moduleIdx: number, lessonIdx: number) => {
    const newModules = [...modules];
    newModules[moduleIdx] = { ...newModules[moduleIdx], lessons: newModules[moduleIdx].lessons.filter((_, i) => i !== lessonIdx) };
    setModules(newModules);
  };

  const addQuestion = () => {
    const newQ: AssessmentQuestion = {
      id: 'q' + Date.now(),
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      marks: 20,
    };
    setAssessment(prev => prev ? {
      ...prev,
      questions: [...prev.questions, newQ],
    } : {
      id: 'as' + Date.now(),
      title: `${course.title} Assessment`,
      description: 'Final assessment',
      passMark: 60,
      totalMarks: 100,
      duration: '60 minutes',
      questions: [newQ],
    });
  };

  const updateQuestion = (qIdx: number, updates: Partial<AssessmentQuestion>) => {
    if (!assessment) return;
    const newQuestions = [...assessment.questions];
    newQuestions[qIdx] = { ...newQuestions[qIdx], ...updates };
    setAssessment({ ...assessment, questions: newQuestions });
  };

  const removeQuestion = (qIdx: number) => {
    if (!assessment) return;
    setAssessment({ ...assessment, questions: assessment.questions.filter((_, i) => i !== qIdx) });
  };

  const handleSave = () => {
    updateTrainingCourse(course.id, { curriculum: modules, assessment: assessment || undefined, updatedAt: new Date().toISOString() });
    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit: {course.title}</DialogTitle>
          <DialogDescription>Manage curriculum content and assessment</DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button variant={activeTab === 'curriculum' ? 'default' : 'outline'} size="sm" onClick={() => setActiveTab('curriculum')}>
            <BookOpen className="h-4 w-4 mr-1" /> Curriculum
          </Button>
          <Button variant={activeTab === 'assessment' ? 'default' : 'outline'} size="sm" onClick={() => setActiveTab('assessment')}>
            <ClipboardList className="h-4 w-4 mr-1" /> Assessment
          </Button>
        </div>

        {activeTab === 'curriculum' && (
          <div className="space-y-4">
            {modules.map((mod, mi) => (
              <div key={mod.id} className="border rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">Module {mi + 1}</Badge>
                  <Button variant="ghost" size="sm" className="text-red-500 h-7" onClick={() => removeModule(mi)}><Trash2 className="h-3 w-3" /></Button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Module Title</Label><Input value={mod.title} onChange={e => updateModule(mi, { title: e.target.value })} placeholder="Module title" className="mt-1" /></div>
                  <div><Label>Duration</Label><Input value={mod.duration || ''} onChange={e => updateModule(mi, { duration: e.target.value })} placeholder="e.g. 4 hours" className="mt-1" /></div>
                </div>
                <div><Label>Description</Label><Input value={mod.description} onChange={e => updateModule(mi, { description: e.target.value })} placeholder="Module description" className="mt-1" /></div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Lessons ({mod.lessons.length})</Label>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => addLesson(mi, 'video')}><Play className="h-3 w-3 mr-1" /> Video</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => addLesson(mi, 'pdf')}><FileText className="h-3 w-3 mr-1" /> PDF</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => addLesson(mi, 'assignment')}><ClipboardList className="h-3 w-3 mr-1" /> Assignment</Button>
                    </div>
                  </div>
                  {mod.lessons.map((lesson, li) => (
                    <div key={lesson.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                      {lesson.type === 'video' && <Play className="h-4 w-4 text-purple-500 shrink-0" />}
                      {lesson.type === 'pdf' && <FileText className="h-4 w-4 text-orange-500 shrink-0" />}
                      {lesson.type === 'assignment' && <ClipboardList className="h-4 w-4 text-emerald-500 shrink-0" />}
                      <Input value={lesson.title} onChange={e => updateLesson(mi, li, { title: e.target.value })} placeholder="Lesson title" className="h-8 text-sm flex-1" />
                      {lesson.type === 'video' && <Input value={lesson.url || ''} onChange={e => updateLesson(mi, li, { url: e.target.value })} placeholder="Video URL" className="h-8 text-sm w-32" />}
                      <Input value={lesson.duration || ''} onChange={e => updateLesson(mi, li, { duration: e.target.value })} placeholder="Duration" className="h-8 text-sm w-20" />
                      <Button variant="ghost" size="sm" className="text-red-500 h-7 w-7 p-0" onClick={() => removeLesson(mi, li)}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full" onClick={addModule}><PlusCircle className="h-4 w-4 mr-2" /> Add Module</Button>
          </div>
        )}

        {activeTab === 'assessment' && (
          <div className="space-y-4">
            {assessment ? (
              <>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Title</Label><Input value={assessment.title} onChange={e => setAssessment({ ...assessment, title: e.target.value })} className="mt-1" /></div>
                  <div><Label>Pass Mark (%)</Label><Input type="number" value={assessment.passMark} onChange={e => setAssessment({ ...assessment, passMark: parseInt(e.target.value) || 0 })} className="mt-1" /></div>
                  <div><Label>Duration</Label><Input value={assessment.duration || ''} onChange={e => setAssessment({ ...assessment, duration: e.target.value })} placeholder="60 minutes" className="mt-1" /></div>
                </div>
                <div><Label>Description</Label><Textarea value={assessment.description} onChange={e => setAssessment({ ...assessment, description: e.target.value })} className="mt-1" rows={2} /></div>
                
                <Separator />
                <div className="flex items-center justify-between">
                  <Label className="font-semibold">Questions ({assessment.questions.length})</Label>
                  <Button size="sm" variant="outline" onClick={addQuestion}><PlusCircle className="h-3 w-3 mr-1" /> Add Question</Button>
                </div>
                
                {assessment.questions.map((q, qi) => (
                  <div key={q.id} className="border rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">Q{qi + 1}</Badge>
                      <Button variant="ghost" size="sm" className="text-red-500 h-7" onClick={() => removeQuestion(qi)}><Trash2 className="h-3 w-3" /></Button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="col-span-3"><Label>Question</Label><Input value={q.question} onChange={e => updateQuestion(qi, { question: e.target.value })} className="mt-1" placeholder="Enter question" /></div>
                      <div><Label>Marks</Label><Input type="number" value={q.marks} onChange={e => updateQuestion(qi, { marks: parseInt(e.target.value) || 0 })} className="mt-1" /></div>
                    </div>
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input type="radio" name={`correct-${q.id}`} checked={q.correctAnswer === oi} onChange={() => updateQuestion(qi, { correctAnswer: oi })} className="shrink-0" />
                        <Input value={opt} onChange={e => {
                          const newOpts = [...q.options];
                          newOpts[oi] = e.target.value;
                          updateQuestion(qi, { options: newOpts });
                        }} placeholder={`Option ${oi + 1}`} className="h-8 text-sm" />
                      </div>
                    ))}
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center py-8">
                <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">No assessment configured yet.</p>
                <Button onClick={addQuestion}><PlusCircle className="h-4 w-4 mr-2" /> Create Assessment</Button>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1 bg-purple-600 hover:bg-purple-700" onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ===== Assign Course Dialog =====
function AssignCourseDialog({ assignment, onClose, agencyId, agencyName }: { assignment: TrainingAssignment; onClose: () => void; agencyId: string; agencyName: string }) {
  const { getCoursesByAgency, updateTrainingAssignment, addTrainingEnrollment, addNotification } = useAppStore();
  const courses = getCoursesByAgency(agencyId);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [batch, setBatch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const notify = (userId: string, title: string, message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    addNotification({ id: 'n' + Date.now() + Math.random(), userId, title, message, type, read: false, createdAt: new Date().toISOString() });
  };

  const handleAssign = () => {
    if (!selectedCourseId || !batch) return;
    const now = new Date().toISOString();
    const selectedCourse = courses.find(c => c.id === selectedCourseId);

    // 1. Update the TrainingAssignment
    updateTrainingAssignment(assignment.id, {
      status: 'course_assigned',
      assignedCourseId: selectedCourseId,
      assignedBatch: batch,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      updatedAt: now,
    });

    // 2. Create a TrainingEnrollment
    addTrainingEnrollment({
      id: 'te' + Date.now(),
      courseId: selectedCourseId,
      candidateId: assignment.candidateId,
      agencyId,
      status: 'pending',
      enrollmentType: 'recruiter_assigned',
      batch,
      applicationId: assignment.id,
      enrolledAt: now,
      progress: 0,
      completedLessons: [],
      completedModules: [],
    });

    // 3. Notify candidate
    notify(
      assignment.candidateId,
      'Course Assigned',
      `You have been assigned ${selectedCourse?.title || 'a course'} by ${agencyName}`,
      'info'
    );

    // 4. Notify recruiter
    notify(
      assignment.recruiterId,
      'Candidate Assigned Course',
      `${assignment.candidate?.name || 'Candidate'} has been assigned course ${selectedCourse?.title || ''} at ${agencyName}`,
      'info'
    );

    onClose();
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Training Course</DialogTitle>
          <DialogDescription>Assign a course to {assignment.candidate?.name || 'this candidate'}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          {/* Candidate Info (read-only) */}
          <div className="bg-amber-50 rounded-lg p-4">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-gray-500">Name:</span> <span className="font-medium">{assignment.candidate?.name}</span></div>
              <div><span className="text-gray-500">Passport:</span> <span className="font-medium">{assignment.candidate?.passportNo}</span></div>
              <div><span className="text-gray-500">Required Skill:</span> <span className="font-medium">{assignment.requiredSkill}</span></div>
              <div><span className="text-gray-500">Recruiter:</span> <span className="font-medium">{assignment.recruiter?.agency || assignment.recruiter?.name}</span></div>
              {assignment.deadline && <div className="col-span-2"><span className="text-gray-500">Deadline:</span> <span className="font-medium">{new Date(assignment.deadline).toLocaleDateString()}</span></div>}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label>Select Training Course *</Label>
              <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Choose a course..." /></SelectTrigger>
                <SelectContent>
                  {courses.map(c => (
                    <SelectItem key={c.id} value={c.id}>{c.title} ({c.category} • {c.level})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {courses.length === 0 && <p className="text-xs text-yellow-600 mt-1">No courses available. Create a course first.</p>}
            </div>
            <div>
              <Label>Assign Batch *</Label>
              <Input value={batch} onChange={e => setBatch(e.target.value)} placeholder="e.g. WEL-2025-B3" className="mt-1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Start Date</Label>
                <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1" />
              </div>
              <div>
                <Label>End Date</Label>
                <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1" />
              </div>
            </div>
          </div>

          <Button
            className="w-full bg-purple-600 hover:bg-purple-700"
            onClick={handleAssign}
            disabled={!selectedCourseId || !batch}
          >
            <BookOpen className="h-4 w-4 mr-2" /> Assign Course
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
