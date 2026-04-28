export type UserRole = 'candidate' | 'recruiter' | 'training_agency' | 'visa_agency' | 'ticketing_agency' | 'admin';

export type ApplicationStatus =
  | 'applied'
  | 'screening'
  | 'training_required'
  | 'training_assigned'
  | 'training_completed'
  | 'visa_assigned'
  | 'visa_completed'
  | 'ticket_assigned'
  | 'ticket_completed'
  | 'completed'
  | 'rejected';

export type TrainingStatus = 'pending' | 'enrolled' | 'in_progress' | 'completed' | 'certified';
export type VisaStatus = 'pending' | 'submitted' | 'processing' | 'approved' | 'rejected';
export type TicketStatus = 'pending' | 'documents_verified' | 'ticket_issued' | 'completed';
export type JobStatus = 'active' | 'closed' | 'paused';
export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passportNo?: string;
  phone?: string;
  dateOfBirth?: string;
  skills?: string[];
  experience?: string;
  preferredCategory?: string;
  avatar?: string;
  agency?: string;
  createdAt: string;
}

export interface Job {
  id: string;
  title: string;
  category: string;
  country: string;
  countryCode?: string;
  requiredCount: number;
  filledCount: number;
  description: string;
  skills: string[];
  qualifications?: string;
  ageMin?: number;
  ageMax?: number;
  salary?: string;
  status: JobStatus;
  postedBy: string;
  postedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Application {
  id: string;
  candidateId: string;
  jobId: string;
  status: ApplicationStatus;
  trainingRequired: boolean;
  trainingAgencyId?: string;
  visaAgencyId?: string;
  ticketAgencyId?: string;
  trainingStatus: TrainingStatus;
  visaStatus: VisaStatus;
  ticketStatus: TicketStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  // Joined data
  candidate?: User;
  job?: Job;
}

export interface TrainingProvider {
  id: string;
  name: string;
  type: 'govt' | 'private';
  address?: string;
  phone?: string;
  categories?: string[];
  rating: number;
}

export interface ReturneeMigrant {
  id: string;
  userId: string;
  previousCountry: string;
  previousJobRole: string;
  experienceYears: number;
  experienceDetails?: string;
  skills?: string[];
  available: boolean;
  createdAt: string;
  user?: User;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  createdAt: string;
}

export type ViewType =
  | 'landing'
  | 'login'
  | 'register'
  | 'candidate-dashboard'
  | 'recruiter-dashboard'
  | 'training-dashboard'
  | 'visa-dashboard'
  | 'ticketing-dashboard'
  | 'admin-dashboard'
  | 'job-detail'
  | 'returnee-registry'
  | 'profile';
