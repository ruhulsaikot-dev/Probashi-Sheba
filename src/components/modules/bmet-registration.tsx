'use client';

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

const STEPS = [
  { id: 1, label: 'Personal Info', icon: User },
  { id: 2, label: 'Passport Info', icon: Globe },
  { id: 3, label: 'Skill Info', icon: FileText },
  { id: 4, label: 'Documents', icon: Upload },
  { id: 5, label: 'Payment', icon: CreditCard },
  { id: 6, label: 'Review', icon: CheckCircle2 },
];

export default function BMETRegistrationForm() {
  const { currentUser, addBMETRegistration, addNotification, setCurrentView } = useAppStore();
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [successRegId, setSuccessRegId] = useState('');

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
      title: 'BMET Registration Submitted',
      message: `Your BMET registration (${regId}) has been submitted successfully. It is now under review.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    addNotification({
      id: 'n' + (Date.now() + 1),
      userId: 'u14',
      title: 'New BMET Registration',
      message: `A new BMET registration has been submitted by ${form.fullNameEnglish}. Registration ID: ${regId}`,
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
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md w-full border-0 shadow-lg">
          <CardContent className="p-8 text-center">
            <IdCard className="h-16 w-16 text-emerald-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">BMET Registration</h2>
            <p className="text-gray-500 mb-6">Sign in as a Job Seeker to apply for BMET registration and get your digital Smart Card with QR verification.</p>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => {
              const { setShowAuthDialog, setAuthMode } = useAppStore.getState();
              setShowAuthDialog(true); setAuthMode('login');
            }}>
              Sign In to Apply
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-800 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">BMET Registration</h2>
            <p className="text-emerald-100 text-sm">Bureau of Manpower, Employment and Training - Digital Registration</p>
          </div>
        </div>
        <p className="text-emerald-100 text-sm mt-2">Apply for your official BMET registration. After approval, you will receive a digital Smart Card with QR code verification.</p>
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
          <ArrowLeft className="h-4 w-4 mr-2" /> Previous
        </Button>
        {step < 6 ? (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setStep(step + 1)} disabled={!isStepValid(step)}>
            Next <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        ) : (
          <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={simulatePayment} disabled={processingPayment}>
            {processingPayment ? (
              <><span className="animate-spin mr-2">⟳</span> Processing Payment...</>
            ) : (
              <><CreditCard className="h-4 w-4 mr-2" /> Submit & Pay BDT 500</>
            )}
          </Button>
        )}
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" /> Registration Submitted Successfully!
            </DialogTitle>
            <DialogDescription>Your BMET registration has been submitted for review.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
              <div className="text-center">
                <p className="text-sm text-emerald-600 mb-1">Registration ID</p>
                <p className="text-2xl font-bold text-emerald-800">{successRegId}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-yellow-500" /> Your application is under review</div>
              <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Payment of BDT 500 completed</div>
              <div className="flex items-center gap-2"><AlertCircle className="h-4 w-4 text-blue-500" /> You will be notified once approved</div>
              <div className="flex items-center gap-2"><IdCard className="h-4 w-4 text-purple-500" /> Smart Card will be generated after approval</div>
            </div>
            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => { setShowSuccess(false); setCurrentView('candidate-dashboard'); }}>
              Go to Dashboard <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ===== Step Components =====

function PersonalInfoStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">Personal Information</h3>
        <p className="text-sm text-gray-500">Please fill in your personal details as per your passport and NID.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Full Name (English) *</Label>
          <Input value={form.fullNameEnglish} onChange={e => updateForm('fullNameEnglish', e.target.value)} placeholder="As per passport" />
        </div>
        <div>
          <Label className="mb-1.5 block">Father&apos;s Name *</Label>
          <Input value={form.fatherName} onChange={e => updateForm('fatherName', e.target.value)} placeholder="Father's full name" />
        </div>
        <div>
          <Label className="mb-1.5 block">Mother&apos;s Name *</Label>
          <Input value={form.motherName} onChange={e => updateForm('motherName', e.target.value)} placeholder="Mother's full name" />
        </div>
        <div>
          <Label className="mb-1.5 block">Gender *</Label>
          <Select value={form.gender} onValueChange={v => updateForm('gender', v)}>
            <SelectTrigger><SelectValue placeholder="Select Gender" /></SelectTrigger>
            <SelectContent>{GENDER_OPTIONS.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Date of Birth *</Label>
          <Input type="date" value={form.dateOfBirth} onChange={e => updateForm('dateOfBirth', e.target.value)} />
        </div>
        <div>
          <Label className="mb-1.5 block">Marital Status *</Label>
          <Select value={form.maritalStatus} onValueChange={v => updateForm('maritalStatus', v)}>
            <SelectTrigger><SelectValue placeholder="Select Status" /></SelectTrigger>
            <SelectContent>{MARITAL_OPTIONS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Nationality</Label>
          <Select value={form.nationality} onValueChange={v => updateForm('nationality', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{NATIONALITY_OPTIONS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Religion *</Label>
          <Select value={form.religion} onValueChange={v => updateForm('religion', v)}>
            <SelectTrigger><SelectValue placeholder="Select Religion" /></SelectTrigger>
            <SelectContent>{RELIGION_OPTIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">NID Number *</Label>
          <Input value={form.nidNumber} onChange={e => updateForm('nidNumber', e.target.value)} placeholder="National ID Number" />
        </div>
        <div>
          <Label className="mb-1.5 block">Birth Registration Number</Label>
          <Input value={form.birthRegNumber} onChange={e => updateForm('birthRegNumber', e.target.value)} placeholder="Optional" />
        </div>
      </div>
    </div>
  );
}

function PassportInfoStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">Passport Information</h3>
        <p className="text-sm text-gray-500">Enter your passport details exactly as they appear on your passport.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Passport Number *</Label>
          <Input value={form.passportNumber} onChange={e => updateForm('passportNumber', e.target.value.toUpperCase())} placeholder="e.g., AB1234567" className="uppercase" />
        </div>
        <div>
          <Label className="mb-1.5 block">Passport Type</Label>
          <Select value={form.passportType} onValueChange={v => updateForm('passportType', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PASSPORT_TYPES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div />
        <div>
          <Label className="mb-1.5 block">Date of Issue *</Label>
          <Input type="date" value={form.passportIssueDate} onChange={e => updateForm('passportIssueDate', e.target.value)} />
        </div>
        <div>
          <Label className="mb-1.5 block">Date of Expiry *</Label>
          <Input type="date" value={form.passportExpiryDate} onChange={e => updateForm('passportExpiryDate', e.target.value)} />
        </div>
      </div>
    </div>
  );
}

function SkillInfoStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">Skill Information</h3>
        <p className="text-sm text-gray-500">Provide details about your occupation and skills for overseas employment.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="mb-1.5 block">Occupation Category *</Label>
          <Select value={form.occupationCategory} onValueChange={v => updateForm('occupationCategory', v)}>
            <SelectTrigger><SelectValue placeholder="Select Category" /></SelectTrigger>
            <SelectContent>{OCCUPATION_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Skill Type</Label>
          <Select value={form.skillType} onValueChange={v => updateForm('skillType', v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{SKILL_TYPES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <Label className="mb-1.5 block">Years of Experience *</Label>
          <Input type="number" min={0} max={50} value={form.yearsOfExperience} onChange={e => updateForm('yearsOfExperience', parseInt(e.target.value) || 0)} />
        </div>
        <div>
          <Label className="mb-1.5 block">Previous Overseas Experience</Label>
          <Select value={form.previousOverseasExperience ? 'yes' : 'no'} onValueChange={v => updateForm('previousOverseasExperience', v === 'yes')}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">Yes</SelectItem>
              <SelectItem value="no">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Preferred Country *</Label>
          <Select value={form.preferredCountry} onValueChange={v => updateForm('preferredCountry', v)}>
            <SelectTrigger><SelectValue placeholder="Select Preferred Country" /></SelectTrigger>
            <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{countryFlagsMap[c] || ''} {c}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

function DocumentUploadStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  const docs = [
    { key: 'passportCopy', label: 'Passport Copy', mandatory: true },
    { key: 'nidCopy', label: 'NID Copy', mandatory: true },
    { key: 'passportPhoto', label: 'Passport Size Photo', mandatory: true },
    { key: 'trainingCertificate', label: 'Training Certificate', mandatory: false },
    { key: 'experienceCertificate', label: 'Experience Certificate', mandatory: false },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">Document Upload</h3>
        <p className="text-sm text-gray-500">Upload required documents for your BMET registration. Click &quot;Upload&quot; to simulate file upload.</p>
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
                <p className="text-xs text-gray-500">{doc.mandatory ? 'Mandatory' : 'Optional'}</p>
              </div>
            </div>
            <Button size="sm" variant={form[doc.key] ? 'ghost' : 'outline'} className={form[doc.key] ? 'text-emerald-600' : ''} onClick={() => updateForm(doc.key, !form[doc.key])}>
              {form[doc.key] ? 'Uploaded ✓' : 'Upload'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function PaymentStep({ form, updateForm }: { form: any; updateForm: (f: string, v: any) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">Payment</h3>
        <p className="text-sm text-gray-500">Select your preferred payment method for the BMET registration fee.</p>
      </div>
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-blue-600">BMET Registration Fee</p>
            <p className="text-2xl font-bold text-blue-800">BDT 500</p>
          </div>
          <Badge className="bg-blue-100 text-blue-700">One-time payment</Badge>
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
              <p className="text-xs text-gray-500">Pay BDT 500 via {pm.name}</p>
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
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-1">Review Application</h3>
        <p className="text-sm text-gray-500">Please review all information before submitting your BMET registration.</p>
      </div>
      <div className="space-y-4">
        <ReviewSection title="Personal Information" items={[
          { label: 'Full Name', value: form.fullNameEnglish },
          { label: "Father's Name", value: form.fatherName },
          { label: "Mother's Name", value: form.motherName },
          { label: 'Gender', value: form.gender },
          { label: 'Date of Birth', value: form.dateOfBirth },
          { label: 'Marital Status', value: form.maritalStatus },
          { label: 'Nationality', value: form.nationality },
          { label: 'Religion', value: form.religion },
          { label: 'NID Number', value: form.nidNumber },
        ]} />
        <ReviewSection title="Passport Information" items={[
          { label: 'Passport Number', value: form.passportNumber },
          { label: 'Passport Type', value: form.passportType },
          { label: 'Date of Issue', value: form.passportIssueDate },
          { label: 'Date of Expiry', value: form.passportExpiryDate },
        ]} />
        <ReviewSection title="Skill Information" items={[
          { label: 'Occupation Category', value: form.occupationCategory },
          { label: 'Skill Type', value: form.skillType },
          { label: 'Years of Experience', value: String(form.yearsOfExperience) },
          { label: 'Previous Overseas Experience', value: form.previousOverseasExperience ? 'Yes' : 'No' },
          { label: 'Preferred Country', value: form.preferredCountry },
        ]} />
        <div className="bg-gray-50 rounded-xl p-4">
          <h4 className="font-semibold text-sm mb-2">Documents</h4>
          <div className="flex flex-wrap gap-2">
            {form.passportCopy && <Badge className="bg-emerald-100 text-emerald-700">Passport Copy ✓</Badge>}
            {form.nidCopy && <Badge className="bg-emerald-100 text-emerald-700">NID Copy ✓</Badge>}
            {form.passportPhoto && <Badge className="bg-emerald-100 text-emerald-700">Photo ✓</Badge>}
            {form.trainingCertificate && <Badge className="bg-blue-100 text-blue-700">Training Certificate ✓</Badge>}
            {form.experienceCertificate && <Badge className="bg-blue-100 text-blue-700">Experience Certificate ✓</Badge>}
          </div>
        </div>
        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-emerald-600">Payment via {PAYMENT_METHODS.find(p => p.id === form.paymentMethod)?.name}</p>
              <p className="text-xl font-bold text-emerald-800">BDT 500</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700">Ready to Pay</Badge>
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
