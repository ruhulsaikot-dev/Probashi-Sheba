'use client';

import { useState } from 'react';
import { useAppStore, countryFlagsMap, COUNTRIES } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Globe, Search, UserPlus, Briefcase, Award, MapPin } from 'lucide-react';

export default function ReturneeRegistry() {
  const { returnees, users, addReturnee, currentUser } = useAppStore();
  const [showRegister, setShowRegister] = useState(false);
  const [searchQ, setSearchQ] = useState('');
  const [filterCountry, setFilterCountry] = useState('');

  const filtered = returnees.filter(r => {
    if (filterCountry && r.previousCountry !== filterCountry) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      return (r.user?.name?.toLowerCase().includes(q) ||
        r.previousJobRole.toLowerCase().includes(q) ||
        r.previousCountry.toLowerCase().includes(q) ||
        r.skills?.some(s => s.toLowerCase().includes(q)));
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl p-6 text-white flex-1">
          <h2 className="text-2xl font-bold mb-1">Returnee Migrant Registry</h2>
          <p className="text-amber-100">Leverage experienced returnee workers for faster job matching.</p>
        </div>
        {currentUser?.role === 'candidate' && (
          <Button className="bg-amber-600 hover:bg-amber-700 h-12 px-6" onClick={() => setShowRegister(true)}>
            <UserPlus className="h-4 w-4 mr-2" /> Register as Returnee
          </Button>
        )}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm p-4 border">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder="Search by name, skills, job role..." value={searchQ} onChange={e => setSearchQ(e.target.value)} className="pl-10" />
          </div>
          <Select value={filterCountry} onValueChange={setFilterCountry}>
            <SelectTrigger><MapPin className="h-4 w-4 mr-2 text-gray-400" /><SelectValue placeholder="Filter by Country" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Countries</SelectItem>
              {COUNTRIES.map(c => <SelectItem key={c} value={c}>{countryFlagsMap[c]} {c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-amber-600">{returnees.length}</div>
            <div className="text-sm text-gray-500">Total Returnees</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-emerald-600">{returnees.filter(r => r.available).length}</div>
            <div className="text-sm text-gray-500">Available</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{new Set(returnees.map(r => r.previousCountry)).size}</div>
            <div className="text-sm text-gray-500">Countries</div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{Math.round(returnees.reduce((a, r) => a + r.experienceYears, 0) / Math.max(returnees.length, 1))}</div>
            <div className="text-sm text-gray-500">Avg. Years Exp.</div>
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
                    {r.user?.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{r.user?.name || 'Unknown'}</h4>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Briefcase className="h-3 w-3" /> {r.previousJobRole}
                    </div>
                  </div>
                </div>
                <Badge className={r.available ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                  {r.available ? 'Available' : 'Unavailable'}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <Globe className="h-3 w-3" /> {countryFlagsMap[r.previousCountry]} {r.previousCountry}
                <span>•</span>
                <span>{r.experienceYears} years experience</span>
              </div>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{r.experienceDetails}</p>
              <div className="flex flex-wrap gap-1">
                {r.skills?.map(s => (
                  <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Globe className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600">No returnee migrants found</h3>
          <p className="text-gray-400">Try adjusting your search criteria</p>
        </div>
      )}

      {/* Register Dialog */}
      <RegisterReturneeDialog open={showRegister} onClose={() => setShowRegister(false)} />
    </div>
  );
}

function RegisterReturneeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { currentUser, addReturnee } = useAppStore();
  const [country, setCountry] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [years, setYears] = useState('');
  const [details, setDetails] = useState('');
  const [skills, setSkills] = useState('');

  const handleRegister = () => {
    if (!currentUser || !country || !jobRole || !years) return;
    addReturnee({
      id: 'r' + Date.now(),
      userId: currentUser.id,
      previousCountry: country,
      previousJobRole: jobRole,
      experienceYears: parseInt(years),
      experienceDetails: details,
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
      available: true,
      createdAt: new Date().toISOString(),
      user: currentUser,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Register as Returnee Migrant</DialogTitle>
          <DialogDescription>Share your overseas work experience for better job matching.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div><Label>Previous Country *</Label>
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Select country" /></SelectTrigger>
              <SelectContent>{COUNTRIES.map(c => <SelectItem key={c} value={c}>{countryFlagsMap[c]} {c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Previous Job Role *</Label><Input value={jobRole} onChange={e => setJobRole(e.target.value)} placeholder="e.g. Chef, Welder" className="mt-1" /></div>
          <div><Label>Years of Experience *</Label><Input type="number" value={years} onChange={e => setYears(e.target.value)} placeholder="5" className="mt-1" /></div>
          <div><Label>Experience Details</Label><Textarea value={details} onChange={e => setDetails(e.target.value)} placeholder="Describe your overseas work experience..." className="mt-1" rows={3} /></div>
          <div><Label>Skills (comma-separated)</Label><Input value={skills} onChange={e => setSkills(e.target.value)} placeholder="Welding, Blueprint Reading, Safety" className="mt-1" /></div>
          <Button className="w-full bg-amber-600 hover:bg-amber-700" onClick={handleRegister}>Register</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
