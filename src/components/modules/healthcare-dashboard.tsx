'use client';

import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import {
  LayoutDashboard, Search, Video, Phone, MessageCircle, Star, Clock,
  CheckCircle2, XCircle, AlertCircle, Heart, Stethoscope, Pill, FlaskConical,
  Activity, TrendingUp, Users, Calendar, FileText, Download, ChevronRight,
  Filter, Shield, MapPin, UserPlus, Settings, Building2, DollarSign,
  BarChart3, Globe, Eye, Plus, Send, Upload, CreditCard, Truck,
  Microscope, ClipboardList, Award, PhoneCall, Zap, LogIn, Wallet
} from 'lucide-react';
import type {
  Doctor, Consultation, Prescription, MedicineOrder, DiagnosticTest,
  HealthcareProfile, FamilyMember,
  ConsultationType, ConsultationStatus, MedicineOrderStatus, DiagnosticTestStatus,
  DoctorStatus, PaymentMethod
} from '@/lib/types';
import { HEALTHCARE_SPECIALTIES, DIAGNOSTIC_TEST_CATEGORIES, HEALTHCARE_PAYMENT_METHODS } from '@/lib/types';
import { useState, useMemo } from 'react';
import { useI18n, translateText } from '@/lib/i18n';

// ============ STATUS CONFIGS ============

function getConsultationStatusConfig(t: (k: string, fb?: string) => string) {
  return {
    queued: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: t('healthcare.queued', 'Queued') },
    in_progress: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: t('healthcare.in_progress', 'In Progress') },
    completed: { color: 'bg-green-100 text-green-800 border-green-200', label: t('common.completed', 'Completed') },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: t('common.cancel', 'Cancelled') },
    no_show: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: t('healthcare.no_show', 'No Show') },
  } as Record<ConsultationStatus, { color: string; label: string }>;
}

function getMedicineOrderStatusConfig(t: (k: string, fb?: string) => string) {
  return {
    pending: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: t('common.pending', 'Pending'), progress: 25 },
    pharmacy_processing: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: t('common.processing', 'Processing'), progress: 50 },
    out_for_delivery: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: t('healthcare.out_for_delivery', 'Out for Delivery'), progress: 75 },
    delivered: { color: 'bg-green-100 text-green-800 border-green-200', label: t('healthcare.delivered', 'Delivered'), progress: 100 },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: t('common.cancel', 'Cancelled'), progress: 0 },
  } as Record<MedicineOrderStatus, { color: string; label: string; progress: number }>;
}

function getDiagnosticTestStatusConfig(t: (k: string, fb?: string) => string) {
  return {
    booked: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: t('healthcare.booked', 'Booked'), progress: 25 },
    sample_collected: { color: 'bg-cyan-100 text-cyan-800 border-cyan-200', label: t('healthcare.sample_collected', 'Sample Collected'), progress: 50 },
    processing: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: t('common.processing', 'Processing'), progress: 75 },
    report_ready: { color: 'bg-green-100 text-green-800 border-green-200', label: t('healthcare.report_ready', 'Report Ready'), progress: 100 },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: t('common.cancel', 'Cancelled'), progress: 0 },
  } as Record<DiagnosticTestStatus, { color: string; label: string; progress: number }>;
}

function getDoctorOnlineStatus(t: (k: string, fb?: string) => string) {
  return {
    online: { dot: 'bg-green-500', label: t('healthcare.available', 'Online') },
    busy: { dot: 'bg-yellow-500', label: t('healthcare.busy', 'Busy') },
    offline: { dot: 'bg-gray-400', label: t('healthcare.offline', 'Offline') },
  };
}

// ============ SHARED COMPONENTS ============

function StatCard({ title, value, subtitle, icon: Icon, color }: { title: string; value: string | number; subtitle: string; icon: any; color: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-400">{subtitle}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`h-3 w-3 ${i <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
      ))}
      <span className="text-xs text-gray-500 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

function ConsultationTypeIcon({ type }: { type: ConsultationType }) {
  switch (type) {
    case 'video': return <Video className="h-3.5 w-3.5 text-blue-500" />;
    case 'audio': return <Phone className="h-3.5 w-3.5 text-green-500" />;
    case 'chat': return <MessageCircle className="h-3.5 w-3.5 text-purple-500" />;
  }
}

// ============ BOOK CONSULTATION DIALOG ============

