'use client';

import { useI18n, translateText } from '@/lib/i18n';
import { useState } from 'react';
import { useAppStore, COUNTRIES, countryFlagsMap } from '@/lib/store';
import { JOB_ROLE_OPTIONS, SKILL_OPTIONS } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  User, FileText, CreditCard, CheckCircle2, ArrowRight, ArrowLeft, Upload,
  Globe, Shield, Clock, AlertCircle, ChevronRight, IdCard
} from 'lucide-react';
import type { BMETRegistration, BMETPaymentMethod } from '@/lib/types';

const OCCUPATION_CATEGORIES = [
  'Welding', 'Driving', 'Nursing', 'Chef/Cooking', 'Electrician', 'Plumbing',
  'AC Technician', 'Caregiving', 'Domestic Work', 'Construction', 'Scaffolding',
  'Hospitality', 'Others'
];

const SKILL_TYPES = ['Skilled', 'Semi-Skilled', 'Unskilled'];

const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const MARITAL_OPTIONS = ['Single', 'Married', 'Divorced', 'Widowed'];
const NATIONALITY_OPTIONS = ['Bangladeshi', 'Indian', 'Nepali', 'Sri Lankan', 'Pakistani', 'Others'];
const RELIGION_OPTIONS = ['Islam', 'Hinduism', 'Buddhism', 'Christianity', 'Others'];
const PASSPORT_TYPES = ['Ordinary', 'Official', 'Diplomatic'];

const PAYMENT_METHODS: { id: BMETPaymentMethod; name: string; color: string; icon: string }[] = [
  { id: 'bkash', name: 'bKash', color: 'bg-pink-500', icon: 'b' },
  { id: 'nagad', name: 'Nagad', color: 'bg-orange-500', icon: 'N' },
  { id: 'rocket', name: 'Rocket', color: 'bg-purple-600', icon: 'R' },
  { id: 'bank', name: 'Bank Payment', color: 'bg-blue-600', icon: 'B' },
  { id: 'card', name: 'Card Payment', color: 'bg-gray-700', icon: 'C' },
];

