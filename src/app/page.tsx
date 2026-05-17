'use client';

import { useAppStore, ROLE_LABELS } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import NotificationPanel from '@/components/shared/notification-panel';
import AppSidebar from '@/components/shared/app-sidebar';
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
import RemittanceDashboard from '@/components/modules/remittance-dashboard';
import HealthcareDashboard from '@/components/modules/healthcare-dashboard';
import ProbashiCardModule from '@/components/modules/probashi-card';
import {
  Menu, LogOut, Home as HomeIcon, Briefcase, User, Globe,
  GraduationCap, Shield, Plane, Ticket, LayoutDashboard, Users, IdCard,
  Send, Bell, Heart, CreditCard
} from 'lucide-react';
import type { ViewType, UserRole } from '@/lib/types';

export default function HomePage() {
  const { currentUser, setCurrentUser, setCurrentView, currentView, sidebarCollapsed, setSidebarOpen } = useAppStore();

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('landing');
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
      case 'remittance-dashboard': return <RemittanceDashboard />;
      case 'healthcare-dashboard': return <HealthcareDashboard />;
      case 'probashi-card': return <ProbashiCardModule />;
      default: return <LandingPage />;
    }
  };

  // Unauthenticated layout: top navbar with public links
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Public Top Navbar */}
        <header className="sticky top-0 z-50 bg-white border-b shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setCurrentView('landing')}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-white" />
                </div>
                <span className="font-bold text-lg hidden sm:block">MigrantJobs</span>
              </div>
              <nav className="flex items-center gap-1">
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => setCurrentView('landing')}>
                  <HomeIcon className="h-4 w-4" /> Home
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => setCurrentView('training-listing')}>
                  <GraduationCap className="h-4 w-4" /> Training
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => setCurrentView('returnee-registry')}>
                  <Globe className="h-4 w-4" /> Returnees
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => setCurrentView('bmet-registration')}>
                  <IdCard className="h-4 w-4" /> BMET
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => setCurrentView('probashi-card')}>
                  <CreditCard className="h-4 w-4" /> Probashi Card
                </Button>
                <Button variant="ghost" size="sm" className="gap-2" onClick={() => setCurrentView('healthcare-dashboard')}>
                  <Heart className="h-4 w-4" /> Healthcare
                </Button>
              </nav>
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
            </div>
          </div>
        </header>
        <main className="flex-1">{renderContent()}</main>
        <AuthDialog />
      </div>
    );
  }

  // Authenticated layout: sidebar + header + content
  const roleColorMap: Record<UserRole, string> = {
    candidate: 'bg-amber-100 text-amber-700',
    recruiter: 'bg-emerald-100 text-emerald-700',
    training_agency: 'bg-purple-100 text-purple-700',
    visa_agency: 'bg-indigo-100 text-indigo-700',
    ticketing_agency: 'bg-cyan-100 text-cyan-700',
    doctor: 'bg-teal-100 text-teal-700',
    admin: 'bg-gray-100 text-gray-700',
  };

  const contentMargin = sidebarCollapsed ? 'md:ml-[68px]' : 'md:ml-[260px]';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <AppSidebar />

      {/* Main Content Area */}
      <div className={`transition-all duration-300 ${contentMargin}`}>
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-sm border-b h-14">
          <div className="flex items-center justify-between h-full px-4 sm:px-6">
            <div className="flex items-center gap-3">
              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h2 className="text-sm font-semibold text-gray-900">
                  {currentView === 'landing' ? 'Browse Jobs' :
                   currentView === 'candidate-dashboard' ? 'Job Seeker Dashboard' :
                   currentView === 'recruiter-dashboard' ? 'Recruitment Dashboard' :
                   currentView === 'training-dashboard' ? 'Training Dashboard' :
                   currentView === 'visa-dashboard' ? 'Visa Processing' :
                   currentView === 'ticketing-dashboard' ? 'Ticketing Dashboard' :
                   currentView === 'admin-dashboard' ? 'Admin Dashboard' :
                   currentView === 'remittance-dashboard' ? 'Remittance Center' :
                   currentView === 'healthcare-dashboard' ? 'Healthcare & Telemedicine' :
                   currentView === 'probashi-card' ? 'Probashi Card' :
                   currentView === 'training-listing' ? 'Training Programs' :
                   currentView === 'training-detail' ? 'Course Details' :
                   currentView === 'job-detail' ? 'Job Details' :
                   currentView === 'returnee-registry' ? 'Returnee Registry' :
                   currentView === 'bmet-registration' ? 'BMET Registration' :
                   currentView === 'bmet-smart-card' ? 'BMET Smart Card' :
                   currentView === 'profile' ? 'My Profile' : 'Dashboard'}
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <NotificationPanel />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-2 px-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className={`text-xs font-semibold ${roleColorMap[currentUser.role]}`}>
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
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-4 sm:p-6">
          {(currentView === 'landing' || currentView === 'training-listing') ? (
            renderContent()
          ) : (
            renderContent()
          )}
        </main>
      </div>

      <AuthDialog />
    </div>
  );
}
