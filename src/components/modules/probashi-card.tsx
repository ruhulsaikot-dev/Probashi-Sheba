'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import { useAppStore, ROLE_LABELS, countryFlagsMap } from '@/lib/store';
import { PROBASHI_COUNTRIES, PROBASHI_JOB_CATEGORIES, PROBASHI_BANKS, PROBASHI_REMITTANCE_CHANNELS } from '@/lib/types';
import type { ProbashiCardApplication, ProbashiCardStatus, ProbashiCardTier } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  ChevronLeft, ChevronRight, CheckCircle2, Clock, AlertCircle, XCircle,
  CreditCard, QrCode, IdCard, FileText, Printer, Shield, Globe, User,
  Download, Upload, Plane, Building2, GraduationCap, DollarSign, Heart,
  Headphones, MapPin, Star, Users, BarChart3, Eye, Search, Filter,
  TrendingUp, Award, BadgeCheck, FileCheck, ArrowRight, ClipboardList,
  Sparkles, Lock, Phone, ExternalLink, RefreshCw, MessageSquare
} from 'lucide-react';

// ============ STATUS CONFIG ============
const STATUS_CONFIG: Record<ProbashiCardStatus, { label: string; color: string; bgColor: string; icon: any }> = {
  draft: { label: 'Draft', color: 'text-gray-700', bgColor: 'bg-gray-100', icon: FileText },
  submitted: { label: 'Submitted', color: 'text-blue-700', bgColor: 'bg-blue-100', icon: Clock },
  under_review: { label: 'Under Review', color: 'text-purple-700', bgColor: 'bg-purple-100', icon: Eye },
  approved: { label: 'Approved', color: 'text-emerald-700', bgColor: 'bg-emerald-100', icon: CheckCircle2 },
  rejected: { label: 'Rejected', color: 'text-red-700', bgColor: 'bg-red-100', icon: XCircle },
  card_generated: { label: 'Card Generated', color: 'text-green-700', bgColor: 'bg-green-100', icon: CreditCard },
};

const STATUS_FLOW: ProbashiCardStatus[] = ['draft', 'submitted', 'under_review', 'approved', 'card_generated'];

const TIER_CONFIG: Record<ProbashiCardTier, { color: string; bgColor: string; borderColor: string; icon: any; minRemittance: number }> = {
  Standard: { color: 'text-gray-700', bgColor: 'bg-gray-100', borderColor: 'border-gray-300', icon: Star, minRemittance: 0 },
  Silver: { color: 'text-slate-600', bgColor: 'bg-slate-100', borderColor: 'border-slate-300', icon: Award, minRemittance: 500 },
  Gold: { color: 'text-amber-700', bgColor: 'bg-amber-50', borderColor: 'border-amber-300', icon: Sparkles, minRemittance: 1000 },
  Platinum: { color: 'text-emerald-700', bgColor: 'bg-emerald-50', borderColor: 'border-emerald-300', icon: BadgeCheck, minRemittance: 2000 },
};

