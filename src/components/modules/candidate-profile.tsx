'use client';

import { useState, useMemo } from 'react';
import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { SKILL_OPTIONS, TRAINING_CATEGORIES } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { User, Mail, Phone, MapPin, Calendar, Shield, Briefcase, GraduationCap, Award, FileText, Upload, Download, Edit, Save, X, Plus, Check, Clock, ChevronRight } from 'lucide-react';

const XIcon = X;

// Workflow timeline steps
const WORKFLOW_STEPS = [
  { key: 'applied', label: 'Applied', icon: Briefcase },
  { key: 'screening', label: 'Screening', icon: User },
  { key: 'training_assigned', label: 'Training Assigned', icon: GraduationCap },
  { key: 'training_completed', label: 'Training Completed', icon: Award },
  { key: 'visa_assigned', label: 'Visa Processing', icon: Shield },
  { key: 'ticket_assigned', label: 'Ticket Processing', icon: FileText },
  { key: 'completed', label: 'Completed', icon: Check },
] as const;

function getWorkflowStepIndex(status: string): number {
  const idx = WORKFLOW_STEPS.findIndex(s => s.key === status);
  if (idx >= 0) return idx;
  // Map related statuses to their step
  if (status === 'training_required') return 1; // still in screening phase
  if (status === 'visa_completed') return 4; // visa step done
  if (status === 'ticket_completed') return 5; // ticket step done
  if (status === 'rejected') return -1;
  return 0;
}

