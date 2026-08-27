'use client';

import { useState } from 'react';
import { useAppStore, countryFlagsMap, COUNTRIES } from '@/lib/store';
import { JOB_ROLE_OPTIONS, SKILL_OPTIONS } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Globe, Search, UserPlus, Briefcase, Award, MapPin, FileText, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useI18n, translateText } from '@/lib/i18n';

export default function ReturneeRegistry() {
  const { t } = useI18n();
  const { returnees, users, addReturnee, currentUser } = useAppStore();
  const [showRegister, setShowRegister] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [filterCountry, setFilterCountry] = useState('');
  const [showPending, setShowPending] = useState(false);

  const filtered = returnees.filter(r => {
    if (!showPending && r.approvalStatus !== 'approved') return false;
    if (filterCountry && r.previousCountry !== filterCountry) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      return (r.fullName?.toLowerCase().includes(q) ||
        r.previousJobRole.toLowerCase().includes(q) ||
        r.previousCountry.toLowerCase().includes(q) ||
        r.skills?.some(s => s.toLowerCase().includes(q)));
    }
    return true;
  });

  const approvedCount = returnees.filter(r => r.approvalStatus === 'approved').length;
  const pendingCount = returnees.filter(r => r.approvalStatus === 'pending').length;

  const approvalBadge = (status: string) => {
    switch (status) {
      case 'approved': return <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-3 w-3 mr-1" />{t('returnee.approved', 'Approved')}</Badge>;
      case 'pending': return <Badge className="bg-yellow-100 text-yellow-700"><Clock className="h-3 w-3 mr-1" />{t('returnee.pending', 'Pending')}</Badge>;
      case 'rejected': return <Badge className="bg-red-100 text-red-700"><XCircle className="h-3 w-3 mr-1" />{t('returnee.rejected', 'Rejected')}</Badge>;
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl p-6 text-white flex-1">
          <h2 className="text-2xl font-bold mb-1">{t('returnee.title', 'Returnee Migrant Registry')}</h2>
          <p className="text-amber-100">{t('returnee.subtitle', 'Leverage experienced returnee workers for faster job matching.')}</p>
        </div>
        {currentUser?.role === 'candidate' && (
          <Button className="bg-amber-600 hover:bg-amber-700 h-12 px-6" onClick={() => setShowRegister(true)}>
            <UserPlus className="h-4 w-4 mr-2" /> {t('returnee.register', 'Register as Returnee')}
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm p-4 border">
        <div className="grid md:grid-cols-4 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder={t('returnee.search', 'Search by name, skills, job role...')} value={searchQ} onChange={e => setSearchQ(e.target.value)} className="pl-10" />
          </div>
          <Select value={filterCountry} onValueChange={setFilterCountry}>
            <SelectTrigger><MapPin className="h-4 w-4 mr-2 text-gray-400" /><SelectValue placeholder={t('returnee.filter_country', 'Filter by Country')} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('landing.all_countries', 'All Countries')}</SelectItem>
              {COUNTRIES.map(c => <SelectItem key={c} value={c}>{countryFlagsMap[c]} {translateText(c, t)}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button
            variant={showPending ? 'default' : 'outline'}
            className={showPending ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
            onClick={() => setShowPending(!showPending)}
          >
            <Clock className="h-4 w-4 mr-2" /> {showPending ? t('returnee.hide_pending', 'Hide Pending') : `${t('returnee.show_pending', 'Show Pending')} (${pendingCount})`}
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-amber-600">{returnees.length}</div>
            <div className="text-sm text-gray-500">{t('returnee.total_returnees', 'Total Returnees')}</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-emerald-600">{approvedCount}</div>
            <div className="text-sm text-gray-500">{t('returnee.approved', 'Approved')}</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{new Set(returnees.map(r => r.previousCountry)).size}</div>
            <div className="text-sm text-gray-500">{t('returnee.countries', 'Countries')}</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{Math.round(returnees.reduce((a, r) => a + r.experienceYears, 0) / Math.max(returnees.length, 1))}</div>
            <div className="text-sm text-gray-500">{t('returnee.avg_years_exp', 'Avg. Years Exp.')}</div>
          </CardContent>
        </Card>
      </div>

      {/* Returnee Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {filtered.map(r => (
          <Card key={r.id} className="border-l-4 border-l-amber-500 hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 font-bold shrink-0">
                    {r.fullName?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{r.fullName || t('returnee.unknown', 'Unknown')}</h4>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Briefcase className="h-3 w-3" /> {r.previousJobRole}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5">{t('returnee.passport', 'Passport')}: {r.passportNo} • {t('returnee.age', 'Age')}: {r.age}</div>
                  </div>
                </div>
                <div className="flex flex-col gap-1 items-end">
                  {approvalBadge(r.approvalStatus)}
                  {r.available && r.approvalStatus === 'approved' && (
                    <Badge className="bg-emerald-50 text-emerald-600 text-xs">{t('returnee.available', 'Available')}</Badge>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Globe className="h-3 w-3" /> {countryFlagsMap[r.previousCountry]} {translateText(r.previousCountry, t)}
                <span>•</span>
                <span>{r.experienceYears} {t('returnee.years_experience', 'years experience')}</span>
              </div>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{r.experienceDetails}</p>
              <div className="flex flex-wrap gap-1">
                {r.skills?.map(s => (
                  <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                ))}
              </div>
              {r.certificationFile && (
                <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                  <FileText className="h-3 w-3" /> {r.certificationFile}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Globe className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600">{t('returnee.no_results', 'No returnee migrants found')}</h3>
          <p className="text-gray-400">{t('returnee.try_adjusting', 'Try adjusting your search criteria')}</p>
        </div>
      )}

      {/* Register Dialog */}
      <RegisterReturneeDialog open={showRegister} onClose={() => setShowRegister(false)} />
    </div>
  );
}

function RegisterReturneeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { currentUser, addReturnee } = useAppStore();
  const [passportNo, setPassportNo] = useState('');
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [country, setCountry] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [years, setYears] = useState('');
  const [details, setDetails] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [certFile, setCertFile] = useState('');

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]);
  };

  const handleRegister = () => {
    if (!currentUser || !passportNo || !fullName || !age || !country || !jobRole || !years) return;
    addReturnee({
      id: 'r' + Date.now(),
      userId: currentUser.id,
      passportNo,
      fullName,
      age: parseInt(age),
      previousCountry: country,
      previousJobRole: jobRole,
      experienceYears: parseInt(years),
      experienceDetails: details,
      skills: selectedSkills,
      certificationFile: certFile || undefined,
      available: true,
      approvalStatus: 'pending',
      createdAt: new Date().toISOString(),
      user: currentUser,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('returnee.register_dialog_title', 'Register as Returnee Migrant')}</DialogTitle>
          <DialogDescription>{t('returnee.register_dialog_desc', 'Share your overseas work experience for better job matching. Your registration will be reviewed by an admin.')}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>{t('returnee.passport_number', 'Passport Number')} *</Label><Input value={passportNo} onChange={e => setPassportNo(e.target.value)} placeholder="AB1234567" className="mt-1" /></div>
            <div><Label>{t('returnee.name', 'Full Name')} *</Label><Input value={fullName} onChange={e => setFullName(e.target.value)} placeholder={t('returnee.enter_full_name', 'Enter your full name')} className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>{t('returnee.age', 'Age')} *</Label><Input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="30" className="mt-1" min={18} max={65} /></div>
            <div><Label>{t('returnee.previous_country', 'Previous Country of Employment')} *</Label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={t('returnee.select_country', 'Select country')} /></SelectTrigger>
                <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{countryFlagsMap[c]} {translateText(c, t)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>{t('returnee.job_role', 'Job Role')} *</Label>
              <Select value={jobRole} onValueChange={setJobRole}>
                <SelectTrigger className="mt-1"><SelectValue placeholder={t('returnee.select_job_role', 'Select job role')} /></SelectTrigger>
                <SelectContent>{JOB_ROLE_OPTIONS.map(r => <SelectItem key={r} value={r}>{translateText(r, t)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>{t('returnee.experience', 'Years of Experience')} *</Label><Input type="number" value={years} onChange={e => setYears(e.target.value)} placeholder="5" className="mt-1" /></div>
          </div>
          <div><Label>{t('returnee.experience_details', 'Experience Details')}</Label><Textarea value={details} onChange={e => setDetails(e.target.value)} placeholder={t('returnee.experience_placeholder', 'Describe your overseas work experience...')} className="mt-1" rows={3} /></div>
          <div>
            <Label>{t('returnee.skills', 'Skills')}</Label>
            <div className="mt-2 grid grid-cols-3 gap-2 max-h-40 overflow-y-auto border rounded-lg p-3">
              {SKILL_OPTIONS.map(skill => (
                <div key={skill} className="flex items-center gap-2">
                  <Checkbox id={`skill-${skill}`} checked={selectedSkills.includes(skill)} onCheckedChange={() => toggleSkill(skill)} />
                  <label htmlFor={`skill-${skill}`} className="text-xs cursor-pointer">{skill}</label>
                </div>
              ))}
            </div>
            {selectedSkills.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {selectedSkills.map(s => <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>)}
              </div>
            )}
          </div>
          <div><Label>{t('returnee.certification_optional', 'Certification (optional)')}</Label>
            <Input type="file" className="mt-1" onChange={e => {
              const file = e.target.files?.[0];
              if (file) setCertFile(file.name);
            }} accept=".pdf,.jpg,.png" />
            {certFile && <p className="text-xs text-gray-500 mt-1">{t('returnee.selected', 'Selected')}: {certFile}</p>}
          </div>
          <div className="bg-yellow-50 rounded-lg p-3 text-sm text-yellow-800">
            <strong>{t('returnee.note', 'Note')}:</strong> {t('returnee.note_text', 'Your registration will be submitted for admin approval. You will be notified once it is reviewed.')}
          </div>
          <Button className="w-full bg-amber-600 hover:bg-amber-700" onClick={handleRegister}>{t('returnee.submit_registration', 'Submit Registration')}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
