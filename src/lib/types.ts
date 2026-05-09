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

export type ReturneeApprovalStatus = 'pending' | 'approved' | 'rejected';

// ===== BMET Registration Types =====
export type BMETRegistrationStatus = 'draft' | 'submitted' | 'payment_pending' | 'payment_completed' | 'under_review' | 'approved' | 'rejected';
export type BMETPaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'bank' | 'card';
export type BMETPaymentStatus = 'pending' | 'completed' | 'failed';

export interface BMETRegistration {
  id: string;
  userId: string;
  // Personal Information
  fullNameEnglish: string;
  fatherName: string;
  motherName: string;
  gender: string;
  dateOfBirth: string;
  maritalStatus: string;
  nationality: string;
  religion: string;
  nidNumber: string;
  birthRegNumber: string;
  // Passport Information
  passportNumber: string;
  passportType: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  // Skill Information
  occupationCategory: string;
  skillType: string;
  yearsOfExperience: number;
  previousOverseasExperience: boolean;
  preferredCountry: string;
  // Document Uploads
  passportCopy?: string;
  nidCopy?: string;
  passportPhoto?: string;
  trainingCertificate?: string;
  experienceCertificate?: string;
  // Payment
  paymentMethod?: BMETPaymentMethod;
  paymentStatus: BMETPaymentStatus;
  paymentAmount: number;
  paymentTransactionId?: string;
  paymentDate?: string;
  // Status & Approval
  status: BMETRegistrationStatus;
  registrationId?: string; // Generated unique BMET Registration ID
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  // Smart Card
  smartCardGenerated?: boolean;
  smartCardGeneratedAt?: string;
  qrCodeData?: string;
  registrationValidity?: string;
  createdAt: string;
  updatedAt: string;
  // Joined
  user?: User;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  passportNo?: string;
  passportExpiry?: string;
  nationality?: string;
  phone?: string;
  dateOfBirth?: string;
  skills?: string[];
  experience?: string;
  preferredCategory?: string;
  avatar?: string;
  agency?: string;
  address?: string;
  documents?: UserDocument[];
  createdAt: string;
}

