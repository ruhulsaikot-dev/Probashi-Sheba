'use client';

import { useState, useMemo } from 'react';
import { useAppStore, STATUS_COLORS, STATUS_LABELS, countryFlagsMap } from '@/lib/store';
import { SKILL_OPTIONS, TRAINING_CATEGORIES } from '@/lib/types';
import { useI18n, translateText } from '@/lib/i18n';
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
  if (status === 'training_required') return 1;
  if (status === 'visa_completed') return 4;
  if (status === 'ticket_completed') return 5;
  if (status === 'rejected') return -1;
  return 0;
}

export default function CandidateProfile() {
  const { currentUser, updateUser, getApplicationsByCandidate, getEnrollmentsByCandidate, getAssignmentsByCandidate, returnees, addNotification } = useAppStore();
  const { t } = useI18n();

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

  const [skillInput, setSkillInput] = useState('');
  const [editedSkills, setEditedSkills] = useState<string[]>([]);
  const [editedExperience, setEditedExperience] = useState('');
  const [editedCategory, setEditedCategory] = useState('');

  const userId = currentUser?.id || '';
  const applications = userId ? getApplicationsByCandidate(userId) : [];
  const enrollments = userId ? getEnrollmentsByCandidate(userId) : [];
  const assignments = userId ? getAssignmentsByCandidate(userId) : [];
  const returneeProfile = currentUser ? returnees.find(r => r.userId === currentUser.id) : undefined;

  const completenessFields = useMemo(() => {
    if (!currentUser) return [];
    const fields = [
      { name: t('profile.full_name'), filled: !!currentUser.name },
      { name: t('common.email'), filled: !!currentUser.email },
      { name: t('common.phone'), filled: !!currentUser.phone },
      { name: t('profile.dob_label'), filled: !!currentUser.dateOfBirth },
      { name: t('profile.address_label'), filled: !!currentUser.address },
      { name: t('profile.passport_number'), filled: !!currentUser.passportNo },
      { name: t('profile.expiry_date'), filled: !!currentUser.passportExpiry },
      { name: t('profile.nationality_label'), filled: !!currentUser.nationality },
      { name: t('profile.skills'), filled: !!(currentUser.skills && currentUser.skills.length > 0) },
      { name: t('profile.experience_label'), filled: !!currentUser.experience },
      { name: t('profile.preferred_category'), filled: !!currentUser.preferredCategory },
      { name: t('profile.documents'), filled: !!(currentUser.documents && currentUser.documents.length > 0) },
    ];
    return fields;
  }, [currentUser, t]);

  const completenessPercentage = useMemo(() => {
    if (completenessFields.length === 0) return 0;
    const filledCount = completenessFields.filter(f => f.filled).length;
    return Math.round((filledCount / completenessFields.length) * 100);
  }, [completenessFields]);

  const missingFields = useMemo(() => {
    return completenessFields.filter(f => !f.filled).map(f => f.name);
  }, [completenessFields]);

  const skillSuggestions = useMemo(() => {
    if (!skillInput.trim()) return [];
    const input = skillInput.trim().toLowerCase();
    return SKILL_OPTIONS.filter(
      s => s.toLowerCase().includes(input) && !editedSkills.includes(s)
    ).slice(0, 8);
  }, [skillInput, editedSkills]);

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

  const totalApplications = applications.length;
  const inProgress = applications.filter(a => !['completed', 'rejected'].includes(a.status)).length;
  const trainingPrograms = enrollments.length;
  const completed = applications.filter(a => a.status === 'completed').length;
  const pendingAssignments = assignments.filter(a => a.status === 'pending' || a.status === 'course_assigned');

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
      name: personalForm.name, email: personalForm.email,
      phone: personalForm.phone, dateOfBirth: personalForm.dateOfBirth,
      address: personalForm.address,
    });
    addNotification({ id: `notif-${Date.now()}`, userId: currentUser.id, title: t('profile.profile_updated'), message: t('profile.profile_updated_msg'), type: 'success', read: false, createdAt: new Date().toISOString() });
    setEditingPersonal(false);
  };

  const startEditPassport = () => {
    setPassportForm({ passportNo: currentUser.passportNo || '', passportExpiry: currentUser.passportExpiry || '', nationality: currentUser.nationality || '' });
    setEditingPassport(true);
  };

  const savePassport = () => {
    updateUser(currentUser.id, { passportNo: passportForm.passportNo, passportExpiry: passportForm.passportExpiry, nationality: passportForm.nationality });
    addNotification({ id: `notif-${Date.now()}`, userId: currentUser.id, title: t('profile.passport_updated'), message: t('profile.passport_updated_msg'), type: 'success', read: false, createdAt: new Date().toISOString() });
    setEditingPassport(false);
  };

  const startEditSkills = () => { setEditedSkills([...(currentUser.skills || [])]); setSkillInput(''); setEditingSkills(true); };
  const addSkill = (skill: string) => { if (skill.trim() && !editedSkills.includes(skill.trim())) { setEditedSkills([...editedSkills, skill.trim()]); } setSkillInput(''); };
  const removeSkill = (skill: string) => { setEditedSkills(editedSkills.filter(s => s !== skill)); };
  const saveSkills = () => {
    updateUser(currentUser.id, { skills: [...editedSkills] });
    addNotification({ id: `notif-${Date.now()}`, userId: currentUser.id, title: t('profile.skills_updated'), message: t('profile.skills_updated_msg'), type: 'success', read: false, createdAt: new Date().toISOString() });
    setEditingSkills(false); setSkillInput('');
  };

  const startEditExperience = () => { setEditedExperience(currentUser.experience || ''); setEditingExperience(true); };
  const saveExperience = () => {
    updateUser(currentUser.id, { experience: editedExperience });
    addNotification({ id: `notif-${Date.now()}`, userId: currentUser.id, title: t('profile.experience_updated'), message: t('profile.experience_updated_msg'), type: 'success', read: false, createdAt: new Date().toISOString() });
    setEditingExperience(false);
  };

  const startEditCategory = () => { setEditedCategory(currentUser.preferredCategory || ''); setEditingCategory(true); };
  const saveCategory = () => {
    updateUser(currentUser.id, { preferredCategory: editedCategory });
    addNotification({ id: `notif-${Date.now()}`, userId: currentUser.id, title: t('profile.category_updated'), message: t('profile.category_updated_msg'), type: 'success', read: false, createdAt: new Date().toISOString() });
    setEditingCategory(false);
  };

  const currentStage = applications.length > 0
    ? applications.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0]
    : null;

  const initials = currentUser.name ? currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

  const docTypeColors: Record<string, string> = { cv: 'bg-blue-100 text-blue-800', passport: 'bg-amber-100 text-amber-800', certificate: 'bg-emerald-100 text-emerald-800', visa: 'bg-purple-100 text-purple-800', other: 'bg-gray-100 text-gray-800' };

  const handleMockUpload = () => {
    const newDoc = { id: `doc-${Date.now()}`, name: `Document_${(currentUser.documents || []).length + 1}.pdf`, type: 'other' as const, fileName: `Document_${(currentUser.documents || []).length + 1}.pdf`, uploadedAt: new Date().toISOString() };
    updateUser(currentUser.id, { documents: [...(currentUser.documents || []), newDoc] });
    addNotification({ id: `notif-${Date.now()}`, userId: currentUser.id, title: t('profile.document_uploaded'), message: `"${newDoc.name}" ${t('common.success')}`, type: 'success', read: false, createdAt: new Date().toISOString() });
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 h-28 sm:h-32" />
        <div className="px-4 sm:px-6 pb-6 -mt-12 sm:-mt-14">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <Avatar className="h-20 w-20 sm:h-28 sm:w-28 border-4 border-white shadow-lg">
              <AvatarFallback className="bg-emerald-100 text-emerald-700 text-2xl sm:text-3xl font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{currentUser.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="flex items-center gap-1 text-sm text-gray-500"><Mail className="h-3.5 w-3.5" />{currentUser.email}</span>
                <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100 border-0">{t('role.candidate')}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                {currentUser.passportNo && (
                  <span className="flex items-center gap-1"><Shield className="h-3.5 w-3.5" />{t('profile.passport')}: {currentUser.passportNo}</span>
                )}
                {currentStage && (
                  <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{t('profile.stage')}: <Badge variant="outline" className={`text-xs ${STATUS_COLORS[currentStage.status] || 'bg-gray-100 text-gray-800'}`}>{translateText(STATUS_LABELS[currentStage.status] || currentStage.status, t)}</Badge></span>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50" onClick={() => setActiveTab('personal')}><Edit className="h-4 w-4 mr-1" />{t('profile.edit_profile_btn')}</Button>
          </div>
        </div>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="overflow-x-auto">
          <TabsList className="w-full flex flex-nowrap gap-1 bg-gray-100/60 p-1 h-auto">
            <TabsTrigger value="overview" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.overview')}</TabsTrigger>
            <TabsTrigger value="personal" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.personal_info_tab')}</TabsTrigger>
            <TabsTrigger value="passport" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.passport_tab')}</TabsTrigger>
            <TabsTrigger value="skills" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.skills_exp')}</TabsTrigger>
            <TabsTrigger value="training" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.training_tab')}</TabsTrigger>
            <TabsTrigger value="jobs" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.applied_jobs')}</TabsTrigger>
            <TabsTrigger value="certificates" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.certificates')}</TabsTrigger>
            <TabsTrigger value="documents" className="text-xs sm:text-sm flex-1 min-w-fit">{t('profile.documents_tab')}</TabsTrigger>
          </TabsList>
        </div>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-4">
          <Card className="border-0 shadow-sm"><CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between mb-3"><h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2"><Award className="h-4 w-4 text-emerald-600" />{t('profile.profile_completeness')}</h3><span className="text-sm font-bold text-emerald-600">{completenessPercentage}%</span></div>
            <Progress value={completenessPercentage} className="h-2.5 mb-3" />
            {missingFields.length > 0 && (<div className="space-y-2"><p className="text-xs text-gray-500">{t('profile.complete_these')}</p><div className="flex flex-wrap gap-1.5">{missingFields.map(field => (<Badge key={field} variant="outline" className="text-xs border-amber-300 text-amber-700 bg-amber-50"><Plus className="h-3 w-3 mr-1" />{field}</Badge>))}</div></div>)}
            {completenessPercentage === 100 && (<p className="text-xs text-emerald-600 flex items-center gap-1"><Check className="h-3.5 w-3.5" />{t('profile.profile_complete')}</p>)}
          </CardContent></Card>

          <Card className="border-0 shadow-sm"><CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2"><User className="h-5 w-5 text-emerald-600" />{t('profile.profile_overview')}</CardTitle></CardHeader><CardContent className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-gray-400" /><span className="text-gray-500">{t('profile.full_name')}:</span><span className="font-medium">{currentUser.name}</span></div>
              <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-gray-400" /><span className="text-gray-500">{t('profile.email_label')}:</span><span className="font-medium">{currentUser.email}</span></div>
              <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-gray-400" /><span className="text-gray-500">{t('profile.phone_label')}:</span><span className="font-medium">{currentUser.phone || t('profile.not_provided')}</span></div>
              <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-gray-400" /><span className="text-gray-500">{t('profile.dob_label')}:</span><span className="font-medium">{currentUser.dateOfBirth ? new Date(currentUser.dateOfBirth).toLocaleDateString() : t('profile.not_provided')}</span></div>
              <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-gray-400" /><span className="text-gray-500">{t('profile.nationality_label')}:</span><span className="font-medium">{currentUser.nationality || t('profile.not_provided')}</span></div>
              <div className="flex items-center gap-2 text-sm"><Briefcase className="h-4 w-4 text-gray-400" /><span className="text-gray-500">{t('profile.preferred_category')}:</span><span className="font-medium">{currentUser.preferredCategory ? translateText(currentUser.preferredCategory, t) : t('profile.not_set')}</span></div>
            </div>
          </CardContent></Card>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center mb-3"><Briefcase className="h-5 w-5 text-blue-600" /></div><div className="text-2xl font-bold">{totalApplications}</div><div className="text-sm text-gray-500">{t('candidate.total_applications')}</div></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><div className="w-10 h-10 rounded-lg bg-yellow-50 flex items-center justify-center mb-3"><FileText className="h-5 w-5 text-yellow-600" /></div><div className="text-2xl font-bold">{inProgress}</div><div className="text-sm text-gray-500">{t('candidate.in_progress')}</div></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center mb-3"><GraduationCap className="h-5 w-5 text-purple-600" /></div><div className="text-2xl font-bold">{trainingPrograms}</div><div className="text-sm text-gray-500">{t('candidate.training_programs')}</div></CardContent></Card>
            <Card className="border-0 shadow-sm"><CardContent className="p-4"><div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center mb-3"><Award className="h-5 w-5 text-emerald-600" /></div><div className="text-2xl font-bold">{completed}</div><div className="text-sm text-gray-500">{t('common.completed')}</div></CardContent></Card>
          </div>

          <Card className="border-0 shadow-sm"><CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2"><ChevronRight className="h-5 w-5 text-emerald-600" />{t('profile.my_journey')}</CardTitle></CardHeader><CardContent>
            {mostAdvancedStepIndex >= 0 ? (
              <div className="flex flex-col">{WORKFLOW_STEPS.map((step, idx) => {
                const isCompleted = idx < mostAdvancedStepIndex; const isCurrent = idx === mostAdvancedStepIndex; const StepIcon = step.icon;
                return (
                  <div key={step.key} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${isCompleted ? 'bg-emerald-500 border-emerald-500' : isCurrent ? 'bg-white border-emerald-500 ring-2 ring-emerald-200' : 'bg-white border-gray-200'}`}>
                        {isCompleted ? <Check className="h-4 w-4 text-white" /> : isCurrent ? <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> : <StepIcon className="h-3.5 w-3.5 text-gray-300" />}
                      </div>
                      {idx < WORKFLOW_STEPS.length - 1 && <div className={`w-0.5 h-8 ${isCompleted ? 'bg-emerald-400' : 'bg-gray-200'}`} />}
                    </div>
                    <div className={`pt-1 text-sm font-medium ${isCompleted ? 'text-emerald-700' : isCurrent ? 'text-emerald-600' : 'text-gray-400'}`}>
                      {step.key === 'applied' ? t('status.applied') : step.key === 'screening' ? t('status.screening') : step.key === 'training_assigned' ? t('status.training_assigned') : step.key === 'training_completed' ? t('status.training_completed') : step.key === 'visa_assigned' ? t('status.visa_assigned') : step.key === 'ticket_assigned' ? t('status.ticket_assigned') : t('common.completed')}
                      {isCurrent && <span className="ml-2 text-xs font-normal text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">{t('profile.current')}</span>}
                    </div>
                  </div>
                );
              })}</div>
            ) : (<div className="text-center py-6"><ChevronRight className="h-10 w-10 text-gray-300 mx-auto mb-2" /><p className="text-sm text-gray-400">{t('profile.no_journey')}</p><p className="text-xs text-gray-300 mt-1">{t('profile.apply_to_start')}</p></div>)}
          </CardContent></Card>
        </TabsContent>

        {/* Personal Info */}
        <TabsContent value="personal" className="space-y-4">
          <Card className="border-0 shadow-sm"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-lg font-semibold flex items-center gap-2"><User className="h-5 w-5 text-emerald-600" />{t('profile.personal_info')}</CardTitle>{!editingPersonal ? <Button variant="outline" size="sm" onClick={startEditPersonal}><Edit className="h-4 w-4 mr-1" />{t('common.edit')}</Button> : <div className="flex gap-2"><Button size="sm" onClick={savePersonal} className="bg-emerald-600 hover:bg-emerald-700"><Save className="h-4 w-4 mr-1" />{t('common.save')}</Button><Button variant="outline" size="sm" onClick={() => setEditingPersonal(false)}><X className="h-4 w-4 mr-1" />{t('common.cancel')}</Button></div>}</CardHeader><CardContent>
            {editingPersonal ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="name">{t('profile.full_name')}</Label><Input id="name" value={personalForm.name} onChange={e => setPersonalForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div className="space-y-2"><Label htmlFor="email">{t('common.email')}</Label><Input id="email" type="email" value={personalForm.email} onChange={e => setPersonalForm(f => ({ ...f, email: e.target.value }))} /></div>
                <div className="space-y-2"><Label htmlFor="phone">{t('common.phone')}</Label><Input id="phone" value={personalForm.phone} onChange={e => setPersonalForm(f => ({ ...f, phone: e.target.value }))} /></div>
                <div className="space-y-2"><Label htmlFor="dob">{t('profile.dob_label')}</Label><Input id="dob" type="date" value={personalForm.dateOfBirth} onChange={e => setPersonalForm(f => ({ ...f, dateOfBirth: e.target.value }))} /></div>
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="address">{t('profile.address_label')}</Label><Input id="address" value={personalForm.address} onChange={e => setPersonalForm(f => ({ ...f, address: e.target.value }))} /></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm"><User className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.full_name')}:</span><span className="font-medium">{currentUser.name}</span></div>
                <div className="flex items-center gap-2 text-sm"><Mail className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.email_label')}:</span><span className="font-medium">{currentUser.email}</span></div>
                <div className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.phone_label')}:</span><span className="font-medium">{currentUser.phone || t('profile.not_provided')}</span></div>
                <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.dob_label')}:</span><span className="font-medium">{currentUser.dateOfBirth ? new Date(currentUser.dateOfBirth).toLocaleDateString() : t('profile.not_provided')}</span></div>
                <div className="flex items-center gap-2 text-sm sm:col-span-2"><MapPin className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.address_label')}:</span><span className="font-medium">{currentUser.address || t('profile.not_provided')}</span></div>
              </div>
            )}
          </CardContent></Card>
        </TabsContent>

        {/* Passport Info */}
        <TabsContent value="passport" className="space-y-4">
          <Card className="border-0 shadow-sm"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-lg font-semibold flex items-center gap-2"><Shield className="h-5 w-5 text-emerald-600" />{t('profile.passport_info')}</CardTitle>{!editingPassport ? <Button variant="outline" size="sm" onClick={startEditPassport}><Edit className="h-4 w-4 mr-1" />{t('common.edit')}</Button> : <div className="flex gap-2"><Button size="sm" onClick={savePassport} className="bg-emerald-600 hover:bg-emerald-700"><Save className="h-4 w-4 mr-1" />{t('common.save')}</Button><Button variant="outline" size="sm" onClick={() => setEditingPassport(false)}><X className="h-4 w-4 mr-1" />{t('common.cancel')}</Button></div>}</CardHeader><CardContent>
            {editingPassport ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2"><Label htmlFor="passportNo">{t('profile.passport_number')}</Label><Input id="passportNo" value={passportForm.passportNo} onChange={e => setPassportForm(f => ({ ...f, passportNo: e.target.value }))} /></div>
                <div className="space-y-2"><Label htmlFor="passportExpiry">{t('profile.expiry_date')}</Label><Input id="passportExpiry" type="date" value={passportForm.passportExpiry} onChange={e => setPassportForm(f => ({ ...f, passportExpiry: e.target.value }))} /></div>
                <div className="space-y-2 sm:col-span-2"><Label htmlFor="nationality">{t('profile.nationality_label')}</Label><Input id="nationality" value={passportForm.nationality} onChange={e => setPassportForm(f => ({ ...f, nationality: e.target.value }))} /></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm"><Shield className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.passport_number')}:</span><span className="font-medium">{currentUser.passportNo || t('profile.not_provided')}</span></div>
                <div className="flex items-center gap-2 text-sm"><Calendar className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.expiry_date')}:</span><span className="font-medium">{currentUser.passportExpiry ? new Date(currentUser.passportExpiry).toLocaleDateString() : t('profile.not_provided')}</span></div>
                <div className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-gray-400 shrink-0" /><span className="text-gray-500">{t('profile.nationality_label')}:</span><span className="font-medium">{currentUser.nationality || t('profile.not_provided')}</span></div>
              </div>
            )}
          </CardContent></Card>
        </TabsContent>

        {/* Skills & Experience */}
        <TabsContent value="skills" className="space-y-4">
          <Card className="border-0 shadow-sm"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-lg font-semibold flex items-center gap-2"><Briefcase className="h-5 w-5 text-emerald-600" />{t('profile.skills_and_experience')}</CardTitle></CardHeader><CardContent className="space-y-6">
            <div><div className="flex items-center justify-between mb-3"><h3 className="text-sm font-medium text-gray-500">{t('profile.skills_label')}</h3>{!editingSkills && <Button variant="outline" size="sm" onClick={startEditSkills}><Edit className="h-4 w-4 mr-1" />{t('common.edit')}</Button>}</div>
              {editingSkills ? (
                <div className="space-y-3"><div className="flex gap-2"><div className="relative flex-1"><Input placeholder={t('profile.type_a_skill')} value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && skillInput.trim()) { e.preventDefault(); addSkill(skillInput.trim()); } }} />{skillSuggestions.length > 0 && (<div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">{skillSuggestions.map(suggestion => (<button key={suggestion} className="w-full text-left px-3 py-2 text-sm hover:bg-emerald-50 hover:text-emerald-700 transition-colors" onClick={() => addSkill(suggestion)}>{suggestion}</button>))}</div>)}</div><Button size="sm" onClick={() => { if (skillInput.trim()) addSkill(skillInput.trim()); }} className="bg-emerald-600 hover:bg-emerald-700"><Plus className="h-4 w-4" /></Button></div>{editedSkills.length > 0 && (<div className="flex flex-wrap gap-2">{editedSkills.map((skill, i) => (<Badge key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 pr-1.5"><span>{skill}</span><button onClick={() => removeSkill(skill)} className="ml-1 hover:text-red-500"><XIcon className="h-3 w-3" /></button></Badge>))}</div>)}<div className="flex gap-2"><Button size="sm" onClick={saveSkills} className="bg-emerald-600 hover:bg-emerald-700"><Save className="h-4 w-4 mr-1" />{t('common.save')}</Button><Button variant="outline" size="sm" onClick={() => { setEditingSkills(false); setSkillInput(''); }}><X className="h-4 w-4 mr-1" />{t('common.cancel')}</Button></div></div>
              ) : (<>{currentUser.skills && currentUser.skills.length > 0 ? (<div className="flex flex-wrap gap-2">{currentUser.skills.map((skill, i) => (<Badge key={i} className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100">{skill}</Badge>))}</div>) : (<p className="text-sm text-gray-400">{t('profile.no_skills')}</p>)}</>)}
            </div><Separator />
            <div><div className="flex items-center justify-between mb-2"><h3 className="text-sm font-medium text-gray-500">{t('profile.experience_label')}</h3>{!editingExperience && <Button variant="outline" size="sm" onClick={startEditExperience}><Edit className="h-4 w-4 mr-1" />{t('common.edit')}</Button>}</div>
              {editingExperience ? (<div className="space-y-3"><textarea className="w-full min-h-[100px] rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-y" placeholder={t('profile.describe_experience')} value={editedExperience} onChange={e => setEditedExperience(e.target.value)} /><div className="flex gap-2"><Button size="sm" onClick={saveExperience} className="bg-emerald-600 hover:bg-emerald-700"><Save className="h-4 w-4 mr-1" />{t('common.save')}</Button><Button variant="outline" size="sm" onClick={() => setEditingExperience(false)}><X className="h-4 w-4 mr-1" />{t('common.cancel')}</Button></div></div>) : (<p className="text-sm text-gray-700">{currentUser.experience || t('profile.no_experience')}</p>)}
            </div><Separator />
            <div><div className="flex items-center justify-between mb-2"><h3 className="text-sm font-medium text-gray-500">{t('profile.preferred_category_label')}</h3>{!editingCategory && <Button variant="outline" size="sm" onClick={startEditCategory}><Edit className="h-4 w-4 mr-1" />{t('common.edit')}</Button>}</div>
              {editingCategory ? (<div className="space-y-3"><select className="w-full h-9 rounded-md border border-gray-200 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" value={editedCategory} onChange={e => setEditedCategory(e.target.value)}><option value="">{t('profile.select_category')}</option>{TRAINING_CATEGORIES.map(cat => (<option key={cat} value={cat}>{translateText(cat, t)}</option>))}</select><div className="flex gap-2"><Button size="sm" onClick={saveCategory} className="bg-emerald-600 hover:bg-emerald-700"><Save className="h-4 w-4 mr-1" />{t('common.save')}</Button><Button variant="outline" size="sm" onClick={() => setEditingCategory(false)}><X className="h-4 w-4 mr-1" />{t('common.cancel')}</Button></div></div>) : (<>{currentUser.preferredCategory ? (<Badge className="bg-emerald-100 text-emerald-800 border-0 text-sm py-1 px-3">{translateText(currentUser.preferredCategory, t)}</Badge>) : (<p className="text-sm text-gray-400">{t('profile.no_category')}</p>)}</>)}
            </div>
            {returneeProfile && (<><Separator /><div><h3 className="text-sm font-medium text-emerald-600 mb-3 flex items-center gap-2"><MapPin className="h-4 w-4" />{t('candidate.returnee_info')}</h3><div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 space-y-3"><div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm"><div><span className="text-gray-500">{t('candidate.previous_country')}:</span><span className="ml-2 font-medium">{countryFlagsMap[returneeProfile.previousCountry] || ''} {translateText(returneeProfile.previousCountry, t)}</span></div><div><span className="text-gray-500">{t('candidate.previous_job_role')}:</span><span className="ml-2 font-medium">{returneeProfile.previousJobRole}</span></div><div><span className="text-gray-500">{t('candidate.experience_years')}:</span><span className="ml-2 font-medium">{returneeProfile.experienceYears} {t('job.years')}</span></div><div><span className="text-gray-500">{t('candidate.approval_status_label')}:</span><Badge className={`ml-2 ${STATUS_COLORS[returneeProfile.approvalStatus] || 'bg-gray-100 text-gray-800'} border-0`}>{returneeProfile.approvalStatus === 'approved' ? '✅ ' + t('common.approved') : returneeProfile.approvalStatus === 'pending' ? '⏳ ' + t('common.pending') : '❌ ' + t('common.rejected')}</Badge></div></div>{returneeProfile.experienceDetails && (<div className="text-sm"><span className="text-gray-500">{t('candidate.experience_details')}:</span><p className="mt-1 text-gray-700">{returneeProfile.experienceDetails}</p></div>)}{returneeProfile.skills.length > 0 && (<div><span className="text-sm text-gray-500">{t('candidate.returnee_skills')}:</span><div className="flex flex-wrap gap-1.5 mt-1.5">{returneeProfile.skills.map((skill, i) => (<Badge key={i} variant="outline" className="text-xs border-emerald-300 text-emerald-700">{skill}</Badge>))}</div></div>)}</div></div></>)}
          </CardContent></Card>
        </TabsContent>

        {/* Training */}
        <TabsContent value="training" className="space-y-4">
          {pendingAssignments.length > 0 && (
            <Card className="border-0 shadow-sm border-l-4 border-l-amber-400"><CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2"><Clock className="h-5 w-5 text-amber-500" />{t('profile.pending_assignments')}</CardTitle></CardHeader><CardContent><div className="space-y-4 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>{pendingAssignments.map(assignment => (<div key={assignment.id} className="border border-amber-200 rounded-lg p-4 bg-amber-50/50 hover:border-amber-300 transition-colors"><div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3"><div><h4 className="font-medium text-sm text-amber-900">{assignment.requiredSkill}</h4><p className="text-xs text-amber-600 mt-0.5">{t('profile.job_label')}: {assignment.job?.title || t('profile.unknown_job')}</p></div><Badge className={`border-0 text-xs shrink-0 ${assignment.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{assignment.status === 'pending' ? '⏳ ' + t('common.pending') : '📋 ' + t('candidate.course_assigned')}</Badge></div><div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"><div className="flex items-center gap-1.5 text-gray-600"><Briefcase className="h-3.5 w-3.5 text-amber-500" /><span className="text-gray-500">{t('recruiter.name_label')}:</span><span className="font-medium">{assignment.recruiter?.name || assignment.recruiterId}</span></div><div className="flex items-center gap-1.5 text-gray-600"><GraduationCap className="h-3.5 w-3.5 text-amber-500" /><span className="text-gray-500">{t('training.title')}:</span><span className="font-medium">{assignment.trainingAgency?.name || assignment.trainingAgencyId}</span></div>{assignment.deadline && (<div className="flex items-center gap-1.5 text-gray-600"><Calendar className="h-3.5 w-3.5 text-amber-500" /><span className="text-gray-500">{t('candidate.deadline_label')}:</span><span className="font-medium">{new Date(assignment.deadline).toLocaleDateString()}</span></div>)}{assignment.remarks && (<div className="flex items-center gap-1.5 text-gray-600"><FileText className="h-3.5 w-3.5 text-amber-500" /><span className="text-gray-500">{t('candidate.remarks_label')}:</span><span className="font-medium">{assignment.remarks}</span></div>)}</div>{assignment.course && (<div className="mt-2 pt-2 border-t border-amber-200 text-xs text-amber-700"><span className="text-gray-500">{t('candidate.course_label')}:</span>{' '}<span className="font-medium">{assignment.course.title}</span></div>)}</div>))}</div></CardContent></Card>
          )}
          <Card className="border-0 shadow-sm"><CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2"><GraduationCap className="h-5 w-5 text-emerald-600" />{t('profile.training_enrollments')}</CardTitle></CardHeader><CardContent>
            {enrollments.length > 0 ? (<div className="space-y-4 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>{enrollments.map(enrollment => (<div key={enrollment.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors"><div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3"><div><h4 className="font-medium text-sm">{enrollment.course?.title || t('profile.unknown_course')}</h4><p className="text-xs text-gray-500 mt-0.5">{enrollment.course?.agencyName || t('profile.unknown_agency')}</p></div><Badge className={`${STATUS_COLORS[enrollment.status] || 'bg-gray-100 text-gray-800'} border-0 text-xs shrink-0`}>{translateText(STATUS_LABELS[enrollment.status] || enrollment.status, t)}</Badge></div><div className="space-y-2"><div className="flex items-center justify-between text-xs text-gray-500"><span>{t('candidate.progress_label')}</span><span className="font-medium text-gray-700">{enrollment.progress}%</span></div><Progress value={enrollment.progress} className="h-2" /></div>{enrollment.assessmentScore !== undefined && (<div className="mt-2 text-xs text-gray-500">{t('profile.score_colon')}: <span className="font-medium text-emerald-600">{enrollment.assessmentScore}%</span></div>)}</div>))}</div>) : (<div className="text-center py-8"><GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-3" /><p className="text-sm text-gray-400">{t('profile.no_enrollments')}</p><p className="text-xs text-gray-300 mt-1">{t('profile.apply_for_training')}</p></div>)}
          </CardContent></Card>
        </TabsContent>

        {/* Applied Jobs */}
        <TabsContent value="jobs" className="space-y-4"><Card className="border-0 shadow-sm"><CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2"><Briefcase className="h-5 w-5 text-emerald-600" />{t('profile.applied_jobs')}</CardTitle></CardHeader><CardContent>
            {applications.length > 0 ? (<div className="space-y-3 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>{applications.map(app => (<div key={app.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors"><div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"><div className="min-w-0"><h4 className="font-medium text-sm truncate">{app.job?.title || t('profile.unknown_job')}</h4><div className="flex items-center gap-2 mt-1">{app.job?.country && (<span className="text-xs text-gray-500 flex items-center gap-1">{countryFlagsMap[app.job.country] || ''} {translateText(app.job.country, t)}</span>)}</div></div><div className="flex items-center gap-3 shrink-0"><Badge className={`${STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800'} border-0 text-xs`}>{translateText(STATUS_LABELS[app.status] || app.status, t)}</Badge><span className="text-xs text-gray-400">{new Date(app.createdAt).toLocaleDateString()}</span></div></div></div>))}</div>) : (<div className="text-center py-8"><Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-3" /><p className="text-sm text-gray-400">{t('profile.no_applications')}</p><p className="text-xs text-gray-300 mt-1">{t('profile.browse_and_apply')}</p></div>)}
          </CardContent></Card></TabsContent>

        {/* Certificates */}
        <TabsContent value="certificates" className="space-y-4"><Card className="border-0 shadow-sm"><CardHeader><CardTitle className="text-lg font-semibold flex items-center gap-2"><Award className="h-5 w-5 text-emerald-600" />{t('profile.certificates')}</CardTitle></CardHeader><CardContent>
            {(() => { const certifiedEnrollments = enrollments.filter(e => e.status === 'certified' || e.status === 'completed'); return certifiedEnrollments.length > 0 ? (<div className="space-y-3">{certifiedEnrollments.map(enrollment => (<div key={enrollment.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors"><div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"><div className="flex items-start gap-3"><div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0"><Award className="h-5 w-5 text-emerald-600" /></div><div><h4 className="font-medium text-sm">{enrollment.course?.title || t('training.title')}</h4><div className="flex items-center gap-3 mt-1 text-xs text-gray-500">{enrollment.assessmentScore !== undefined && (<span>{t('profile.score_colon')}: <span className="font-medium text-emerald-600">{enrollment.assessmentScore}%</span></span>)}{enrollment.certificateGeneratedAt && (<span>{t('common.certified')}: {new Date(enrollment.certificateGeneratedAt).toLocaleDateString()}</span>)}{enrollment.completedAt && (<span>{t('common.completed')}: {new Date(enrollment.completedAt).toLocaleDateString()}</span>)}</div></div></div><Button variant="outline" size="sm" className="border-emerald-200 text-emerald-700 hover:bg-emerald-50 shrink-0"><Download className="h-4 w-4 mr-1" />{t('common.download')}</Button></div></div>))}</div>) : (<div className="text-center py-8"><Award className="h-12 w-12 text-gray-300 mx-auto mb-3" /><p className="text-sm text-gray-400">{t('profile.no_certificates')}</p><p className="text-xs text-gray-300 mt-1">{t('profile.complete_for_certs')}</p></div>); })()}
          </CardContent></Card></TabsContent>

        {/* Documents */}
        <TabsContent value="documents" className="space-y-4"><Card className="border-0 shadow-sm"><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="text-lg font-semibold flex items-center gap-2"><FileText className="h-5 w-5 text-emerald-600" />{t('profile.documents')}</CardTitle><Button size="sm" onClick={handleMockUpload} className="bg-emerald-600 hover:bg-emerald-700"><Upload className="h-4 w-4 mr-1" />{t('profile.upload')}</Button></CardHeader><CardContent>
            {currentUser.documents && currentUser.documents.length > 0 ? (<div className="space-y-3 max-h-96 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db transparent' }}>{currentUser.documents.map(doc => (<div key={doc.id} className="border border-gray-100 rounded-lg p-4 hover:border-emerald-200 transition-colors"><div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"><div className="flex items-start gap-3"><div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center shrink-0"><FileText className="h-5 w-5 text-gray-400" /></div><div><h4 className="font-medium text-sm">{doc.name}</h4><div className="flex items-center gap-3 mt-1 text-xs text-gray-500"><Badge className={`${docTypeColors[doc.type] || 'bg-gray-100 text-gray-800'} border-0 text-xs`}>{doc.type.toUpperCase()}</Badge><span>{t('profile.uploaded')}: {new Date(doc.uploadedAt).toLocaleDateString()}</span></div></div></div><Button variant="ghost" size="sm" className="text-gray-400 hover:text-emerald-600 shrink-0"><Download className="h-4 w-4" /></Button></div></div>))}</div>) : (<div className="text-center py-8"><FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" /><p className="text-sm text-gray-400">{t('profile.no_documents')}</p><p className="text-xs text-gray-300 mt-1">{t('profile.upload_desc')}</p><Button size="sm" onClick={handleMockUpload} className="mt-4 bg-emerald-600 hover:bg-emerald-700"><Upload className="h-4 w-4 mr-1" />{t('profile.upload_document')}</Button></div>)}
          </CardContent></Card></TabsContent>
      </Tabs>
    </div>
  );
}