// ============ HELPERS ============
function generateCardId(): string {
  const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PC-${seg()}-${seg()}-${seg()}-${seg()}`;
}

function determineTier(amount: number): ProbashiCardTier {
  if (amount >= 2000) return 'Platinum';
  if (amount >= 1000) return 'Gold';
  if (amount >= 500) return 'Silver';
  return 'Standard';
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ============ PROBASHI CARD VISUAL (Government ID Style with Official Design) ============
function ProbashiCardVisual({ app, side }: { app: ProbashiCardApplication; side: 'front' | 'back' }) {
  const tierConf = TIER_CONFIG[app.cardTier];
  const countryFlag = (countryFlagsMap as Record<string, string>)[app.currentCountry] || '';

  if (side === 'front') {
    return (
      <div className="relative w-full max-w-[520px] mx-auto rounded-xl overflow-hidden shadow-2xl border-2 border-green-700 bg-white" style={{ minWidth: 340 }}>
        {/* Official Probashi Card Design Image */}
        <div className="relative w-full aspect-[1.586/1]">
          <Image
            src="/probashi-card-design.png"
            alt="Probashi Card - Official Design"
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>
    );
  }

  // BACK SIDE
  return (
    <div className="relative w-full max-w-[520px] aspect-[1.586/1] mx-auto rounded-xl overflow-hidden shadow-2xl border-2 border-green-700 bg-white" style={{ minWidth: 340 }}>
      {/* Green top bar */}
      <div className="absolute top-0 left-0 right-0 h-[6px] bg-green-700" />

      <div className="px-5 pt-5 pb-2">
        {/* Benefits Header */}
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-green-800 font-bold text-[13px] tracking-wide">সুবিধাদি / BENEFITS</p>
            <p className="text-[8px] text-green-600">Probashi Card Holder Benefits</p>
          </div>
          {/* QR Code */}
          <div className="text-center">
            <div className="w-[60px] h-[60px] bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center shadow-sm">
              <QrCode className="h-10 w-10 text-gray-700" />
            </div>
            <p className="text-[6px] text-gray-400 mt-0.5">SCAN TO VERIFY</p>
          </div>
        </div>

        {/* Benefits Grid 2x4 */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: Plane, bn: 'বিদেশ যাত্রা সহজ', en: 'Easy Travel' },
            { icon: Shield, bn: 'প্রতিরক্ষা ও নিরাপত্তা', en: 'Security & Protection' },
            { icon: Users, bn: 'সহযোগিতা ও সহায়তা', en: 'Cooperation & Support' },
            { icon: Building2, bn: 'সরকারি ও বেসরকারি', en: 'Govt & Private Services' },
            { icon: GraduationCap, bn: 'শিক্ষা ও প্রশিক্ষণ', en: 'Education & Training' },
            { icon: DollarSign, bn: 'আর্থিক সহায়তা', en: 'Financial Support' },
            { icon: Heart, bn: 'স্বাস্থ্য সেবা', en: 'Health Services' },
            { icon: Headphones, bn: '২৪/৭ সেবা', en: '24/7 Service' },
          ].map((b, i) => (
            <div key={i} className="flex flex-col items-center text-center p-1.5 bg-green-50 rounded-lg border border-green-100">
              <b.icon className="h-4 w-4 text-green-700 mb-0.5" />
              <p className="text-[6px] text-green-800 font-medium leading-tight">{b.bn}</p>
              <p className="text-[5px] text-green-600 leading-tight">{b.en}</p>
            </div>
          ))}
        </div>

        {/* Emergency & Website */}
        <div className="mt-3 flex items-center justify-between text-[9px]">
          <div className="flex items-center gap-1.5">
            <Phone className="h-3 w-3 text-green-700" />
            <span className="font-mono font-semibold text-green-800">+880 2 5500 0000</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Globe className="h-3 w-3 text-green-700" />
            <span className="font-mono text-green-700">www.probashi.gov.bd</span>
          </div>
        </div>
      </div>

      {/* Bottom Green Strip */}
      <div className="absolute bottom-0 left-0 right-0">
        <div className="bg-green-700 px-5 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Phone className="h-3 w-3 text-green-200" />
            <span className="text-[7px] text-green-200">HELPLINE: 9999</span>
          </div>
          {/* Bangladesh Map Icon */}
          <div className="w-5 h-5 flex items-center justify-center">
            <MapPin className="h-3.5 w-3.5 text-green-300" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[7px] text-green-200 font-medium">PROPERTY OF GOVERNMENT OF BANGLADESH</span>
          </div>
          <div className="flex items-center gap-3 text-[7px] text-green-200">
            <span>ISSUE: {formatDate(app.cardGeneratedAt)}</span>
            <span>VALID THRU: {formatDate(app.cardValidity)}</span>
          </div>
        </div>
        <div className="h-[6px] bg-green-700" />
      </div>
    </div>
  );
}

// ============ STATUS TRACKER ============
function StatusTracker({ status, rejectionReason }: { status: ProbashiCardStatus; rejectionReason?: string }) {
  const currentIndex = STATUS_FLOW.indexOf(status);
  const isRejected = status === 'rejected';

  return (
    <div className="w-full">
      <div className="flex items-center justify-between relative">
        {/* Background line */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 z-0" />
        {/* Progress line */}
        {!isRejected && currentIndex > 0 && (
          <div className="absolute top-4 left-0 h-0.5 bg-green-500 z-0" style={{ width: `${(currentIndex / (STATUS_FLOW.length - 1)) * 100}%` }} />
        )}
        {STATUS_FLOW.map((s, i) => {
          const conf = STATUS_CONFIG[s];
          const isCompleted = !isRejected && i <= currentIndex;
          const isCurrent = !isRejected && i === currentIndex;
          return (
            <div key={s} className="flex flex-col items-center z-10 relative">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                isCompleted ? 'bg-green-500 border-green-500 text-white' :
                isCurrent ? 'bg-white border-green-500 text-green-500' :
                'bg-white border-gray-200 text-gray-300'
              }`}>
                {isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <conf.icon className="h-4 w-4" />}
              </div>
              <p className={`text-[9px] mt-1 font-medium text-center max-w-[60px] ${
                isCompleted ? 'text-green-700' : isCurrent ? 'text-green-600' : 'text-gray-400'
              }`}>{conf.label}</p>
            </div>
          );
        })}
      </div>
      {isRejected && (
        <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
          <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-red-700">Application Rejected</p>
            {rejectionReason && <p className="text-xs text-red-600 mt-0.5">Reason: {rejectionReason}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

// ============ MULTI-STEP APPLICATION FORM ============
function ApplicationForm({ onSuccess }: { onSuccess: () => void }) {
  const { currentUser, addProbashiCard, addNotification } = useAppStore();
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    fullName: currentUser?.name || '',
    fatherName: '',
    motherName: '',
    gender: '',
    dateOfBirth: currentUser?.dateOfBirth || '',
    nationality: 'Bangladeshi',
    nidNumber: '',
    mobileNumber: currentUser?.phone || '',
    overseasAddress: '',
    passportNumber: currentUser?.passportNo || '',
    visaWorkPermitNumber: '',
    bmetRegistrationNumber: '',
    overseasEmploymentCertificate: '',
    currentCountry: '',
    employerName: '',
    jobCategory: '',
    bankName: '',
    remittanceChannel: '' as ProbashiCardApplication['remittanceChannel'],
    monthlyRemittanceAmount: 0,
    remittanceProof: '',
    passportCopy: '',
    visaWorkPermitCopy: '',
    bmetCertificateCopy: '',
    nidCopy: '',
    passportSizePhoto: '',
    employmentContract: '',
    remittanceProofCopy: '',
  });

  const updateForm = (field: string, value: string | number) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFileMock = (field: string) => {
    updateForm(field, 'uploaded');
  };

  const validateStep = (s: number): boolean => {
    const errs: Record<string, string> = {};
    if (s === 1) {
      if (!form.fullName.trim()) errs.fullName = 'Full name is required';
      if (!form.fatherName.trim()) errs.fatherName = 'Father\'s name is required';
      if (!form.motherName.trim()) errs.motherName = 'Mother\'s name is required';
      if (!form.gender) errs.gender = 'Gender is required';
      if (!form.dateOfBirth) errs.dateOfBirth = 'Date of birth is required';
      if (!form.nidNumber.trim()) errs.nidNumber = 'NID number is required';
      if (!form.mobileNumber.trim()) errs.mobileNumber = 'Mobile number is required';
      if (!form.overseasAddress.trim()) errs.overseasAddress = 'Overseas address is required';
    } else if (s === 2) {
      if (!form.passportNumber.trim()) errs.passportNumber = 'Passport number is required';
      if (!form.visaWorkPermitNumber.trim()) errs.visaWorkPermitNumber = 'Visa/Work permit number is required';
      if (!form.currentCountry) errs.currentCountry = 'Current country is required';
      if (!form.employerName.trim()) errs.employerName = 'Employer name is required';
      if (!form.jobCategory) errs.jobCategory = 'Job category is required';
    } else if (s === 3) {
      if (!form.bankName) errs.bankName = 'Bank name is required';
      if (!form.remittanceChannel) errs.remittanceChannel = 'Remittance channel is required';
      if (!form.monthlyRemittanceAmount || form.monthlyRemittanceAmount <= 0) errs.monthlyRemittanceAmount = 'Valid remittance amount is required';
      if (!form.remittanceProof.trim()) errs.remittanceProof = 'Remittance proof reference is required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => Math.min(prev + 1, 5));
    }
  };

  const handlePrev = () => setStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = () => {
    if (!currentUser) return;
    const tier = determineTier(form.monthlyRemittanceAmount);
    const newApp: ProbashiCardApplication = {
      id: `pc_${Date.now()}`,
      userId: currentUser.id,
      ...form,
      status: 'submitted',
      submittedAt: new Date().toISOString(),
      cardTier: tier,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addProbashiCard(newApp);
    addNotification({
      id: `n_${Date.now()}`,
      userId: currentUser.id,
      title: 'Probashi Card Application Submitted',
      message: `Your application has been submitted successfully. Card tier: ${tier}`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    onSuccess();
  };

  const stepLabels = ['Personal Info', 'Passport & Employment', 'Remittance Info', 'Document Upload', 'Review & Submit'];
  const progressValue = ((step - 1) / 4) * 100;

  const renderField = (label: string, field: string, type: string = 'text', required: boolean = true, placeholder?: string) => (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Input
        type={type}
        value={(form as any)[field] || ''}
        onChange={e => updateForm(field, type === 'number' ? Number(e.target.value) : e.target.value)}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        className={`h-9 text-sm ${errors[field] ? 'border-red-400 focus:ring-red-200' : ''}`}
      />
      {errors[field] && <p className="text-[10px] text-red-500">{errors[field]}</p>}
    </div>
  );

  const renderSelect = (label: string, field: string, options: { value: string; label: string }[], required: boolean = true) => (
    <div className="space-y-1">
      <Label className="text-xs font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <Select value={(form as any)[field] || ''} onValueChange={v => updateForm(field, v)}>
        <SelectTrigger className={`h-9 text-sm ${errors[field] ? 'border-red-400' : ''}`}>
          <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map(o => (
            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {errors[field] && <p className="text-[10px] text-red-500">{errors[field]}</p>}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          {stepLabels.map((l, i) => (
            <div key={i} className={`flex items-center gap-1 ${i + 1 <= step ? 'text-green-700 font-semibold' : 'text-gray-400'}`}>
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                i + 1 < step ? 'bg-green-500 text-white' :
                i + 1 === step ? 'bg-green-600 text-white' :
                'bg-gray-200 text-gray-500'
              }`}>
                {i + 1 < step ? '✓' : i + 1}
              </div>
              <span className="hidden lg:inline">{l}</span>
            </div>
          ))}
        </div>
        <Progress value={progressValue} className="h-2" />
      </div>

      {/* Step Content */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <User className="h-5 w-5 text-green-600" /> Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField('Full Name', 'fullName')}
                {renderField('Father\'s Name', 'fatherName')}
                {renderField('Mother\'s Name', 'motherName')}
                {renderSelect('Gender', 'gender', [
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                  { value: 'Other', label: 'Other' },
                ])}
                {renderField('Date of Birth', 'dateOfBirth', 'date')}
                {renderField('Nationality', 'nationality')}
                {renderField('NID Number', 'nidNumber')}
                {renderField('Mobile Number', 'mobileNumber', 'tel')}
                <div className="md:col-span-2">
                  {renderField('Overseas Address', 'overseasAddress', 'text', true, 'Your full address abroad')}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Globe className="h-5 w-5 text-green-600" /> Passport & Employment Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField('Passport Number', 'passportNumber')}
                {renderField('Visa/Work Permit Number', 'visaWorkPermitNumber')}
                {renderField('BMET Registration Number', 'bmetRegistrationNumber', 'text', false)}
                {renderField('Overseas Employment Certificate', 'overseasEmploymentCertificate', 'text', false)}
                {renderSelect('Current Country', 'currentCountry', PROBASHI_COUNTRIES.map(c => ({ value: c, label: `${(countryFlagsMap as Record<string, string>)[c] || ''} ${c}` })))}
                {renderField('Employer Name', 'employerName')}
                {renderSelect('Job Category', 'jobCategory', PROBASHI_JOB_CATEGORIES.map(c => ({ value: c, label: c })))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" /> Remittance Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderSelect('Bank Name', 'bankName', PROBASHI_BANKS.map(b => ({ value: b, label: b })))}
                {renderSelect('Remittance Channel', 'remittanceChannel', PROBASHI_REMITTANCE_CHANNELS.map(c => ({ value: c.value, label: c.label })))}
                {renderField('Monthly Remittance Amount (USD)', 'monthlyRemittanceAmount', 'number')}
                {renderField('Remittance Proof Reference', 'remittanceProof')}
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-xs text-green-700 flex items-center gap-1">
                  <Award className="h-3.5 w-3.5" />
                  Based on your monthly remittance, your card tier will be: <span className="font-bold">{determineTier(form.monthlyRemittanceAmount)}</span>
                </p>
                <div className="flex gap-3 mt-2 text-[10px]">
                  <span className="text-gray-500">Standard: &lt;$500</span>
                  <span className="text-slate-500">Silver: $500+</span>
                  <span className="text-amber-600">Gold: $1,000+</span>
                  <span className="text-emerald-600">Platinum: $2,000+</span>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Upload className="h-5 w-5 text-green-600" /> Document Upload
              </h3>
              <p className="text-xs text-gray-500">Upload clear copies of the following documents. Accepted formats: PDF, JPG, PNG (max 5MB each).</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { key: 'passportCopy', label: 'Passport Copy', required: true },
                  { key: 'visaWorkPermitCopy', label: 'Visa/Work Permit Copy', required: true },
                  { key: 'bmetCertificateCopy', label: 'BMET Certificate Copy', required: false },
                  { key: 'nidCopy', label: 'NID Copy', required: true },
                  { key: 'passportSizePhoto', label: 'Passport Size Photo', required: true },
                  { key: 'employmentContract', label: 'Employment Contract', required: false },
                  { key: 'remittanceProofCopy', label: 'Remittance Proof Copy', required: false },
                ].map(doc => (
                  <div key={doc.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs font-medium text-gray-700">{doc.label}</p>
                        {doc.required && <p className="text-[9px] text-red-400">Required</p>}
                      </div>
                    </div>
                    {(form as any)[doc.key] === 'uploaded' ? (
                      <Badge className="bg-green-100 text-green-700 text-[9px]">
                        <CheckCircle2 className="h-3 w-3 mr-0.5" /> Uploaded
                      </Badge>
                    ) : (
                      <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => handleFileMock(doc.key)}>
                        <Upload className="h-3 w-3 mr-1" /> Upload
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-green-600" /> Review & Submit
              </h3>
              <p className="text-xs text-gray-500">Please review all information before submitting your application.</p>

              <div className="space-y-3">
                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                  <h4 className="text-xs font-semibold text-green-800 mb-2 flex items-center gap-1"><User className="h-3.5 w-3.5" /> Personal Information</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                    <div><span className="text-gray-500">Name:</span> <span className="font-medium">{form.fullName}</span></div>
                    <div><span className="text-gray-500">Father:</span> <span className="font-medium">{form.fatherName}</span></div>
                    <div><span className="text-gray-500">Mother:</span> <span className="font-medium">{form.motherName}</span></div>
                    <div><span className="text-gray-500">Gender:</span> <span className="font-medium">{form.gender}</span></div>
                    <div><span className="text-gray-500">DOB:</span> <span className="font-medium">{form.dateOfBirth}</span></div>
                    <div><span className="text-gray-500">NID:</span> <span className="font-medium">{form.nidNumber}</span></div>
                    <div><span className="text-gray-500">Mobile:</span> <span className="font-medium">{form.mobileNumber}</span></div>
                    <div className="col-span-2"><span className="text-gray-500">Address:</span> <span className="font-medium">{form.overseasAddress}</span></div>
                  </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <h4 className="text-xs font-semibold text-blue-800 mb-2 flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Passport & Employment</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                    <div><span className="text-gray-500">Passport:</span> <span className="font-medium font-mono">{form.passportNumber}</span></div>
                    <div><span className="text-gray-500">Visa/WP:</span> <span className="font-medium">{form.visaWorkPermitNumber}</span></div>
                    <div><span className="text-gray-500">Country:</span> <span className="font-medium">{form.currentCountry}</span></div>
                    <div><span className="text-gray-500">Employer:</span> <span className="font-medium">{form.employerName}</span></div>
                    <div><span className="text-gray-500">Job:</span> <span className="font-medium">{form.jobCategory}</span></div>
                    <div><span className="text-gray-500">BMET:</span> <span className="font-medium">{form.bmetRegistrationNumber || 'N/A'}</span></div>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                  <h4 className="text-xs font-semibold text-amber-800 mb-2 flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> Remittance Information</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-gray-500">Bank:</span> <span className="font-medium">{form.bankName}</span></div>
                    <div><span className="text-gray-500">Channel:</span> <span className="font-medium">{PROBASHI_REMITTANCE_CHANNELS.find(c => c.value === form.remittanceChannel)?.label}</span></div>
                    <div><span className="text-gray-500">Monthly Amount:</span> <span className="font-medium">${form.monthlyRemittanceAmount}</span></div>
                    <div><span className="text-gray-500">Proof Ref:</span> <span className="font-medium">{form.remittanceProof}</span></div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                  <h4 className="text-xs font-semibold text-gray-800 mb-2 flex items-center gap-1"><FileCheck className="h-3.5 w-3.5" /> Documents</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 text-xs">
                    {[
                      { key: 'passportCopy', label: 'Passport' },
                      { key: 'visaWorkPermitCopy', label: 'Visa/WP' },
                      { key: 'bmetCertificateCopy', label: 'BMET Cert' },
                      { key: 'nidCopy', label: 'NID' },
                      { key: 'passportSizePhoto', label: 'Photo' },
                      { key: 'employmentContract', label: 'Contract' },
                      { key: 'remittanceProofCopy', label: 'Rem. Proof' },
                    ].map(d => (
                      <div key={d.key} className="flex items-center gap-1">
                        {(form as any)[d.key] === 'uploaded' ? (
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                        ) : (
                          <AlertCircle className="h-3 w-3 text-gray-300" />
                        )}
                        <span className={((form as any)[d.key] === 'uploaded') ? 'text-gray-700' : 'text-gray-400'}>{d.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200 flex items-center justify-between">
                  <span className="text-sm font-medium text-emerald-800">Eligible Card Tier:</span>
                  <Badge className={`${TIER_CONFIG[determineTier(form.monthlyRemittanceAmount)].bgColor} ${TIER_CONFIG[determineTier(form.monthlyRemittanceAmount)].color} font-bold`}>
                    {determineTier(form.monthlyRemittanceAmount)}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={handlePrev} disabled={step === 1} className="gap-1">
          <ChevronLeft className="h-4 w-4" /> Previous
        </Button>
        {step < 5 ? (
          <Button onClick={handleNext} className="bg-green-600 hover:bg-green-700 gap-1">
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700 gap-1">
            <CheckCircle2 className="h-4 w-4" /> Submit Application
          </Button>
        )}
      </div>
    </div>
  );
}

// ============ DOWNLOAD HELPER ============
async function handleDownloadCard(app: ProbashiCardApplication) {
  // Create a canvas-based PDF-like download with the card image
  const img = new window.Image();
  img.crossOrigin = 'anonymous';
  img.src = '/probashi-card-design.png';
  await new Promise<void>((resolve) => { img.onload = () => resolve(); img.onerror = () => resolve(); });

  // Create an offscreen canvas
  const canvas = document.createElement('canvas');
  const width = 1050;
  const height = Math.round(width / 1.586);
  canvas.width = width;
  canvas.height = height * 2 + 60; // front + back + gap
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // White background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw front card image
  if (img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 0, 0, width, height);
  }

  // Draw back side info below
  const backY = height + 60;
  // Green top bar
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, backY, width, 12);

  // Header
  ctx.fillStyle = '#166534';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('সুবিধাদি / BENEFITS', 30, backY + 50);
  ctx.fillStyle = '#16a34a';
  ctx.font = '16px sans-serif';
  ctx.fillText('Probashi Card Holder Benefits', 30, backY + 72);

  // Benefits grid
  const benefits = [
    { bn: 'বিদেশ যাত্রা সহজ', en: 'Easy Travel' },
    { bn: 'প্রতিরক্ষা ও নিরাপত্তা', en: 'Security & Protection' },
    { bn: 'সহযোগিতা ও সহায়তা', en: 'Cooperation & Support' },
    { bn: 'সরকারি ও বেসরকারি', en: 'Govt & Private Services' },
    { bn: 'শিক্ষা ও প্রশিক্ষণ', en: 'Education & Training' },
    { bn: 'আর্থিক সহায়তা', en: 'Financial Support' },
    { bn: 'স্বাস্থ্য সেবা', en: 'Health Services' },
    { bn: '২৪/৭ সেবা', en: '24/7 Service' },
  ];
  ctx.font = '14px sans-serif';
  benefits.forEach((b, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 30 + col * 255;
    const y = backY + 95 + row * 60;
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(x, y, 240, 50);
    ctx.fillStyle = '#166534';
    ctx.fillText(b.bn, x + 8, y + 22);
    ctx.fillStyle = '#16a34a';
    ctx.fillText(b.en, x + 8, y + 40);
  });

  // Emergency & validity
  ctx.fillStyle = '#166534';
  ctx.font = '13px sans-serif';
  ctx.fillText('Helpline: +880 2 5500 0000  |  www.probashi.gov.bd  |  HELPLINE: 9999', 30, backY + height - 60);
  ctx.fillText(`Issue: ${formatDate(app.cardGeneratedAt)}  |  Valid Thru: ${formatDate(app.cardValidity)}`, 30, backY + height - 35);

  // Green bottom bar
  ctx.fillStyle = '#15803d';
  ctx.fillRect(0, backY + height - 15, width, 15);

  // Download as PNG (can be opened as PDF-like)
  const link = document.createElement('a');
  link.download = `Probashi-Card-${app.probashiCardId || 'preview'}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function handlePrintCard() {
  window.print();
}

// ============ MY PROBASHI CARD VIEW (Candidate) ============
function MyProbashiCard() {
  const { currentUser, probashiCards, setCurrentView } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [selectedCard, setSelectedCard] = useState<ProbashiCardApplication | null>(null);
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');

  if (!currentUser) return null;

  const myCards = probashiCards.filter(c => c.userId === currentUser.id);

  if (showForm) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <h2 className="text-xl font-bold text-gray-900">Apply for Probashi Card</h2>
        </div>
        <ApplicationForm onSuccess={() => setShowForm(false)} />
      </div>
    );
  }

  if (selectedCard) {
    const conf = STATUS_CONFIG[selectedCard.status];
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setSelectedCard(null)}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <h2 className="text-xl font-bold text-gray-900">Probashi Card Details</h2>
        </div>

        {/* Status Tracker */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Application Status</h3>
              <Badge className={`${conf.bgColor} ${conf.color}`}>
                <conf.icon className="h-3.5 w-3.5 mr-1" /> {conf.label}
              </Badge>
            </div>
            <StatusTracker status={selectedCard.status} rejectionReason={selectedCard.rejectionReason} />
          </CardContent>
        </Card>

        {/* Card Visual (only if card_generated) */}
        {selectedCard.status === 'card_generated' && (
          <div className="space-y-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-green-600" /> Your Probashi Card
                  </h3>
                  <div className="flex gap-2">
                    <Button size="sm" variant={cardSide === 'front' ? 'default' : 'outline'}
                      className={cardSide === 'front' ? 'bg-green-600 hover:bg-green-700' : ''}
                      onClick={() => setCardSide('front')}>
                      Front
                    </Button>
                    <Button size="sm" variant={cardSide === 'back' ? 'default' : 'outline'}
                      className={cardSide === 'back' ? 'bg-green-600 hover:bg-green-700' : ''}
                      onClick={() => setCardSide('back')}>
                      Back
                    </Button>
                  </div>
                </div>
                <ProbashiCardVisual app={selectedCard} side={cardSide} />
              </CardContent>
            </Card>

            {/* Download & Print */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4 flex gap-3">
                <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleDownloadCard(selectedCard)}>
                  <Download className="h-4 w-4 mr-2" /> Download PDF
                </Button>
                <Button variant="outline" className="flex-1 border-green-200 text-green-700 hover:bg-green-50" onClick={() => handlePrintCard()}>
                  <Printer className="h-4 w-4 mr-2" /> Print Card
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Application Details */}
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" /> Application Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-3">
                <div><p className="text-xs text-gray-500">Full Name</p><p className="font-medium">{selectedCard.fullName}</p></div>
                <div><p className="text-xs text-gray-500">Father&apos;s Name</p><p className="font-medium">{selectedCard.fatherName}</p></div>
                <div><p className="text-xs text-gray-500">Mother&apos;s Name</p><p className="font-medium">{selectedCard.motherName}</p></div>
                <div><p className="text-xs text-gray-500">Gender</p><p className="font-medium">{selectedCard.gender}</p></div>
                <div><p className="text-xs text-gray-500">Date of Birth</p><p className="font-medium">{formatDate(selectedCard.dateOfBirth)}</p></div>
                <div><p className="text-xs text-gray-500">NID Number</p><p className="font-medium font-mono">{selectedCard.nidNumber}</p></div>
              </div>
              <div className="space-y-3">
                <div><p className="text-xs text-gray-500">Passport Number</p><p className="font-medium font-mono">{selectedCard.passportNumber}</p></div>
                <div><p className="text-xs text-gray-500">Current Country</p><p className="font-medium">{(countryFlagsMap as Record<string, string>)[selectedCard.currentCountry] || ''} {selectedCard.currentCountry}</p></div>
                <div><p className="text-xs text-gray-500">Employer</p><p className="font-medium">{selectedCard.employerName}</p></div>
                <div><p className="text-xs text-gray-500">Job Category</p><p className="font-medium">{selectedCard.jobCategory}</p></div>
                <div><p className="text-xs text-gray-500">Card Tier</p>
                  <Badge className={TIER_CONFIG[selectedCard.cardTier].bgColor + ' ' + TIER_CONFIG[selectedCard.cardTier].color}>
                    {selectedCard.cardTier}
                  </Badge>
                </div>
                <div><p className="text-xs text-gray-500">Submitted</p><p className="font-medium">{formatDate(selectedCard.submittedAt)}</p></div>
              </div>
            </div>
            {selectedCard.adminRemarks && (
              <div className="mt-4 bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500">Admin Remarks</p>
                <p className="text-sm text-gray-700">{selectedCard.adminRemarks}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // List view
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Probashi Card</h2>
          <p className="text-sm text-gray-500">Apply for and manage your Probashi identity card</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowForm(true)}>
          <IdCard className="h-4 w-4 mr-2" /> New Application
        </Button>
      </div>

      {myCards.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <div className="w-20 h-20 mx-auto mb-4 bg-green-50 rounded-full flex items-center justify-center">
              <IdCard className="h-10 w-10 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Probashi Card Yet</h3>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">Apply for your Probashi Card to receive government benefits, fast-track immigration, and more as an overseas Bangladeshi worker.</p>
            <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowForm(true)}>
              <ArrowRight className="h-4 w-4 mr-2" /> Apply Now
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {myCards.map(card => {
            const conf = STATUS_CONFIG[card.status];
            return (
              <Card key={card.id} className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedCard(card)}>
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-lg ${conf.bgColor} flex items-center justify-center shrink-0`}>
                        <conf.icon className={`h-6 w-6 ${conf.color}`} />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">{card.fullName}</h4>
                        <p className="text-sm text-gray-500">{card.jobCategory} • {(countryFlagsMap as Record<string, string>)[card.currentCountry] || ''} {card.currentCountry}</p>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
                          {card.probashiCardId && <span className="font-mono">{card.probashiCardId}</span>}
                          <span>Applied: {formatDate(card.submittedAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${TIER_CONFIG[card.cardTier].bgColor} ${TIER_CONFIG[card.cardTier].color} text-xs`}>
                        {card.cardTier}
                      </Badge>
                      <Badge className={`${conf.bgColor} ${conf.color}`}>
                        <conf.icon className="h-3 w-3 mr-1" /> {conf.label}
                      </Badge>
                    </div>
                  </div>

                  {/* Mini status tracker */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                      {STATUS_FLOW.map((s, i) => {
                        const idx = STATUS_FLOW.indexOf(card.status);
                        const done = card.status !== 'rejected' && i <= idx;
                        const current = card.status !== 'rejected' && i === idx;
                        return (
                          <React.Fragment key={s}>
                            {i > 0 && <div className={`flex-1 h-0.5 ${done ? 'bg-green-400' : 'bg-gray-200'}`} />}
                            <div className={`w-2 h-2 rounded-full shrink-0 ${
                              done ? 'bg-green-500' : current ? 'bg-green-400 ring-2 ring-green-200' : 'bg-gray-200'
                            }`} />
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ ADMIN PANEL ============
function AdminPanel() {
  const { probashiCards, updateProbashiCard, addNotification } = useAppStore();
  const [statusFilter, setStatusFilter] = useState<ProbashiCardStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApp, setSelectedApp] = useState<ProbashiCardApplication | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [activeTab, setActiveTab] = useState('applications');

  const filteredCards = useMemo(() => {
    let cards = probashiCards;
    if (statusFilter !== 'all') cards = cards.filter(c => c.status === statusFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      cards = cards.filter(c =>
        c.fullName.toLowerCase().includes(q) ||
        c.passportNumber.toLowerCase().includes(q) ||
        c.currentCountry.toLowerCase().includes(q) ||
        c.probashiCardId?.toLowerCase().includes(q)
      );
    }
    return cards;
  }, [probashiCards, statusFilter, searchQuery]);

  const stats = useMemo(() => ({
    total: probashiCards.length,
    pending: probashiCards.filter(c => c.status === 'submitted' || c.status === 'under_review').length,
    approved: probashiCards.filter(c => c.status === 'approved').length,
    rejected: probashiCards.filter(c => c.status === 'rejected').length,
    generated: probashiCards.filter(c => c.status === 'card_generated').length,
  }), [probashiCards]);

  const countryStats = useMemo(() => {
    const map: Record<string, number> = {};
    probashiCards.forEach(c => { map[c.currentCountry] = (map[c.currentCountry] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [probashiCards]);

  const occupationStats = useMemo(() => {
    const map: Record<string, number> = {};
    probashiCards.forEach(c => { map[c.jobCategory] = (map[c.jobCategory] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [probashiCards]);

  const remittanceStats = useMemo(() => {
    const ranges = [
      { label: 'Under $500', min: 0, max: 499 },
      { label: '$500 - $999', min: 500, max: 999 },
      { label: '$1,000 - $1,999', min: 1000, max: 1999 },
      { label: '$2,000+', min: 2000, max: Infinity },
    ];
    return ranges.map(r => ({
      label: r.label,
      count: probashiCards.filter(c => c.monthlyRemittanceAmount >= r.min && c.monthlyRemittanceAmount <= r.max).length,
    }));
  }, [probashiCards]);

  const approvalRate = useMemo(() => {
    const decided = probashiCards.filter(c => ['approved', 'card_generated', 'rejected'].includes(c.status));
    if (decided.length === 0) return 0;
    const positive = decided.filter(c => ['approved', 'card_generated'].includes(c.status));
    return Math.round((positive.length / decided.length) * 100);
  }, [probashiCards]);

  const handleApprove = (app: ProbashiCardApplication) => {
    const cardId = generateCardId();
    const validity = new Date();
    validity.setFullYear(validity.getFullYear() + 3);
    updateProbashiCard(app.id, {
      status: 'card_generated',
      reviewedBy: 'u14',
      reviewedAt: new Date().toISOString(),
      adminRemarks: adminRemarks || undefined,
      probashiCardId: cardId,
      qrCodeData: `${cardId}|${app.fullName.toUpperCase()}|${app.passportNumber}|${app.currentCountry.toUpperCase()}|${app.jobCategory.toUpperCase()}|${validity.toISOString().split('T')[0]}`,
      cardGeneratedAt: new Date().toISOString(),
      cardValidity: validity.toISOString().split('T')[0],
      cardBenefits: 'Fast-track immigration, Airport assistance, Priority government services, Investment facilities, Welfare benefits, Healthcare support',
      updatedAt: new Date().toISOString(),
    });
    addNotification({
      id: `n_${Date.now()}`,
      userId: app.userId,
      title: 'Probashi Card Generated!',
      message: `Your Probashi Card ${cardId} has been generated. Card Tier: ${app.cardTier}`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setSelectedApp(null);
    setAdminRemarks('');
  };

  const handleReject = () => {
    if (!selectedApp || !rejectReason.trim()) return;
    updateProbashiCard(selectedApp.id, {
      status: 'rejected',
      reviewedBy: 'u14',
      reviewedAt: new Date().toISOString(),
      rejectionReason: rejectReason,
      adminRemarks: adminRemarks || undefined,
      updatedAt: new Date().toISOString(),
    });
    addNotification({
      id: `n_${Date.now()}`,
      userId: selectedApp.userId,
      title: 'Probashi Card Application Rejected',
      message: `Your application has been rejected. Reason: ${rejectReason}`,
      type: 'error',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setRejectDialogOpen(false);
    setSelectedApp(null);
    setRejectReason('');
    setAdminRemarks('');
  };

  const handleMoveToReview = (app: ProbashiCardApplication) => {
    updateProbashiCard(app.id, { status: 'under_review', updatedAt: new Date().toISOString() });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Probashi Card Management</h2>
        <p className="text-sm text-gray-500">Review and manage Probashi Card applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Applications', value: stats.total, icon: ClipboardList, color: 'text-gray-700', bg: 'bg-gray-100' },
          { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'text-amber-700', bg: 'bg-amber-100' },
          { label: 'Approved', value: stats.approved, icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-100' },
          { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'text-red-700', bg: 'bg-red-100' },
          { label: 'Cards Generated', value: stats.generated, icon: CreditCard, color: 'text-green-700', bg: 'bg-green-100' },
        ].map(s => (
          <Card key={s.label} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                  <p className="text-[10px] text-gray-500">{s.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-gray-100">
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="applications" className="space-y-4 mt-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by name, passport, country..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={v => setStatusFilter(v as ProbashiCardStatus | 'all')}>
              <SelectTrigger className="w-full sm:w-48 h-9">
                <Filter className="h-3.5 w-3.5 mr-1 text-gray-400" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Application List */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredCards.length === 0 ? (
              <Card className="border-0 shadow-sm">
                <CardContent className="p-8 text-center">
                  <Search className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">No applications found</p>
                </CardContent>
              </Card>
            ) : (
              filteredCards.map(app => {
                const conf = STATUS_CONFIG[app.status];
                return (
                  <Card key={app.id} className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg ${conf.bgColor} flex items-center justify-center shrink-0`}>
                            <conf.icon className={`h-5 w-5 ${conf.color}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900 text-sm">{app.fullName}</h4>
                              <Badge variant="outline" className="text-[9px] h-4">{app.cardTier}</Badge>
                            </div>
                            <p className="text-xs text-gray-500">{app.jobCategory} • {(countryFlagsMap as Record<string, string>)[app.currentCountry] || ''} {app.currentCountry}</p>
                            <p className="text-[10px] text-gray-400">Passport: {app.passportNumber} • Remittance: ${app.monthlyRemittanceAmount}/mo</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`${conf.bgColor} ${conf.color} text-[10px]`}>
                            {conf.label}
                          </Badge>
                          <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => { setSelectedApp(app); setAdminRemarks(''); }}>
                            <Eye className="h-3 w-3 mr-1" /> Review
                          </Button>
                          {app.status === 'submitted' && (
                            <Button size="sm" className="h-7 text-[10px] bg-purple-600 hover:bg-purple-700" onClick={() => handleMoveToReview(app)}>
                              Start Review
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4 mt-4">
          {/* Approval Ratio */}
          <Card className="border-0 shadow-sm">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" /> Approval Analytics
              </h3>
              <div className="flex items-center gap-6">
                <div className="relative w-24 h-24">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="16" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                    <circle cx="18" cy="18" r="16" fill="none" stroke="#16a34a" strokeWidth="3"
                      strokeDasharray={`${approvalRate} ${100 - approvalRate}`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-green-700">{approvalRate}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Approval Rate</p>
                  <p className="text-xs text-gray-500">{stats.approved + stats.generated} approved out of {stats.approved + stats.generated + stats.rejected} decided</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Country-wise */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Globe className="h-4 w-4 text-green-600" /> Country-wise Distribution
                </h4>
                <div className="space-y-2">
                  {countryStats.map(([country, count]) => (
                    <div key={country} className="flex items-center justify-between">
                      <span className="text-xs text-gray-700">{(countryFlagsMap as Record<string, string>)[country] || ''} {country}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${(count / probashiCards.length) * 100}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-600 w-6 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Occupation-wise */}
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-green-600" /> Occupation-wise Distribution
                </h4>
                <div className="space-y-2">
                  {occupationStats.map(([occ, count]) => (
                    <div key={occ} className="flex items-center justify-between">
                      <span className="text-xs text-gray-700">{occ}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(count / probashiCards.length) * 100}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-600 w-6 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Remittance Category */}
            <Card className="border-0 shadow-sm md:col-span-2">
              <CardContent className="p-6">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-green-600" /> Remittance Category Distribution
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {remittanceStats.map(r => (
                    <div key={r.label} className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-green-700">{r.count}</p>
                      <p className="text-[10px] text-gray-500">{r.label}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={!!selectedApp && !rejectDialogOpen} onOpenChange={open => { if (!open) setSelectedApp(null); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedApp && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5 text-green-600" /> Application Review
                </DialogTitle>
                <DialogDescription>Review Probashi Card application details and take action.</DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4">
                {/* Status Badge */}
                <div className="flex items-center justify-between">
                  <Badge className={`${STATUS_CONFIG[selectedApp.status].bgColor} ${STATUS_CONFIG[selectedApp.status].color}`}>
                    {STATUS_CONFIG[selectedApp.status].label}
                  </Badge>
                  <Badge variant="outline" className={TIER_CONFIG[selectedApp.cardTier].color}>
                    {selectedApp.cardTier}
                  </Badge>
                </div>

                {/* Personal Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-xs font-semibold text-gray-800 mb-2 flex items-center gap-1"><User className="h-3.5 w-3.5" /> Personal Information</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-gray-500">Name:</span> {selectedApp.fullName}</div>
                    <div><span className="text-gray-500">Father:</span> {selectedApp.fatherName}</div>
                    <div><span className="text-gray-500">Mother:</span> {selectedApp.motherName}</div>
                    <div><span className="text-gray-500">Gender:</span> {selectedApp.gender}</div>
                    <div><span className="text-gray-500">DOB:</span> {formatDate(selectedApp.dateOfBirth)}</div>
                    <div><span className="text-gray-500">NID:</span> <span className="font-mono">{selectedApp.nidNumber}</span></div>
                    <div><span className="text-gray-500">Mobile:</span> {selectedApp.mobileNumber}</div>
                    <div className="col-span-2"><span className="text-gray-500">Address:</span> {selectedApp.overseasAddress}</div>
                  </div>
                </div>

                {/* Employment Info */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="text-xs font-semibold text-blue-800 mb-2 flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Passport & Employment</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-gray-500">Passport:</span> <span className="font-mono">{selectedApp.passportNumber}</span></div>
                    <div><span className="text-gray-500">Visa/WP:</span> {selectedApp.visaWorkPermitNumber}</div>
                    <div><span className="text-gray-500">BMET Reg:</span> {selectedApp.bmetRegistrationNumber || 'N/A'}</div>
                    <div><span className="text-gray-500">OEC:</span> {selectedApp.overseasEmploymentCertificate || 'N/A'}</div>
                    <div><span className="text-gray-500">Country:</span> {(countryFlagsMap as Record<string, string>)[selectedApp.currentCountry] || ''} {selectedApp.currentCountry}</div>
                    <div><span className="text-gray-500">Employer:</span> {selectedApp.employerName}</div>
                    <div><span className="text-gray-500">Category:</span> {selectedApp.jobCategory}</div>
                  </div>
                </div>

                {/* Remittance Info */}
                <div className="bg-amber-50 rounded-lg p-4">
                  <h4 className="text-xs font-semibold text-amber-800 mb-2 flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> Remittance</h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span className="text-gray-500">Bank:</span> {selectedApp.bankName}</div>
                    <div><span className="text-gray-500">Channel:</span> {PROBASHI_REMITTANCE_CHANNELS.find(c => c.value === selectedApp.remittanceChannel)?.label}</div>
                    <div><span className="text-gray-500">Monthly:</span> <span className="font-semibold">${selectedApp.monthlyRemittanceAmount}</span></div>
                    <div><span className="text-gray-500">Proof Ref:</span> {selectedApp.remittanceProof}</div>
                  </div>
                </div>

                {/* Documents */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-xs font-semibold text-gray-800 mb-2 flex items-center gap-1"><FileCheck className="h-3.5 w-3.5" /> Documents</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 text-xs">
                    {[
                      { key: 'passportCopy', label: 'Passport' },
                      { key: 'visaWorkPermitCopy', label: 'Visa/WP' },
                      { key: 'bmetCertificateCopy', label: 'BMET' },
                      { key: 'nidCopy', label: 'NID' },
                      { key: 'passportSizePhoto', label: 'Photo' },
                      { key: 'employmentContract', label: 'Contract' },
                      { key: 'remittanceProofCopy', label: 'Rem. Proof' },
                    ].map(d => (
                      <div key={d.key} className="flex items-center gap-1">
                        {(selectedApp as any)[d.key] ? (
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                        ) : (
                          <AlertCircle className="h-3 w-3 text-gray-300" />
                        )}
                        <span>{d.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Admin Remarks */}
                <div className="space-y-2">
                  <Label className="text-xs font-medium">Admin Remarks (optional)</Label>
                  <Textarea
                    value={adminRemarks}
                    onChange={e => setAdminRemarks(e.target.value)}
                    placeholder="Add review remarks..."
                    className="text-sm"
                    rows={2}
                  />
                </div>
              </div>

              <DialogFooter className="flex gap-2">
                {['submitted', 'under_review'].includes(selectedApp.status) && (
                  <>
                    <Button variant="destructive" className="gap-1" onClick={() => setRejectDialogOpen(true)}>
                      <XCircle className="h-4 w-4" /> Reject
                    </Button>
                    <Button className="bg-green-600 hover:bg-green-700 gap-1" onClick={() => handleApprove(selectedApp)}>
                      <CheckCircle2 className="h-4 w-4" /> Approve & Generate Card
                    </Button>
                  </>
                )}
                {selectedApp.status === 'approved' && (
                  <Button className="bg-green-600 hover:bg-green-700 gap-1" onClick={() => handleApprove(selectedApp)}>
                    <CreditCard className="h-4 w-4" /> Generate Card
                  </Button>
                )}
                {selectedApp.status === 'rejected' && (
                  <div className="bg-red-50 rounded-lg p-3 flex-1">
                    <p className="text-xs text-red-600"><span className="font-medium">Rejection Reason:</span> {selectedApp.rejectionReason}</p>
                  </div>
                )}
                {selectedApp.status === 'card_generated' && (
                  <div className="bg-green-50 rounded-lg p-3 flex-1 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-green-700"><span className="font-medium">Card ID:</span> <span className="font-mono">{selectedApp.probashiCardId}</span></p>
                      <p className="text-xs text-green-600">Valid until: {formatDate(selectedApp.cardValidity)}</p>
                    </div>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 gap-1" onClick={() => handleDownloadCard(selectedApp)}>
                      <Download className="h-3.5 w-3.5" /> Download
                    </Button>
                  </div>
                )}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <XCircle className="h-5 w-5" /> Reject Application
            </DialogTitle>
            <DialogDescription>Provide a reason for rejecting this Probashi Card application.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            <div>
              <Label className="text-xs font-medium">Rejection Reason <span className="text-red-500">*</span></Label>
              <Textarea
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                placeholder="Enter reason for rejection..."
                className="text-sm"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim()}>
              <XCircle className="h-4 w-4 mr-1" /> Reject Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============ MAIN COMPONENT ============
// ============ PUBLIC PROBASHI CARD LANDING PAGE ============
function ProbashiPublicLanding() {
  const { currentUser, setShowAuthDialog, setAuthMode, setCurrentView } = useAppStore();
  const [previewSide, setPreviewSide] = useState<'front' | 'back'>('front');

  const demoCard: ProbashiCardApplication = {
    id: 'demo', userId: 'demo',
    fullName: 'Mohammad Rahman', fatherName: 'Abdul Rahman', motherName: 'Amina Khatun',
    gender: 'Male', dateOfBirth: '1988-05-15', nationality: 'Bangladeshi',
    nidNumber: '1990123456', mobileNumber: '+880171234567',
    overseasAddress: '123 Al Otaiba St, Riyadh, KSA',
    passportNumber: 'AB1234567', visaWorkPermitNumber: 'WP-2025-78901',
    bmetRegistrationNumber: 'BMET-2024-001234', overseasEmploymentCertificate: 'EC-2025-456',
    currentCountry: 'Saudi Arabia', employerName: 'Al Rajhi Construction Co.',
    jobCategory: 'Welding', bankName: 'Islami Bank Bangladesh',
    remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 1200, remittanceProof: 'RP-2025-001',
    status: 'card_generated', cardTier: 'Gold',
    probashiCardId: 'PC-A3F7-B2C9-D1E5-F4G6',
    qrCodeData: 'PC-A3F7-B2C9-D1E5-F4G6|MOHAMMAD RAHMAN|AB1234567|SAUDI ARABIA|WELDING|2029-05-15',
    cardGeneratedAt: '2025-06-01T10:00:00Z', cardValidity: '2028-06-01',
    cardBenefits: 'Fast-track immigration, Airport assistance, Priority government services, Investment facilities',
    submittedAt: '2025-05-20T10:00:00Z', createdAt: '2025-05-20T10:00:00Z', updatedAt: '2025-06-01T10:00:00Z',
  };

  const handleApply = () => {
    if (currentUser) {
      setCurrentView('probashi-card');
    } else {
      setShowAuthDialog(true);
      setAuthMode('register');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-700 via-green-800 to-emerald-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-yellow-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6 border border-white/20">
              <CreditCard className="h-4 w-4 text-yellow-300" />
              <span className="text-sm text-green-100">Government of Bangladesh Initiative</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
              প্রবাসী কার্ড<br />
              <span className="text-yellow-300">Probashi Card</span>
            </h1>
            <p className="text-lg md:text-xl text-green-100 max-w-3xl mx-auto mb-8">
              Your official government-recognized smart identity card for Bangladeshi expatriates. Get fast-track immigration, priority services, and remittance-linked benefits.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-yellow-400 text-green-900 hover:bg-yellow-300 font-semibold text-lg px-8 h-12 shadow-lg" onClick={handleApply}>
                <CreditCard className="h-5 w-5 mr-2" /> Apply for Probashi Card
              </Button>
              <Button size="lg" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20 font-semibold text-lg px-8 h-12"
                onClick={() => document.getElementById('benefits-section')?.scrollIntoView({ behavior: 'smooth' })}>
                Learn More <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Card Preview */}
          <div className="mt-8 max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Button size="sm" variant={previewSide === 'front' ? 'default' : 'outline'}
                className={previewSide === 'front' ? 'bg-white text-green-800' : 'bg-white/20 text-white border-white hover:bg-white/30'}
                onClick={() => setPreviewSide('front')}>
                Front Side
              </Button>
              <Button size="sm" variant={previewSide === 'back' ? 'default' : 'outline'}
                className={previewSide === 'back' ? 'bg-white text-green-800' : 'bg-white/20 text-white border-white hover:bg-white/30'}
                onClick={() => setPreviewSide('back')}>
                Back Side
              </Button>
            </div>
            {previewSide === 'front' ? (
              <div className="w-full max-w-[520px] mx-auto rounded-2xl overflow-hidden shadow-2xl border-2 border-green-700">
                <div className="bg-gradient-to-br from-green-700 to-green-900 p-5 text-white">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full border-2 border-white/60 bg-gradient-to-br from-red-400 to-yellow-300 flex items-center justify-center">
                        <span className="text-[6px] font-bold text-green-900">BD</span>
                      </div>
                      <div>
                        <p className="font-bold text-[11px] tracking-wide">প্রবাসী কার্ড</p>
                        <p className="text-[8px] text-green-200">PROBASHI CARD</p>
                      </div>
                    </div>
                    <span className="text-[9px] bg-yellow-400/90 text-green-900 px-2 py-0.5 rounded font-bold">GOLD</span>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3 mb-3">
                    <div className="flex gap-3">
                      <div className="w-12 h-14 bg-white/20 rounded flex items-center justify-center">
                        <Users className="h-5 w-5 text-white/60" />
                      </div>
                      <div>
                        <p className="text-[8px] text-green-200">Name</p>
                        <p className="font-bold text-sm">Mohammad Rahman</p>
                        <p className="text-[8px] text-green-200 mt-1">Card No</p>
                        <p className="text-xs font-mono text-yellow-300">PC-A3F7-B2C9-D1E5-F4G6</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[8px] text-green-200">Country</p>
                      <p className="text-xs">Saudi Arabia</p>
                      <p className="text-[8px] text-green-200 mt-1">Occupation</p>
                      <p className="text-xs">Welding</p>
                    </div>
                    <div className="text-center">
                      <div className="w-14 h-14 bg-white rounded-lg flex items-center justify-center">
                        <div className="grid grid-cols-5 gap-px p-1">
                          {[1,0,1,0,1,0,1,1,0,1,0,1,0,0,1,1,0,1,0,1,1,0,0,1,0].map((v, i) => (
                            <div key={i} className={`w-1 h-1 rounded-sm ${v ? 'bg-green-900' : 'bg-white'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-[7px] text-green-200 mt-0.5">SCAN TO VERIFY</p>
                    </div>
                  </div>
                  <div className="mt-3 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 h-1.5 rounded-full flex items-center justify-between px-2">
                    <span className="text-[7px] text-amber-900 font-bold">PROBASHI</span>
                    <span className="text-[7px] text-amber-900 font-bold italic">PROUD TO BE A PROBASHI</span>
                  </div>
                </div>
              </div>
            ) : (
              <ProbashiCardVisual app={demoCard} side="back" />
            )}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits-section" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-3 bg-green-100 text-green-700">8 Key Benefits</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Card Holder Benefits / সুবিধাদি</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">The Probashi Card provides a comprehensive ecosystem of benefits designed for Bangladeshi expatriates and their families.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Plane, title: 'Fast Immigration', titleBn: 'দ্রুত অভিবাসন', desc: 'Separate fast-track immigration line at all international airports in Bangladesh with reduced processing time and arrival assistance.', color: 'bg-blue-50 text-blue-600' },
              { icon: Shield, title: 'Security & Protection', titleBn: 'নিরাপত্তা ও সুরক্ষা', desc: 'Personal security support, land and property protection, prevention of harassment, and special support desks at police stations.', color: 'bg-red-50 text-red-600' },
              { icon: DollarSign, title: 'Remittance Benefits', titleBn: 'রেমিট্যান্স সুবিধা', desc: 'Tier-based benefits linked to remittance volume: VIP services, investment facilities, and priority government services for higher tiers.', color: 'bg-amber-50 text-amber-600' },
              { icon: QrCode, title: 'Digital Identity', titleBn: 'ডিজিটাল পরিচয়', desc: 'QR code verification, smart chip integration, digital profile, online verification portal, and mobile app integration.', color: 'bg-purple-50 text-purple-600' },
              { icon: Heart, title: 'Welfare & Insurance', titleBn: 'কল্যাণ ও বীমা', desc: 'Financial assistance in case of death, insurance coverage, medical assistance, compensation for family members, and emergency support abroad.', color: 'bg-pink-50 text-pink-600' },
              { icon: Building2, title: 'Banking & Loans', titleBn: 'ব্যাংকিং ও ঋণ', desc: 'Easier bank account opening, loans from Probashi Kallyan Bank, low-interest rates, and faster KYC verification.', color: 'bg-emerald-50 text-emerald-600' },
              { icon: GraduationCap, title: 'Education Benefits', titleBn: 'শিক্ষা সুবিধা', desc: 'Scholarships for expatriate children, educational assistance, admission support, and family welfare services.', color: 'bg-indigo-50 text-indigo-600' },
              { icon: Headphones, title: '24/7 Support', titleBn: '২৪/৭ সেবা', desc: 'Round-the-clock helpline, embassy emergency response, one-stop expatriate services, and dedicated support channels.', color: 'bg-teal-50 text-teal-600' },
            ].map((b, i) => (
              <Card key={i} className="border-0 shadow-md hover:shadow-lg transition-shadow group">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl ${b.color.split(' ')[0]} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <b.icon className={`h-6 w-6 ${b.color.split(' ')[1]}`} />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{b.title}</h3>
                  <p className="text-xs text-green-600 mb-2">{b.titleBn}</p>
                  <p className="text-sm text-gray-600">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tier System */}
      <section className="py-16 bg-gradient-to-b from-amber-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-amber-100 text-amber-700">Remittance-Based Tiers</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Card Tiers / কার্ড স্তর</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">Your card tier is determined by your monthly remittance amount. Higher remittance unlocks premium benefits.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(TIER_CONFIG).map(([tier, conf]) => (
              <Card key={tier} className={`border-2 ${conf.borderColor} hover:shadow-lg transition-shadow`}>
                <CardContent className="p-6 text-center">
                  <div className={`w-14 h-14 rounded-full ${conf.bgColor} flex items-center justify-center mx-auto mb-4`}>
                    <conf.icon className={`h-7 w-7 ${conf.color}`} />
                  </div>
                  <h3 className={`text-xl font-bold ${conf.color} mb-1`}>{tier}</h3>
                  <p className="text-sm text-gray-500 mb-3">
                    {tier === 'Standard' ? 'Under $500/mo' : tier === 'Silver' ? '$500 - $999/mo' : tier === 'Gold' ? '$1,000 - $1,999/mo' : '$2,000+/mo'}
                  </p>
                  <div className="space-y-1 text-xs text-gray-600 text-left">
                    {tier === 'Standard' && (
                      <>
                        <p>✓ Basic immigration lane</p>
                        <p>✓ Government services access</p>
                        <p>✓ QR code verification</p>
                        <p>✓ Helpline support</p>
                      </>
                    )}
                    {tier === 'Silver' && (
                      <>
                        <p>✓ All Standard benefits</p>
                        <p>✓ Priority immigration</p>
                        <p>✓ Banking facilitation</p>
                        <p>✓ Security support desk</p>
                      </>
                    )}
                    {tier === 'Gold' && (
                      <>
                        <p>✓ All Silver benefits</p>
                        <p>✓ Fast-track immigration</p>
                        <p>✓ Investment facilities</p>
                        <p>✓ Insurance coverage</p>
                        <p>✓ Education scholarships</p>
                      </>
                    )}
                    {tier === 'Platinum' && (
                      <>
                        <p>✓ All Gold benefits</p>
                        <p>✓ VIP immigration service</p>
                        <p>✓ Low-interest loans</p>
                        <p>✓ Pension scheme</p>
                        <p>✓ Embassy emergency response</p>
                        <p>✓ NFC smart chip</p>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Eligibility & Required Documents */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Eligibility */}
            <div>
              <Badge className="mb-3 bg-green-100 text-green-700">Eligibility</Badge>
              <h2 className="text-2xl font-bold mb-4">Who Can Apply? / যোগ্যতা</h2>
              <div className="space-y-3">
                {[
                  { icon: User, text: 'Bangladeshi citizens legally employed abroad' },
                  { icon: DollarSign, text: 'Individuals who send remittances through legal channels' },
                  { icon: IdCard, text: 'BMET-registered workers' },
                  { icon: Globe, text: 'Long-term Bangladeshi expatriates' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <item.icon className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                    <p className="text-sm text-gray-700">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Required Documents */}
            <div>
              <Badge className="mb-3 bg-blue-100 text-blue-700">Required Documents</Badge>
              <h2 className="text-2xl font-bold mb-4">Documents / প্রয়োজনীয় নথি</h2>
              <div className="space-y-2">
                {[
                  { doc: 'Valid Passport', required: true },
                  { doc: 'Visa / Work Permit', required: true },
                  { doc: 'BMET Registration', required: false },
                  { doc: 'Overseas Employment Certificate', required: false },
                  { doc: 'National ID (NID)', required: true },
                  { doc: 'Passport-size Photograph', required: true },
                  { doc: 'Mobile Number', required: true },
                  { doc: 'Bank or Remittance Proof', required: true },
                  { doc: 'Employment Contract', required: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">{item.doc}</span>
                    </div>
                    {item.required ? (
                      <Badge className="bg-red-100 text-red-700 text-[10px]">Required</Badge>
                    ) : (
                      <Badge className="bg-gray-100 text-gray-500 text-[10px]">Optional</Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Application Process */}
      <section className="py-16 bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-green-100 text-green-700">Simple Process</Badge>
            <h2 className="text-3xl font-bold mb-3">How to Apply / আবেদন প্রক্রিয়া</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { step: 1, icon: User, title: 'Personal Info', desc: 'Fill in your personal details' },
              { step: 2, icon: Globe, title: 'Employment', desc: 'Passport & job information' },
              { step: 3, icon: DollarSign, title: 'Remittance', desc: 'Bank & remittance details' },
              { step: 4, icon: Upload, title: 'Documents', desc: 'Upload required documents' },
              { step: 5, icon: CheckCircle2, title: 'Submit', desc: 'Review & submit application' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <s.icon className="h-7 w-7" />
                </div>
                <div className="text-xs text-green-600 font-bold mb-1">Step {s.step}</div>
                <h4 className="font-semibold text-gray-900 mb-1">{s.title}</h4>
                <p className="text-xs text-gray-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-green-700 to-emerald-800 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Your Probashi Card?</h2>
          <p className="text-green-100 text-lg mb-8">Apply now and join thousands of Bangladeshi expatriates enjoying government-recognized identity and premium benefits.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-yellow-400 text-green-900 hover:bg-yellow-300 font-bold px-8 h-12 shadow-lg" onClick={handleApply}>
              <CreditCard className="h-5 w-5 mr-2" /> Apply Now
            </Button>
            <Button size="lg" variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20 font-bold px-8 h-12"
              onClick={() => { if (currentUser) setCurrentView('landing'); }}>
              Back to Home
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">Probashi Card — Government of the People&apos;s Republic of Bangladesh</p>
          <p className="text-xs mt-1 text-gray-500">প্রবাসী কার্ড — গণপ্রজাতন্ত্রী বাংলাদেশ সরকার</p>
        </div>
      </footer>
    </div>
  );
}

export default function ProbashiCardModule() {
  const { currentUser } = useAppStore();

  if (!currentUser) {
    return <ProbashiPublicLanding />;
  }

  if (currentUser.role === 'admin') {
    return <AdminPanel />;
  }

  // For candidates and other roles, show the candidate view
  return <MyProbashiCard />;
}
