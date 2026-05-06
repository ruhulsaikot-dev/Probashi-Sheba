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
import { Search, MapPin, Briefcase, Users, ChevronRight, Globe, ArrowRight, TrendingUp, Shield, Zap, GraduationCap, Award, Clock, Building2, Star, Calendar, X } from 'lucide-react';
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
              <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold text-lg px-8 h-12"
                onClick={() => { document.getElementById('jobs-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
                Browse Jobs <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold text-lg px-8 h-12"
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

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-emerald-700 to-teal-800 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-emerald-100 text-lg mb-8">Register today and get matched with verified overseas employers. Your dream job is just a few clicks away.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold px-8 h-12"
              onClick={() => { setShowAuthDialog(true); setAuthMode('register'); }}>
              Register as Job Seeker
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 font-semibold px-8 h-12"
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
              <span className="text-xs text-gray-500">{new Date(job.createdAt).toLocaleDateString()}</span>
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
