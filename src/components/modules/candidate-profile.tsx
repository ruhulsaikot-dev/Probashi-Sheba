'use client';

import { useState } from 'react';
import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { User, Mail, Phone, MapPin, Calendar, Shield, Briefcase, GraduationCap, Award, FileText, Upload, Download, Edit, Save, X } from 'lucide-react';

export default function CandidateProfile() {
  const { currentUser, updateUser, getApplicationsByCandidate, getEnrollmentsByCandidate, returnees, addNotification } = useAppStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [editingPersonal, setEditingPersonal] = useState(false);
  const [editingPassport, setEditingPassport] = useState(false);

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

  if (!currentUser) return null;

  const applications = getApplicationsByCandidate(currentUser.id);
  const enrollments = getEnrollmentsByCandidate(currentUser.id);
  const returneeProfile = returnees.find(r => r.userId === currentUser.id);

  // Quick stats
  const totalApplications = applications.length;
  const inProgress = applications.filter(a => !['completed', 'rejected'].includes(a.status)).length;
  const trainingPrograms = enrollments.length;
  const completed = applications.filter(a => a.status === 'completed').length;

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
            <CardHeader>
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-emerald-600" />
                Skills & Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Skills */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3">Skills</h3>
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
              </div>

              <Separator />

              {/* Experience */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Experience</h3>
                <p className="text-sm text-gray-700">{currentUser.experience || 'No experience description provided.'}</p>
              </div>

              <Separator />

              {/* Preferred Category */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Preferred Category</h3>
                {currentUser.preferredCategory ? (
                  <Badge className="bg-emerald-100 text-emerald-800 border-0 text-sm py-1 px-3">
                    {currentUser.preferredCategory}
                  </Badge>
                ) : (
                  <p className="text-sm text-gray-400">No preferred category set.</p>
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
