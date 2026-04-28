import { create } from 'zustand';
import type { User, Job, Application, TrainingProvider, ReturneeMigrant, Notification, ViewType, UserRole } from './types';

// ============ MOCK DATA ============

const mockUsers: User[] = [
  {
    id: 'u1', email: 'rahim@example.com', name: 'Rahim Uddin', role: 'candidate',
    passportNo: 'AB1234567', phone: '+880171234567', dateOfBirth: '1992-05-15',
    skills: ['Welding', 'Fabrication', 'Pipe Fitting'], experience: '5 years in construction welding',
    preferredCategory: 'Welding', createdAt: '2025-01-15T10:00:00Z'
  },
  {
    id: 'u2', email: 'karim@example.com', name: 'Karim Hossain', role: 'candidate',
    passportNo: 'CD9876543', phone: '+880189876543', dateOfBirth: '1988-11-20',
    skills: ['Cooking', 'Kitchen Management', 'Food Safety'], experience: '8 years as Head Chef',
    preferredCategory: 'Chef', createdAt: '2025-01-20T10:00:00Z'
  },
  {
    id: 'u3', email: 'fatima@example.com', name: 'Fatima Begum', role: 'candidate',
    passportNo: 'EF5551234', phone: '+880155512345', dateOfBirth: '1995-03-08',
    skills: ['Nursing', 'Patient Care', 'First Aid', 'IV Therapy'], experience: '4 years nursing at Dhaka Medical',
    preferredCategory: 'Nurse', createdAt: '2025-02-01T10:00:00Z'
  },
  {
    id: 'u4', email: 'alam@example.com', name: 'Alam Mia', role: 'candidate',
    passportNo: 'GH7778899', phone: '+880167788990', dateOfBirth: '1990-07-22',
    skills: ['Heavy Driving', 'Route Navigation', 'Vehicle Maintenance'], experience: '7 years heavy vehicle driving',
    preferredCategory: 'Driver', createdAt: '2025-02-10T10:00:00Z'
  },
  {
    id: 'u5', email: 'nasreen@example.com', name: 'Nasreen Akter', role: 'candidate',
    passportNo: 'IJ3334455', phone: '+880133344556', dateOfBirth: '1993-09-30',
    skills: ['Elderly Care', 'Household Management', 'First Aid'], experience: '3 years domestic work in UAE',
    preferredCategory: 'Domestic Worker', createdAt: '2025-02-15T10:00:00Z'
  },
  {
    id: 'u6', email: 'global.recruit@example.com', name: 'Global Recruitment Ltd', role: 'recruiter',
    agency: 'Global Recruitment Ltd', createdAt: '2025-01-01T10:00:00Z'
  },
  {
    id: 'u7', email: 'asia.recruit@example.com', name: 'Asia Overseas Agency', role: 'recruiter',
    agency: 'Asia Overseas Agency', createdAt: '2025-01-05T10:00:00Z'
  },
  {
    id: 'u8', email: 'techtrain@example.com', name: 'TechSkill Training Center', role: 'training_agency',
    agency: 'TechSkill Training Center', createdAt: '2025-01-02T10:00:00Z'
  },
  {
    id: 'u9', email: 'govt.train@example.com', name: 'BMET Training Institute', role: 'training_agency',
    agency: 'BMET Training Institute', createdAt: '2025-01-03T10:00:00Z'
  },
  {
    id: 'u10', email: 'visapro@example.com', name: 'VisaPro Services', role: 'visa_agency',
    agency: 'VisaPro Services', createdAt: '2025-01-04T10:00:00Z'
  },
  {
    id: 'u11', email: 'globalvisa@example.com', name: 'Global Visa Solutions', role: 'visa_agency',
    agency: 'Global Visa Solutions', createdAt: '2025-01-06T10:00:00Z'
  },
  {
    id: 'u12', email: 'flyaway@example.com', name: 'FlyAway Travels', role: 'ticketing_agency',
    agency: 'FlyAway Travels', createdAt: '2025-01-07T10:00:00Z'
  },
  {
    id: 'u13', email: 'skytravel@example.com', name: 'Sky Travel Agency', role: 'ticketing_agency',
    agency: 'Sky Travel Agency', createdAt: '2025-01-08T10:00:00Z'
  },
  {
    id: 'u14', email: 'admin@migrantplatform.gov', name: 'System Administrator', role: 'admin',
    createdAt: '2025-01-01T10:00:00Z'
  }
];

