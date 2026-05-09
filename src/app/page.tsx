'use client';

import { useAppStore, ROLE_LABELS } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import NotificationPanel from '@/components/shared/notification-panel';
import LandingPage from '@/components/modules/landing-page';
import AuthDialog from '@/components/modules/auth-dialog';
import CandidateDashboard from '@/components/modules/candidate-dashboard';
import RecruiterDashboard from '@/components/modules/recruiter-dashboard';
import TrainingDashboard from '@/components/modules/training-dashboard';
import VisaDashboard from '@/components/modules/visa-dashboard';
import TicketingDashboard from '@/components/modules/ticketing-dashboard';
import AdminDashboard from '@/components/modules/admin-dashboard';
import JobDetail from '@/components/modules/job-detail';
import ReturneeRegistry from '@/components/modules/returnee-registry';
import TrainingListing from '@/components/modules/training-listing';
import TrainingDetail from '@/components/modules/training-detail';
import CandidateProfile from '@/components/modules/candidate-profile';
import BMETRegistration from '@/components/modules/bmet-registration';
import BMETSmartCard from '@/components/modules/bmet-smart-card';
import {
  Menu, LogOut, Home as HomeIcon, Briefcase, User, Globe,
  GraduationCap, Shield, Plane, Ticket, LayoutDashboard, Users, IdCard
} from 'lucide-react';
import type { ViewType, UserRole } from '@/lib/types';

export default function HomePage() {
  const { currentUser, setCurrentUser, setCurrentView, currentView, sidebarOpen, setSidebarOpen } = useAppStore();

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('landing');
  };

  const getNavigationItems = (): { view: ViewType; label: string; icon: any }[] => {
    if (!currentUser) {
      return [
        { view: 'landing', label: 'Home', icon: HomeIcon },
        { view: 'training-listing', label: 'Training', icon: GraduationCap },
        { view: 'returnee-registry', label: 'Returnee Registry', icon: Globe },
        { view: 'bmet-registration', label: 'BMET Registration', icon: IdCard },
      ];
    }
    const base = [
      { view: `${currentUser.role === 'candidate' ? 'candidate-dashboard' : currentUser.role === 'recruiter' ? 'recruiter-dashboard' : currentUser.role === 'training_agency' ? 'training-dashboard' : currentUser.role === 'visa_agency' ? 'visa-dashboard' : currentUser.role === 'ticketing_agency' ? 'ticketing-dashboard' : 'admin-dashboard'}` as ViewType, label: 'Dashboard', icon: LayoutDashboard },
    ];

    if (currentUser.role === 'candidate') {
      base.push(
        { view: 'landing', label: 'Browse Jobs', icon: Briefcase },
        { view: 'training-listing', label: 'Training', icon: GraduationCap },
        { view: 'returnee-registry', label: 'Returnee Registry', icon: Globe },
        { view: 'bmet-registration', label: 'BMET Registration', icon: IdCard },
        { view: 'profile', label: 'Profile', icon: User },
      );
    }
    if (currentUser.role === 'recruiter') {
      base.push({ view: 'returnee-registry', label: 'Returnee Registry', icon: Globe });
    }
    if (currentUser.role === 'admin') {
      base.push({ view: 'returnee-registry', label: 'Returnee Registry', icon: Globe });
    }

    return base;
  };

  const renderContent = () => {
    switch (currentView) {
      case 'landing': return <LandingPage />;
      case 'candidate-dashboard': return <CandidateDashboard />;
      case 'recruiter-dashboard': return <RecruiterDashboard />;
      case 'training-dashboard': return <TrainingDashboard />;
      case 'visa-dashboard': return <VisaDashboard />;
      case 'ticketing-dashboard': return <TicketingDashboard />;
      case 'admin-dashboard': return <AdminDashboard />;
      case 'job-detail': return <JobDetail />;
      case 'returnee-registry': return <ReturneeRegistry />;
      case 'training-listing': return <TrainingListing />;
      case 'training-detail': return <TrainingDetail />;
      case 'bmet-registration': return <BMETRegistration />;
      case 'bmet-smart-card': return <BMETSmartCard />;
      case 'profile': return <CandidateProfile />;
      default: return <LandingPage />;
    }
  };

  const navItems = getNavigationItems();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              {currentUser && (
                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="md:hidden">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-64 p-0">
                    <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                    <MobileNav items={navItems} currentView={currentView} onNavigate={(v) => { setCurrentView(v); setSidebarOpen(false); }} />
                  </SheetContent>
                </Sheet>
              )}
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setCurrentView(currentUser ? (currentView.includes('dashboard') ? currentView : 'landing') : 'landing')}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-lg hidden sm:block">MigrantJobs</span>
              </div>
            </div>

            {/* Desktop Nav */}
            {currentUser && (
              <nav className="hidden md:flex items-center gap-1">
                {navItems.map(item => (
                  <Button
                    key={item.view}
                    variant={currentView === item.view ? 'secondary' : 'ghost'}
                    size="sm"
                    className={`gap-2 ${currentView === item.view ? 'bg-emerald-50 text-emerald-700' : ''}`}
                    onClick={() => setCurrentView(item.view)}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                ))}
              </nav>
            )}

            {/* Right side */}
            <div className="flex items-center gap-2">
              {currentUser ? (
                <>
                  <NotificationPanel />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="gap-2 px-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={`text-xs font-semibold ${
                            currentUser.role === 'recruiter' ? 'bg-emerald-100 text-emerald-700' :
                            currentUser.role === 'training_agency' ? 'bg-purple-100 text-purple-700' :
                            currentUser.role === 'visa_agency' ? 'bg-indigo-100 text-indigo-700' :
                            currentUser.role === 'ticketing_agency' ? 'bg-cyan-100 text-cyan-700' :
                            currentUser.role === 'admin' ? 'bg-gray-100 text-gray-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {currentUser.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="hidden sm:block text-left">
                          <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                          <p className="text-xs text-gray-500">{(ROLE_LABELS as any)[currentUser.role]}</p>
                        </div>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem className="gap-2" onClick={() => setCurrentView('profile')}>
                        <User className="h-4 w-4" /> Profile
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="gap-2 text-red-600" onClick={handleLogout}>
                        <LogOut className="h-4 w-4" /> Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const { setShowAuthDialog, setAuthMode } = useAppStore.getState();
                      setShowAuthDialog(true);
                      setAuthMode('login');
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700"
                    onClick={() => {
                      const { setShowAuthDialog, setAuthMode } = useAppStore.getState();
                      setShowAuthDialog(true);
                      setAuthMode('register');
                    }}
                  >
                    Register
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {(currentView === 'landing' || currentView === 'training-listing') ? (
          renderContent()
        ) : currentUser ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {renderContent()}
          </div>
        ) : (
          renderContent()
        )}
      </main>

      {/* Auth Dialog */}
      <AuthDialog />
    </div>
  );
}

function MobileNav({ items, currentView, onNavigate }: { items: { view: ViewType; label: string; icon: any }[]; currentView: ViewType; onNavigate: (view: ViewType) => void }) {
  const { currentUser } = useAppStore();

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-emerald-100 text-emerald-700 font-semibold">
              {currentUser?.name?.charAt(0) || '?'}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-sm">{currentUser?.name}</p>
            <p className="text-xs text-gray-500">{currentUser ? (ROLE_LABELS as any)[currentUser.role] : ''}</p>
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          {items.map(item => (
            <button
              key={item.view}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentView === item.view ? 'bg-emerald-50 text-emerald-700' : 'text-gray-700 hover:bg-gray-100'
              }`}
              onClick={() => onNavigate(item.view)}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
