'use client';

import { useAppStore } from '@/lib/store';
import { useI18n } from '@/lib/i18n';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import {
  LayoutDashboard, Briefcase, GraduationCap, Globe, User, IdCard,
  LogOut, ChevronLeft, ChevronRight, ChevronDown, Home,
  Send, Users, Shield, Plane, Ticket, FileCheck, Heart, CreditCard
} from 'lucide-react';
import type { ViewType, UserRole } from '@/lib/types';
import { useState } from 'react';

interface NavItem {
  view: ViewType;
  label: string;
  icon: any;
  children?: { view: ViewType; label: string }[];
}

const roleNavConfig: Record<UserRole, NavItem[]> = {
  candidate: [
    { view: 'candidate-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'landing', label: 'nav.browse_jobs', icon: Briefcase },
    { view: 'training-listing', label: 'nav.training', icon: GraduationCap },
    { view: 'remittance-dashboard', label: 'nav.remittance', icon: Send },
    { view: 'healthcare-dashboard', label: 'nav.healthcare', icon: Heart },
    { view: 'bmet-registration', label: 'nav.bmet_registration', icon: IdCard },
    { view: 'probashi-card', label: 'nav.probashi_card', icon: CreditCard },
    { view: 'returnee-registry', label: 'nav.returnee_registry', icon: Globe },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
  recruiter: [
    { view: 'recruiter-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'returnee-registry', label: 'nav.returnee_registry', icon: Globe },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
  training_agency: [
    { view: 'training-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'training-listing', label: 'nav.course_catalog', icon: GraduationCap },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
  visa_agency: [
    { view: 'visa-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
  ticketing_agency: [
    { view: 'ticketing-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
  doctor: [
    { view: 'healthcare-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
  admin: [
    { view: 'admin-dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { view: 'returnee-registry', label: 'nav.returnee_registry', icon: Globe },
    { view: 'training-listing', label: 'nav.training', icon: GraduationCap },
    { view: 'remittance-dashboard', label: 'nav.remittance', icon: Send },
    { view: 'healthcare-dashboard', label: 'nav.healthcare', icon: Heart },
    { view: 'probashi-card', label: 'nav.probashi_card', icon: CreditCard },
    { view: 'profile', label: 'nav.profile', icon: User },
  ],
};

function NavItems({
  items,
  currentView,
  collapsed,
  onNavigate,
  t
}: {
  items: NavItem[];
  currentView: ViewType;
  collapsed: boolean;
  onNavigate: (view: ViewType) => void;
  t: (key: string, fallback?: string) => string;
}) {
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());

  const toggleMenu = (view: string) => {
    setExpandedMenus(prev => {
      const next = new Set(prev);
      if (next.has(view)) next.delete(view);
      else next.add(view);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-1 px-2">
      {items.map(item => {
        const isActive = currentView === item.view ||
          (item.children && item.children.some(c => c.view === currentView));
        const isExpanded = expandedMenus.has(item.view);
        const hasChildren = item.children && item.children.length > 0;

        if (collapsed) {
          return (
            <button
              key={item.view}
              title={t(item.label)}
              className={`flex items-center justify-center w-full h-10 rounded-lg transition-colors ${
                isActive
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
              onClick={() => {
                if (hasChildren) {
                  onNavigate(item.view);
                } else {
                  onNavigate(item.view);
                }
              }}
            >
              <item.icon className="h-5 w-5" />
            </button>
          );
        }

        return (
          <div key={item.view}>
            <button
              className={`flex items-center w-full gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
              onClick={() => {
                if (hasChildren) {
                  toggleMenu(item.view);
                  if (!isExpanded) onNavigate(item.view);
                } else {
                  onNavigate(item.view);
                }
              }}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className="flex-1 text-left truncate">{t(item.label)}</span>
              {hasChildren && (
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
              )}
            </button>
            {hasChildren && isExpanded && (
              <div className="ml-8 mt-1 flex flex-col gap-0.5">
                {item.children!.map(child => (
                  <button
                    key={child.view}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                      currentView === child.view
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                    }`}
                    onClick={() => onNavigate(child.view)}
                  >
                    {t(child.label)}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function AppSidebar() {
  const { currentUser, setCurrentUser, setCurrentView, currentView, sidebarCollapsed, setSidebarCollapsed, sidebarOpen, setSidebarOpen } = useAppStore();
  const { t } = useI18n();

  if (!currentUser) return null;

  const navItems = roleNavConfig[currentUser.role] || [];
  const roleColorMap: Record<UserRole, string> = {
    candidate: 'bg-amber-100 text-amber-700',
    recruiter: 'bg-emerald-100 text-emerald-700',
    training_agency: 'bg-purple-100 text-purple-700',
    visa_agency: 'bg-indigo-100 text-indigo-700',
    ticketing_agency: 'bg-cyan-100 text-cyan-700',
    doctor: 'bg-teal-100 text-teal-700',
    admin: 'bg-gray-100 text-gray-700',
  };

  const handleNavigate = (view: ViewType) => {
    setCurrentView(view);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('landing');
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Logo Section */}
      <div className={`flex items-center border-b border-gray-200 shrink-0 ${sidebarCollapsed ? 'justify-center px-2' : 'px-4'} h-14`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shrink-0">
            <Globe className="h-5 w-5 text-white" />
          </div>
          {!sidebarCollapsed && (
            <span className="font-bold text-lg text-gray-900 whitespace-nowrap">{t('common.app_name', 'প্রবাসী সেবা')}</span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 py-4">
        <NavItems
          items={navItems}
          currentView={currentView}
          collapsed={sidebarCollapsed}
          onNavigate={handleNavigate}
          t={t}
        />
      </ScrollArea>

      <Separator />

      {/* User Info Section */}
      <div className={`shrink-0 border-t border-gray-200 ${sidebarCollapsed ? 'p-2' : 'p-3'}`}>
        {sidebarCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Avatar className="h-9 w-9">
              <AvatarFallback className={`text-xs font-semibold ${roleColorMap[currentUser.role]}`}>
                {currentUser.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <button
              title={t('common.logout')}
              className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 shrink-0">
              <AvatarFallback className={`text-xs font-semibold ${roleColorMap[currentUser.role]}`}>
                {currentUser.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{currentUser.name}</p>
              <p className="text-xs text-gray-500 truncate">{t('role.' + currentUser.role)}</p>
            </div>
            <button
              className="p-1.5 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
              onClick={handleLogout}
              title={t('common.logout')}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Collapse Toggle (desktop only) */}
      <div className="hidden md:flex items-center justify-center border-t border-gray-200 h-10 shrink-0">
        <button
          className="flex items-center justify-center w-full h-full text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? t('sidebar.expand') : t('sidebar.collapse')}
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex flex-col fixed top-0 left-0 z-40 h-screen border-r border-gray-200 bg-white transition-all duration-300 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[260px]'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar (Sheet overlay) */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-[260px] p-0">
          <SheetTitle className="sr-only">{t('sidebar.navigation')}</SheetTitle>
          {sidebarContent}
        </SheetContent>
      </Sheet>
    </>
  );
}
