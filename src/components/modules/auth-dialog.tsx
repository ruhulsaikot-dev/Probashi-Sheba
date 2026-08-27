'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { UserRole } from '@/lib/types';
import { LogIn, UserPlus, Mail, Lock, User, CreditCard, Phone } from 'lucide-react';

export default function AuthDialog() {
  const { showAuthDialog, setShowAuthDialog, authMode, setAuthMode, users, setCurrentUser, setCurrentView, addUser } = useAppStore();
  const { t } = useI18n();
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassport, setRegPassport] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('candidate');
  const [regAgency, setRegAgency] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    const user = users.find(u => u.email === loginEmail);
    if (user) {
      setCurrentUser(user);
      setShowAuthDialog(false);
      const viewMap: Record<UserRole, string> = {
        candidate: 'candidate-dashboard',
        recruiter: 'recruiter-dashboard',
        training_agency: 'training-dashboard',
        visa_agency: 'visa-dashboard',
        ticketing_agency: 'ticketing-dashboard',
        doctor: 'healthcare-dashboard',
        admin: 'admin-dashboard'
      };
      setCurrentView(viewMap[user.role] as any);
    } else {
      setError(t('auth.user_not_found', 'User not found. Try one of the demo accounts.'));
    }
  };

  const handleRegister = () => {
    setError('');
    if (!regName || !regEmail || !regPassport) {
      setError(t('auth.fill_required', 'Please fill in all required fields.'));
      return;
    }
    if (users.find(u => u.passportNo === regPassport)) {
      setError(t('auth.passport_exists', 'A user with this passport number already exists.'));
      return;
    }
    const newUser = {
      id: 'u' + Date.now(),
      email: regEmail,
      name: regName,
      role: regRole,
      passportNo: regRole === 'candidate' ? regPassport : undefined,
      phone: regPhone || undefined,
      agency: regRole !== 'candidate' && regRole !== 'admin' ? regAgency : undefined,
      createdAt: new Date().toISOString(),
    };
    addUser(newUser);
    setCurrentUser(newUser);
    setShowAuthDialog(false);
    const viewMap: Record<UserRole, string> = {
      candidate: 'candidate-dashboard',
      recruiter: 'recruiter-dashboard',
      training_agency: 'training-dashboard',
      visa_agency: 'visa-dashboard',
      ticketing_agency: 'ticketing-dashboard',
      doctor: 'healthcare-dashboard',
      admin: 'admin-dashboard'
    };
    setCurrentView(viewMap[regRole] as any);
  };

  const quickLoginAccounts = [
    { email: 'rahim@example.com', role: 'candidate', label: 'auth.demo_candidate' },
    { email: 'global.recruit@example.com', role: 'recruiter', label: 'auth.demo_recruiter' },
    { email: 'techtrain@example.com', role: 'training_agency', label: 'auth.demo_training' },
    { email: 'visapro@example.com', role: 'visa_agency', label: 'auth.demo_visa' },
    { email: 'flyaway@example.com', role: 'ticketing_agency', label: 'auth.demo_ticketing' },
    { email: 'dr.aminul@health.bd', role: 'doctor', label: 'auth.demo_doctor' },
    { email: 'admin@migrantplatform.gov', role: 'admin', label: 'auth.demo_admin' },
  ];

  return (
    <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center">
            {authMode === 'login' ? t('auth.welcome_back', 'Welcome Back') : t('auth.create_account', 'Create Account')}
          </DialogTitle>
          <DialogDescription className="text-center">
            {authMode === 'login' ? t('auth.sign_in_subtitle', 'Sign in to your account') : t('auth.join_platform', 'Join the Migrant Workforce Platform')}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'login' | 'register')} className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login"><LogIn className="h-4 w-4 mr-1" /> {t('auth.login_title')}</TabsTrigger>
            <TabsTrigger value="register"><UserPlus className="h-4 w-4 mr-1" /> {t('auth.register_title')}</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 mt-4">
            {/* Quick Demo Login */}
            <div className="bg-emerald-50 rounded-lg p-3">
              <p className="text-xs font-medium text-emerald-800 mb-2">{t('auth.demo_accounts')}:</p>
              <div className="grid grid-cols-2 gap-2">
                {quickLoginAccounts.map((acc) => (
                  <Button key={acc.email} variant="outline" size="sm" className="text-xs h-8 justify-start"
                    onClick={() => { setLoginEmail(acc.email); }}>
                    {t(acc.label)}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="login-email">{t('auth.email')}</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="login-email" placeholder={t('auth.enter_email', 'Enter your email')} value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)} className="pl-10" />
                </div>
              </div>
              <div>
                <Label htmlFor="login-pass">{t('auth.password')}</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="login-pass" type="password" placeholder={t('auth.enter_password', 'Any password works for demo')} value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)} className="pl-10" />
                </div>
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleLogin}>
              <LogIn className="h-4 w-4 mr-2" /> {t('auth.login_button')}
            </Button>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label htmlFor="reg-role">{t('auth.i_am_a', 'I am a')}</Label>
                <Select value={regRole} onValueChange={(v) => setRegRole(v as UserRole)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="candidate">{t('auth.job_seeker_migrant', 'Job Seeker (Migrant)')}</SelectItem>
                    <SelectItem value="recruiter">{t('auth.demo_recruiter')}</SelectItem>
                    <SelectItem value="training_agency">{t('auth.demo_training')}</SelectItem>
                    <SelectItem value="visa_agency">{t('auth.visa_processing_agency', 'Visa Processing Agency')}</SelectItem>
                    <SelectItem value="ticketing_agency">{t('auth.demo_ticketing')}</SelectItem>
                    <SelectItem value="doctor">{t('auth.doctor_healthcare', 'Doctor (Healthcare)')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="reg-name">{t('auth.full_name_agency', 'Full Name / Agency Name')}</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="reg-name" placeholder={t('auth.enter_full_name', 'Enter your full name')} value={regName}
                    onChange={(e) => setRegName(e.target.value)} className="pl-10" />
                </div>
              </div>

              <div>
                <Label htmlFor="reg-email">{t('auth.email')}</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="reg-email" type="email" placeholder={t('auth.enter_email', 'Enter your email')} value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)} className="pl-10" />
                </div>
              </div>

              {regRole === 'candidate' && (
                <>
                  <div>
                    <Label htmlFor="reg-passport">{t('auth.passport_number', 'Passport Number')}</Label>
                    <div className="relative mt-1">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="reg-passport" placeholder={t('auth.enter_passport', 'Enter passport number')} value={regPassport}
                        onChange={(e) => setRegPassport(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="reg-phone">{t('auth.phone_number', 'Phone Number')}</Label>
                    <div className="relative mt-1">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="reg-phone" placeholder="+880..." value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                </>
              )}

              {regRole !== 'candidate' && regRole !== 'admin' && (
                <div>
                  <Label htmlFor="reg-agency">{t('auth.agency_name', 'Agency Name')}</Label>
                  <Input id="reg-agency" placeholder={t('auth.enter_agency_name', 'Enter agency name')} value={regAgency}
                    onChange={(e) => setRegAgency(e.target.value)} className="mt-1" />
                </div>
              )}
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleRegister}>
              <UserPlus className="h-4 w-4 mr-2" /> {t('auth.create_account', 'Create Account')}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