export interface UserDocument {
  id: string;
  name: string;
  type: 'cv' | 'passport' | 'certificate' | 'visa' | 'other';
  fileName: string;
  uploadedAt: string;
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

// ===== Curriculum & Content Types =====
export interface CourseModule {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: CourseLesson[];
  duration?: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  type: 'video' | 'pdf' | 'assignment';
  url?: string; // Video URL or PDF URL
  duration?: string; // Video duration or estimated time
  completed?: boolean;
}

export interface CourseAssessment {
  id: string;
  title: string;
  description: string;
  questions: AssessmentQuestion[];
  passMark: number; // percentage
  totalMarks: number;
  duration?: string; // e.g. "30 minutes"
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
  marks: number;
}

// ===== Training Course (Enhanced) =====
export interface TrainingCourse {
  id: string;
  title: string;
  category: string;
  agencyId: string;
  agencyName: string;
  description: string;
  skills: string[];
  qualifications: string;
  duration: string;
  durationDays: number;
  mode: 'Online' | 'Offline' | 'Hybrid';
  location: string;
  seatCapacity: number;
  seatsFilled: number;
  fees: string;
  feesAmount: number;
  certification: boolean;
  certificationDetails?: string;
  schedule?: string;
  trainerInfo?: string;
  destinationCountry?: string;
  featured: boolean;
  published: boolean;
  status: 'open' | 'in_progress' | 'completed' | 'closed';
  // Coursera-style additions
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  rating?: number;
  ratingCount?: number;
  curriculum: CourseModule[];
  assessment?: CourseAssessment;
  createdAt: string;
  updatedAt: string;
}

// ===== Training Enrollment (Enhanced) =====
export interface TrainingEnrollment {
  id: string;
  courseId: string;
  candidateId: string;
  agencyId: string;
  status: TrainingEnrollmentStatus;
  enrollmentType: 'self' | 'recruiter_assigned';
  batch?: string;
  attendance?: number;
  performanceRating?: number;
  candidateFeedback?: string;
  agencyRemarks?: string;
  certificateUrl?: string;
  applicationId?: string;
  enrolledAt: string;
  completedAt?: string;
  // Coursera-style progress tracking
  progress: number; // 0-100 percentage
  completedLessons: string[]; // lesson IDs
  completedModules: string[]; // module IDs
  assessmentScore?: number; // percentage
  assessmentAttemptedAt?: string;
  certificateGeneratedAt?: string;
  // Joined data
  course?: TrainingCourse;
  candidate?: User;
}

// ===== Returnee Migrant (Enhanced) =====
export interface ReturneeMigrant {
  id: string;
  userId?: string;
  passportNo: string;
  fullName: string;
  age: number;
  previousCountry: string;
  previousJobRole: string;
  experienceYears: number;
  experienceDetails?: string;
  skills: string[];
  certificationFile?: string; // optional upload
  available: boolean;
  approvalStatus: ReturneeApprovalStatus;
  approvalRemarks?: string;
  approvedBy?: string;
  approvedAt?: string;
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

// ===== Training Assignment (Recruiter → Training Agency) =====
export interface TrainingAssignment {
  id: string;
  candidateId: string;
  jobId: string;
  recruiterId: string;
  trainingAgencyId: string;
  requiredSkill: string;
  remarks?: string;
  deadline?: string;
  status: 'pending' | 'course_assigned' | 'in_progress' | 'completed';
  assignedCourseId?: string;
  assignedBatch?: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  // Joined data
  candidate?: User;
  job?: Job;
  recruiter?: User;
  trainingAgency?: User;
  course?: TrainingCourse;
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
  | 'returnee-register'
  | 'bmet-registration'
  | 'bmet-smart-card'
  | 'profile';

export const TRAINING_CATEGORIES = [
  'Driving', 'Nursing', 'Welding', 'Hospitality', 'Electrician',
  'Construction', 'AC Technician', 'Plumbing', 'Caregiving', 'Domestic Work', 'Scaffolding'
];

export const JOB_ROLE_OPTIONS = [
  'Chef', 'Nurse', 'Driver', 'Welding', 'Electrician', 'Plumber',
  'AC Technician', 'Caregiver', 'Domestic Worker', 'Construction Worker',
  'Scaffold Builder', 'Housekeeper', 'Others'
];

export const SKILL_OPTIONS = [
  'TIG Welding', 'MIG Welding', 'Arc Welding', 'Pipe Welding', 'Blueprint Reading',
  'Heavy Vehicle Driving', 'Defensive Driving', 'GPS Navigation', 'Vehicle Maintenance',
  'Patient Care', 'IV Therapy', 'Medication Administration', 'Emergency Response', 'Infection Control',
  'Cooking', 'Kitchen Management', 'Menu Planning', 'Food Safety', 'HACCP',
  'Electrical Wiring', 'Panel Board Setup', 'Motor Control', 'Troubleshooting',
  'Elderly Care', 'Personal Care', 'Childcare', 'First Aid',
  'Household Management', 'Arabic Communication', 'English Communication',
  'Scaffolding', 'Safety Protocols', 'Fall Protection', 'Working at Heights',
  'AC Installation', 'Central AC Systems', 'Refrigerant Handling', 'Preventive Maintenance',
  'Plumbing', 'Drainage Systems', 'Pool Maintenance', 'Water Supply Design',
  'Workers Rights', 'Cultural Orientation'
];

export const AGE_RANGES = [
  { label: '18-25', min: 18, max: 25 },
  { label: '26-35', min: 26, max: 35 },
  { label: '36-45', min: 36, max: 45 },
  { label: '45+', min: 45, max: 100 },
];