const countryFlags: Record<string, string> = {
  'Saudi Arabia': '🇸🇦', 'UAE': '🇦🇪', 'Malaysia': '🇲🇾', 'Australia': '🇦🇺',
  'Qatar': '🇶🇦', 'Oman': '🇴🇲', 'Kuwait': '🇰🇼', 'Singapore': '🇸🇬',
  'Japan': '🇯🇵', 'South Korea': '🇰🇷', 'Bahrain': '🇧🇭', 'Jordan': '🇯🇴'
};

const mockJobs: Job[] = [
  {
    id: 'j1', title: 'Senior Welder - Oil & Gas Project', category: 'Welding', country: 'Saudi Arabia',
    requiredCount: 15, filledCount: 8, salary: 'SAR 3,500-4,500/month',
    description: 'We are looking for experienced welders to work on a major oil & gas construction project in the Eastern Province. The role involves TIG and MIG welding on high-pressure pipelines, structural steel fabrication, and equipment installation. Workers must be able to read technical drawings and follow safety protocols strictly.',
    skills: ['TIG Welding', 'MIG Welding', 'Pipe Welding', 'Blueprint Reading'],
    qualifications: 'Vocational training certificate in welding, minimum 3 years experience', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'j2', title: 'Head Chef - Luxury Hotel', category: 'Chef', country: 'UAE',
    requiredCount: 5, filledCount: 2, salary: 'AED 5,000-7,000/month',
    description: 'A prestigious 5-star hotel in Dubai is seeking an experienced Head Chef to manage the main kitchen. Responsibilities include menu planning, food preparation supervision, inventory management, and ensuring compliance with food safety standards. Must be experienced in South Asian and Middle Eastern cuisine.',
    skills: ['South Asian Cuisine', 'Menu Planning', 'Kitchen Management', 'Food Safety'],
    qualifications: 'Culinary diploma, minimum 5 years hotel kitchen experience', ageMin: 28, ageMax: 50,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'j3', title: 'Registered Nurse - Hospital', category: 'Nurse', country: 'Malaysia',
    requiredCount: 20, filledCount: 12, salary: 'MYR 3,000-4,500/month',
    description: 'Multi-specialty hospital in Kuala Lumpur requires registered nurses for various departments including ICU, Emergency, and General Ward. Must be proficient in patient assessment, medication administration, IV therapy, and emergency response procedures. English proficiency is mandatory.',
    skills: ['Patient Care', 'IV Therapy', 'Emergency Response', 'Medication Administration'],
    qualifications: 'BSc Nursing, valid nursing license, minimum 2 years hospital experience', ageMin: 23, ageMax: 40,
    status: 'active', postedBy: 'u7', postedByName: 'Asia Overseas Agency',
    createdAt: '2025-03-08T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z'
  },
  {
    id: 'j4', title: 'Heavy Vehicle Driver - Logistics', category: 'Driver', country: 'Saudi Arabia',
    requiredCount: 10, filledCount: 3, salary: 'SAR 2,800-3,500/month',
    description: 'Logistics company in Riyadh requires experienced heavy vehicle drivers for long-haul transportation. Must hold a valid heavy vehicle license and have experience driving trailer trucks. Knowledge of Saudi road networks and GPS navigation is essential. Accommodation and transportation provided.',
    skills: ['Heavy Vehicle Driving', 'GPS Navigation', 'Vehicle Maintenance', 'Route Planning'],
    qualifications: 'Valid heavy vehicle license, minimum 3 years driving experience', ageMin: 25, ageMax: 50,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-10T10:00:00Z', updatedAt: '2025-03-14T10:00:00Z'
  },
  {
    id: 'j5', title: 'Construction Electrician', category: 'Electrician', country: 'Qatar',
    requiredCount: 8, filledCount: 0, salary: 'QAR 3,000-4,000/month',
    description: 'Major construction company in Doha is hiring electricians for stadium and infrastructure projects. Must be experienced in industrial and residential electrical installations, wiring, panel board setup, and troubleshooting. Must follow Qatari electrical codes and safety standards.',
    skills: ['Electrical Wiring', 'Panel Board Setup', 'Troubleshooting', 'Safety Compliance'],
    qualifications: 'Electrical vocational certificate, minimum 3 years experience', ageMin: 24, ageMax: 45,
    status: 'active', postedBy: 'u7', postedByName: 'Asia Overseas Agency',
    createdAt: '2025-03-12T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z'
  },
  {
    id: 'j6', title: 'Domestic Helper - Family Household', category: 'Domestic Worker', country: 'Oman',
    requiredCount: 12, filledCount: 6, salary: 'OMR 150-200/month',
    description: 'Families in Muscat are looking for domestic helpers for household management, cooking, childcare, and elderly care. Must be trustworthy, hardworking, and able to communicate basic English or Arabic. Accommodation and meals provided with the employer family.',
    skills: ['Household Management', 'Cooking', 'Childcare', 'Elderly Care'],
    qualifications: 'Minimum 1 year experience, basic English communication', ageMin: 22, ageMax: 45,
    status: 'active', postedBy: 'u7', postedByName: 'Asia Overseas Agency',
    createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-14T10:00:00Z'
  },
  {
    id: 'j7', title: 'Scaffold Builder - Industrial Plant', category: 'Construction', country: 'Kuwait',
    requiredCount: 6, filledCount: 1, salary: 'KWD 250-350/month',
    description: 'Industrial plant maintenance project in Kuwait City requires experienced scaffold builders. Must be able to erect and dismantle various types of scaffolding systems safely. Work involves heights and outdoor conditions. Safety certification is mandatory.',
    skills: ['Scaffolding', 'Safety Protocols', 'Blueprint Reading', 'Rigging'],
    qualifications: 'Scaffolding certification, minimum 2 years industrial experience', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-15T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'j8', title: 'AC Technician - HVAC Company', category: 'AC Technician', country: 'UAE',
    requiredCount: 4, filledCount: 0, salary: 'AED 3,000-4,000/month',
    description: 'HVAC maintenance company in Abu Dhabi is hiring experienced AC technicians for installation, repair, and maintenance of central and split AC systems. Must be able to diagnose faults, replace components, and perform preventive maintenance on commercial and residential systems.',
    skills: ['AC Installation', 'System Diagnostics', 'Preventive Maintenance', 'Refrigerant Handling'],
    qualifications: 'HVAC diploma, minimum 3 years experience', ageMin: 24, ageMax: 42,
    status: 'active', postedBy: 'u7', postedByName: 'Asia Overseas Agency',
    createdAt: '2025-03-16T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
  {
    id: 'j9', title: 'Plumber - Hotel Resort', category: 'Plumber', country: 'Maldives',
    requiredCount: 3, filledCount: 0, salary: 'USD 600-800/month',
    description: 'Luxury resort in the Maldives is hiring experienced plumbers for maintenance of water supply systems, drainage, and swimming pool systems. Must be experienced with both residential and commercial plumbing systems. Accommodation and meals provided on the island.',
    skills: ['Plumbing', 'Pipe Fitting', 'Water Systems', 'Pool Maintenance'],
    qualifications: 'Plumbing certification, minimum 2 years experience', ageMin: 23, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-17T10:00:00Z', updatedAt: '2025-03-17T10:00:00Z'
  },
  {
    id: 'j10', title: 'Caregiver - Aged Care Facility', category: 'Caregiver', country: 'Australia',
    requiredCount: 8, filledCount: 2, salary: 'AUD 2,500-3,200/fortnight',
    description: 'Aged care facility in Sydney requires compassionate caregivers for elderly residents. Responsibilities include personal care, mobility assistance, medication reminders, and social activities. Must have empathy, patience, and excellent communication skills. English proficiency at IELTS 5.5 or above required.',
    skills: ['Elderly Care', 'Personal Care', 'Medication Management', 'Communication'],
    qualifications: 'Certificate III in Individual Support or equivalent, IELTS 5.5+', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u7', postedByName: 'Asia Overseas Agency',
    createdAt: '2025-03-18T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z'
  }
];

const mockApplications: Application[] = [
  {
    id: 'a1', candidateId: 'u1', jobId: 'j1', status: 'visa_assigned',
    trainingRequired: true, trainingAgencyId: 'u8', visaAgencyId: 'u10',
    trainingStatus: 'completed', visaStatus: 'processing', ticketStatus: 'pending',
    createdAt: '2025-03-02T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z'
  },
  {
    id: 'a2', candidateId: 'u2', jobId: 'j2', status: 'training_assigned',
    trainingRequired: true, trainingAgencyId: 'u9',
    trainingStatus: 'in_progress', visaStatus: 'pending', ticketStatus: 'pending',
    createdAt: '2025-03-06T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z'
  },
  {
    id: 'a3', candidateId: 'u3', jobId: 'j3', status: 'completed',
    trainingRequired: false, visaAgencyId: 'u10', ticketAgencyId: 'u12',
    trainingStatus: 'pending', visaStatus: 'approved', ticketStatus: 'completed',
    createdAt: '2025-03-09T10:00:00Z', updatedAt: '2025-03-25T10:00:00Z'
  },
  {
    id: 'a4', candidateId: 'u4', jobId: 'j4', status: 'screening',
    trainingRequired: false,
    trainingStatus: 'pending', visaStatus: 'pending', ticketStatus: 'pending',
    createdAt: '2025-03-11T10:00:00Z', updatedAt: '2025-03-11T10:00:00Z'
  },
  {
    id: 'a5', candidateId: 'u5', jobId: 'j6', status: 'applied',
    trainingRequired: false,
    trainingStatus: 'pending', visaStatus: 'pending', ticketStatus: 'pending',
    createdAt: '2025-03-15T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'a6', candidateId: 'u1', jobId: 'j7', status: 'training_required',
    trainingRequired: true,
    trainingStatus: 'pending', visaStatus: 'pending', ticketStatus: 'pending',
    createdAt: '2025-03-16T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
  {
    id: 'a7', candidateId: 'u3', jobId: 'j10', status: 'ticket_assigned',
    trainingRequired: false, visaAgencyId: 'u11', ticketAgencyId: 'u13',
    trainingStatus: 'pending', visaStatus: 'approved', ticketStatus: 'documents_verified',
    createdAt: '2025-03-19T10:00:00Z', updatedAt: '2025-03-26T10:00:00Z'
  },
  {
    id: 'a8', candidateId: 'u5', jobId: 'j6', status: 'visa_completed',
    trainingRequired: true, trainingAgencyId: 'u9', visaAgencyId: 'u10',
    trainingStatus: 'certified', visaStatus: 'approved', ticketStatus: 'pending',
    createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-24T10:00:00Z'
  }
];

const mockTrainingProviders: TrainingProvider[] = [
  { id: 'tp1', name: 'TechSkill Training Center', type: 'private', address: 'Gulshan-2, Dhaka', phone: '+8802-8812345', categories: ['Welding', 'Electrician', 'AC Technician', 'Plumbing'], rating: 4.5 },
  { id: 'tp2', name: 'BMET Training Institute', type: 'govt', address: 'Eskaton, Dhaka', phone: '+8802-9345678', categories: ['Nurse', 'Caregiver', 'Domestic Worker', 'Cooking'], rating: 4.2 },
  { id: 'tp3', name: 'National Skill Development Center', type: 'govt', address: 'Mirpur, Dhaka', phone: '+8802-8012345', categories: ['Driver', 'Construction', 'Scaffolding', 'Safety'], rating: 4.0 },
  { id: 'tp4', name: 'ProSkill International', type: 'private', address: 'Dhanmondi, Dhaka', phone: '+8802-9612345', categories: ['Chef', 'Hospitality', 'Food Safety', 'Hotel Management'], rating: 4.7 },
];

const mockReturnees: ReturneeMigrant[] = [
  {
    id: 'r1', userId: 'u2', previousCountry: 'UAE', previousJobRole: 'Chef',
    experienceYears: 5, experienceDetails: 'Worked as Sous Chef at Hilton Dubai Creek for 5 years. Managed a team of 8 kitchen staff, handled menu planning and food procurement.',
    skills: ['Cooking', 'Kitchen Management', 'Menu Planning', 'Food Safety', 'HACCP'], available: true,
    createdAt: '2025-02-01T10:00:00Z'
  },
  {
    id: 'r2', userId: 'u5', previousCountry: 'Saudi Arabia', previousJobRole: 'Domestic Worker',
    experienceYears: 3, experienceDetails: 'Worked for a Saudi family in Jeddah for 3 years. Managed household operations, cooking, and childcare for a family of 6.',
    skills: ['Household Management', 'Cooking', 'Childcare', 'Arabic Communication'], available: true,
    createdAt: '2025-02-05T10:00:00Z'
  },
  {
    id: 'r3', userId: 'u1', previousCountry: 'Malaysia', previousJobRole: 'Welder',
    experienceYears: 4, experienceDetails: 'Worked on petrochemical plant construction in Johor Bahru. Specialized in TIG welding for stainless steel pipelines.',
    skills: ['TIG Welding', 'MIG Welding', 'Pipe Welding', 'Blueprint Reading'], available: true,
    createdAt: '2025-02-10T10:00:00Z'
  }
];

const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'u1', title: 'Application Update', message: 'Your application for Senior Welder has been moved to Visa Processing stage.', type: 'success', read: false, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n2', userId: 'u1', title: 'Training Completed', message: 'Your welding training at TechSkill Training Center has been marked as completed.', type: 'success', read: false, createdAt: '2025-03-18T10:00:00Z' },
  { id: 'n3', userId: 'u2', title: 'Training Enrollment', message: 'You have been enrolled in Chef certification training at BMET Training Institute.', type: 'info', read: true, createdAt: '2025-03-15T10:00:00Z' },
  { id: 'n4', userId: 'u6', title: 'New Application', message: 'Rahim Uddin has applied for your Scaffold Builder position.', type: 'info', read: false, createdAt: '2025-03-16T10:00:00Z' },
  { id: 'n5', userId: 'u6', title: 'Visa Update', message: 'VisaPro Services has updated visa status to Processing for Rahim Uddin.', type: 'info', read: true, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n6', userId: 'u3', title: 'Application Completed', message: 'Congratulations! Your application for Registered Nurse - Hospital has been completed. Ticket has been issued.', type: 'success', read: false, createdAt: '2025-03-25T10:00:00Z' },
  { id: 'n7', userId: 'u8', title: 'New Training Assignment', message: 'Rahim Uddin has been assigned to your training center for Welding certification.', type: 'info', read: true, createdAt: '2025-03-05T10:00:00Z' },
  { id: 'n8', userId: 'u10', title: 'New Visa Assignment', message: 'Fatima Begum has been assigned for visa processing.', type: 'info', read: false, createdAt: '2025-03-19T10:00:00Z' },
  { id: 'n9', userId: 'u12', title: 'Ticket Processing Complete', message: 'Ticket for Fatima Begum (Malaysia) has been issued successfully.', type: 'success', read: true, createdAt: '2025-03-25T10:00:00Z' },
  { id: 'n10', userId: 'u4', title: 'Application Under Review', message: 'Your application for Heavy Vehicle Driver position is under screening.', type: 'info', read: false, createdAt: '2025-03-11T10:00:00Z' },
];

// ============ ZUSTAND STORE ============

interface AppState {
  // Current user & auth
  currentUser: User | null;
  currentView: ViewType;
  selectedJobId: string | null;

  // Data
  users: User[];
  jobs: Job[];
  applications: Application[];
  trainingProviders: TrainingProvider[];
  returnees: ReturneeMigrant[];
  notifications: Notification[];

  // UI State
  searchQuery: string;
  filterCategory: string;
  filterCountry: string;
  showAuthDialog: boolean;
  authMode: 'login' | 'register';
  sidebarOpen: boolean;

  // Actions
  setCurrentUser: (user: User | null) => void;
  setCurrentView: (view: ViewType) => void;
  setSelectedJobId: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  setFilterCategory: (c: string) => void;
  setFilterCountry: (c: string) => void;
  setShowAuthDialog: (show: boolean) => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  setSidebarOpen: (open: boolean) => void;

  // Data actions
  addJob: (job: Job) => void;
  updateJob: (id: string, updates: Partial<Job>) => void;
  addApplication: (app: Application) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  addNotification: (notif: Notification) => void;
  markNotificationRead: (id: string) => void;
  addReturnee: (r: ReturneeMigrant) => void;
  addUser: (u: User) => void;

  // Derived
  getFilteredJobs: () => Job[];
  getJobById: (id: string) => Job | undefined;
  getApplicationsByCandidate: (candidateId: string) => Application[];
  getApplicationsByJob: (jobId: string) => Application[];
  getApplicationsByRecruiter: (recruiterId: string) => Application[];
  getApplicationsByTrainingAgency: (agencyId: string) => Application[];
  getApplicationsByVisaAgency: (agencyId: string) => Application[];
  getApplicationsByTicketAgency: (agencyId: string) => Application[];
  getNotificationsByUser: (userId: string) => Notification[];
  getUnreadNotificationCount: (userId: string) => number;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  currentView: 'landing',
  selectedJobId: null,

  users: mockUsers,
  jobs: mockJobs,
  applications: mockApplications,
  trainingProviders: mockTrainingProviders,
  returnees: mockReturnees,
  notifications: mockNotifications,

  searchQuery: '',
  filterCategory: '',
  filterCountry: '',
  showAuthDialog: false,
  authMode: 'login',
  sidebarOpen: false,

  setCurrentUser: (user) => set({ currentUser: user }),
  setCurrentView: (view) => set({ currentView: view }),
  setSelectedJobId: (id) => set({ selectedJobId: id }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterCategory: (c) => set({ filterCategory: c }),
  setFilterCountry: (c) => set({ filterCountry: c }),
  setShowAuthDialog: (show) => set({ showAuthDialog: show }),
  setAuthMode: (mode) => set({ authMode: mode }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  addJob: (job) => set((s) => ({ jobs: [...s.jobs, job] })),
  updateJob: (id, updates) => set((s) => ({
    jobs: s.jobs.map((j) => j.id === id ? { ...j, ...updates } : j)
  })),
  addApplication: (app) => set((s) => ({ applications: [...s.applications, app] })),
  updateApplication: (id, updates) => set((s) => ({
    applications: s.applications.map((a) => a.id === id ? { ...a, ...updates } : a)
  })),
  addNotification: (notif) => set((s) => ({ notifications: [...s.notifications, notif] })),
  markNotificationRead: (id) => set((s) => ({
    notifications: s.notifications.map((n) => n.id === id ? { ...n, read: true } : n)
  })),
  addReturnee: (r) => set((s) => ({ returnees: [...s.returnees, r] })),
  addUser: (u) => set((s) => ({ users: [...s.users, u] })),

  getFilteredJobs: () => {
    const { jobs, searchQuery, filterCategory, filterCountry } = get();
    return jobs.filter((j) => {
      if (j.status !== 'active') return false;
      if (searchQuery && !j.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !j.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (filterCategory && j.category !== filterCategory) return false;
      if (filterCountry && j.country !== filterCountry) return false;
      return true;
    });
  },

  getJobById: (id) => get().jobs.find((j) => j.id === id),

  getApplicationsByCandidate: (candidateId) => {
    const { applications, jobs, users } = get();
    return applications
      .filter((a) => a.candidateId === candidateId)
      .map((a) => ({
        ...a,
        job: jobs.find((j) => j.id === a.jobId),
        candidate: users.find((u) => u.id === a.candidateId)
      }));
  },

  getApplicationsByJob: (jobId) => {
    const { applications, jobs, users } = get();
    return applications
      .filter((a) => a.jobId === jobId)
      .map((a) => ({
        ...a,
        job: jobs.find((j) => j.id === a.jobId),
        candidate: users.find((u) => u.id === a.candidateId)
      }));
  },

  getApplicationsByRecruiter: (recruiterId) => {
    const { applications, jobs, users } = get();
    const recruiterJobs = jobs.filter((j) => j.postedBy === recruiterId).map((j) => j.id);
    return applications
      .filter((a) => recruiterJobs.includes(a.jobId))
      .map((a) => ({
        ...a,
        job: jobs.find((j) => j.id === a.jobId),
        candidate: users.find((u) => u.id === a.candidateId)
      }));
  },

  getApplicationsByTrainingAgency: (agencyId) => {
    const { applications, jobs, users } = get();
    return applications
      .filter((a) => a.trainingAgencyId === agencyId)
      .map((a) => ({
        ...a,
        job: jobs.find((j) => j.id === a.jobId),
        candidate: users.find((u) => u.id === a.candidateId)
      }));
  },

  getApplicationsByVisaAgency: (agencyId) => {
    const { applications, jobs, users } = get();
    return applications
      .filter((a) => a.visaAgencyId === agencyId)
      .map((a) => ({
        ...a,
        job: jobs.find((j) => j.id === a.jobId),
        candidate: users.find((u) => u.id === a.candidateId)
      }));
  },

  getApplicationsByTicketAgency: (agencyId) => {
    const { applications, jobs, users } = get();
    return applications
      .filter((a) => a.ticketAgencyId === agencyId)
      .map((a) => ({
        ...a,
        job: jobs.find((j) => j.id === a.jobId),
        candidate: users.find((u) => u.id === a.candidateId)
      }));
  },

  getNotificationsByUser: (userId) => {
    return get().notifications.filter((n) => n.userId === userId);
  },

  getUnreadNotificationCount: (userId) => {
    return get().notifications.filter((n) => n.userId === userId && !n.read).length;
  },
}));

export const countryFlagsMap = countryFlags;

export const JOB_CATEGORIES = [
  'Welding', 'Chef', 'Nurse', 'Driver', 'Electrician', 'Construction',
  'Domestic Worker', 'AC Technician', 'Plumber', 'Caregiver', 'Scaffolding'
];

export const COUNTRIES = [
  'Saudi Arabia', 'UAE', 'Malaysia', 'Australia', 'Qatar', 'Oman',
  'Kuwait', 'Singapore', 'Japan', 'South Korea', 'Bahrain', 'Jordan', 'Maldives'
];

export const ROLE_LABELS: Record<UserRole, string> = {
  candidate: 'Job Seeker',
  recruiter: 'Recruitment Agency',
  training_agency: 'Training Agency',
  visa_agency: 'Visa Agency',
  ticketing_agency: 'Ticketing Agency',
  admin: 'System Admin'
};

export const STATUS_COLORS: Record<string, string> = {
  applied: 'bg-blue-100 text-blue-800',
  screening: 'bg-yellow-100 text-yellow-800',
  training_required: 'bg-orange-100 text-orange-800',
  training_assigned: 'bg-purple-100 text-purple-800',
  training_completed: 'bg-green-100 text-green-800',
  visa_assigned: 'bg-indigo-100 text-indigo-800',
  visa_completed: 'bg-emerald-100 text-emerald-800',
  ticket_assigned: 'bg-cyan-100 text-cyan-800',
  ticket_completed: 'bg-teal-100 text-teal-800',
  completed: 'bg-green-200 text-green-900',
  rejected: 'bg-red-100 text-red-800',
  pending: 'bg-gray-100 text-gray-800',
  enrolled: 'bg-purple-100 text-purple-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-200 text-green-900',
  certified: 'bg-emerald-200 text-emerald-900',
  submitted: 'bg-blue-100 text-blue-800',
  processing: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-200 text-green-900',
  documents_verified: 'bg-cyan-100 text-cyan-800',
  ticket_issued: 'bg-teal-100 text-teal-800',
};

export const STATUS_LABELS: Record<string, string> = {
  applied: 'Applied',
  screening: 'Under Screening',
  training_required: 'Training Required',
  training_assigned: 'Training Assigned',
  training_completed: 'Training Completed',
  visa_assigned: 'Visa Processing',
  visa_completed: 'Visa Completed',
  ticket_assigned: 'Ticket Processing',
  ticket_completed: 'Ticket Completed',
  completed: 'Completed',
  rejected: 'Rejected',
  pending: 'Pending',
  enrolled: 'Enrolled',
  in_progress: 'In Progress',
  certified: 'Certified',
  submitted: 'Submitted',
  processing: 'Processing',
  approved: 'Approved',
  documents_verified: 'Documents Verified',
  ticket_issued: 'Ticket Issued',
};
