'use client';

import { useState } from 'react';
import { useAppStore, JOB_CATEGORIES, COUNTRIES, countryFlagsMap } from '@/lib/store';
import { AGE_RANGES } from '@/lib/types';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, MapPin, Briefcase, Users, ChevronRight, Globe, ArrowRight, TrendingUp, Shield, Zap, GraduationCap, Award, Clock, Building2, Star, Calendar, X, IdCard, Send, Sparkles, ArrowRightLeft, Wallet, Heart, Stethoscope, Video, Pill, FlaskConical, Phone, CreditCard, Plane, DollarSign } from 'lucide-react';
import type { Job } from '@/lib/types';

export default function LandingPage() {
  const { getFilteredJobs, setCurrentView, setSelectedJobId, setShowAuthDialog, setAuthMode,
          searchQuery, setSearchQuery, filterCategory, setFilterCategory, filterCountry, setFilterCountry,
          filterAgeRange, setFilterAgeRange, currentUser,
          trainingCourses, setSelectedTrainingId } = useAppStore();

  const filteredJobs = getFilteredJobs();

  const handleJobClick = (jobId: string) => {
    setSelectedJobId(jobId);
    setCurrentView('job-detail');
  };

  const handleApply = (jobId: string) => {
    if (!currentUser) {
      setShowAuthDialog(true);
      setAuthMode('register');
    } else {
      setSelectedJobId(jobId);
      setCurrentView('job-detail');
    }
  };

  const stats = [
    { label: 'Active Jobs', value: '2,450+', icon: Briefcase },
    { label: 'Countries', value: '15+', icon: Globe },
    { label: 'Placed Workers', value: '12,800+', icon: Users },
    { label: 'Success Rate', value: '94%', icon: TrendingUp },
  ];

  const features = [
    { icon: Search, title: 'Smart Job Discovery', desc: 'Find jobs by category, country, and skills with intelligent matching' },
    { icon: Shield, title: 'Verified Process', desc: 'End-to-end tracking with training validation and certification' },
    { icon: Zap, title: 'Fast Processing', desc: 'Streamlined workflow from application to deployment' },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-yellow-300 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-emerald-500/30 text-emerald-100 border-emerald-400/30 hover:bg-emerald-500/40">
              Trusted by 12,800+ Workers
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Your Gateway to<br />
              <span className="text-yellow-300">Global Opportunities</span>
            </h1>
            <p className="text-lg md:text-xl text-emerald-100 max-w-3xl mx-auto mb-8">
              Connect with verified overseas employers, get skill-validated training, and manage your entire migration journey — all in one platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold text-lg px-8 h-12 shadow-lg"
                onClick={() => { document.getElementById('jobs-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
                Browse Jobs <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" className="bg-white text-emerald-700 hover:bg-gray-100 font-semibold text-lg px-8 h-12 shadow-lg border-2 border-white"
                onClick={() => { setShowAuthDialog(true); setAuthMode('register'); }}>
                Register Now
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            {stats.map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-yellow-300" />
                <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-emerald-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <Card key={i} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                    <f.icon className="h-6 w-6 text-emerald-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-gray-600 text-sm">{f.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Training Section */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-purple-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-purple-100 text-purple-700">Get Certified, Get Hired</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Training & Skill Development</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">Professional training programs to prepare you for overseas employment. Get certified and boost your job prospects.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {trainingCourses.filter(c => c.featured && c.published).slice(0, 4).map(course => (
              <Card key={course.id} className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer group border-t-4 border-t-purple-400"
                onClick={() => { setSelectedTrainingId(course.id); setCurrentView('training-detail'); }}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="secondary" className="bg-purple-50 text-purple-700 text-xs">{course.category}</Badge>
                    {course.feesAmount === 0 && <Badge className="bg-emerald-100 text-emerald-700 text-xs">Free</Badge>}
                  </div>
                  <h4 className="font-semibold text-sm mb-2 group-hover:text-purple-700 transition-colors line-clamp-2">{course.title}</h4>
                  <div className="space-y-1 text-xs text-gray-500">
                    <div className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {course.agencyName}</div>
                    <div className="flex items-center gap-1"><Clock className="h-3 w-3" /> {course.duration}</div>
                    <div className="flex items-center gap-1"><Award className="h-3 w-3 text-emerald-500" /> {course.certification ? 'Certified' : 'No Certificate'}</div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className={`text-sm font-semibold ${course.feesAmount === 0 ? 'text-emerald-600' : 'text-gray-800'}`}>{course.fees}</span>
                    <Button size="sm" variant="ghost" className="text-purple-600 h-7 text-xs">Enroll →</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white font-semibold px-8 h-12"
              onClick={() => setCurrentView('training-listing')}>
              <GraduationCap className="h-5 w-5 mr-2" /> View All Training Programs
            </Button>
          </div>
        </div>
      </section>

      {/* Jobs Section */}
      <section id="jobs-section" className="py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Find Your Next Opportunity</h2>
            <p className="text-gray-600 text-lg">Browse verified overseas jobs across multiple countries and categories</p>
          </div>

          {/* Search & Filters */}
          <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 mb-8 border">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search jobs by title, description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="h-11">
                  <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {JOB_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterCountry} onValueChange={setFilterCountry}>
                <SelectTrigger className="h-11">
                  <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                  <SelectValue placeholder="All Countries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {COUNTRIES.map((c) => (
                    <SelectItem key={c} value={c}>{countryFlagsMap[c] || ''} {c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mt-4">
              <AgeRangeFilter value={filterAgeRange} onChange={setFilterAgeRange} />
            </div>
            {(filterCategory || filterCountry || searchQuery || filterAgeRange) && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-sm text-gray-500">Filters:</span>
                {filterCategory && filterCategory !== 'all' && (
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => setFilterCategory('')}>
                    {filterCategory} ×
                  </Badge>
                )}
                {filterCountry && filterCountry !== 'all' && (
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => setFilterCountry('')}>
                    {filterCountry} ×
                  </Badge>
                )}
                {filterAgeRange && filterAgeRange !== 'all' && (
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => setFilterAgeRange('')}>
                    Age: {filterAgeRange} ×
                  </Badge>
                )}
                <Button variant="ghost" size="sm" className="text-gray-500"
                  onClick={() => { setSearchQuery(''); setFilterCategory(''); setFilterCountry(''); setFilterAgeRange(''); }}>
                  Clear All
                </Button>
              </div>
            )}
          </div>

          {/* Job Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} onApply={handleApply} onClick={handleJobClick} />
            ))}
          </div>

          {filteredJobs.length === 0 && (
            <div className="text-center py-16">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600">No jobs found</h3>
              <p className="text-gray-400">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </section>

      {/* Remittance Section */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge className="mb-3 bg-blue-100 text-blue-700">AI-Optimized Remittance</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Remittance Center</h2>
              <p className="text-gray-600 text-lg mb-6">Send money home with the best exchange rates. Our AI automatically compares bank rates and selects the optimal channel for maximum savings. Plus, get 2.5% government incentive on inbound transfers.</p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center"><Sparkles className="h-4 w-4 text-blue-600" /></div>
                  <span className="text-gray-700">AI Auto-Selects Best Bank Rate</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><Wallet className="h-4 w-4 text-emerald-600" /></div>
                  <span className="text-gray-700">2.5% Bangladesh Govt Incentive on Inbound</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center"><Globe className="h-4 w-4 text-purple-600" /></div>
                  <span className="text-gray-700">International Transfer to Any Country</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center"><ArrowRightLeft className="h-4 w-4 text-amber-600" /></div>
                  <span className="text-gray-700">Sender Account & Beneficiary Selection</span>
                </div>
              </div>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 h-12" onClick={() => setCurrentView('remittance-dashboard')}>
                <Send className="h-5 w-5 mr-2" /> Go to Remittance Center
              </Button>
            </div>
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2"><Send className="h-6 w-6" /><div><p className="font-bold text-sm">MigrantJobs</p><p className="text-[10px] text-blue-200">Remittance Preview</p></div></div>
                      <Badge className="bg-white/20 text-white text-[10px]">AI-OPTIMIZED</Badge>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between text-sm"><span className="text-blue-200">Send:</span><span className="font-bold">1,500 SAR</span></div>
                      <div className="flex justify-between text-sm"><span className="text-blue-200">Rate (AI Best):</span><span className="font-medium">1 SAR = 31.55 BDT</span></div>
                      <div className="flex justify-between text-sm"><span className="text-blue-200">BDT Amount:</span><span className="font-bold">47,325 BDT</span></div>
                      <div className="flex justify-between text-sm items-center"><span className="text-blue-200 flex items-center gap-1"><Sparkles className="h-3 w-3 text-yellow-300" />2.5% Incentive:</span><span className="font-bold text-yellow-300">+1,183 BDT</span></div>
                      <div className="border-t border-white/20 pt-2 flex justify-between"><span className="font-medium">Total Credited:</span><span className="text-lg font-bold text-yellow-300">48,508 BDT</span></div>
                    </div>
                    <div className="mt-3 text-[10px] text-blue-200 text-center">via Islami Bank Bangladesh (AI Recommended)</div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BMET Registration Section */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-emerald-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge className="mb-3 bg-emerald-100 text-emerald-700">Official Government Registration</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">BMET Registration & Smart Card</h2>
              <p className="text-gray-600 text-lg mb-6">Apply for your official BMET (Bureau of Manpower, Employment & Training) registration. Get a digital Smart Card with QR code verification — mandatory for overseas employment from Bangladesh.</p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><IdCard className="h-4 w-4 text-emerald-600" /></div>
                  <span className="text-gray-700">Digital BMET Smart Card with QR Code</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><Shield className="h-4 w-4 text-emerald-600" /></div>
                  <span className="text-gray-700">Admin Verified & Approved Registration</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center"><Zap className="h-4 w-4 text-emerald-600" /></div>
                  <span className="text-gray-700">Online Payment via bKash, Nagad, Rocket, Bank</span>
                </div>
              </div>
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700 font-semibold px-8 h-12" onClick={() => setCurrentView('bmet-registration')}>
                <IdCard className="h-5 w-5 mr-2" /> Apply for BMET Registration
              </Button>
            </div>
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                <div className="bg-gradient-to-br from-emerald-700 to-teal-800 rounded-2xl p-5 text-white shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Shield className="h-6 w-6" />
                      <div>
                        <p className="font-bold text-sm">BMET</p>
                        <p className="text-[10px] text-emerald-200">Smart Card Preview</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-white/20 px-2 py-1 rounded">SMART CARD</span>
                  </div>
                  <div className="bg-white/10 rounded-xl p-4 mb-3">
                    <div className="flex gap-3">
                      <div className="w-14 h-16 bg-white/20 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-white/60" />
                      </div>
                      <div>
                        <p className="text-xs text-emerald-200">Full Name</p>
                        <p className="font-bold">Rahim Uddin</p>
                        <p className="text-xs text-emerald-200 mt-1">Registration ID</p>
                        <p className="text-sm font-semibold text-yellow-300">BMET-2025-001234</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] text-emerald-200">Passport</p>
                      <p className="text-xs font-mono">AB1234567</p>
                      <p className="text-[10px] text-emerald-200 mt-1">Occupation</p>
                      <p className="text-xs">Welding</p>
                    </div>
                    <div className="text-center">
                      <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center">
                        <div className="grid grid-cols-5 gap-px p-1">
                          {[1,0,1,0,1,0,1,1,0,1,0,1,0,0,1,1,0,1,0,1,1,0,0,1,0].map((v, i) => (
                            <div key={i} className={`w-1.5 h-1.5 rounded-sm ${v ? 'bg-gray-800' : 'bg-white'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-[8px] text-emerald-200 mt-1">Scan to Verify</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Probashi Card Section */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <Badge className="mb-3 bg-green-100 text-green-700">Government Expatriate Identity</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Probashi Card / প্রবাসী কার্ড</h2>
              <p className="text-gray-600 text-lg mb-6">Apply for the official Probashi Card — a government-recognized smart identity card for Bangladeshi expatriates. Enjoy fast-track immigration, priority government services, remittance-based benefits, and digital QR code verification.</p>
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center"><CreditCard className="h-4 w-4 text-green-600" /></div>
                  <span className="text-gray-700">Smart Digital Card with QR Verification</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center"><Plane className="h-4 w-4 text-green-600" /></div>
                  <span className="text-gray-700">Fast-track Immigration at Airports</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center"><DollarSign className="h-4 w-4 text-green-600" /></div>
                  <span className="text-gray-700">Remittance-based Tier Benefits (Standard/Silver/Gold/Platinum)</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center"><Shield className="h-4 w-4 text-green-600" /></div>
                  <span className="text-gray-700">Security, Welfare & Investment Facilities</span>
                </div>
              </div>
              <div className="flex gap-3 flex-wrap">
                <Button size="lg" className="bg-green-600 hover:bg-green-700 font-semibold px-8 h-12" onClick={() => setCurrentView('probashi-card')}>
                  <CreditCard className="h-5 w-5 mr-2" /> Apply for Probashi Card
                </Button>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="w-full max-w-sm">
                <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-2xl p-5 text-white shadow-xl">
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
                        <p className="font-bold text-sm">Rahim Uddin</p>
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
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare & Telemedicine Section */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-teal-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-teal-100 text-teal-700 border-teal-200">Digital Healthcare for Migrants</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Healthcare & Telemedicine</h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">Access quality healthcare from anywhere. Consult verified doctors online, get e-prescriptions, order medicines, and book diagnostic tests — all from your phone.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="border-teal-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-teal-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Video className="h-7 w-7 text-teal-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Video Consultation</h3>
                <p className="text-sm text-gray-500">Connect with BMDC-verified doctors via video, audio, or chat from anywhere in the world</p>
              </CardContent>
            </Card>
            <Card className="border-teal-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Stethoscope className="h-7 w-7 text-cyan-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">E-Prescription</h3>
                <p className="text-sm text-gray-500">Get digital prescriptions with diagnosis, medicine details, dosage instructions, and follow-up schedules</p>
              </CardContent>
            </Card>
            <Card className="border-teal-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Pill className="h-7 w-7 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Medicine Delivery</h3>
                <p className="text-sm text-gray-500">Order medicines from your prescription and get them delivered to your doorstep with real-time tracking</p>
              </CardContent>
            </Card>
            <Card className="border-teal-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FlaskConical className="h-7 w-7 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Diagnostic Tests</h3>
                <p className="text-sm text-gray-500">Book lab tests with home sample collection and receive digital reports — blood tests, diabetes profile, and more</p>
              </CardContent>
            </Card>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Heart className="h-5 w-5 text-teal-600" /> Patient Portal</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2"><Shield className="h-4 w-4 text-teal-500" /> Create health profile with medical history</li>
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-teal-500" /> Add family members and manage their records</li>
                  <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-teal-500" /> Search doctors by specialty, gender, and availability</li>
                  <li className="flex items-center gap-2"><Clock className="h-4 w-4 text-teal-500" /> Instant or scheduled consultation booking</li>
                  <li className="flex items-center gap-2"><Wallet className="h-4 w-4 text-teal-500" /> Pay via bKash, Nagad, Rocket, Card</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-r from-cyan-50 to-teal-50 border-teal-200">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><Shield className="h-5 w-5 text-teal-600" /> Doctor & Admin Portal</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2"><Award className="h-4 w-4 text-teal-500" /> BMDC verification for all registered doctors</li>
                  <li className="flex items-center gap-2"><Building2 className="h-4 w-4 text-teal-500" /> Doctor approval workflow by platform admin</li>
                  <li className="flex items-center gap-2"><Zap className="h-4 w-4 text-teal-500" /> Real-time consultation monitoring</li>
                  <li className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-teal-500" /> Prescription audit and analytics</li>
                  <li className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-teal-500" /> Revenue analytics and specialty insights</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <div className="text-center mt-8">
            <Button size="lg" className="bg-teal-600 hover:bg-teal-700 font-semibold px-8 h-12" onClick={() => setCurrentView('healthcare-dashboard')}>
              <Heart className="h-5 w-5 mr-2" /> Access Healthcare Services
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-emerald-700 to-teal-800 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-emerald-100 text-lg mb-8">Register today and get matched with verified overseas employers. Your dream job is just a few clicks away.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-bold px-8 h-12 shadow-lg"
              onClick={() => { setShowAuthDialog(true); setAuthMode('register'); }}>
              Register as Job Seeker
            </Button>
            <Button size="lg" className="bg-white text-emerald-700 hover:bg-gray-100 font-bold px-8 h-12 shadow-lg border-2 border-white"
              onClick={() => { setShowAuthDialog(true); setAuthMode('login'); }}>
              Agency Login
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm">Migrant Workforce Management Platform — Empowering Global Employment</p>
        </div>
      </footer>
    </div>
  );
}

function AgeRangeFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [sliderValue, setSliderValue] = useState<[number, number]>([18, 65]);

  const handleSliderChange = (vals: number[]) => {
    const [min, max] = vals as [number, number];
    setSliderValue([min, max]);
    // Match to nearest age range
    if (min <= 18 && max >= 25 && max < 26) onChange('18-25');
    else if (min >= 26 && min <= 35 && max >= 35 && max < 36) onChange('26-35');
    else if (min >= 36 && min <= 45 && max >= 45 && max < 46) onChange('36-45');
    else if (min >= 45) onChange('45+');
    else onChange('all');
  };

  const selectRange = (label: string) => {
    if (value === label) {
      onChange('');
      setSliderValue([18, 65]);
    } else {
      onChange(label);
      const range = AGE_RANGES.find(ar => ar.label === label);
      if (range) setSliderValue([range.min, range.max]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-gray-400" />
        <span className="text-sm text-gray-500">Age Range:</span>
        <div className="flex gap-1 flex-wrap">
          {AGE_RANGES.map(ar => (
            <button
              key={ar.label}
              onClick={() => selectRange(ar.label)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                value === ar.label
                  ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {ar.label}
            </button>
          ))}
          {value && (
            <button
              onClick={() => { onChange(''); setSliderValue([18, 65]); }}
              className="px-2 py-1 rounded-full text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
      <Slider
        min={18}
        max={65}
        step={1}
        value={sliderValue}
        onValueChange={handleSliderChange}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-gray-400">
        <span>{sliderValue[0]}</span>
        <span>{sliderValue[1]}</span>
      </div>
    </div>
  );
}

function JobCard({ job, onApply, onClick }: { job: Job; onApply: (id: string) => void; onClick: (id: string) => void }) {
  const flag = countryFlagsMap[job.country] || '';
  const filledPercent = Math.round((job.filledCount / job.requiredCount) * 100);

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-emerald-500 cursor-pointer group" onClick={() => onClick(job.id)}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 text-xs">{job.category}</Badge>
              <span className="text-xs text-gray-500" suppressHydrationWarning>{new Date(job.createdAt).toLocaleDateString()}</span>
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-emerald-700 transition-colors line-clamp-1">{job.title}</h3>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4 text-emerald-500" />
            <span>{flag} {job.country}</span>
          </div>
          {job.salary && (
            <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
              <span className="text-emerald-600">💰</span> {job.salary}
            </div>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4 text-gray-400" />
            <span>{job.filledCount}/{job.requiredCount} filled</span>
          </div>
          {(job.ageMin || job.ageMax) && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span>Age: {job.ageMin || '18'}-{job.ageMax || '65'}</span>
            </div>
          )}
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${filledPercent}%` }}></div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" size="sm"
          onClick={(e) => { e.stopPropagation(); onApply(job.id); }}>
          View & Apply <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
