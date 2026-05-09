'use client';

import { useState } from 'react';
import { useAppStore, ROLE_LABELS } from '@/lib/store';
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
      setError('User not found. Try one of the demo accounts.');
    }
  };

  const handleRegister = () => {
    setError('');
    if (!regName || !regEmail || !regPassport) {
      setError('Please fill in all required fields.');
      return;
    }
    if (users.find(u => u.passportNo === regPassport)) {
      setError('A user with this passport number already exists.');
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
    { email: 'rahim@example.com', role: 'candidate', label: 'Job Seeker (Rahim)' },
    { email: 'global.recruit@example.com', role: 'recruiter', label: 'Recruiter (Global)' },
    { email: 'techtrain@example.com', role: 'training_agency', label: 'Training (TechSkill)' },
    { email: 'visapro@example.com', role: 'visa_agency', label: 'Visa (VisaPro)' },
    { email: 'flyaway@example.com', role: 'ticketing_agency', label: 'Ticketing (FlyAway)' },
    { email: 'dr.aminul@health.bd', role: 'doctor', label: 'Doctor (Aminul)' },
    { email: 'admin@migrantplatform.gov', role: 'admin', label: 'Admin' },
  ];

  return (
    <Dialog open={showAuthDialog} onOpenChange={setShowAuthDialog}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-center">
            {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {authMode === 'login' ? 'Sign in to your account' : 'Join the Migrant Workforce Platform'}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={authMode} onValueChange={(v) => setAuthMode(v as 'login' | 'register')} className="mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login"><LogIn className="h-4 w-4 mr-1" /> Login</TabsTrigger>
            <TabsTrigger value="register"><UserPlus className="h-4 w-4 mr-1" /> Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 mt-4">
            {/* Quick Demo Login */}
            <div className="bg-emerald-50 rounded-lg p-3">
              <p className="text-xs font-medium text-emerald-800 mb-2">Quick Demo Login:</p>
              <div className="grid grid-cols-2 gap-2">
                {quickLoginAccounts.map((acc) => (
                  <Button key={acc.email} variant="outline" size="sm" className="text-xs h-8 justify-start"
                    onClick={() => { setLoginEmail(acc.email); }}>
                    {acc.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="login-email" placeholder="Enter your email" value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)} className="pl-10" />
                </div>
              </div>
              <div>
                <Label htmlFor="login-pass">Password</Label>
                <div className="relative mt-1">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="login-pass" type="password" placeholder="Any password works for demo" value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)} className="pl-10" />
                </div>
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleLogin}>
              <LogIn className="h-4 w-4 mr-2" /> Sign In
            </Button>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <Label htmlFor="reg-role">I am a</Label>
                <Select value={regRole} onValueChange={(v) => setRegRole(v as UserRole)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="candidate">Job Seeker (Migrant)</SelectItem>
                    <SelectItem value="recruiter">Recruitment Agency</SelectItem>
                    <SelectItem value="training_agency">Training Agency</SelectItem>
                    <SelectItem value="visa_agency">Visa Processing Agency</SelectItem>
                    <SelectItem value="ticketing_agency">Ticketing Agency</SelectItem>
                    <SelectItem value="doctor">Doctor (Healthcare)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="reg-name">Full Name / Agency Name</Label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="reg-name" placeholder="Enter your full name" value={regName}
                    onChange={(e) => setRegName(e.target.value)} className="pl-10" />
                </div>
              </div>

              <div>
                <Label htmlFor="reg-email">Email</Label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input id="reg-email" type="email" placeholder="Enter your email" value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)} className="pl-10" />
                </div>
              </div>

              {regRole === 'candidate' && (
                <>
                  <div>
                    <Label htmlFor="reg-passport">Passport Number</Label>
                    <div className="relative mt-1">
                      <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="reg-passport" placeholder="Enter passport number" value={regPassport}
                        onChange={(e) => setRegPassport(e.target.value)} className="pl-10" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="reg-phone">Phone Number</Label>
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
                  <Label htmlFor="reg-agency">Agency Name</Label>
                  <Input id="reg-agency" placeholder="Enter agency name" value={regAgency}
                    onChange={(e) => setRegAgency(e.target.value)} className="mt-1" />
                </div>
              )}
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleRegister}>
              <UserPlus className="h-4 w-4 mr-2" /> Create Account
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