export default function CandidateProfile() {
  const { currentUser, updateUser, getApplicationsByCandidate, getEnrollmentsByCandidate, getAssignmentsByCandidate, returnees, addNotification } = useAppStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [editingPassport, setEditingPassport] = useState(false);
  const [editingSkills, setEditingSkills] = useState(false);
  const [editingExperience, setEditingExperience] = useState(false);
  const [editingCategory, setEditingCategory] = useState(false);

  const [personalForm, setPersonalForm] = useState({
    name: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
  });

  const [passportForm, setPassportForm] = useState({
    passportNo: '',
    passportExpiry: '',
    nationality: '',
  });

  // Skills edit state
  const [skillInput, setSkillInput] = useState('');
  const [editedSkills, setEditedSkills] = useState<string[]>([]);

  // Experience edit state
  const [editedExperience, setEditedExperience] = useState('');

  // Category edit state
  const [editedCategory, setEditedCategory] = useState('');

  // Derived data - computed before early return to satisfy rules of hooks
  const userId = currentUser?.id || '';
  const applications = userId ? getApplicationsByCandidate(userId) : [];
  const enrollments = userId ? getEnrollmentsByCandidate(userId) : [];
  const assignments = userId ? getAssignmentsByCandidate(userId) : [];
  const returneeProfile = currentUser ? returnees.find(r => r.userId === currentUser.id) : undefined;

  // Profile completeness calculation
  const completenessFields = useMemo(() => {
    if (!currentUser) return [];
    const fields = [
      { name: 'Full Name', filled: !!currentUser.name },
      { name: 'Email', filled: !!currentUser.email },
      { name: 'Phone', filled: !!currentUser.phone },
      { name: 'Date of Birth', filled: !!currentUser.dateOfBirth },
      { name: 'Address', filled: !!currentUser.address },
      { name: 'Passport Number', filled: !!currentUser.passportNo },
      { name: 'Passport Expiry', filled: !!currentUser.passportExpiry },
      { name: 'Nationality', filled: !!currentUser.nationality },
      { name: 'Skills', filled: !!(currentUser.skills && currentUser.skills.length > 0) },
      { name: 'Experience', filled: !!currentUser.experience },
      { name: 'Preferred Category', filled: !!currentUser.preferredCategory },
      { name: 'Documents', filled: !!(currentUser.documents && currentUser.documents.length > 0) },
    ];
    return fields;
  }, [currentUser]);

  const completenessPercentage = useMemo(() => {
    if (completenessFields.length === 0) return 0;
    const filledCount = completenessFields.filter(f => f.filled).length;
    return Math.round((filledCount / completenessFields.length) * 100);
  }, [completenessFields]);

  const missingFields = useMemo(() => {
    return completenessFields.filter(f => !f.filled).map(f => f.name);
  }, [completenessFields]);

  // Autocomplete suggestions for skills
  const skillSuggestions = useMemo(() => {
    if (!skillInput.trim()) return [];
    const input = skillInput.trim().toLowerCase();
    return SKILL_OPTIONS.filter(
      s => s.toLowerCase().includes(input) && !editedSkills.includes(s)
    ).slice(0, 8);
  }, [skillInput, editedSkills]);

  // Determine the most advanced workflow step across all applications
  const mostAdvancedStepIndex = useMemo(() => {
    if (applications.length === 0) return -1;
    let maxIdx = -1;
    for (const app of applications) {
      const idx = getWorkflowStepIndex(app.status);
      if (app.status !== 'rejected' && idx > maxIdx) {
        maxIdx = idx;
      }
    }
    return maxIdx;
  }, [applications]);

  if (!currentUser) return null;

  // Quick stats
  const totalApplications = applications.length;
  const inProgress = applications.filter(a => !['completed', 'rejected'].includes(a.status)).length;
  const trainingPrograms = enrollments.length;
  const completed = applications.filter(a => a.status === 'completed').length;

  // Pending training assignments
  const pendingAssignments = assignments.filter(a => a.status === 'pending' || a.status === 'course_assigned');

  // Initialize personal form when entering edit mode
  const startEditPersonal = () => {
    setPersonalForm({
      name: currentUser.name || '',
      email: currentUser.email || '',
      phone: currentUser.phone || '',
      dateOfBirth: currentUser.dateOfBirth || '',
      address: currentUser.address || '',
    });
    setEditingPersonal(true);
  };

  const savePersonal = () => {
    updateUser(currentUser.id, {
      name: personalForm.name,
      email: personalForm.email,
      phone: personalForm.phone,
      dateOfBirth: personalForm.dateOfBirth,
      address: personalForm.address,
    });
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser.id,
      title: 'Profile Updated',
      message: 'Your personal information has been updated successfully.',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setEditingPersonal(false);
  };

  const startEditPassport = () => {
    setPassportForm({
      passportNo: currentUser.passportNo || '',
      passportExpiry: currentUser.passportExpiry || '',
      nationality: currentUser.nationality || '',
    });
    setEditingPassport(true);
  };

  const savePassport = () => {
    updateUser(currentUser.id, {
      passportNo: passportForm.passportNo,
      passportExpiry: passportForm.passportExpiry,
      nationality: passportForm.nationality,
    });
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser.id,
      title: 'Passport Info Updated',
      message: 'Your passport information has been updated successfully.',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setEditingPassport(false);
  };

  // Skills edit handlers
  const startEditSkills = () => {
    setEditedSkills([...(currentUser.skills || [])]);
    setSkillInput('');
    setEditingSkills(true);
  };

  const addSkill = (skill: string) => {
    if (skill.trim() && !editedSkills.includes(skill.trim())) {
      setEditedSkills([...editedSkills, skill.trim()]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    setEditedSkills(editedSkills.filter(s => s !== skill));
  };

  const saveSkills = () => {
    updateUser(currentUser.id, { skills: [...editedSkills] });
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser.id,
      title: 'Skills Updated',
      message: 'Your skills have been updated successfully.',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setEditingSkills(false);
    setSkillInput('');
  };

  // Experience edit handlers
  const startEditExperience = () => {
    setEditedExperience(currentUser.experience || '');
    setEditingExperience(true);
  };

  const saveExperience = () => {
    updateUser(currentUser.id, { experience: editedExperience });
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser.id,
      title: 'Experience Updated',
      message: 'Your experience has been updated successfully.',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setEditingExperience(false);
  };

  // Category edit handlers
  const startEditCategory = () => {
    setEditedCategory(currentUser.preferredCategory || '');
    setEditingCategory(true);
  };

  const saveCategory = () => {
    updateUser(currentUser.id, { preferredCategory: editedCategory });
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser.id,
      title: 'Preferred Category Updated',
      message: 'Your preferred category has been updated successfully.',
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setEditingCategory(false);
  };

  // Get current workflow stage from applications
  const currentStage = applications.length > 0
    ? applications.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0]
    : null;

  const initials = currentUser.name
    ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  // Document type badge color
  const docTypeColors: Record<string, string> = {
    cv: 'bg-blue-100 text-blue-800',
    passport: 'bg-amber-100 text-amber-800',
    certificate: 'bg-emerald-100 text-emerald-800',
    visa: 'bg-purple-100 text-purple-800',
    other: 'bg-gray-100 text-gray-800',
  };

  const handleMockUpload = () => {
    const newDoc = {
      id: `doc-${Date.now()}`,
      name: `Document_${(currentUser.documents || []).length + 1}.pdf`,
      type: 'other' as const,
      fileName: `Document_${(currentUser.documents || []).length + 1}.pdf`,
      uploadedAt: new Date().toISOString(),
    };
    updateUser(currentUser.id, {
      documents: [...(currentUser.documents || []), newDoc],
    });
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser.id,
      title: 'Document Uploaded',
      message: `"${newDoc.name}" has been uploaded successfully.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 h-28 sm:h-32" />
        <div className="px-4 sm:px-6 pb-6 -mt-12 sm:-mt-14">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <Avatar className="h-20 w-20 sm:h-28 sm:w-28 border-4 border-white shadow-lg">
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl sm:text-3xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{currentUser.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="flex items-center gap-1 text-sm text-gray-500">
                  <Mail className="h-3.5 w-3.5" />
                  {currentUser.email}
                </span>
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0">Job Seeker</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                {currentUser.passportNo && (
                  <span className="flex items-center gap-1">
                    <Shield className="h-3.5 w-3.5" />
                    Passport: {currentUser.passportNo}
                  </span>
                )}
                {currentStage && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5" />
                    Stage: <Badge variant="outline" className={`text-xs ${STATUS_COLORS[currentStage.status] || 'bg-gray-100 text-gray-800'}`}>{STATUS_LABELS[currentStage.status] || currentStage.status}</Badge>
                  </span>
                )}
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-emerald-200 text-emerald-700 hover:bg-emerald-50"
              onClick={() => setActiveTab('personal')}
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit Profile
            </Button>
          </div>
        </div>
      </Card>

      {/* Tabs Section */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="overflow-x-auto">
          <TabsList className="w-full flex flex-nowrap gap-1 bg-gray-100/60 p-1 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm flex-1 min-w-fit">Overview</TabsTrigger>
            <TabsTrigger value="personal" className="text-xs sm:text-sm flex-1 min-w-fit">Personal Info</TabsTrigger>
            <TabsTrigger value="passport" className="text-xs sm:text-sm flex-1 min-w-fit">Passport</TabsTrigger>
            <TabsTrigger value="skills" className="text-xs sm:text-sm flex-1 min-w-fit">Skills & Exp</TabsTrigger>
            <TabsTrigger value="training" className="text-xs sm:text-sm flex-1 min-w-fit">Training</TabsTrigger>
            <TabsTrigger value="jobs" className="text-xs sm:text-sm flex-1 min-w-fit">Applied Jobs</TabsTrigger>
            <TabsTrigger value="certificates" className="text-xs sm:text-sm flex-1 min-w-fit">Certificates</TabsTrigger>
            <TabsTrigger value="documents" className="text-xs sm:text-sm flex-1 min-w-fit">Documents</TabsTrigger>
          </TabsList>
        </div>

        {/* ========== Tab 1: Overview ========== */}
        <TabsContent value="overview" className="space-y-4">
          {/* Profile Completeness */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Award className="h-4 w-4 text-emerald-600" />
                  Profile Completeness
                </h3>
                <span className="text-sm font-bold text-emerald-600">{completenessPercentage}%</span>
              </div>
              <Progress value={completenessPercentage} className="h-2.5 mb-3" />
              {missingFields.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500">Complete these to improve your profile:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {missingFields.map(field => (
                      <Badge key={field} variant="outline" className="text-xs border-amber-300 text-amber-700 bg-amber-50">
                        <Plus className="h-3 w-3 mr-1" />
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {completenessPercentage === 100 && (
                <p className="text-xs text-emerald-600 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  Your profile is complete! Great job.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Profile Overview Card */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-600" />
                Profile Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Full Name:</span>
                  <span className="font-medium">{currentUser.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Email:</span>
                  <span className="font-medium">{currentUser.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Phone:</span>
                  <span className="font-medium">{currentUser.phone || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Date of Birth:</span>
                  <span className="font-medium">{currentUser.dateOfBirth ? new Date(currentUser.dateOfBirth).toLocaleDateString() : 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Nationality:</span>
                  <span className="font-medium">{currentUser.nationality || 'Not provided'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Briefcase className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-500">Preferred Category:</span>
                  <span className="font-medium">{currentUser.preferredCategory || 'Not set'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-3">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                </div>
                <div className="text-2xl font-bold">{totalApplications}</div>
                <div className="text-sm text-gray-500">Total Applications</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center mb-3">
                  <FileText className="h-5 w-5 text-yellow-600" />
                </div>
                <div className="text-2xl font-bold">{inProgress}</div>
                <div className="text-sm text-gray-500">In Progress</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center mb-3">
                  <GraduationCap className="h-5 w-5 text-purple-600" />
                </div>
                <div className="text-2xl font-bold">{trainingPrograms}</div>
                <div className="text-sm text-gray-500">Training Programs</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center mb-3">
                  <Award className="h-5 w-5 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold">{completed}</div>
                <div className="text-sm text-gray-500">Completed</div>
              </CardContent>
            </Card>
          </div>

          {/* My Journey - Workflow Timeline */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <ChevronRight className="h-5 w-5 text-emerald-600" />
                My Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mostAdvancedStepIndex >= 0 ? (
                <div className="flex flex-col">
                  {WORKFLOW_STEPS.map((step, idx) => {
                    const isCompleted = idx < mostAdvancedStepIndex;
                    const isCurrent = idx === mostAdvancedStepIndex;
                    const isFuture = idx > mostAdvancedStepIndex;
                    const StepIcon = step.icon;

                    return (
                      <div key={step.key} className="flex items-start gap-3">
                        {/* Circle + Line */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                              isCompleted
                                ? 'bg-emerald-500 border-emerald-500'
                                : isCurrent
                                ? 'bg-white border-emerald-500 ring-2 ring-emerald-200'
                                : 'bg-white border-gray-200'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-4 w-4 text-white" />
                            ) : isCurrent ? (
                              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            ) : (
                              <StepIcon className="h-3.5 w-3.5 text-gray-300" />
                            )}
                          </div>
                          {idx < WORKFLOW_STEPS.length - 1 && (
                            <div
                              className={`w-0.5 h-8 ${
                                isCompleted ? 'bg-emerald-400' : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>
                        {/* Label */}
                        <div className={`pt-1 text-sm font-medium ${
                          isCompleted ? 'text-emerald-700' : isCurrent ? 'text-emerald-600' : 'text-gray-400'
                        }`}>
                          {step.label}
                          {isCurrent && (
                            <span className="ml-2 text-xs font-normal text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
                              Current
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6">
                  <ChevronRight className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No application journey yet.</p>
                  <p className="text-xs text-gray-300 mt-1">Apply for a job to start your journey.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 2: Personal Info ========== */}
        <TabsContent value="personal" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <User className="h-5 w-5 text-emerald-600" />
                Personal Information
              </CardTitle>
              {!editingPersonal ? (
                <Button variant="outline" size="sm" onClick={startEditPersonal}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={savePersonal} className="bg-emerald-600 hover:bg-emerald-700">
                    <Save className="h-4 w-4 mr-1" />
                    Save
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditingPersonal(false)}>
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {editingPersonal ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={personalForm.name} onChange={e => setPersonalForm(f => ({ ...f, name: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={personalForm.email} onChange={e => setPersonalForm(f => ({ ...f, email: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" value={personalForm.phone} onChange={e => setPersonalForm(f => ({ ...f, phone: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input id="dob" type="date" value={personalForm.dateOfBirth} onChange={e => setPersonalForm(f => ({ ...f, dateOfBirth: e.target.value }))} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={personalForm.address} onChange={e => setPersonalForm(f => ({ ...f, address: e.target.value }))} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Full Name:</span>
                    <span className="font-medium">{currentUser.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Email:</span>
                    <span className="font-medium">{currentUser.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Phone:</span>
                    <span className="font-medium">{currentUser.phone || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Date of Birth:</span>
                    <span className="font-medium">{currentUser.dateOfBirth ? new Date(currentUser.dateOfBirth).toLocaleDateString() : 'Not provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm sm:col-span-2">
                    <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Address:</span>
                    <span className="font-medium">{currentUser.address || 'Not provided'}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 3: Passport Info ========== */}
        <TabsContent value="passport" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-600" />
                Passport Information
              </CardTitle>
              {!editingPassport ? (
                <Button variant="outline" size="sm" onClick={startEditPassport}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button size="sm" onClick={savePassport} className="bg-emerald-600 hover:bg-emerald-700">
                    <Save className="h-4 w-4 mr-1" />
                    Save
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditingPassport(false)}>
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {editingPassport ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="passportNo">Passport Number</Label>
                    <Input id="passportNo" value={passportForm.passportNo} onChange={e => setPassportForm(f => ({ ...f, passportNo: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="passportExpiry">Expiry Date</Label>
                    <Input id="passportExpiry" type="date" value={passportForm.passportExpiry} onChange={e => setPassportForm(f => ({ ...f, passportExpiry: e.target.value }))} />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="nationality">Nationality</Label>
                    <Input id="nationality" value={passportForm.nationality} onChange={e => setPassportForm(f => ({ ...f, nationality: e.target.value }))} />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Passport Number:</span>
                    <span className="font-medium">{currentUser.passportNo || 'Not provided'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Expiry Date:</span>
                    <span className="font-medium">
                      {currentUser.passportExpiry ? new Date(currentUser.passportExpiry).toLocaleDateString() : 'Not provided'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500">Nationality:</span>
                    <span className="font-medium">{currentUser.nationality || 'Not provided'}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 4: Skills & Experience ========== */}
        <TabsContent value="skills" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-emerald-600" />
                Skills & Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Skills */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-500">Skills</h3>
                  {!editingSkills && (
                    <Button variant="outline" size="sm" onClick={startEditSkills}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  )}
                </div>
                {editingSkills ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          placeholder="Type a skill..."
                          value={skillInput}
                          onChange={e => setSkillInput(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && skillInput.trim()) {
                              e.preventDefault();
                              addSkill(skillInput.trim());
                            }
                          }}
                        />
                        {skillSuggestions.length > 0 && (
                          <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                            {skillSuggestions.map(suggestion => (
                              <button
                                key={suggestion}
                                className="w-full text-left px-3 py-2 text-sm hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
                                onClick={() => addSkill(suggestion)}
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <Button
                        size="sm"
                        onClick={() => { if (skillInput.trim()) addSkill(skillInput.trim()); }}
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    {editedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {editedSkills.map((skill, i) => (
                          <Badge key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 pr-1.5">
                            <span>{skill}</span>
                            <button onClick={() => removeSkill(skill)} className="ml-1 hover:text-red-500">
                              <XIcon className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button size="sm" onClick={saveSkills} className="bg-emerald-600 hover:bg-emerald-700">
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setEditingSkills(false); setSkillInput(''); }}>
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {currentUser.skills && currentUser.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {currentUser.skills.map((skill, i) => (
                          <Badge key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">No skills listed yet.</p>
                    )}
                  </>
                )}
              </div>

              <Separator />

              {/* Experience */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-500">Experience</h3>
                  {!editingExperience && (
                    <Button variant="outline" size="sm" onClick={startEditExperience}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  )}
                </div>
                {editingExperience ? (
                  <div className="space-y-3">
                    <textarea
                      className="w-full min-h-[100px] rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-y"
                      placeholder="Describe your experience..."
                      value={editedExperience}
                      onChange={e => setEditedExperience(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={saveExperience} className="bg-emerald-600 hover:bg-emerald-700">
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEditingExperience(false)}>
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-700">{currentUser.experience || 'No experience description provided.'}</p>
                )}
              </div>

              <Separator />

              {/* Preferred Category */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-gray-500">Preferred Category</h3>
                  {!editingCategory && (
                    <Button variant="outline" size="sm" onClick={startEditCategory}>
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  )}
                </div>
                {editingCategory ? (
                  <div className="space-y-3">
                    <select
                      className="w-full h-9 rounded-md border border-gray-200 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      value={editedCategory}
                      onChange={e => setEditedCategory(e.target.value)}
                    >
                      <option value="">Select a category</option>
                      {TRAINING_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={saveCategory} className="bg-emerald-600 hover:bg-emerald-700">
                        <Save className="h-4 w-4 mr-1" />
                        Save
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setEditingCategory(false)}>
                        <X className="h-4 w-4 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {currentUser.preferredCategory ? (
                      <Badge className="bg-emerald-100 text-emerald-800 border-0 text-sm py-1 px-3">
                        {currentUser.preferredCategory}
                      </Badge>
                    ) : (
                      <p className="text-sm text-gray-400">No preferred category set.</p>
                    )}
                  </>
                )}
              </div>

              {/* Returnee Migrant Info */}
              {returneeProfile && (
                <>
                  <Separator />
                  <div>
                    <h3 className="text-sm font-medium text-emerald-600 mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Returnee Migrant Information
                    </h3>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-gray-500">Previous Country:</span>
                          <span className="ml-2 font-medium">
                            {countryFlagsMap[returneeProfile.previousCountry] || ''} {returneeProfile.previousCountry}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Previous Job Role:</span>
                          <span className="ml-2 font-medium">{returneeProfile.previousJobRole}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Experience Years:</span>
                          <span className="ml-2 font-medium">{returneeProfile.experienceYears} years</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Approval Status:</span>
                          <Badge className={`ml-2 ${STATUS_COLORS[returneeProfile.approvalStatus] || 'bg-gray-100 text-gray-800'} border-0`}>
                            {returneeProfile.approvalStatus === 'approved' ? '✅ Approved' : returneeProfile.approvalStatus === 'pending' ? '⏳ Pending' : '❌ Rejected'}
                          </Badge>
                        </div>
                      </div>
                      {returneeProfile.experienceDetails && (
                        <div className="text-sm">
                          <span className="text-gray-500">Experience Details:</span>
                          <p className="mt-1 text-gray-700">{returneeProfile.experienceDetails}</p>
                        </div>
                      )}
                      {returneeProfile.skills.length > 0 && (
                        <div>
                          <span className="text-sm text-gray-500">Returnee Skills:</span>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {returneeProfile.skills.map((skill, i) => (
                              <Badge key={i} variant="outline" className="text-xs border-emerald-300 text-emerald-700">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 5: Training ========== */}
        <TabsContent value="training" className="space-y-4">
          {/* Pending Training Assignments */}
          {pendingAssignments.length > 0 && (
            <Card className="border-0 shadow-sm border-l-4 border-l-amber-400">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-amber-500" />
                  Pending Training Assignments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
                  {pendingAssignments.map(assignment => (
                    <div key={assignment.id} className="border border-amber-200 rounded-lg p-4 bg-amber-50/50 hover:border-amber-300 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                        <div>
                          <h4 className="font-medium text-sm text-amber-900">{assignment.requiredSkill}</h4>
                          <p className="text-xs text-amber-600 mt-0.5">
                            Job: {assignment.job?.title || 'Unknown Job'}
                          </p>
                        </div>
                        <Badge className={`border-0 text-xs shrink-0 ${
                          assignment.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {assignment.status === 'pending' ? '⏳ Pending' : '📋 Course Assigned'}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Briefcase className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-gray-500">Recruiter:</span>
                          <span className="font-medium">{assignment.recruiter?.name || assignment.recruiterId}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <GraduationCap className="h-3.5 w-3.5 text-amber-500" />
                          <span className="text-gray-500">Training Agency:</span>
                          <span className="font-medium">{assignment.trainingAgency?.name || assignment.trainingAgencyId}</span>
                        </div>
                        {assignment.deadline && (
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Calendar className="h-3.5 w-3.5 text-amber-500" />
                            <span className="text-gray-500">Deadline:</span>
                            <span className="font-medium">{new Date(assignment.deadline).toLocaleDateString()}</span>
                          </div>
                        )}
                        {assignment.remarks && (
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <FileText className="h-3.5 w-3.5 text-amber-500" />
                            <span className="text-gray-500">Remarks:</span>
                            <span className="font-medium">{assignment.remarks}</span>
                          </div>
                        )}
                      </div>
                      {assignment.course && (
                        <div className="mt-2 pt-2 border-t border-amber-200 text-xs text-amber-700">
                          <span className="text-gray-500">Assigned Course:</span>{' '}
                          <span className="font-medium">{assignment.course.title}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Training Enrollments */}
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-emerald-600" />
                Training Enrollments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {enrollments.length > 0 ? (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
                  {enrollments.map(enrollment => (
                    <div key={enrollment.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                        <div>
                          <h4 className="font-medium text-sm">{enrollment.course?.title || 'Unknown Course'}</h4>
                          <p className="text-xs text-gray-500 mt-0.5">{enrollment.course?.agencyName || 'Unknown Agency'}</p>
                        </div>
                        <Badge className={`${STATUS_COLORS[enrollment.status] || 'bg-gray-100 text-gray-800'} border-0 text-xs shrink-0`}>
                          {STATUS_LABELS[enrollment.status] || enrollment.status}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Progress</span>
                          <span className="font-medium text-gray-700">{enrollment.progress}%</span>
                        </div>
                        <Progress value={enrollment.progress} className="h-2" />
                      </div>
                      {enrollment.assessmentScore !== undefined && (
                        <div className="mt-2 text-xs text-gray-500">
                          Score: <span className="font-medium text-emerald-600">{enrollment.assessmentScore}%</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">No training enrollments yet.</p>
                  <p className="text-xs text-gray-300 mt-1">Apply for jobs that require training to get enrolled.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 6: Applied Jobs ========== */}
        <TabsContent value="jobs" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-emerald-600" />
                Applied Jobs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
                  {applications.map(app => (
                    <div key={app.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-medium text-sm truncate">{app.job?.title || 'Unknown Job'}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            {app.job?.country && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                {countryFlagsMap[app.job.country] || ''} {app.job.country}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <Badge className={`${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'} border-0 text-xs`}>
                            {STATUS_LABELS[app.status] || app.status}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">No job applications yet.</p>
                  <p className="text-xs text-gray-300 mt-1">Browse available jobs and apply to get started.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 7: Certificates ========== */}
        <TabsContent value="certificates" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-600" />
                Certificates
              </CardTitle>
            </CardHeader>
            <CardContent>
              {(() => {
                const certifiedEnrollments = enrollments.filter(e => e.status === 'certified' || e.status === 'completed');
                return certifiedEnrollments.length > 0 ? (
                  <div className="space-y-3">
                    {certifiedEnrollments.map(enrollment => (
                      <div key={enrollment.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                              <Award className="h-5 w-5 text-emerald-600" />
                            </div>
                            <div>
                              <h4 className="font-medium text-sm">{enrollment.course?.title || 'Training Course'}</h4>
                              <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                {enrollment.assessmentScore !== undefined && (
                                  <span>Score: <span className="font-medium text-emerald-600">{enrollment.assessmentScore}%</span></span>
                                )}
                                {enrollment.certificateGeneratedAt && (
                                  <span>Certified: {new Date(enrollment.certificateGeneratedAt).toLocaleDateString()}</span>
                                )}
                                {enrollment.completedAt && (
                                  <span>Completed: {new Date(enrollment.completedAt).toLocaleDateString()}</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <Button variant="outline" size="sm" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 shrink-0">
                            <Download className="h-4 w-4 mr-1" />
                            Download
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Award className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-400">No certificates earned yet.</p>
                    <p className="text-xs text-gray-300 mt-1">Complete training programs with certification to earn certificates.</p>
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== Tab 8: Documents ========== */}
        <TabsContent value="documents" className="space-y-4">
          <Card className="border-0 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-600" />
                Documents
              </CardTitle>
              <Button size="sm" onClick={handleMockUpload} className="bg-emerald-600 hover:bg-emerald-700">
                <Upload className="h-4 w-4 mr-1" />
                Upload
              </Button>
            </CardHeader>
            <CardContent>
              {currentUser.documents && currentUser.documents.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>
                  {currentUser.documents.map(doc => (
                    <div key={doc.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5 text-gray-400" />
                          </div>
                          <div>
                            <h4 className="font-medium text-sm">{doc.name}</h4>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                              <Badge className={`${docTypeColors[doc.type] || 'bg-gray-100 text-gray-800'} border-0 text-xs`}>
                                {doc.type.toUpperCase()}
                              </Badge>
                              <span>Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-gray-400 hover:text-emerald-600 shrink-0">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">No documents uploaded yet.</p>
                  <p className="text-xs text-gray-300 mt-1">Upload your CV, passport copy, certificates, and other documents.</p>
                  <Button size="sm" onClick={handleMockUpload} className="mt-4 bg-emerald-600 hover:bg-emerald-700">
                    <Upload className="h-4 w-4 mr-1" />
                    Upload Document
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
