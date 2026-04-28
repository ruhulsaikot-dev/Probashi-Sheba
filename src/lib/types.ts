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
export type TrainingEnrollmentStatus = 'pending' | 'approved' | 'rejected' | 'ongoing' | 'completed' | 'certified';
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

// ===== NEW: Training Course =====
export interface TrainingCourse {
  id: string;
  title: string;
  category: string; // Driving, Nursing, Welding, Hospitality, etc.
  agencyId: string; // Training Agency user ID
  agencyName: string;
  description: string;
  skills: string[];
  qualifications: string; // Eligibility criteria
  duration: string; // e.g. "30 Days"
  durationDays: number;
  mode: 'Online' | 'Offline' | 'Hybrid';
  location: string;
  seatCapacity: number;
  seatsFilled: number;
  fees: string; // "Free" or "BDT 5,000"
  feesAmount: number; // 0 for free
  certification: boolean;
  certificationDetails?: string;
  schedule?: string; // e.g. "Mon-Fri, 9AM-5PM"
  trainerInfo?: string;
  destinationCountry?: string; // Optional alignment
  featured: boolean;
  published: boolean;
  status: 'open' | 'in_progress' | 'completed' | 'closed';
  createdAt: string;
  updatedAt: string;
}

// ===== NEW: Training Enrollment =====
export interface TrainingEnrollment {
  id: string;
  courseId: string;
  candidateId: string;
  agencyId: string;
  status: TrainingEnrollmentStatus; // pending, approved, rejected, ongoing, completed, certified
  enrollmentType: 'self' | 'recruiter_assigned'; // Self-enrollment or recruiter-driven
  batch?: string;
  attendance?: number; // percentage
  performanceRating?: number; // 1-5 stars
  candidateFeedback?: string;
  agencyRemarks?: string;
  certificateUrl?: string;
  applicationId?: string; // Link to job application if recruiter-assigned
  enrolledAt: string;
  completedAt?: string;
  // Joined data
  course?: TrainingCourse;
  candidate?: User;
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
  | 'training-listing'
  | 'training-detail'
  | 'profile';

export const TRAINING_CATEGORIES = [
  'Driving', 'Nursing', 'Welding', 'Hospitality', 'Electrician',
  'Construction', 'AC Technician', 'Plumbing', 'Caregiving', 'Domestic Work', 'Scaffolding'
];