function BookConsultationDialog({ doctor, open, onClose }: { doctor: Doctor; open: boolean; onClose: () => void }) {
  const { currentUser, addConsultation, addNotification, getFamilyMembersByUser } = useAppStore();
  const { t } = useI18n();
  const [consultationType, setConsultationType] = useState<ConsultationType>('video');
  const [scheduleOption, setScheduleOption] = useState<'instant' | 'scheduled'>('instant');
  const [scheduledDate, setScheduledDate] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [familyMemberId, setFamilyMemberId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');

  const familyMembers = getFamilyMembersByUser(currentUser?.id || '');
  const selectedFamily = familyMembers.find(f => f.id === familyMemberId);

  const handleSubmit = () => {
    if (!currentUser || !symptoms.trim()) return;

    const consultation: Consultation = {
      id: `con${Date.now()}`,
      patientId: currentUser.id,
      patientName: selectedFamily ? selectedFamily.name : currentUser.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      doctorSpecialty: doctor.specialty,
      familyMemberId: selectedFamily?.id,
      familyMemberName: selectedFamily?.name,
      type: consultationType,
      status: scheduleOption === 'instant' ? 'queued' : 'queued',
      isInstant: scheduleOption === 'instant',
      scheduledAt: scheduleOption === 'scheduled' ? scheduledDate : undefined,
      symptoms,
      paymentMethod,
      fee: doctor.consultationFee,
      paymentStatus: 'paid',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addConsultation(consultation);
    addNotification({
      id: `n-${Date.now()}`,
      userId: currentUser.id,
      title: 'Consultation Booked',
      message: `Your ${consultationType} consultation with ${doctor.name} (${doctor.specialty}) has been booked${scheduleOption === 'instant' ? ' as instant' : ` for ${new Date(scheduledDate).toLocaleString()}`}. t('healthcare.fee_label', 'Fee') + ': BDT' ${doctor.consultationFee}.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
    setSymptoms('');
    setFamilyMemberId('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-teal-600" />
            t('healthcare.book_appointment', 'Book Consultation')
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Doctor Info */}
          <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
            <CardContent className="p-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-teal-100 rounded-lg">
                  <Stethoscope className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <p className="font-medium text-sm text-teal-900">{doctor.name}</p>
                  <p className="text-xs text-teal-600">{translateText(doctor.specialty, t)} | {doctor.qualifications}</p>
                  <p className="text-xs text-teal-500">Fee: BDT {doctor.consultationFee}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* t('healthcare.consultation_type', 'Consultation Type') */}
          <div className="space-y-2">
            <Label>{t('healthcare.consultation_type', 'Consultation Type')}</Label>
            <div className="grid grid-cols-3 gap-2">
              {([['video', Video, 'Video'], ['audio', Phone, 'Audio'], ['chat', MessageCircle, 'Chat']] as const).map(([type, Icon, label]) => (
                <button key={type} className={`flex flex-col items-center gap-1 p-2.5 rounded-lg border text-sm transition-colors ${consultationType === type ? 'bg-teal-50 border-teal-300 text-teal-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  onClick={() => setConsultationType(type as ConsultationType)}>
                  <Icon className="h-4 w-4" />
                  <span className="text-xs">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Schedule Option */}
          <div className="space-y-2">
            <Label>{t('healthcare.schedule', 'Schedule')}</Label>
            <div className="grid grid-cols-2 gap-2">
              <button className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-sm transition-colors ${scheduleOption === 'instant' ? 'bg-teal-50 border-teal-300 text-teal-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                onClick={() => setScheduleOption('instant')}>
                <Zap className="h-4 w-4" /> Instant
              </button>
              <button className={`flex items-center justify-center gap-2 p-2.5 rounded-lg border text-sm transition-colors ${scheduleOption === 'scheduled' ? 'bg-teal-50 border-teal-300 text-teal-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                onClick={() => setScheduleOption('scheduled')}>
                <Calendar className="h-4 w-4" /> Scheduled
              </button>
            </div>
            {scheduleOption === 'scheduled' && (
              <Input type="datetime-local" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} />
            )}
          </div>

          {/* Symptoms */}
          <div className="space-y-2">
            <Label>{t('healthcare.symptoms_reason', 'Symptoms / Reason')}</Label>
            <Textarea value={symptoms} onChange={e => setSymptoms(e.target.value)} placeholder={t('healthcare.symptoms_placeholder', 'Describe your symptoms or reason for consultation...')} rows={3} />
          </div>

          {/* Family Member */}
          {familyMembers.length > 0 && (
            <div className="space-y-2">
              <Label>{t('healthcare.consulting_for', 'Consulting for (Optional)')}</Label>
              <Select value={familyMemberId} onValueChange={setFamilyMemberId}>
                <SelectTrigger><SelectValue placeholder={t('healthcare.self_default', 'Self (default)')} /></SelectTrigger>
                <SelectContent>
                  {familyMembers.map(f => (
                    <SelectItem key={f.id} value={f.id}>{f.name} ({translateText(f.relation, t)})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* t('healthcare.payment_method', 'Payment Method') */}
          <div className="space-y-2">
            <Label>{t('healthcare.payment_method', 'Payment Method')}</Label>
            <Select value={paymentMethod} onValueChange={v => setPaymentMethod(v as PaymentMethod)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {HEALTHCARE_PAYMENT_METHODS.map(m => (
                  <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fee Summary */}
          <Card className="bg-gray-50 border">
            <CardContent className="p-3 flex items-center justify-between text-sm">
              <span className="text-gray-600">{t('healthcare.consultation_fee', 'Consultation Fee')}:</span>
              <span className="font-bold text-teal-700">{t('common.bdt', 'BDT')} {doctor.consultationFee}</span>
            </CardContent>
          </Card>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>{t('common.cancel', 'Cancel')}</Button>
          <Button className="bg-teal-600 hover:bg-teal-700" onClick={handleSubmit} disabled={!symptoms.trim()}>
            <Send className="h-4 w-4 mr-1" /> {t('healthcare.book_now', 'Book Now')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============ CREATE PROFILE PROMPT ============

function CreateProfilePrompt() {
  const { currentUser, addHealthcareProfile } = useAppStore();
  const { t } = useI18n();
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [allergyInfo, setAllergyInfo] = useState('');
  const [chronicDiseases, setChronicDiseases] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  const handleCreate = () => {
    if (!currentUser || !fullName || !gender || !bloodGroup) return;
    addHealthcareProfile({
      id: `hp${Date.now()}`,
      userId: currentUser.id,
      fullName,
      gender,
      dateOfBirth,
      bloodGroup,
      allergyInfo: allergyInfo || 'None',
      chronicDiseases: chronicDiseases || 'None',
      emergencyContact: emergencyContact || currentUser.phone || '',
      medicalHistory: 'No significant history',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setShowForm(false);
  };

  if (!showForm) {
    return (
      <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
        <CardContent className="p-6 text-center">
          <div className="p-3 bg-teal-100 rounded-xl inline-block mb-3">
            <Heart className="h-8 w-8 text-teal-600" />
          </div>
          <h3 className="font-semibold text-teal-900 mb-1">Create Your t('healthcare.health_profile', 'Health Profile')</h3>
          <p className="text-sm text-teal-600 mb-4">Set up your healthcare profile to access t('healthcare.consultations_lower', 'consultations'), prescriptions, and more.</p>
          <Button className="bg-teal-600 hover:bg-teal-700" onClick={() => setShowForm(true)}>
            <UserPlus className="h-4 w-4 mr-2" /> Create Profile
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-teal-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Heart className="h-4 w-4 text-teal-600" /> Health Profile Setup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label className="text-xs">{t('healthcare.full_name', 'Full Name')}</Label><Input value={fullName} onChange={e => setFullName(e.target.value)} /></div>
          <div className="space-y-1"><Label className="text-xs">{t('healthcare.gender', 'Gender')}</Label>
            <Select value={gender} onValueChange={setGender}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">{t('common.male', 'Male')}</SelectItem>
                <SelectItem value="Female">{t('common.female', 'Female')}</SelectItem>
                <SelectItem value="Other">{t('common.other_gender', 'Other')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label className="text-xs">{t('healthcare.date_of_birth', 'Date of Birth')}</Label><Input type="date" value={dateOfBirth} onChange={e => setDateOfBirth(e.target.value)} /></div>
          <div className="space-y-1"><Label className="text-xs">{t('healthcare.blood_group', 'Blood Group')}</Label>
            <Select value={bloodGroup} onValueChange={setBloodGroup}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                  <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-1"><Label className="text-xs">{t('healthcare.allergy_info', 'Allergy Info')}</Label><Input value={allergyInfo} onChange={e => setAllergyInfo(e.target.value)} placeholder="e.g. Penicillin, None" /></div>
        <div className="space-y-1"><Label className="text-xs">{t('healthcare.chronic_diseases', 'Chronic Diseases')}</Label><Input value={chronicDiseases} onChange={e => setChronicDiseases(e.target.value)} placeholder="e.g. Diabetes, None" /></div>
        <div className="space-y-1"><Label className="text-xs">{t('healthcare.emergency_contact', 'Emergency Contact')}</Label><Input value={emergencyContact} onChange={e => setEmergencyContact(e.target.value)} placeholder="+880..." /></div>
        <div className="flex gap-2 pt-1">
          <Button variant="outline" size="sm" onClick={() => setShowForm(false)}>{t('common.cancel', 'Cancel')}</Button>
          <Button size="sm" className="bg-teal-600 hover:bg-teal-700" onClick={handleCreate} disabled={!fullName || !gender || !bloodGroup}>
            <CheckCircle2 className="h-4 w-4 mr-1" /> Save Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ============ PATIENT PORTAL TABS ============

function PatientOverview({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { getConsultationsByPatient, getPrescriptionsByPatient, getMedicineOrdersByPatient, getDiagnosticTestsByPatient } = useAppStore();
  const consultations = getConsultationsByPatient(patientId);
  const prescriptions = getPrescriptionsByPatient(patientId);
  const medicineOrders = getMedicineOrdersByPatient(patientId);
  const diagnosticTests = getDiagnosticTestsByPatient(patientId);

  const activePrescriptions = prescriptions.filter(p => p.status === 'active').length;
  const recentConsultations = [...consultations].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 3);

  const healthTips = [
    { icon: Heart, title: t('healthcare.tip_stay_hydrated', 'Stay Hydrated'), desc: t('healthcare.tip_stay_hydrated_desc', 'Drink at least 8 glasses of water daily for optimal health.') },
    { icon: Activity, title: t('healthcare.tip_regular_exercise', 'Regular Exercise'), desc: t('healthcare.tip_regular_exercise_desc', '30 minutes of moderate exercise can reduce health risks.') },
    { icon: Pill, title: t('healthcare.tip_medication_adherence', 'Medication Adherence'), desc: t('healthcare.tip_medication_adherence_desc', 'Take prescribed medications on time for better outcomes.') },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title={t('healthcare.total_consultations', 'Total Consultations')} value={consultations.length} subtitle={t('healthcare.all_time', 'All time')} icon={Stethoscope} color="bg-teal-100 text-teal-600" />
        <StatCard title={t('healthcare.active_prescriptions', 'Active Prescriptions')} value={activePrescriptions} subtitle={t('healthcare.currently_active', 'Currently active')} icon={FileText} color="bg-cyan-100 text-cyan-600" />
        <StatCard title={t('healthcare.medicine_orders', 'Medicine Orders')} value={medicineOrders.length} subtitle={t('healthcare.total_orders', 'Total orders')} icon={Pill} color="bg-purple-100 text-purple-600" />
        <StatCard title={t('healthcare.diagnostic_tests', 'Diagnostic Tests')} value={diagnosticTests.length} subtitle={t('healthcare.total_tests', 'Total tests')} icon={FlaskConical} color="bg-amber-100 text-amber-600" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200 hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-teal-100 rounded-lg"><Search className="h-5 w-5 text-teal-600" /></div>
            <div><p className="text-sm font-medium text-teal-800">{t('healthcare.find_doctor_card', 'Find Doctor')}</p><p className="text-xs text-teal-600">{t('healthcare.search_specialists', 'Search specialists')}</p></div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-cyan-50 to-sky-50 border-cyan-200 hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-cyan-100 rounded-lg"><Video className="h-5 w-5 text-cyan-600" /></div>
            <div><p className="text-sm font-medium text-cyan-800">{t('healthcare.instant_consult_card', 'Instant Consult')}</p><p className="text-xs text-cyan-600">{t('healthcare.video_call_now', 'Video call now')}</p></div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 hover:shadow-md transition-shadow cursor-pointer">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg"><Microscope className="h-5 w-5 text-purple-600" /></div>
            <div><p className="text-sm font-medium text-purple-800">{t('healthcare.book_test_card', 'Book Test')}</p><p className="text-xs text-purple-600">{t('healthcare.diagnostic_tests_card', 'Diagnostic tests')}</p></div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">{t('healthcare.recent_consultations', 'Recent Consultations')}</CardTitle></CardHeader>
          <CardContent>
            {recentConsultations.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <Stethoscope className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">{t('healthcare.no_consultations_yet', 'No consultations yet')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentConsultations.map(c => {
                  const cfg = getConsultationStatusConfig(t)[c.status];
                  return (
                    <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 bg-teal-50 rounded"><ConsultationTypeIcon type={c.type} /></div>
                        <div>
                          <p className="text-sm font-medium">{c.doctorName}</p>
                          <p className="text-xs text-gray-500">{translateText(c.doctorSpecialty, t)}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">{t('healthcare.health_tips', 'Health Tips')}</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {healthTips.map((tip, i) => (
                <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-teal-50/50">
                  <div className="p-1.5 bg-teal-100 rounded"><tip.icon className="h-4 w-4 text-teal-600" /></div>
                  <div>
                    <p className="text-sm font-medium text-teal-800">{tip.title}</p>
                    <p className="text-xs text-teal-600">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function FindDoctorTab({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { doctors } = useAppStore();
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingDoctor, setBookingDoctor] = useState<Doctor | null>(null);

  const activeDoctors = doctors.filter(d => d.status === 'active');

  const filtered = useMemo(() => {
    let result = [...activeDoctors];
    if (specialtyFilter !== 'all') result = result.filter(d => d.specialty === specialtyFilter);
    if (genderFilter !== 'all') result = result.filter(d => d.gender === genderFilter);
    if (availabilityFilter === 'online') result = result.filter(d => d.onlineStatus === 'online');
    else if (availabilityFilter === 'available') result = result.filter(d => d.available);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(d => d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q) || d.qualifications.toLowerCase().includes(q));
    }
    return result;
  }, [activeDoctors, specialtyFilter, genderFilter, availabilityFilter, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder={t('healthcare.search_doctors_placeholder', 'Search doctors by name, specialty...')} value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
        </div>
        <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
          <SelectTrigger className="w-full sm:w-[170px]"><SelectValue placeholder={t('healthcare.specialty', 'Specialty')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.all_specialties', 'All Specialties')}</SelectItem>
            {HEALTHCARE_SPECIALTIES.map(s => <SelectItem key={s} value={s}>{translateText(s, t)}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={genderFilter} onValueChange={setGenderFilter}>
          <SelectTrigger className="w-full sm:w-[130px]"><SelectValue placeholder={t('healthcare.gender', 'Gender')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.any_gender', 'Any Gender')}</SelectItem>
            <SelectItem value="Male">{t('common.male', 'Male')}</SelectItem>
            <SelectItem value="Female">{t('common.female', 'Female')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
          <SelectTrigger className="w-full sm:w-[150px]"><SelectValue placeholder={t('healthcare.availability', 'Availability')} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('common.all', 'All')}</SelectItem>
            <SelectItem value="online">{t('healthcare.online_now', 'Online Now')}</SelectItem>
            <SelectItem value="available">{t('healthcare.available', 'Available')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-gray-400">
            <Search className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">{t('healthcare.no_doctors_found', 'No doctors found')}</p>
            <p className="text-sm">{t('healthcare.try_adjusting_filters', 'Try adjusting your filters')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(doctor => {
            const online = getDoctorOnlineStatus(t)[doctor.onlineStatus];
            return (
              <Card key={doctor.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 bg-teal-100 rounded-xl relative">
                        <Stethoscope className="h-5 w-5 text-teal-600" />
                        <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${online.dot}`} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{doctor.name}</p>
                          <span className={`w-2 h-2 rounded-full ${online.dot}`} />
                          <span className="text-[10px] text-gray-500">{online.label}</span>
                        </div>
                        <p className="text-xs text-teal-600 font-medium">{translateText(doctor.specialty, t)}</p>
                        <p className="text-xs text-gray-500">{doctor.qualifications}</p>
                        <RatingStars rating={doctor.rating} />
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-teal-700">{t('common.bdt', 'BDT')} {doctor.consultationFee}</p>
                      <p className="text-[10px] text-gray-400">{t('healthcare.per_consultation', 'per consultation')}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {doctor.experience} {t('healthcare.yrs_exp', 'yrs exp')}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {doctor.totalConsultations} {t('healthcare.consults', 'consults')}</span>
                    <span className="flex items-center gap-1"><Award className="h-3 w-3" /> {t('healthcare.bmdc', 'BMDC')}: {doctor.bmdcNumber}</span>
                  </div>

                  <Button className="w-full bg-teal-600 hover:bg-teal-700 text-sm" onClick={() => setBookingDoctor(doctor)} disabled={!doctor.available}>
                    <Video className="h-4 w-4 mr-1" /> {doctor.available ? t('healthcare.book_consultation', 'Book Consultation') : t('healthcare.unavailable', 'Unavailable')}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {bookingDoctor && (
        <BookConsultationDialog doctor={bookingDoctor} open={!!bookingDoctor} onClose={() => setBookingDoctor(null)} />
      )}
    </div>
  );
}

function MyConsultationsTab({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { getConsultationsByPatient } = useAppStore();
  const consultations = getConsultationsByPatient(patientId);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = useMemo(() => {
    let result = [...consultations].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (statusFilter !== 'all') result = result.filter(c => c.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter(c => c.type === typeFilter);
    return result;
  }, [consultations, statusFilter, typeFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.all_status', 'All Status')}</SelectItem>
            <SelectItem value="queued">{t('status.queued', 'Queued')}</SelectItem>
            <SelectItem value="in_progress">{t('status.in_progress', 'In Progress')}</SelectItem>
            <SelectItem value="completed">{t('common.completed', 'Completed')}</SelectItem>
            <SelectItem value="cancelled">{t('status.cancelled', 'Cancelled')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.all_types', 'All Types')}</SelectItem>
            <SelectItem value="video">{t('healthcare.video', 'Video')}</SelectItem>
            <SelectItem value="audio">{t('healthcare.audio', 'Audio')}</SelectItem>
            <SelectItem value="chat">{t('healthcare.chat', 'Chat')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-gray-400">
            <Video className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">{t('healthcare.no_consultations_found', 'No consultations found')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {filtered.map(c => {
            const cfg = getConsultationStatusConfig(t)[c.status];
            return (
              <Card key={c.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-teal-50 rounded-lg"><ConsultationTypeIcon type={c.type} /></div>
                      <div>
                        <p className="font-medium text-sm">{c.doctorName}</p>
                        <p className="text-xs text-gray-500">{translateText(c.doctorSpecialty, t)}</p>
                        {c.familyMemberName && <p className="text-xs text-purple-600">{t('healthcare.for_label', 'For:')} {c.familyMemberName}</p>}
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                  </div>
                  <div className="bg-gray-50 rounded p-2 mb-2">
                    <p className="text-xs text-gray-600"><span className="font-medium">{t('healthcare.symptoms', 'Symptoms:')}</span> {c.symptoms}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(c.scheduledAt || c.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" /> BDT {c.fee}</span>
                      {c.isInstant && <Badge variant="secondary" className="text-[9px] px-1 py-0">{t('healthcare.instant', 'Instant')}</Badge>}
                    </div>
                    {c.prescriptionId && (
                      <Button variant="ghost" size="sm" className="h-6 text-xs text-teal-600 hover:text-teal-700">
                        <FileText className="h-3 w-3 mr-1" /> View Prescription
                      </Button>
                    )}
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

function PrescriptionsTab({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { getPrescriptionsByPatient } = useAppStore();
  const prescriptions = getPrescriptionsByPatient(patientId);

  if (prescriptions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-gray-400">
          <FileText className="h-10 w-10 mb-3 opacity-50" />
          <p className="font-medium">t('healthcare.no_prescriptions', 'No prescriptions yet')</p>
          <p className="text-sm">{t('healthcare.prescriptions_after_consultations', 'Prescriptions will appear after consultations')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto">
      {prescriptions.map(p => (
        <Card key={p.id} className="hover:shadow-sm transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="font-medium text-sm">{p.diagnosis}</p>
                <p className="text-xs text-gray-500">{p.doctorName} - {p.doctorSpecialty}</p>
                <p className="text-xs text-gray-400">Patient: {p.patientName}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${p.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : p.status === 'expired' ? 'bg-gray-100 text-gray-800 border-gray-200' : 'bg-red-100 text-red-800 border-red-200'}`}>
                  {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                </Badge>
                <Button variant="ghost" size="sm" className="h-7 text-xs">
                  <Download className="h-3 w-3" />
                </Button>
              </div>
            </div>

            <div className="bg-teal-50/50 rounded-lg p-3 mb-3">
              <p className="text-xs font-medium text-teal-800 mb-2">t('healthcare.medicines', 'Medicines')</p>
              <div className="space-y-2">
                {p.medicines.map((m, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <Pill className="h-3 w-3 text-teal-600 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium text-teal-900">{m.name}</span>
                      <span className="text-teal-600 ml-2">{m.dosage}</span>
                      <span className="text-gray-500 ml-2">| {m.frequency} | {m.duration}</span>
                      {m.instructions && <p className="text-gray-400 mt-0.5">{m.instructions}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {p.advice && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-700 mb-1">t('healthcare.advice', 'Advice')</p>
                <p className="text-xs text-gray-600">{p.advice}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-gray-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(p.createdAt).toLocaleDateString()}</span>
                {p.followUpDate && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Follow-up: {p.followUpDate}</span>}
              </div>
              {p.recommendedTests.length > 0 && (
                <span className="flex items-center gap-1 text-amber-600"><FlaskConical className="h-3 w-3" /> {p.recommendedTests.length} test(s) recommended</span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function MedicineOrdersTab({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { getMedicineOrdersByPatient } = useAppStore();
  const orders = getMedicineOrdersByPatient(patientId);

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-gray-400">
          <Truck className="h-10 w-10 mb-3 opacity-50" />
          <p className="font-medium">t('healthcare.no_medicine_orders', 'No medicine orders') yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto">
      {orders.map(o => {
        const cfg = getMedicineOrderStatusConfig(t)[o.status];
        return (
          <Card key={o.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-50 rounded-lg"><Pill className="h-4 w-4 text-purple-600" /></div>
                  <div>
                    <p className="font-medium text-sm">{o.pharmacyName}</p>
                    <p className="text-xs text-gray-500">Order #{o.id}</p>
                    <p className="text-xs text-gray-400">{o.patientName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm">BDT {o.totalAmount}</p>
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                </div>
              </div>

              {/* Status Pipeline */}
              <div className="mb-3">
                <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                  <span>{t('healthcare.pipeline_pending', 'Pending')}</span><span>{t('healthcare.pipeline_processing', 'Processing')}</span><span>{t('healthcare.pipeline_delivery', 'Delivery')}</span><span>{t('healthcare.pipeline_delivered', 'Delivered')}</span>
                </div>
                <Progress value={cfg.progress} className={`h-1.5 ${o.status === 'delivered' ? '[&>div]:bg-green-500' : o.status === 'cancelled' ? '[&>div]:bg-red-500' : '[&>div]:bg-teal-500'}`} />
              </div>

              <div className="bg-gray-50 rounded p-2 mb-2">
                <p className="text-xs font-medium text-gray-700 mb-1">{t('healthcare.items', 'Items')}</p>
                {o.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs text-gray-600 py-0.5">
                    <span>{item.name} ({item.dosage}) x{item.quantity}</span>
                    <span>BDT {item.price}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {o.deliveryAddress}</span>
                </div>
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(o.orderedAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function DiagnosticTestsTab({ patientId }: { patientId: string }) {
  const { t } = useI18n();
  const { getDiagnosticTestsByPatient } = useAppStore();
  const tests = getDiagnosticTestsByPatient(patientId);

  if (tests.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-12 text-gray-400">
          <Microscope className="h-10 w-10 mb-3 opacity-50" />
          <p className="font-medium">t('healthcare.no_diagnostic_tests', 'No diagnostic tests') booked</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 max-h-[600px] overflow-y-auto">
      {tests.map(dt => {
        const cfg = getDiagnosticTestStatusConfig(t)[dt.status];
        return (
          <Card key={dt.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-amber-50 rounded-lg"><FlaskConical className="h-4 w-4 text-amber-600" /></div>
                  <div>
                    <p className="font-medium text-sm">{dt.testName}</p>
                    <p className="text-xs text-gray-500">{dt.labName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-[9px] px-1 py-0 bg-gray-50">{translateText(dt.testCategory, t)}</Badge>
                      {dt.homeCollection && <Badge variant="outline" className="text-[9px] px-1 py-0 bg-green-50 text-green-700 border-green-200">{t('healthcare.home_collection', 'Home Collection')}</Badge>}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm">{t('common.bdt', 'BDT')} {dt.fee}</p>
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                </div>
              </div>

              {/* Status Pipeline */}
              <div className="mb-3">
                <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                  <span>{t('healthcare.pipeline_booked', 'Booked')}</span><span>{t('healthcare.pipeline_collected', 'Collected')}</span><span>{t('healthcare.pipeline_processing', 'Processing')}</span><span>{t('healthcare.report', 'Ready')}</span>
                </div>
                <Progress value={cfg.progress} className={`h-1.5 ${dt.status === 'report_ready' ? '[&>div]:bg-green-500' : dt.status === 'cancelled' ? '[&>div]:bg-red-500' : '[&>div]:bg-cyan-500'}`} />
              </div>

              <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(dt.scheduledAt).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {dt.labName}</span>
                </div>
                {dt.status === 'report_ready' && (
                  <Button variant="ghost" size="sm" className="h-7 text-xs text-teal-600 hover:text-teal-700">
                    <Download className="h-3 w-3 mr-1" /> {t('healthcare.download_report', 'Download Report')}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// ============ ADMIN PORTAL TABS ============

function AdminOverview() {
  const { t } = useI18n();
  const { doctors, consultations, prescriptions, medicineOrders, diagnosticTests } = useAppStore();

  const activeDoctors = doctors.filter(d => d.status === 'active').length;
  const activeConsultations = consultations.filter(c => c.status === 'in_progress' || c.status === 'queued').length;
  const todayPrescriptions = prescriptions.filter(p => new Date(p.createdAt).toDateString() === new Date().toDateString()).length;
  const totalRevenue = consultations.filter(c => c.paymentStatus === 'paid').reduce((s, c) => s + c.fee, 0);
  const completedConsultations = consultations.filter(c => c.status === 'completed').length;
  const pendingDoctors = doctors.filter(d => d.status === 'pending' || d.status === 'bmdc_verified').length;

  const specialtyCounts = useMemo(() => {
    const map: Record<string, number> = {};
    doctors.filter(d => d.status === 'active').forEach(d => {
      map[d.specialty] = (map[d.specialty] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [doctors]);

  const consultationTypeCounts = useMemo(() => {
    return {
      video: consultations.filter(c => c.type === 'video').length,
      audio: consultations.filter(c => c.type === 'audio').length,
      chat: consultations.filter(c => c.type === 'chat').length,
    };
  }, [consultations]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Doctors" value={activeDoctors} subtitle={`${pendingDoctors} pending approval`} icon={Stethoscope} color="bg-teal-100 text-teal-600" />
        <StatCard title="Active Consultations" value={activeConsultations} subtitle={`${completedConsultations} completed`} icon={Video} color="bg-cyan-100 text-cyan-600" />
        <StatCard title="Prescriptions Today" value={todayPrescriptions} subtitle={`Total: ${prescriptions.length}`} icon={FileText} color="bg-purple-100 text-purple-600" />
        <StatCard title="Revenue" value={`BDT ${totalRevenue.toLocaleString()}`} subtitle="From paid consultations" icon={DollarSign} color="bg-amber-100 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-teal-600" /> Doctors by Specialty</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {specialtyCounts.map(([spec, count]) => (
                <div key={spec} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{spec}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-100 rounded-full h-2">
                      <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${(count / activeDoctors) * 100}%` }} />
                    </div>
                    <span className="text-xs font-medium text-gray-600 w-6">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-cyan-600" /> Consultation Types</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {([['Video', consultationTypeCounts.video, Video, 'blue'], ['Audio', consultationTypeCounts.audio, Phone, 'green'], ['Chat', consultationTypeCounts.chat, MessageCircle, 'purple']] as const).map(([label, count, Icon, color]) => (
                <div key={label} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 text-${color}-500`} />
                    <span className="text-sm">{label}</span>
                  </div>
                  <span className="font-semibold text-sm">{count}</span>
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center p-2 bg-teal-50 rounded-lg">
                <p className="text-lg font-bold text-teal-700">{medicineOrders.length}</p>
                <p className="text-xs text-teal-600">{t('healthcare.medicine_orders', 'Medicine Orders')}</p>
              </div>
              <div className="text-center p-2 bg-cyan-50 rounded-lg">
                <p className="text-lg font-bold text-cyan-700">{diagnosticTests.length}</p>
                <p className="text-xs text-cyan-600">{t('healthcare.diagnostic_tests', 'Diagnostic Tests')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DoctorApprovalTab() {
  const { t } = useI18n();
  const { doctors, updateDoctor, addNotification } = useAppStore();
  const pendingDoctors = doctors.filter(d => d.status === 'pending' || d.status === 'bmdc_verified');

  const handleApprove = (doctor: Doctor) => {
    updateDoctor(doctor.id, {
      status: 'admin_approved' as DoctorStatus,
      approvedAt: new Date().toISOString(),
    });
    addNotification({
      id: `n-${Date.now()}-${doctor.id}`,
      userId: doctor.userId || doctor.id,
      title: 'Doctor Application Approved',
      message: `Your application as ${doctor.specialty} specialist has been approved. You can now start accepting consultations.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString(),
    });
  };

  const handleReject = (doctor: Doctor) => {
    updateDoctor(doctor.id, {
      status: 'rejected' as DoctorStatus,
      rejectionReason: 'Does not meet platform requirements',
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{t('healthcare.pending_doctor_approvals', 'Pending Doctor Approvals')}</h3>
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">{pendingDoctors.length} pending</Badge>
      </div>

      {pendingDoctors.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-gray-400">
            <CheckCircle2 className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">{t('healthcare.no_pending_approvals', 'No pending approvals')}</p>
            <p className="text-sm">{t('healthcare.all_doctor_applications_reviewed', 'All doctor applications have been reviewed')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {pendingDoctors.map(d => (
            <Card key={d.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-gray-100 rounded-xl">
                      <Stethoscope className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{d.name}</p>
                        <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${d.status === 'bmdc_verified' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-yellow-100 text-yellow-700 border-yellow-200'}`}>
                          {d.status === 'bmdc_verified' ? 'BMDC Verified' : 'Pending Verification'}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-500">{d.specialty}</p>
                      <p className="text-xs text-gray-400">{d.qualifications}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Award className="h-3 w-3" /> BMDC: {d.bmdcNumber}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {d.experience} yrs</span>
                        <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" /> BDT {d.consultationFee}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Globe className="h-3 w-3" /> {d.email}</span>
                        <span className="flex items-center gap-1"><PhoneCall className="h-3 w-3" /> {d.phone}</span>
                      </div>
                      {d.verifiedAt && (
                        <p className="text-[10px] text-green-600 mt-1 flex items-center gap-1">
                          <Shield className="h-3 w-3" /> BMDC verified on {new Date(d.verifiedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" className="bg-teal-600 hover:bg-teal-700 h-8" onClick={() => handleApprove(d)}>
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="h-8 border-red-200 text-red-600 hover:bg-red-50" onClick={() => handleReject(d)}>
                      <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Active Doctors Summary */}
      <Separator />
      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 text-green-500" /> Active Doctors
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{doctors.filter(d => d.status === 'active').length}</Badge>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
        {doctors.filter(d => d.status === 'active').map(d => (
          <div key={d.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg">
            <div className="p-1.5 bg-teal-100 rounded"><Stethoscope className="h-3.5 w-3.5 text-teal-600" /></div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{d.name}</p>
              <p className="text-xs text-gray-500">{d.specialty}</p>
            </div>
            <span className={`ml-auto w-2.5 h-2.5 rounded-full shrink-0 ${getDoctorOnlineStatus(t)[d.onlineStatus].dot}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ConsultationMonitoringTab() {
  const { t } = useI18n();
  const { consultations } = useAppStore();
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [doctorFilter, setDoctorFilter] = useState('all');

  const doctorNames = useMemo(() => [...new Set(consultations.map(c => c.doctorName))], [consultations]);

  const filtered = useMemo(() => {
    let result = [...consultations].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (statusFilter !== 'all') result = result.filter(c => c.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter(c => c.type === typeFilter);
    if (doctorFilter !== 'all') result = result.filter(c => c.doctorName === doctorFilter);
    return result;
  }, [consultations, statusFilter, typeFilter, doctorFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]"><SelectValue placeholder="Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.all_status', 'All Status')}</SelectItem>
            <SelectItem value="queued">{t('status.queued', 'Queued')}</SelectItem>
            <SelectItem value="in_progress">{t('status.in_progress', 'In Progress')}</SelectItem>
            <SelectItem value="completed">{t('common.completed', 'Completed')}</SelectItem>
            <SelectItem value="cancelled">{t('status.cancelled', 'Cancelled')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-[140px]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.all_types', 'All Types')}</SelectItem>
            <SelectItem value="video">{t('healthcare.video', 'Video')}</SelectItem>
            <SelectItem value="audio">{t('healthcare.audio', 'Audio')}</SelectItem>
            <SelectItem value="chat">{t('healthcare.chat', 'Chat')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={doctorFilter} onValueChange={setDoctorFilter}>
          <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder="Doctor" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('healthcare.all_doctors', 'All Doctors')}</SelectItem>
            {doctorNames.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-gray-400">
            <Eye className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">{t('healthcare.no_consultations_match', 'No consultations match filters')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {filtered.map(c => {
            const cfg = getConsultationStatusConfig(t)[c.status];
            return (
              <Card key={c.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-teal-50 rounded-lg"><ConsultationTypeIcon type={c.type} /></div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{c.patientName}</p>
                          {c.familyMemberName && <span className="text-xs text-purple-600">({t('healthcare.for_label', 'for')} {c.familyMemberName})</span>}
                        </div>
                        <p className="text-xs text-gray-500">{c.doctorName} - {translateText(c.doctorSpecialty, t)}</p>
                        <p className="text-xs text-gray-400 mt-0.5 max-w-xs truncate">{c.symptoms}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                      <p className="text-xs text-gray-500 mt-1">BDT {c.fee}</p>
                      <p className="text-[10px] text-gray-400">{c.paymentStatus}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mt-2 pt-2 border-t border-gray-100">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(c.createdAt).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" /> {c.paymentMethod}</span>
                    {c.isInstant && <Badge variant="secondary" className="text-[9px] px-1 py-0">{t('healthcare.instant', 'Instant')}</Badge>}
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

function PrescriptionAuditTab() {
  const { t } = useI18n();
  const { prescriptions } = useAppStore();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">{t('healthcare.all_prescriptions', 'All Prescriptions')}</h3>
        <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">{prescriptions.length} total</Badge>
      </div>

      {prescriptions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-gray-400">
            <FileText className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">{t('healthcare.no_prescriptions_admin', 'No prescriptions')}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {prescriptions.map(p => (
            <Card key={p.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{p.patientName}</p>
                    <p className="text-xs text-gray-500">{p.doctorName} - {p.doctorSpecialty}</p>
                  </div>
                  <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${p.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                    {p.status}
                  </Badge>
                </div>
                <div className="bg-gray-50 rounded p-2 mb-2">
                  <p className="text-xs font-medium text-gray-700">t('healthcare.diagnosis', 'Diagnosis'): <span className="font-normal">{p.diagnosis}</span></p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {p.medicines.map((m, i) => (
                      <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">{m.name} {m.dosage}</Badge>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(p.createdAt).toLocaleDateString()}</span>
                  {p.followUpDate && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Follow-up: {p.followUpDate}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function AnalyticsTab() {
  const { t } = useI18n();
  const { consultations, prescriptions, medicineOrders, diagnosticTests, doctors } = useAppStore();

  const specialtyConsultationCounts = useMemo(() => {
    const map: Record<string, number> = {};
    consultations.forEach(c => {
      map[c.doctorSpecialty] = (map[c.doctorSpecialty] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [consultations]);

  const revenueBySpecialty = useMemo(() => {
    const map: Record<string, number> = {};
    consultations.filter(c => c.paymentStatus === 'paid').forEach(c => {
      map[c.doctorSpecialty] = (map[c.doctorSpecialty] || 0) + c.fee;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [consultations]);

  const medicineOrderStats = useMemo(() => ({
    total: medicineOrders.length,
    totalValue: medicineOrders.reduce((s, o) => s + o.totalAmount, 0),
    delivered: medicineOrders.filter(o => o.status === 'delivered').length,
    processing: medicineOrders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length,
  }), [medicineOrders]);

  const diagnosticTestStats = useMemo(() => ({
    total: diagnosticTests.length,
    reportReady: diagnosticTests.filter(t => t.status === 'report_ready').length,
    totalRevenue: diagnosticTests.reduce((s, t) => s + t.fee, 0),
    byCategory: [...new Set(diagnosticTests.map(t => t.testCategory))].map(cat => ({
      category: cat,
      count: diagnosticTests.filter(t => t.testCategory === cat).length,
    })),
  }), [diagnosticTests]);

  const totalConsultationRevenue = consultations.filter(c => c.paymentStatus === 'paid').reduce((s, c) => s + c.fee, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Consultation Revenue" value={`BDT ${totalConsultationRevenue.toLocaleString()}`} subtitle="Total paid" icon={DollarSign} color="bg-teal-100 text-teal-600" />
        <StatCard title="Avg Fee" value={`BDT ${consultations.length > 0 ? Math.round(totalConsultationRevenue / consultations.length) : 0}`} subtitle="Per consultation" icon={TrendingUp} color="bg-cyan-100 text-cyan-600" />
        <StatCard title="Medicine Revenue" value={`BDT ${medicineOrderStats.totalValue.toLocaleString()}`} subtitle={`${medicineOrderStats.total} orders`} icon={Pill} color="bg-purple-100 text-purple-600" />
        <StatCard title="Lab Revenue" value={`BDT ${diagnosticTestStats.totalRevenue.toLocaleString()}`} subtitle={`${diagnosticTestStats.total} tests`} icon={FlaskConical} color="bg-amber-100 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><BarChart3 className="h-4 w-4 text-teal-600" /> Consultations by Specialty</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {specialtyConsultationCounts.map(([spec, count]) => (
                <div key={spec} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{spec}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-100 rounded-full h-2">
                      <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${(count / Math.max(...specialtyConsultationCounts.map(([, c]) => c))) * 100}%` }} />
                    </div>
                    <span className="text-xs font-medium text-gray-600 w-6">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4 text-cyan-600" /> Revenue by Specialty</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {revenueBySpecialty.map(([spec, rev]) => (
                <div key={spec} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">{spec}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-100 rounded-full h-2">
                      <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${(rev / Math.max(...revenueBySpecialty.map(([, r]) => r))) * 100}%` }} />
                    </div>
                    <span className="text-xs font-medium text-gray-600 w-20 text-right">BDT {rev.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Pill className="h-4 w-4 text-purple-600" /> Medicine Order Stats</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <p className="text-lg font-bold text-purple-700">{medicineOrderStats.total}</p>
                <p className="text-xs text-purple-600">{t('healthcare.total_orders_stat', 'Total Orders')}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-lg font-bold text-green-700">{medicineOrderStats.delivered}</p>
                <p className="text-xs text-green-600">{t('healthcare.pipeline_delivered', 'Delivered')}</p>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-lg font-bold text-blue-700">{medicineOrderStats.processing}</p>
                <p className="text-xs text-blue-600">{t('status.in_progress', 'In Progress')}</p>
              </div>
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <p className="text-lg font-bold text-amber-700">BDT {medicineOrderStats.totalValue.toLocaleString()}</p>
                <p className="text-xs text-amber-600">{t('healthcare.total_value', 'Total Value')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><FlaskConical className="h-4 w-4 text-amber-600" /> Diagnostic Test Stats</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="text-center p-3 bg-amber-50 rounded-lg">
                <p className="text-lg font-bold text-amber-700">{diagnosticTestStats.total}</p>
                <p className="text-xs text-amber-600">{t('healthcare.total_tests_stat', 'Total Tests')}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-lg font-bold text-green-700">{diagnosticTestStats.reportReady}</p>
                <p className="text-xs text-green-600">{t('healthcare.reports_ready', 'Reports Ready')}</p>
              </div>
            </div>
            <div className="space-y-2">
              {diagnosticTestStats.byCategory.map(({ category, count }) => (
                <div key={category} className="flex items-center justify-between text-sm">
                  <span className="text-gray-700">{category}</span>
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0">{count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============

export default function HealthcareDashboard() {
  const { t } = useI18n();
  const {
    currentUser, doctors, consultations, prescriptions, medicineOrders,
    diagnosticTests, healthcareProfiles, familyMembers,
    getConsultationsByPatient, getPrescriptionsByPatient,
    getMedicineOrdersByPatient, getDiagnosticTestsByPatient,
    getHealthcareProfileByUser, getFamilyMembersByUser,
    getDoctorsByStatus, addConsultation, addNotification,
    setShowAuthDialog, setAuthMode, updateConsultation, addPrescription
  } = useAppStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [publicSearchQuery, setPublicSearchQuery] = useState('');
  const [publicSpecialtyFilter, setPublicSpecialtyFilter] = useState('all');
  const [doctorActiveTab, setDoctorActiveTab] = useState('overview');
  const [rxPatientName, setRxPatientName] = useState('');
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxAdvice, setRxAdvice] = useState('');
  const [rxFollowUp, setRxFollowUp] = useState('');

  const activeDoctors = doctors.filter(d => d.status === 'active');
  const featuredDoctors = activeDoctors.slice(0, 4);
  const filteredPublicDoctors = useMemo(() => {
    let result = [...activeDoctors];
    if (publicSpecialtyFilter !== 'all') result = result.filter(d => d.specialty === publicSpecialtyFilter);
    if (publicSearchQuery) {
      const q = publicSearchQuery.toLowerCase();
      result = result.filter(d => d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q));
    }
    return result;
  }, [activeDoctors, publicSpecialtyFilter, publicSearchQuery]);

  // ============ PUBLIC LANDING PAGE ============
  if (!currentUser) {

    const handleAuthRedirect = () => {
      setShowAuthDialog(true);
      setAuthMode('login');
    };

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Hero Banner */}
        <Card className="bg-gradient-to-r from-teal-600 to-cyan-600 border-0 text-white overflow-hidden">
          <CardContent className="p-6 md:p-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Stethoscope className="h-8 w-8" />
                <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">{t('healthcare.platform_badge', 'Healthcare Platform')}</span>
              </div>
              <h1 className="text-2xl md:text-4xl font-bold mb-3">{t('healthcare.hero_title', 'Your Health, Our Priority')}</h1>
              <p className="text-teal-100 mb-6 text-sm md:text-base">{t('healthcare.hero_desc', 'Connect with certified doctors, get prescriptions, order medicines, and book diagnostic tests - all from the comfort of your home.')}</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
                  <p className="text-xl font-bold">10+</p>
                  <p className="text-xs text-teal-100">{t('healthcare.specialties', 'Specialties')}</p>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
                  <p className="text-xl font-bold">50+</p>
                  <p className="text-xs text-teal-100">{t('healthcare.doctors', 'Doctors')}</p>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
                  <p className="text-xl font-bold">5,000+</p>
                  <p className="text-xs text-teal-100">{t('healthcare.consultations', 'Consultations')}</p>
                </div>
                <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
                  <p className="text-xl font-bold">24/7</p>
                  <p className="text-xs text-teal-100">{t('healthcare.support', 'Support')}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-white text-teal-700 hover:bg-teal-50 font-medium" onClick={handleAuthRedirect}>
                  <LogIn className="h-4 w-4 mr-2" /> {t('healthcare.sign_in_to_consult', 'Sign In to Consult')}
                </Button>
                <Button variant="outline" className="bg-white/20 text-white border-white hover:bg-white/30" onClick={handleAuthRedirect}>
                  <UserPlus className="h-4 w-4 mr-2" /> {t('healthcare.create_account', 'Create Account')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Doctor Search Section */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Search className="h-4 w-4 text-teal-600" /> {t('healthcare.find_doctor_title', 'Find a Doctor')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input placeholder={t('healthcare.search_doctors_placeholder_public', 'Search doctors by name or specialty...')} value={publicSearchQuery} onChange={e => setPublicSearchQuery(e.target.value)} className="pl-10" />
              </div>
              <Select value={publicSpecialtyFilter} onValueChange={setPublicSpecialtyFilter}>
                <SelectTrigger className="w-full sm:w-[200px]"><SelectValue placeholder={t('healthcare.all_specialties', 'All Specialties')} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('healthcare.all_specialties', 'All Specialties')}</SelectItem>
                  {HEALTHCARE_SPECIALTIES.map(s => <SelectItem key={s} value={s}>{translateText(s, t)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Specialty Categories Grid */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-teal-600" /> {t('healthcare.specialty_categories', 'Specialty Categories')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {HEALTHCARE_SPECIALTIES.map(specialty => (
              <Card key={specialty} className="hover:shadow-md transition-shadow cursor-pointer group" onClick={handleAuthRedirect}>
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className="p-3 bg-teal-50 rounded-xl mb-2 group-hover:bg-teal-100 transition-colors">
                    <Stethoscope className="h-6 w-6 text-teal-600" />
                  </div>
                  <p className="text-xs font-medium text-gray-700">{translateText(specialty, t)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Featured Doctors */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-teal-600" /> {t('healthcare.featured_doctors', 'Featured Doctors')}
            </h2>
          </div>
          {featuredDoctors.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-12 text-gray-400">
                <Stethoscope className="h-10 w-10 mb-3 opacity-50" />
                <p className="font-medium">{t('healthcare.no_doctors_available', 'No doctors available yet')}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featuredDoctors.map(doctor => {
                const online = getDoctorOnlineStatus(t)[doctor.onlineStatus];
                return (
                  <Card key={doctor.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 bg-teal-100 rounded-xl relative">
                            <Stethoscope className="h-5 w-5 text-teal-600" />
                            <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${online.dot}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-sm">{doctor.name}</p>
                              <span className={`w-2 h-2 rounded-full ${online.dot}`} />
                              <span className="text-[10px] text-gray-500">{online.label}</span>
                            </div>
                            <p className="text-xs text-teal-600 font-medium">{translateText(doctor.specialty, t)}</p>
                            <p className="text-xs text-gray-500">{doctor.qualifications}</p>
                            <RatingStars rating={doctor.rating} />
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-bold text-teal-700">{t('common.bdt', 'BDT')} {doctor.consultationFee}</p>
                          <p className="text-[10px] text-gray-400">{t('healthcare.per_consultation', 'per consultation')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {doctor.experience} {t('healthcare.yrs_exp', 'yrs exp')}</span>
                        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {doctor.totalConsultations} {t('healthcare.consults', 'consults')}</span>
                      </div>
                      <Button className="w-full bg-teal-600 hover:bg-teal-700 text-sm" onClick={handleAuthRedirect}>
                        <Video className="h-4 w-4 mr-1" /> {t('healthcare.book_consultation', 'Book Consultation')}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Consultation Types */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Video className="h-5 w-5 text-teal-600" /> {t('healthcare.consultation_types', 'Consultation Types')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-6 text-center">
                <div className="p-3 bg-blue-100 rounded-xl inline-block mb-3">
                  <Video className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.video_consultation', 'Video Consultation')}</h3>
                <p className="text-sm text-gray-500">{t('healthcare.video_consultation_desc', 'Face-to-face consultation with certified doctors from anywhere')}</p>
                <Badge variant="outline" className="mt-3 bg-blue-50 text-blue-700 border-blue-200">{t('healthcare.recommended', 'Recommended')}</Badge>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-6 text-center">
                <div className="p-3 bg-green-100 rounded-xl inline-block mb-3">
                  <Phone className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.audio_consultation', 'Audio Consultation')}</h3>
                <p className="text-sm text-gray-500">{t('healthcare.audio_consultation_desc', 'Talk to a doctor over a secure voice call for quick advice')}</p>
                <Badge variant="outline" className="mt-3 bg-green-50 text-green-700 border-green-200">{t('healthcare.quick', 'Quick')}</Badge>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-6 text-center">
                <div className="p-3 bg-purple-100 rounded-xl inline-block mb-3">
                  <MessageCircle className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.chat_consultation', 'Chat Consultation')}</h3>
                <p className="text-sm text-gray-500">{t('healthcare.chat_consultation_desc', 'Text-based consultation for non-urgent medical queries')}</p>
                <Badge variant="outline" className="mt-3 bg-purple-50 text-purple-700 border-purple-200">{t('healthcare.convenient', 'Convenient')}</Badge>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Appointment Booking CTA */}
        <Card className="bg-gradient-to-r from-teal-500 to-cyan-500 border-0 text-white">
          <CardContent className="p-6 md:p-8 text-center">
            <Calendar className="h-10 w-10 mx-auto mb-3" />
            <h2 className="text-xl md:text-2xl font-bold mb-2">{t('healthcare.book_appointment_today', 'Book an Appointment Today')}</h2>
            <p className="text-teal-100 mb-4 text-sm md:text-base max-w-lg mx-auto">{t('healthcare.book_appointment_desc', 'Skip the waiting room. Consult with a doctor instantly or schedule at your convenience.')}</p>
            <div className="flex justify-center gap-3 flex-wrap">
              <Button className="bg-white text-teal-700 hover:bg-teal-50 font-medium" onClick={handleAuthRedirect}>
                <Zap className="h-4 w-4 mr-2" /> {t('healthcare.instant_consultation', 'Instant Consultation')}
              </Button>
              <Button variant="outline" className="bg-white/20 text-white border-white hover:bg-white/30" onClick={handleAuthRedirect}>
                <Calendar className="h-4 w-4 mr-2" /> {t('healthcare.schedule_appointment', 'Schedule Appointment')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Healthcare Services Overview */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Heart className="h-5 w-5 text-teal-600" /> {t('healthcare.healthcare_services', 'Healthcare Services')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 bg-teal-100 rounded-xl shrink-0">
                  <FileText className="h-6 w-6 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.e_prescription', 'E-Prescription')}</h3>
                  <p className="text-sm text-gray-500">{t('healthcare.e_prescription_desc', 'Get digital prescriptions from certified doctors, accessible anytime from your health portal.')}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 bg-purple-100 rounded-xl shrink-0">
                  <Truck className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.medicine_delivery', 'Medicine Delivery')}</h3>
                  <p className="text-sm text-gray-500">{t('healthcare.medicine_delivery_desc', 'Order prescribed medicines online and get them delivered right to your doorstep.')}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 bg-amber-100 rounded-xl shrink-0">
                  <Microscope className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.diagnostic_tests', 'Diagnostic Tests')}</h3>
                  <p className="text-sm text-gray-500">{t('healthcare.diagnostic_tests_desc', 'Book lab tests and diagnostic services with home sample collection available.')}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={handleAuthRedirect}>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 bg-cyan-100 rounded-xl shrink-0">
                  <Shield className="h-6 w-6 text-cyan-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{t('healthcare.health_records', 'Health Records')}</h3>
                  <p className="text-sm text-gray-500">{t('healthcare.health_records_desc', 'Maintain your complete health history securely with easy access for future consultations.')}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Medicine Delivery Section */}
        <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="p-4 bg-purple-100 rounded-2xl">
                <Truck className="h-12 w-12 text-purple-600" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-lg font-bold text-gray-900 mb-1">{t('healthcare.medicine_delivery_doorstep', 'Medicine Delivery at Your Doorstep')}</h2>
                <p className="text-sm text-gray-600 mb-3">{t('healthcare.medicine_delivery_doorstep_desc', 'Upload your prescription or search for medicines. We partner with licensed pharmacies to ensure authenticity and fast delivery.')}</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  <Badge variant="outline" className="bg-white text-purple-700 border-purple-200">{t('healthcare.licensed_pharmacies', 'Licensed Pharmacies')}</Badge>
                  <Badge variant="outline" className="bg-white text-purple-700 border-purple-200">{t('healthcare.fast_delivery', 'Fast Delivery')}</Badge>
                  <Badge variant="outline" className="bg-white text-purple-700 border-purple-200">{t('healthcare.genuine_medicines', 'Genuine Medicines')}</Badge>
                </div>
              </div>
              <Button className="bg-purple-600 hover:bg-purple-700 text-white shrink-0" onClick={handleAuthRedirect}>
                <Pill className="h-4 w-4 mr-2" /> {t('healthcare.order_medicine', 'Order Medicine')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Diagnostic Booking Section */}
        <Card className="bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="p-4 bg-amber-100 rounded-2xl">
                <Microscope className="h-12 w-12 text-amber-600" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-lg font-bold text-gray-900 mb-1">{t('healthcare.book_diagnostic_tests', 'Book Diagnostic Test')}</h2>
                <p className="text-sm text-gray-600 mb-3">{t('healthcare.book_diagnostic_tests_desc', 'Choose from a wide range of lab tests including blood work, imaging, and specialized diagnostics. Home sample collection available.')}</p>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {DIAGNOSTIC_TEST_CATEGORIES.slice(0, 4).map(cat => (
                    <Badge key={cat} variant="outline" className="bg-white text-amber-700 border-amber-200">{translateText(cat, t)}</Badge>
                  ))}
                </div>
              </div>
              <Button className="bg-amber-600 hover:bg-amber-700 text-white shrink-0" onClick={handleAuthRedirect}>
                <FlaskConical className="h-4 w-4 mr-2" /> {t('healthcare.book_test', 'Book Test')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Login / Register CTA */}
        <Card className="border-2 border-teal-200 bg-gradient-to-r from-teal-50 to-cyan-50">
          <CardContent className="p-8 text-center">
            <div className="p-4 bg-teal-100 rounded-2xl inline-block mb-4">
              <LogIn className="h-10 w-10 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">{t('healthcare.ready_to_start', 'Ready to Get Started?')}</h2>
            <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">{t('healthcare.ready_to_start_desc', 'Sign in or create a free account to access consultations, prescriptions, medicine delivery, and more healthcare services.')}</p>
            <div className="flex justify-center gap-3 flex-wrap">
              <Button className="bg-teal-600 hover:bg-teal-700 font-medium" onClick={handleAuthRedirect}>
                <LogIn className="h-4 w-4 mr-2" /> {t('healthcare.sign_in', 'Sign In')}
              </Button>
              <Button variant="outline" className="border-teal-300 text-teal-700 hover:bg-teal-50" onClick={() => { setShowAuthDialog(true); setAuthMode('register'); }}>
                <UserPlus className="h-4 w-4 mr-2" /> {t('healthcare.create_account', 'Create Account')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const isDoctor = currentUser.role === 'doctor';
  const isCandidate = currentUser.role === 'candidate';
  const patientId = currentUser.id;
  const profile = getHealthcareProfileByUser(patientId);

  // ============ ADMIN VIEW ============
  if (isAdmin) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-teal-100 rounded-xl">
            <Shield className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{t('healthcare.admin_title', 'Healthcare Admin Management')}</h2>
            <p className="text-sm text-gray-500">{t('healthcare.admin_subtitle', 'Monitor and manage the healthcare platform')}</p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="overview" className="text-xs gap-1"><LayoutDashboard className="h-3.5 w-3.5" /> {t('healthcare.tab_overview', 'Overview')}</TabsTrigger>
            <TabsTrigger value="doctors" className="text-xs gap-1"><Stethoscope className="h-3.5 w-3.5" /> {t('healthcare.tab_doctors', 'Doctors')}</TabsTrigger>
            <TabsTrigger value="consultations" className="text-xs gap-1"><Video className="h-3.5 w-3.5" /> {t('healthcare.tab_consults', 'Consults')}</TabsTrigger>
            <TabsTrigger value="prescriptions" className="text-xs gap-1"><FileText className="h-3.5 w-3.5" /> {t('healthcare.tab_prescriptions', 'Prescriptions')}</TabsTrigger>
            <TabsTrigger value="analytics" className="text-xs gap-1"><BarChart3 className="h-3.5 w-3.5" /> {t('healthcare.tab_analytics', 'Analytics')}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4"><AdminOverview /></TabsContent>
          <TabsContent value="doctors" className="mt-4"><DoctorApprovalTab /></TabsContent>
          <TabsContent value="consultations" className="mt-4"><ConsultationMonitoringTab /></TabsContent>
          <TabsContent value="prescriptions" className="mt-4"><PrescriptionAuditTab /></TabsContent>
          <TabsContent value="analytics" className="mt-4"><AnalyticsTab /></TabsContent>
        </Tabs>
      </div>
    );
  }

  // ============ DOCTOR VIEW ============
  if (isDoctor) {
    const doctorProfile = doctors.find(d => d.name === currentUser.name || d.email === currentUser.email);
    const doctorId = doctorProfile?.id || '';
    const doctorConsultations = consultations.filter(c => c.doctorId === doctorId || c.doctorName === currentUser.name);
    const doctorPrescriptions = prescriptions.filter(p => p.doctorId === doctorId || p.doctorName === currentUser.name);

    const queuedConsultations = doctorConsultations.filter(c => c.status === 'queued');
    const inProgressConsultations = doctorConsultations.filter(c => c.status === 'in_progress');
    const completedConsultations = doctorConsultations.filter(c => c.status === 'completed');
    const upcomingConsultations = doctorConsultations.filter(c => c.status === 'queued' || c.status === 'in_progress');

    const todayConsultations = doctorConsultations.filter(c => {
      const today = new Date().toDateString();
      return new Date(c.createdAt).toDateString() === today || (c.scheduledAt && new Date(c.scheduledAt).toDateString() === today);
    });

    const totalEarnings = completedConsultations.reduce((sum, c) => sum + c.fee, 0);
    const thisMonthEarnings = completedConsultations.filter(c => {
      const now = new Date();
      const cDate = new Date(c.createdAt);
      return cDate.getMonth() === now.getMonth() && cDate.getFullYear() === now.getFullYear();
    }).reduce((sum, c) => sum + c.fee, 0);
    const avgFee = completedConsultations.length > 0 ? Math.round(totalEarnings / completedConsultations.length) : 0;

    const handleAcceptConsultation = (consultationId: string) => {
      updateConsultation(consultationId, { status: 'in_progress' as ConsultationStatus });
    };

    const handleStartConsultation = (consultationId: string) => {
      updateConsultation(consultationId, { status: 'in_progress' as ConsultationStatus });
    };

    const handleCompleteConsultation = (consultationId: string) => {
      updateConsultation(consultationId, { status: 'completed' as ConsultationStatus });
    };

    const handleCreatePrescription = () => {
      if (!rxPatientName || !rxDiagnosis) return;
      addPrescription({
        id: `rx${Date.now()}`,
        patientId: '',
        patientName: rxPatientName,
        doctorId: doctorId,
        doctorName: currentUser.name,
        doctorSpecialty: doctorProfile?.specialty || 'General',
        consultationId: '',
        diagnosis: rxDiagnosis,
        medicines: [],
        advice: rxAdvice || undefined,
        followUpDate: rxFollowUp || undefined,
        recommendedTests: [],
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      setRxPatientName('');
      setRxDiagnosis('');
      setRxAdvice('');
      setRxFollowUp('');
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-teal-100 rounded-xl">
            <Stethoscope className="h-6 w-6 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{t('healthcare.doctor_dashboard', 'Doctor Dashboard')}</h2>
            <p className="text-sm text-gray-500">{t('healthcare.doctor_dashboard_subtitle', 'Manage consultations, prescriptions, and appointments')}</p>
          </div>
        </div>

        {doctorProfile && (
          <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-teal-100 rounded-xl">
                    <Stethoscope className="h-5 w-5 text-teal-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-teal-900">{doctorProfile.name}</p>
                    <div className="flex items-center gap-2 text-xs text-teal-600">
                      <span>{translateText(doctorProfile.specialty, t)}</span>
                      <span>|</span>
                      <span>{doctorProfile.qualifications}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <RatingStars rating={doctorProfile.rating} />
                      <span className="text-xs text-gray-500">{doctorProfile.totalConsultations} {t('healthcare.consultations_lower', 'consultations')}</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className={`text-[10px] px-2 py-0.5 ${getDoctorOnlineStatus(t)[doctorProfile.onlineStatus].dot.replace('bg-', 'bg-').replace('bg-green-500', 'bg-green-100 text-green-800 border-green-200').replace('bg-yellow-500', 'bg-yellow-100 text-yellow-800 border-yellow-200').replace('bg-gray-400', 'bg-gray-100 text-gray-800 border-gray-200')}`}>
                  {getDoctorOnlineStatus(t)[doctorProfile.onlineStatus].label}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs value={doctorActiveTab} onValueChange={setDoctorActiveTab}>
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="overview" className="text-xs gap-1"><LayoutDashboard className="h-3.5 w-3.5" /> {t('healthcare.tab_overview', 'Overview')}</TabsTrigger>
            <TabsTrigger value="queue" className="text-xs gap-1"><ClipboardList className="h-3.5 w-3.5" /> {t('healthcare.tab_queue', 'Queue')}</TabsTrigger>
            <TabsTrigger value="appointments" className="text-xs gap-1"><Calendar className="h-3.5 w-3.5" /> {t('healthcare.tab_appts', 'Appts')}</TabsTrigger>
            <TabsTrigger value="history" className="text-xs gap-1"><FileText className="h-3.5 w-3.5" /> {t('healthcare.tab_history', 'History')}</TabsTrigger>
            <TabsTrigger value="prescriptions" className="text-xs gap-1"><Pill className="h-3.5 w-3.5" /> {t('healthcare.tab_rx', 'Rx')}</TabsTrigger>
            <TabsTrigger value="earnings" className="text-xs gap-1"><Wallet className="h-3.5 w-3.5" /> {t('healthcare.tab_earnings', 'Earnings')}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-4">
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard title={t('healthcare.todays_consultations', "Today's Consultations")} value={todayConsultations.length} subtitle={t('healthcare.scheduled_today', 'Scheduled today')} icon={Calendar} color="bg-teal-100 text-teal-600" />
                <StatCard title={t('healthcare.total_patients', 'Total Patients')} value={completedConsultations.length} subtitle={t('healthcare.completed_consultations_short', 'Completed consultations')} icon={Users} color="bg-cyan-100 text-cyan-600" />
                <StatCard title={t('healthcare.earnings_today', 'Earnings Today')} value={`${t('common.bdt', 'BDT')} ${todayConsultations.filter(c => c.status === 'completed').reduce((s, c) => s + c.fee, 0)}`} subtitle={t('healthcare.from_todays_consults', "From today's consults")} icon={DollarSign} color="bg-amber-100 text-amber-600" />
                <StatCard title={t('healthcare.rating', 'Rating')} value={doctorProfile?.rating.toFixed(1) || '0.0'} subtitle={t('healthcare.patient_rating', 'Patient rating')} icon={Star} color="bg-purple-100 text-purple-600" />
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setDoctorActiveTab('queue')}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-2 bg-teal-100 rounded-lg"><ClipboardList className="h-5 w-5 text-teal-600" /></div>
                    <div><p className="text-sm font-medium text-teal-800">{t('healthcare.consultation_queue_card', 'Consultation Queue')}</p><p className="text-xs text-teal-600">{queuedConsultations.length} {t('healthcare.waiting', 'waiting')}</p></div>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-r from-cyan-50 to-sky-50 border-cyan-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setDoctorActiveTab('prescriptions')}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-2 bg-cyan-100 rounded-lg"><FileText className="h-5 w-5 text-cyan-600" /></div>
                    <div><p className="text-sm font-medium text-cyan-800">{t('healthcare.write_prescription', 'Write Prescription')}</p><p className="text-xs text-cyan-600">{doctorPrescriptions.length} {t('healthcare.written', 'written')}</p></div>
                  </CardContent>
                </Card>
                <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setDoctorActiveTab('earnings')}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg"><DollarSign className="h-5 w-5 text-purple-600" /></div>
                    <div><p className="text-sm font-medium text-purple-800">{t('healthcare.tab_earnings', 'View Earnings')}</p><p className="text-xs text-purple-600">{t('common.bdt', 'BDT')} {thisMonthEarnings.toLocaleString()} {t('healthcare.this_month', 'this month')}</p></div>
                  </CardContent>
                </Card>
              </div>

              {/* Today's Appointment Queue */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Clock className="h-4 w-4 text-teal-600" /> {t('healthcare.todays_appointment_queue', "Today's Appointment Queue")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {todayConsultations.length === 0 ? (
                    <div className="text-center py-6 text-gray-400">
                      <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">{t('healthcare.no_appointments_today', 'No appointments for today')}</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {todayConsultations.map(c => {
                        const cfg = getConsultationStatusConfig(t)[c.status];
                        return (
                          <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 bg-teal-50 rounded"><ConsultationTypeIcon type={c.type} /></div>
                              <div>
                                <p className="text-sm font-medium">{c.patientName}</p>
                                <p className="text-xs text-gray-500">{c.symptoms}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Consultation Queue Tab */}
          <TabsContent value="queue" className="mt-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-teal-600" /> Consultation Queue
                </h3>
                <div className="flex gap-2">
                  <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">{queuedConsultations.length} Queued</Badge>
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{inProgressConsultations.length} In Progress</Badge>
                </div>
              </div>

              {queuedConsultations.length === 0 && inProgressConsultations.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center py-12 text-gray-400">
                    <ClipboardList className="h-10 w-10 mb-3 opacity-50" />
                    <p className="font-medium">{t('healthcare.no_consultations_queue', 'No consultations in queue')}</p>
                    <p className="text-sm">{t('healthcare.new_consultations_appear', 'New consultations will appear here')}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {[...queuedConsultations, ...inProgressConsultations].map(c => {
                    const cfg = getConsultationStatusConfig(t)[c.status];
                    return (
                      <Card key={c.id} className="hover:shadow-sm transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-teal-50 rounded-lg"><ConsultationTypeIcon type={c.type} /></div>
                              <div>
                                <p className="font-medium text-sm">{c.patientName}</p>
                                <p className="text-xs text-gray-500">{c.type.charAt(0).toUpperCase() + c.type.slice(1)} consultation</p>
                                <div className="bg-gray-50 rounded p-1.5 mt-1">
                                  <p className="text-xs text-gray-600">{c.symptoms}</p>
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                              <p className="text-xs text-gray-500 mt-1">BDT {c.fee}</p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(c.createdAt).toLocaleDateString()}</span>
                              {c.isInstant && <Badge variant="secondary" className="text-[9px] px-1 py-0">{t('healthcare.instant', 'Instant')}</Badge>}
                            </div>
                            <div className="flex gap-2">
                              {c.status === 'queued' && (
                                <Button size="sm" className="bg-teal-600 hover:bg-teal-700 h-7 text-xs" onClick={() => handleAcceptConsultation(c.id)}>
                                  <CheckCircle2 className="h-3 w-3 mr-1" /> Accept
                                </Button>
                              )}
                              {c.status === 'queued' && (
                                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 h-7 text-xs" onClick={() => handleStartConsultation(c.id)}>
                                  <Video className="h-3 w-3 mr-1" /> Start
                                </Button>
                              )}
                              {c.status === 'in_progress' && (
                                <Button size="sm" className="bg-green-600 hover:bg-green-700 h-7 text-xs" onClick={() => handleCompleteConsultation(c.id)}>
                                  <CheckCircle2 className="h-3 w-3 mr-1" /> Complete
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="mt-4">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-600" /> Upcoming Appointments
              </h3>
              {upcomingConsultations.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center py-12 text-gray-400">
                    <Calendar className="h-10 w-10 mb-3 opacity-50" />
                    <p className="font-medium">{t('healthcare.no_upcoming_appointments', 'No upcoming appointments')}</p>
                    <p className="text-sm">{t('healthcare.scheduled_appear', 'Scheduled consultations will appear here')}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {upcomingConsultations.sort((a, b) => new Date(a.scheduledAt || a.createdAt).getTime() - new Date(b.scheduledAt || b.createdAt).getTime()).map(c => {
                    const cfg = getConsultationStatusConfig(t)[c.status];
                    return (
                      <Card key={c.id} className="hover:shadow-sm transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-start gap-3">
                              <div className="p-2 bg-teal-50 rounded-lg"><ConsultationTypeIcon type={c.type} /></div>
                              <div>
                                <p className="font-medium text-sm">{c.patientName}</p>
                                <p className="text-xs text-gray-500">{c.type.charAt(0).toUpperCase() + c.type.slice(1)} consultation</p>
                                <p className="text-xs text-gray-400 mt-0.5">{c.symptoms}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs text-gray-400">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {c.scheduledAt ? new Date(c.scheduledAt).toLocaleString() : new Date(c.createdAt).toLocaleString()}</span>
                              <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" /> BDT {c.fee}</span>
                            </div>
                            {c.isInstant && <Badge variant="secondary" className="text-[9px] px-1 py-0">{t('healthcare.instant', 'Instant')}</Badge>}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Patient History Tab */}
          <TabsContent value="history" className="mt-4">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <FileText className="h-4 w-4 text-teal-600" /> Patient History
              </h3>
              {completedConsultations.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center py-12 text-gray-400">
                    <FileText className="h-10 w-10 mb-3 opacity-50" />
                    <p className="font-medium">{t('healthcare.no_completed_yet', 'No completed consultations yet')}</p>
                    <p className="text-sm">{t('healthcare.completed_appear', 'Completed patient visits will appear here')}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {completedConsultations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(c => (
                    <Card key={c.id} className="hover:shadow-sm transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-start gap-3">
                            <div className="p-2 bg-green-50 rounded-lg"><CheckCircle2 className="h-4 w-4 text-green-600" /></div>
                            <div>
                              <p className="font-medium text-sm">{c.patientName}</p>
                              <p className="text-xs text-gray-500">{c.type.charAt(0).toUpperCase() + c.type.slice(1)} consultation</p>
                              <p className="text-xs text-gray-400 mt-0.5">{c.symptoms}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">BDT {c.fee}</p>
                            {c.prescriptionId && (
                              <Button variant="ghost" size="sm" className="h-6 text-xs text-teal-600 hover:text-teal-700">
                                <FileText className="h-3 w-3 mr-1" /> View Rx
                              </Button>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-400 pt-2 border-t border-gray-100">
                          <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(c.createdAt).toLocaleDateString()}</span>
                          <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" /> {c.paymentMethod}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* E-Prescription Tab */}
          <TabsContent value="prescriptions" className="mt-4">
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Pill className="h-4 w-4 text-teal-600" /> E-Prescription
              </h3>

              {/* Create Prescription Form */}
              <Card className="border-teal-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Plus className="h-4 w-4 text-teal-600" /> Create New Prescription
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">t('healthcare.patient_name', 'Patient Name')</Label>
                      <Input value={rxPatientName} onChange={e => setRxPatientName(e.target.value)} placeholder="Enter patient name" />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">{t('healthcare.diagnosis', 'Diagnosis')}</Label>
                      <Input value={rxDiagnosis} onChange={e => setRxDiagnosis(e.target.value)} placeholder="Enter diagnosis" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">{t('healthcare.advice', 'Advice')}</Label>
                      <Textarea value={rxAdvice} onChange={e => setRxAdvice(e.target.value)} placeholder="Medical advice for the patient" rows={2} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">{t('healthcare.follow_up', 'Follow-up Date')}</Label>
                      <Input type="date" value={rxFollowUp} onChange={e => setRxFollowUp(e.target.value)} />
                    </div>
                  </div>
                  <Button size="sm" className="bg-teal-600 hover:bg-teal-700" onClick={handleCreatePrescription} disabled={!rxPatientName || !rxDiagnosis}>
                    <Plus className="h-4 w-4 mr-1" /> Create Prescription
                  </Button>
                </CardContent>
              </Card>

              {/* Existing Prescriptions */}
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm text-gray-700">{t('healthcare.previous_prescriptions', 'Previous Prescriptions')}</h4>
                <Badge variant="outline" className="bg-teal-50 text-teal-700 border-teal-200">{doctorPrescriptions.length} total</Badge>
              </div>
              {doctorPrescriptions.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center py-8 text-gray-400">
                    <FileText className="h-8 w-8 mb-2 opacity-50" />
                    <p className="text-sm">{t('healthcare.no_prescriptions_written', 'No prescriptions written yet')}</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {doctorPrescriptions.map(p => (
                    <Card key={p.id} className="hover:shadow-sm transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <p className="font-medium text-sm">{p.patientName}</p>
                            <p className="text-xs text-gray-500">{p.diagnosis}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${p.status === 'active' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                              {p.status}
                            </Badge>
                            <Button variant="ghost" size="sm" className="h-7 text-xs">
                              <Download className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        {p.medicines.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {p.medicines.map((m, i) => (
                              <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">{m.name} {m.dosage}</Badge>
                            ))}
                          </div>
                        )}
                        <div className="text-xs text-gray-400 flex items-center gap-2">
                          <Calendar className="h-3 w-3" /> {new Date(p.createdAt).toLocaleDateString()}
                          {p.followUpDate && <span className="ml-2">Follow-up: {p.followUpDate}</span>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Earnings Tab */}
          <TabsContent value="earnings" className="mt-4">
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard title="Total Earned" value={`BDT ${totalEarnings.toLocaleString()}`} subtitle="All time" icon={Wallet} color="bg-teal-100 text-teal-600" />
                <StatCard title="This Month" value={`BDT ${thisMonthEarnings.toLocaleString()}`} subtitle="Current month" icon={TrendingUp} color="bg-cyan-100 text-cyan-600" />
                <StatCard title="Consultations" value={completedConsultations.length} subtitle="Completed" icon={Stethoscope} color="bg-purple-100 text-purple-600" />
                <StatCard title="Average Fee" value={`BDT ${avgFee}`} subtitle="Per consultation" icon={DollarSign} color="bg-amber-100 text-amber-600" />
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-teal-600" /> Earnings Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-teal-100 rounded-lg"><Wallet className="h-4 w-4 text-teal-600" /></div>
                        <div>
                          <p className="text-sm font-medium text-teal-900">{t('healthcare.total_earnings', 'Total Earnings')}</p>
                          <p className="text-xs text-teal-600">From {completedConsultations.length} completed consultations</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-teal-700">BDT {totalEarnings.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-cyan-100 rounded-lg"><TrendingUp className="h-4 w-4 text-cyan-600" /></div>
                        <div>
                          <p className="text-sm font-medium text-cyan-900">{t('healthcare.this_month', 'This Month')}</p>
                          <p className="text-xs text-cyan-600">{t('healthcare.earnings_current_month', 'Earnings in current month')}</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-cyan-700">BDT {thisMonthEarnings.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-100 rounded-lg"><DollarSign className="h-4 w-4 text-amber-600" /></div>
                        <div>
                          <p className="text-sm font-medium text-amber-900">{t('healthcare.avg_fee', 'Average Fee')}</p>
                          <p className="text-xs text-amber-600">{t('healthcare.per_consultation_short', 'Per consultation')}</p>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-amber-700">BDT {avgFee}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // ============ PATIENT / CANDIDATE VIEW ============
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-teal-100 rounded-xl">
          <Heart className="h-6 w-6 text-teal-600" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">{t('healthcare.title', 'Healthcare Portal')}</h2>
          <p className="text-sm text-gray-500">{t('healthcare.portal_subtitle', 'Consultations, prescriptions, and health services')}</p>
        </div>
      </div>

      {!profile ? (
        <CreateProfilePrompt />
      ) : (
        <>
          {/* Profile Summary Card */}
          <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-100 rounded-lg"><Heart className="h-5 w-5 text-teal-600" /></div>
                  <div>
                    <p className="font-medium text-sm text-teal-900">{profile.fullName}</p>
                    <div className="flex items-center gap-2 text-xs text-teal-600">
                      <span>{profile.bloodGroup}</span>
                      <span>|</span>
                      <span>{translateText(profile.gender, t)}</span>
                      <span>|</span>
                      <span>{t('healthcare.dob_label', 'DOB')}: {new Date(profile.dateOfBirth).toLocaleDateString()}</span>
                    </div>
                    {profile.allergyInfo !== 'None' && (
                      <p className="text-xs text-red-600 mt-0.5 flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" /> {t('healthcare.allergies_label', 'Allergies')}: {profile.allergyInfo}
                      </p>
                    )}
                  </div>
                </div>
                <Button variant="ghost" size="sm" className="text-teal-600"><Settings className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid grid-cols-6 w-full">
              <TabsTrigger value="overview" className="text-xs gap-1"><LayoutDashboard className="h-3.5 w-3.5" /> {t('healthcare.tab_overview', 'Overview')}</TabsTrigger>
              <TabsTrigger value="find-doctor" className="text-xs gap-1"><Search className="h-3.5 w-3.5" /> {t('healthcare.tab_find', 'Find')}</TabsTrigger>
              <TabsTrigger value="consultations" className="text-xs gap-1"><Video className="h-3.5 w-3.5" /> {t('healthcare.tab_consults', 'Consults')}</TabsTrigger>
              <TabsTrigger value="prescriptions" className="text-xs gap-1"><FileText className="h-3.5 w-3.5" /> {t('healthcare.tab_rx', 'Rx')}</TabsTrigger>
              <TabsTrigger value="medicines" className="text-xs gap-1"><Pill className="h-3.5 w-3.5" /> {t('healthcare.tab_orders', 'Orders')}</TabsTrigger>
              <TabsTrigger value="diagnostics" className="text-xs gap-1"><FlaskConical className="h-3.5 w-3.5" /> {t('healthcare.tab_labs', 'Labs')}</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4"><PatientOverview patientId={patientId} /></TabsContent>
            <TabsContent value="find-doctor" className="mt-4"><FindDoctorTab patientId={patientId} /></TabsContent>
            <TabsContent value="consultations" className="mt-4"><MyConsultationsTab patientId={patientId} /></TabsContent>
            <TabsContent value="prescriptions" className="mt-4"><PrescriptionsTab patientId={patientId} /></TabsContent>
            <TabsContent value="medicines" className="mt-4"><MedicineOrdersTab patientId={patientId} /></TabsContent>
            <TabsContent value="diagnostics" className="mt-4"><DiagnosticTestsTab patientId={patientId} /></TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
