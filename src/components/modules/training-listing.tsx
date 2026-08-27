'use client';

import { useAppStore, countryFlagsMap } from '@/lib/store';
import { TRAINING_CATEGORIES } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, MapPin, Clock, GraduationCap, Award, Users, ChevronRight, Monitor, Wifi, Building2, Star, ArrowRight, BookOpen } from 'lucide-react';
import { useI18n, translateText } from '@/lib/i18n';

export default function TrainingListingPage() {
  const {
    getFilteredTrainingCourses, setCurrentView, setSelectedTrainingId,
    currentUser, setShowAuthDialog, setAuthMode,
    trainingSearchQuery, setTrainingSearchQuery,
    trainingFilterCategory, setTrainingFilterCategory,
    trainingFilterMode, setTrainingFilterMode,
    trainingFilterLocation, setTrainingFilterLocation,
    trainingCourses
  } = useAppStore();
  const { t } = useI18n();

  const filteredCourses = getFilteredTrainingCourses();
  const featuredCourses = trainingCourses.filter(c => c.featured && c.published);
  const categories = [...new Set(trainingCourses.filter(c => c.published).map(c => c.category))];
  const locations = [...new Set(trainingCourses.filter(c => c.published).map(c => c.location))];

  const handleCourseClick = (courseId: string) => {
    setSelectedTrainingId(courseId);
    setCurrentView('training-detail');
  };

  const handleEnroll = (courseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setShowAuthDialog(true);
      setAuthMode('register');
    } else {
      setSelectedTrainingId(courseId);
      setCurrentView('training-detail');
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-purple-700 via-purple-800 to-violet-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-20 w-72 h-72 bg-yellow-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-5 left-10 w-96 h-96 bg-purple-300 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center mb-10">
            <Badge className="mb-4 bg-purple-500/30 text-purple-100 border-purple-400/30 hover:bg-purple-500/40">
              {t('training.programs_available', '10+ Training Programs Available')}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              {t('training.hero_title_line1', 'Training &')}<br /><span className="text-yellow-300">{t('training.hero_title_highlight', 'Skill Development')}</span>
            </h1>
            <p className="text-lg text-purple-100 max-w-3xl mx-auto">
              {t('training.hero_description', 'Get certified, get skilled, get hired. Browse professional training programs designed to prepare you for overseas employment opportunities.')}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { label: t('training.training_programs', 'Training Programs'), value: `${trainingCourses.filter(c => c.published).length}+`, icon: BookOpen },
              { label: t('training.categories', 'Categories'), value: categories.length, icon: GraduationCap },
              { label: t('training.free_courses', 'Free Courses'), value: trainingCourses.filter(c => c.feesAmount === 0 && c.published).length, icon: Award },
              { label: t('training.certified_programs', 'Certified Programs'), value: trainingCourses.filter(c => c.certification && c.published).length, icon: Star },
            ].map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/10">
                <stat.icon className="h-5 w-5 mx-auto mb-2 text-yellow-300" />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-purple-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Training */}
      {featuredCourses.length > 0 && (
        <section className="py-10 bg-purple-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Star className="h-6 w-6 text-yellow-500" /> {t('training.featured_programs', 'Featured Training Programs')}
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCourses.map(course => (
                <TrainingCard key={course.id} course={course} onEnroll={handleEnroll} onClick={handleCourseClick} featured />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Training with Search & Filter */}
      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">{t('training.browse_all', 'Browse All Training')}</h2>

          {/* Search & Filters */}
          <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 mb-8 border">
            <div className="grid md:grid-cols-5 gap-4">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input placeholder={t('training.search_placeholder', 'Search training programs...')} value={trainingSearchQuery}
                  onChange={(e) => setTrainingSearchQuery(e.target.value)} className="pl-10 h-11" />
              </div>
              <Select value={trainingFilterCategory} onValueChange={setTrainingFilterCategory}>
                <SelectTrigger className="h-11">
                  <GraduationCap className="h-4 w-4 mr-2 text-gray-400" />
                  <SelectValue placeholder={t('training.all_categories', 'All Categories')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('training.all_categories', 'All Categories')}</SelectItem>
                  {TRAINING_CATEGORIES.map(cat => (
                    <SelectItem key={cat} value={cat}>{translateText(cat, t)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={trainingFilterMode} onValueChange={setTrainingFilterMode}>
                <SelectTrigger className="h-11">
                  <Monitor className="h-4 w-4 mr-2 text-gray-400" />
                  <SelectValue placeholder={t('training.all_modes', 'All Modes')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('training.all_modes', 'All Modes')}</SelectItem>
                  <SelectItem value="Online">{translateText('Online', t)}</SelectItem>
                  <SelectItem value="Offline">{translateText('Offline', t)}</SelectItem>
                  <SelectItem value="Hybrid">{translateText('Hybrid', t)}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={trainingFilterLocation} onValueChange={setTrainingFilterLocation}>
                <SelectTrigger className="h-11">
                  <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                  <SelectValue placeholder={t('training.all_locations', 'All Locations')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('training.all_locations', 'All Locations')}</SelectItem>
                  {locations.map(loc => (
                    <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {(trainingFilterCategory || trainingFilterMode || trainingFilterLocation || trainingSearchQuery) && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-sm text-gray-500">{t('training.filters', 'Filters')}:</span>
                {trainingFilterCategory && trainingFilterCategory !== 'all' && (
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => setTrainingFilterCategory('')}>{translateText(trainingFilterCategory, t)} ×</Badge>
                )}
                {trainingFilterMode && trainingFilterMode !== 'all' && (
                  <Badge variant="secondary" className="cursor-pointer" onClick={() => setTrainingFilterMode('')}>{translateText(trainingFilterMode, t)} ×</Badge>
                )}
                <Button variant="ghost" size="sm" className="text-gray-500"
                  onClick={() => { setTrainingSearchQuery(''); setTrainingFilterCategory(''); setTrainingFilterMode(''); setTrainingFilterLocation(''); }}>
                  {t('training.clear_all', 'Clear All')}
                </Button>
              </div>
            )}
          </div>

          {/* Training Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <TrainingCard key={course.id} course={course} onEnroll={handleEnroll} onClick={handleCourseClick} />
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="text-center py-16">
              <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600">{t('training.no_programs_found', 'No training programs found')}</h3>
              <p className="text-gray-400">{t('training.try_adjusting', 'Try adjusting your search or filters')}</p>
            </div>
          )}
        </div>
      </section>

      {/* Category Quick Links */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6 text-center">{t('training.by_category', 'Training by Category')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.map(cat => {
              const count = trainingCourses.filter(c => c.category === cat && c.published).length;
              return (
                <Card key={cat} className="cursor-pointer hover:shadow-md transition-shadow border-0 shadow-sm group"
                  onClick={() => { setTrainingFilterCategory(cat); window.scrollTo({ top: 400, behavior: 'smooth' }); }}>
                  <CardContent className="p-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-3 group-hover:bg-purple-200 transition-colors">
                      <GraduationCap className="h-6 w-6 text-purple-600" />
                    </div>
                    <h4 className="font-semibold text-sm mb-1">{translateText(cat, t)}</h4>
                    <p className="text-xs text-gray-500">{count} {t('training.program', 'program')}{count !== 1 ? 's' : ''}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-purple-700 to-violet-800 text-white">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold mb-4">{t('training.ready_to_get_certified', 'Ready to Get Certified?')}</h2>
          <p className="text-purple-100 text-lg mb-8">{t('training.cta_description', 'Enroll in a training program today and boost your chances of landing an overseas job with verified skills.')}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-yellow-400 text-purple-900 hover:bg-yellow-300 font-semibold px-8 h-12"
              onClick={() => { if (!currentUser) { setShowAuthDialog(true); setAuthMode('register'); } }}>
              {t('training.register_and_enroll', 'Register & Enroll')}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function TrainingCard({ course, onEnroll, onClick, featured }: { course: any; onEnroll: (id: string, e: React.MouseEvent) => void; onClick: (id: string) => void; featured?: boolean }) {
  const { t } = useI18n();
  const seatsLeft = course.seatCapacity - course.seatsFilled;
  const fillPercent = Math.round((course.seatsFilled / course.seatCapacity) * 100);

  return (
    <Card className={`hover:shadow-lg transition-all duration-200 cursor-pointer group ${featured ? 'border-l-4 border-l-yellow-400' : 'border-l-4 border-l-purple-400'}`}
      onClick={() => onClick(course.id)}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge variant="secondary" className="bg-purple-50 text-purple-700 text-xs">{translateText(course.category, t)}</Badge>
              {course.featured && <Badge className="bg-yellow-100 text-yellow-700 text-xs">{t('training.featured_badge', '⭐ Featured')}</Badge>}
              <ModeBadge mode={course.mode} />
            </div>
            <h3 className="font-semibold text-gray-900 group-hover:text-purple-700 transition-colors line-clamp-1">{course.title}</h3>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-600">
            <Building2 className="h-4 w-4 text-purple-400" />
            <span>{course.agencyName}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="h-4 w-4 text-gray-400" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span>{course.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {course.certification && <Badge variant="outline" className="text-xs text-emerald-600 border-emerald-200"><Award className="h-3 w-3 mr-1" /> {t('training.certified', 'Certified')}</Badge>}
            </div>
            <span className={`font-semibold ${course.feesAmount === 0 ? 'text-emerald-600' : 'text-gray-800'}`}>
              {course.fees}
            </span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Users className="h-4 w-4 text-gray-400" />
            <span>{seatsLeft} {t('training.seats_left', 'seats left')}</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className={`h-2 rounded-full ${fillPercent > 80 ? 'bg-red-400' : fillPercent > 50 ? 'bg-yellow-400' : 'bg-purple-400'}`}
              style={{ width: `${fillPercent}%` }}></div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white" size="sm"
          onClick={(e) => onEnroll(course.id, e)}>
          {t('training.enroll_now', 'Enroll Now')} <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}

function ModeBadge({ mode }: { mode: string }) {
  const { t } = useI18n();
  const config: Record<string, { bg: string; text: string; icon: any }> = {
    Online: { bg: 'bg-blue-50', text: 'text-blue-700', icon: Wifi },
    Offline: { bg: 'bg-orange-50', text: 'text-orange-700', icon: Building2 },
    Hybrid: { bg: 'bg-teal-50', text: 'text-teal-700', icon: Monitor },
  };
  const c = config[mode] || config.Offline;
  const Icon = c.icon;
  return (
    <Badge variant="secondary" className={`${c.bg} ${c.text} text-xs`}>
      <Icon className="h-3 w-3 mr-1" /> {translateText(mode, t)}
    </Badge>
  );
}