export default function BMETRegistrationForm() {
  const { t } = useI18n();
  const { currentUser, addBMETRegistration, addNotification, setCurrentView } = useAppStore();
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [successRegId, setSuccessRegId] = useState('');

  const STEPS = [
    { id: 1, label: t('bmet.personal_info', 'Personal Info'), icon: User },
    { id: 2, label: t('bmet.passport_info', 'Passport Info'), icon: Globe },
    { id: 3, label: t('bmet.skill_info', 'Skill Info'), icon: FileText },
    { id: 4, label: t('probashi.upload_documents', 'Documents'), icon: Upload },
    { id: 5, label: t('bmet.payment', 'Payment'), icon: CreditCard },
    { id: 6, label: t('common.details', 'Review'), icon: CheckCircle2 },
  ];

  // Form state
  const [form, setForm] = useState({
    fullNameEnglish: currentUser?.name || '',
    fatherName: '',
    motherName: '',
    gender: '',
    dateOfBirth: currentUser?.dateOfBirth || '',
    maritalStatus: '',
    nationality: 'Bangladeshi',
    religion: '',
    nidNumber: '',
    birthRegNumber: '',
    passportNumber: currentUser?.passportNo || '',
    passportType: 'Ordinary',
    passportIssueDate: '',
    passportExpiryDate: '',
    occupationCategory: currentUser?.preferredCategory || '',
    skillType: 'Skilled',
    yearsOfExperience: currentUser?.experience ? parseInt(currentUser.experience) || 0 : 0,
    previousOverseasExperience: false,
    preferredCountry: '',
    passportCopy: false,
    nidCopy: false,
    passportPhoto: false,
    trainingCertificate: false,
    experienceCertificate: false,
    paymentMethod: '' as BMETPaymentMethod | '',
  });

  const updateForm = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!currentUser) return;

    const regId = `BMET-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}`;
    setSuccessRegId(regId);
    const newReg: BMETRegistration = {
      id: 'bmet' + Date.now(),
      userId: currentUser.id,
      fullNameEnglish: form.fullNameEnglish,
      fatherName: form.fatherName,
      motherName: form.motherName,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      maritalStatus: form.maritalStatus,
      nationality: form.nationality,
      religion: form.religion,
      nidNumber: form.nidNumber,
      birthRegNumber: form.birthRegNumber,
      passportNumber: form.passportNumber,
      passportType: form.passportType,
      passportIssueDate: form.passportIssueDate,
      passportExpiryDate: form.passportExpiryDate,
      occupationCategory: form.occupationCategory,
      skillType: form.skillType,
      yearsOfExperience: form.yearsOfExperience,
      previousOverseasExperience: form.previousOverseasExperience,
      preferredCountry: form.preferredCountry,
      passportCopy: form.passportCopy ? 'uploaded' : undefined,
      nidCopy: form.nidCopy ? 'uploaded' : undefined,
      passportPhoto: form.passportPhoto ? 'uploaded' : undefined,
      trainingCertificate: form.trainingCertificate ? 'uploaded' : undefined,
      experienceCertificate: form.experienceCertificate ? 'uploaded' : undefined,
      paymentMethod: form.paymentMethod as BMETPaymentMethod,
      paymentStatus: 'completed',
      paymentAmount: 500,
      paymentTransactionId: 'TXN' + Math.random().toString(36).substring(2, 10).toUpperCase(),
      paymentDate: new Date().toISOString(),
      status: 'under_review',
      registrationId: regId,
      submittedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addBMETRegistration(newReg);
    addNotification({
      id: 'n' + Date.now(),
      userId: currentUser.id,
      title: t('bmet.registration_submitted', 'BMET Registration Submitted'),
      message: t('bmet.registration_submitted_msg', 'Your BMET registration ({regId}) has been submitted successfully. It is now under review.').replace('{regId}', regId),
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    addNotification({
      id: 'n' + (Date.now() + 1),
      userId: 'u14',
      title: t('bmet.new_registration', 'New BMET Registration'),
      message: t('bmet.new_registration_msg', 'A new BMET registration has been submitted by {name}. Registration ID: {regId}')
        .replace('{name}', form.fullNameEnglish)
        .replace('{regId}', regId),
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setShowSuccess(true);
  };

  const simulatePayment = () => {
    setProcessingPayment(true);
    setTimeout(() => {
      setProcessingPayment(false);
      handleSubmit();
    }, 2000);
  };

  const isStepValid = (s: number): boolean => {
    switch (s) {
      case 1: return !!(form.fullNameEnglish && form.fatherName && form.motherName && form.gender && form.dateOfBirth && form.maritalStatus && form.nidNumber);
      case 2: return !!(form.passportNumber && form.passportIssueDate && form.passportExpiryDate);
      case 3: return !!(form.occupationCategory && form.yearsOfExperience > 0 && form.preferredCountry);
      case 4: return !!(form.passportCopy && form.nidCopy && form.passportPhoto);
      case 5: return !!form.paymentMethod;
      default: return true;
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <Card className="max-w-md w-full border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <IdCard className="h-16 w-16 text-emerald-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('bmet.title', 'BMET Registration')}</h2>
            <p className="text-gray-500 mb-6">{t('bmet.sign_in_prompt', 'Sign in as a Job Seeker to apply for BMET registration and get your digital Smart Card with QR verification.')}</p>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => {
              const { setShowAuthDialog, setAuthMode } = useAppStore.getState();
              setShowAuthDialog(true); setAuthMode('login');
            }}>
              {t('bmet.sign_in_to_apply', 'Sign In to Apply')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-800 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{t('bmet.title', 'BMET Registration')}</h2>
            <p className="text-emerald-100 text-sm">{t('bmet.subtitle', 'Bureau of Manpower, Employment and Training - Digital Registration')}</p>
          </div>
        </div>
        <p className="text-emerald-100 text-sm mt-2">{t('bmet.description', 'Apply for your official BMET registration. After approval, you will receive a digital Smart Card with QR code verification.')}</p>
      </div>

      {/* Progress Steps */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <div className={`flex items-center gap-2 ${step >= s.id ? 'text-emerald-700' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    step > s.id ? 'bg-emerald-500 text-white' :
                    step === s.id ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' :
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {step > s.id ? <CheckCircle2 className="h-4 w-4" /> : s.id}
                  </div>
                  <span className="text-xs font-medium hidden sm:block">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-6 sm:w-12 h-0.5 mx-1 ${step > s.id ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          {step === 1 && <PersonalInfoStep form={form} updateForm={updateForm} />}
          {step === 2 && <PassportInfoStep form={form} updateForm={updateForm} />}
          {step === 3 && <SkillInfoStep form={form} updateForm={updateForm} />}
          {step === 4 && <DocumentUploadStep form={form} updateForm={updateForm} />}
          {step === 5 && <PaymentStep form={form} updateForm={updateForm} />}
          {step === 6 && <ReviewStep form={form} />}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>
          <ArrowLeft className="h-4 w-4 mr-2" /> {t('common.back', 'Previous')}
        </Button>
        {step < 6 ? (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setStep(step + 1)} disabled={!isStepValid(step)}>
            {t('common.next', 'Next')} <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={simulatePayment} disabled={processingPayment}>
            {processingPayment ? (
              <><span className="animate-spin mr-2">⟳</span> {t('bmet.processing_payment', 'Processing Payment...')}</>
            ) : (
              <><CreditCard className="h-4 w-4 mr-2" /> {t('bmet.submit_pay', 'Submit & Pay BDT 500')}</>
            )}
          </Button>
        )}
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" /> {t('bmet.registration_success', 'Registration Submitted Successfully!')}
            </DialogTitle>
            <DialogDescription>{t('bmet.registration_success_desc', 'Your BMET registration has been submitted for review.')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
              <div className="text-center">
                <p className="text-sm text-emerald-600 mb-1">{t('bmet.registration_id', 'Registration ID')}</p>
                <p className="text-2xl font-bold text-emerald-800">{successRegId}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-yellow-500" /> {t('bmet.under_review_notice', 'Your application is under review')}</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> {t('bmet.payment_completed_notice', 'Payment of BDT 500 completed')}</div>
              <div className="flex items-center gap-2"><AlertCircle className="h-4 w-4 text-blue-500" /> {t('bmet.notification_notice', 'You will be notified once approved')}</div>
              <div className="flex items-center gap-2"><IdCard className="h-4 w-4 text-purple-500" /> {t('bmet.smart_card_notice', 'Smart Card will be generated after approval')}</div>
            </div>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setShowSuccess(false); setCurrentView('candidate-dashboard'); }}>
              {t('bmet.go_to_dashboard', 'Go to Dashboard')} <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ===== Step Components =====

function PersonalInfoStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('bmet.personal_info', 'Personal Information')}</h3>
        <p className="text-sm text-gray-500">{t('bmet.personal_info_desc', 'Please fill in your personal details as per your passport and NID.')}</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">{t('bmet.full_name_en', 'Full Name (English)')} *</Label>
          <Input value={form.fullNameEnglish} onChange={e => updateForm('fullNameEnglish', e.target.value)} placeholder={t('bmet.as_per_passport', 'As per passport')} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('probashi.father_name', "Father's Name")} *</Label>
          <Input value={form.fatherName} onChange={e => updateForm('fatherName', e.target.value)} placeholder={t('bmet.father_name_ph', "Father's full name")} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('probashi.mother_name', "Mother's Name")} *</Label>
          <Input value={form.motherName} onChange={e => updateForm('motherName', e.target.value)} placeholder={t('bmet.mother_name_ph', "Mother's full name")} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('probashi.gender', 'Gender')} *</Label>
          <Select value={form.gender} onValueChange={v => updateForm('gender', v)}>
            <SelectTrigger><SelectValue placeholder={t('bmet.select_gender', 'Select Gender')} /></SelectTrigger>
            <SelectContent>{GENDER_OPTIONS.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">{t('probashi.date_of_birth', 'Date of Birth')} *</Label>
          <Input type="date" value={form.dateOfBirth} onChange={e => updateForm('dateOfBirth', e.target.value)} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.marital_status', 'Marital Status')} *</Label>
          <Select value={form.maritalStatus} onValueChange={v => updateForm('maritalStatus', v)}>
            <SelectTrigger><SelectValue placeholder={t('bmet.select_status', 'Select Status')} /></SelectTrigger>
            <SelectContent>{MARITAL_OPTIONS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">{t('probashi.nationality', 'Nationality')}</Label>
          <Select value={form.nationality} onValueChange={v => updateForm('nationality', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{NATIONALITY_OPTIONS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.religion', 'Religion')} *</Label>
          <Select value={form.religion} onValueChange={v => updateForm('religion', v)}>
            <SelectTrigger><SelectValue placeholder={t('bmet.select_religion', 'Select Religion')} /></SelectTrigger>
            <SelectContent>{RELIGION_OPTIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">{t('probashi.nid', 'NID Number')} *</Label>
          <Input value={form.nidNumber} onChange={e => updateForm('nidNumber', e.target.value)} placeholder={t('bmet.nid_ph', 'National ID Number')} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.birth_reg_number', 'Birth Registration Number')}</Label>
          <Input value={form.birthRegNumber} onChange={e => updateForm('birthRegNumber', e.target.value)} placeholder={t('bmet.optional', 'Optional')} />
        </div>
      </div>
    </div>
  );
}

function PassportInfoStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('bmet.passport_info', 'Passport Information')}</h3>
        <p className="text-sm text-gray-500">{t('bmet.passport_info_desc', 'Enter your passport details exactly as they appear on your passport.')}</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">{t('probashi.passport_no', 'Passport Number')} *</Label>
          <Input value={form.passportNumber} onChange={e => updateForm('passportNumber', e.target.value.toUpperCase())} placeholder="e.g., AB1234567" className="uppercase" />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.passport_type', 'Passport Type')}</Label>
          <Select value={form.passportType} onValueChange={v => updateForm('passportType', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PASSPORT_TYPES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div />
        <div>
          <Label className="mb-1.5 block">{t('bmet.date_of_issue', 'Date of Issue')} *</Label>
          <Input type="date" value={form.passportIssueDate} onChange={e => updateForm('passportIssueDate', e.target.value)} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.date_of_expiry', 'Date of Expiry')} *</Label>
          <Input type="date" value={form.passportExpiryDate} onChange={e => updateForm('passportExpiryDate', e.target.value)} />
        </div>
      </div>
    </div>
  );
}

function SkillInfoStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('bmet.skill_info', 'Skill Information')}</h3>
        <p className="text-sm text-gray-500">{t('bmet.skill_info_desc', 'Provide details about your occupation and skills for overseas employment.')}</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="mb-1.5 block">{t('bmet.occupation_category', 'Occupation Category')} *</Label>
          <Select value={form.occupationCategory} onValueChange={v => updateForm('occupationCategory', v)}>
            <SelectTrigger><SelectValue placeholder={t('bmet.select_category', 'Select Category')} /></SelectTrigger>
            <SelectContent>{OCCUPATION_CATEGORIES.map(c => <SelectItem key={c} value={c}>{translateText(c, t)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.skill_type', 'Skill Type')}</Label>
          <Select value={form.skillType} onValueChange={v => updateForm('skillType', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{SKILL_TYPES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.years_experience', 'Years of Experience')} *</Label>
          <Input type="number" min={0} max={50} value={form.yearsOfExperience} onChange={e => updateForm('yearsOfExperience', parseInt(e.target.value) || 0)} />
        </div>
        <div>
          <Label className="mb-1.5 block">{t('bmet.previous_overseas', 'Previous Overseas Experience')}</Label>
          <Select value={form.previousOverseasExperience ? 'yes' : 'no'} onValueChange={v => updateForm('previousOverseasExperience', v === 'yes')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">{t('common.yes', 'Yes')}</SelectItem>
              <SelectItem value="no">{t('common.no', 'No')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">{t('bmet.preferred_country', 'Preferred Country')} *</Label>
          <Select value={form.preferredCountry} onValueChange={v => updateForm('preferredCountry', v)}>
            <SelectTrigger><SelectValue placeholder={t('bmet.select_preferred_country', 'Select Preferred Country')} /></SelectTrigger>
            <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{countryFlagsMap[c] || ''} {translateText(c, t)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function DocumentUploadStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  const { t } = useI18n();
  const docs = [
    { key: 'passportCopy', label: t('bmet.passport_copy', 'Passport Copy'), mandatory: true },
    { key: 'nidCopy', label: t('bmet.nid_copy', 'NID Copy'), mandatory: true },
    { key: 'passportPhoto', label: t('bmet.photo', 'Passport Size Photo'), mandatory: true },
    { key: 'trainingCertificate', label: t('bmet.training_certificate', 'Training Certificate'), mandatory: false },
    { key: 'experienceCertificate', label: t('bmet.experience_certificate', 'Experience Certificate'), mandatory: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('probashi.upload_documents', 'Document Upload')}</h3>
        <p className="text-sm text-gray-500">{t('bmet.upload_desc', 'Upload required documents for your BMET registration. Click "Upload" to simulate file upload.')}</p>
      </div>
      <div className="space-y-3">
        {docs.map(doc => (
          <div key={doc.key} className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 transition-colors">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${form[doc.key] ? 'bg-emerald-100' : 'bg-gray-100'}`}>
                {form[doc.key] ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Upload className="h-5 w-5 text-gray-400" />}
              </div>
              <div>
                <p className="font-medium text-sm">{doc.label}</p>
                <p className="text-xs text-gray-500">{doc.mandatory ? t('bmet.mandatory', 'Mandatory') : t('bmet.optional_field', 'Optional')}</p>
              </div>
            </div>
            <Button size="sm" variant={form[doc.key] ? 'ghost' : 'outline'} className={form[doc.key] ? 'text-emerald-600' : ''} onClick={() => updateForm(doc.key, !form[doc.key])}>
              {form[doc.key] ? t('bmet.uploaded', 'Uploaded ✓') : t('common.upload', 'Upload')}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function PaymentStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('bmet.payment', 'Payment')}</h3>
        <p className="text-sm text-gray-500">{t('bmet.payment_desc', 'Select your preferred payment method for the BMET registration fee.')}</p>
      </div>
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-blue-600">{t('bmet.registration_fee', 'BMET Registration Fee')}</p>
            <p className="text-2xl font-bold text-blue-800">BDT 500</p>
          </div>
          <Badge className="bg-blue-100 text-blue-700">{t('bmet.one_time_payment', 'One-time payment')}</Badge>
        </div>
      </div>
      <div className="grid gap-3">
        {PAYMENT_METHODS.map(pm => (
          <div key={pm.id} onClick={() => updateForm('paymentMethod', pm.id)}
            className={`flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all ${
              form.paymentMethod === pm.id ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300'
            }`}>
            <div className={`w-10 h-10 rounded-lg ${pm.color} text-white flex items-center justify-center font-bold text-sm`}>
              {pm.icon}
            </div>
            <div className="flex-1">
              <p className="font-medium">{pm.name}</p>
              <p className="text-xs text-gray-500">{t('bmet.pay_via', 'Pay BDT 500 via')} {pm.name}</p>
            </div>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
              form.paymentMethod === pm.id ? 'border-emerald-500' : 'border-gray-300'
            }`}>
              {form.paymentMethod === pm.id && <div className="w-3 h-3 rounded-full bg-emerald-500" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewStep({ form }: { form: any }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">{t('bmet.review_application', 'Review Application')}</h3>
        <p className="text-sm text-gray-500">{t('bmet.review_desc', 'Please review all information before submitting your BMET registration.')}</p>
      </div>
      <div className="space-y-4">
        <ReviewSection title={t('bmet.personal_info', 'Personal Information')} items={[
          { label: t('common.name', 'Full Name'), value: form.fullNameEnglish },
          { label: t('probashi.father_name', "Father's Name"), value: form.fatherName },
          { label: t('probashi.mother_name', "Mother's Name"), value: form.motherName },
          { label: t('probashi.gender', 'Gender'), value: form.gender },
          { label: t('probashi.date_of_birth', 'Date of Birth'), value: form.dateOfBirth },
          { label: t('bmet.marital_status', 'Marital Status'), value: form.maritalStatus },
          { label: t('probashi.nationality', 'Nationality'), value: form.nationality },
          { label: t('bmet.religion', 'Religion'), value: form.religion },
          { label: t('probashi.nid', 'NID Number'), value: form.nidNumber },
        ]} />
        <ReviewSection title={t('bmet.passport_info', 'Passport Information')} items={[
          { label: t('probashi.passport_no', 'Passport Number'), value: form.passportNumber },
          { label: t('bmet.passport_type', 'Passport Type'), value: form.passportType },
          { label: t('bmet.date_of_issue', 'Date of Issue'), value: form.passportIssueDate },
          { label: t('bmet.date_of_expiry', 'Date of Expiry'), value: form.passportExpiryDate },
        ]} />
        <ReviewSection title={t('bmet.skill_info', 'Skill Information')} items={[
          { label: t('bmet.occupation_category', 'Occupation Category'), value: form.occupationCategory },
          { label: t('bmet.skill_type', 'Skill Type'), value: form.skillType },
          { label: t('bmet.years_experience', 'Years of Experience'), value: String(form.yearsOfExperience) },
          { label: t('bmet.previous_overseas', 'Previous Overseas Experience'), value: form.previousOverseasExperience ? t('common.yes', 'Yes') : t('common.no', 'No') },
          { label: t('bmet.preferred_country', 'Preferred Country'), value: form.preferredCountry },
        ]} />
        <div className="bg-gray-50 rounded-xl p-4">
          <h4 className="font-semibold text-sm mb-2">{t('probashi.upload_documents', 'Documents')}</h4>
          <div className="flex flex-wrap gap-2">
            {form.passportCopy && <Badge className="bg-emerald-100 text-emerald-700">{t('bmet.passport_copy', 'Passport Copy')} ✓</Badge>}
            {form.nidCopy && <Badge className="bg-emerald-100 text-emerald-700">{t('bmet.nid_copy', 'NID Copy')} ✓</Badge>}
            {form.passportPhoto && <Badge className="bg-emerald-100 text-emerald-700">{t('bmet.photo', 'Photo')} ✓</Badge>}
            {form.trainingCertificate && <Badge className="bg-blue-100 text-blue-700">{t('bmet.training_certificate', 'Training Certificate')} ✓</Badge>}
            {form.experienceCertificate && <Badge className="bg-blue-100 text-blue-700">{t('bmet.experience_certificate', 'Experience Certificate')} ✓</Badge>}
          </div>
        </div>
        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-emerald-600">{t('bmet.payment_via', 'Payment via')} {PAYMENT_METHODS.find(p => p.id === form.paymentMethod)?.name}</p>
              <p className="text-xl font-bold text-emerald-800">BDT 500</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700">{t('bmet.ready_to_pay', 'Ready to Pay')}</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewSection({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <h4 className="font-semibold text-sm mb-3">{title}</h4>
      <div className="grid sm:grid-cols-2 gap-2">
        {items.map(item => (
          <div key={item.label}>
            <span className="text-xs text-gray-500">{item.label}:</span>
            <span className="text-sm font-medium ml-1">{item.value || '-'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
