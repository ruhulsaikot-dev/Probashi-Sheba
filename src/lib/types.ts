export type UserRole = 'candidate' | 'recruiter' | 'training_agency' | 'visa_agency' | 'ticketing_agency' | 'doctor' | 'admin';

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
  | 'profile'
  | 'remittance-dashboard'
  | 'healthcare-dashboard'
  | 'probashi-card';

// ===== Remittance Types =====
export type RemittanceStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
export type RemittanceType = 'salary_transfer' | 'family_support' | 'emergency' | 'savings' | 'business';
export type RemittanceDirection = 'inbound' | 'outbound';

// ===== Sender Account (Source Account for Remittance) =====
export interface SenderAccount {
  id: string;
  userId: string;
  label: string;
  bankName: string;
  accountNumber: string;
  branchName: string;
  balance: number;
  currency: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
}

// ===== Bank Exchange Rate (for AI rate comparison) =====
export interface BankExchangeRate {
  id: string;
  bankName: string;
  currency: string;
  rate: number;
  fee: number;
  processingTime: string;
  lastUpdated: string;
}

export interface RemittanceTransaction {
  id: string;
  senderId: string;
  senderName: string;
  senderPassport: string;
  senderCountry: string;
  senderPhone: string;
  senderAccountId: string;
  senderAccountLabel: string;
  direction: RemittanceDirection;
  recipientName: string;
  recipientRelation: string;
  recipientAccount: string;
  recipientBank: string;
  recipientBranch: string;
  recipientPhone: string;
  recipientCountry: string;
  amount: number;
  currency: string;
  exchangeRate: number;
  bdtAmount: number;
  govtIncentive: number;
  totalCredited: number;
  selectedBank: string;
  fee: number;
  totalDeducted: number;
  type: RemittanceType;
  status: RemittanceStatus;
  purpose: string;
  remarks?: string;
  transactionRef?: string;
  completedAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RemittanceBeneficiary {
  id: string;
  userId: string;
  name: string;
  relation: string;
  bankName: string;
  accountNumber: string;
  branchName: string;
  routingNumber?: string;
  phone: string;
  isDefault: boolean;
  createdAt: string;
}

// ===== Healthcare & Telemedicine Types =====
export type DoctorStatus = 'pending' | 'bmdc_verified' | 'admin_approved' | 'active' | 'suspended' | 'rejected';
export type ConsultationType = 'video' | 'audio' | 'chat';
export type ConsultationStatus = 'queued' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
export type PrescriptionStatus = 'active' | 'expired' | 'cancelled';
export type MedicineOrderStatus = 'pending' | 'pharmacy_processing' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type DiagnosticTestStatus = 'booked' | 'sample_collected' | 'processing' | 'report_ready' | 'cancelled';
export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'sslcommerz' | 'card';

export interface HealthcareProfile {
  id: string;
  userId: string;
  fullName: string;
  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  allergyInfo: string;
  chronicDiseases: string;
  emergencyContact: string;
  medicalHistory: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyMember {
  id: string;
  userId: string;
  name: string;
  relation: string;
  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  allergyInfo: string;
  chronicDiseases: string;
  createdAt: string;
}

export interface Doctor {
  id: string;
  userId?: string;
  name: string;
  email: string;
  phone: string;
  gender: string;
  specialty: string;
  bmdcNumber: string;
  qualifications: string;
  experience: number; // years
  consultationFee: number;
  available: boolean;
  onlineStatus: 'online' | 'offline' | 'busy';
  rating: number;
  ratingCount: number;
  totalConsultations: number;
  avatar?: string;
  status: DoctorStatus;
  verifiedAt?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  familyMemberId?: string;
  familyMemberName?: string;
  type: ConsultationType;
  status: ConsultationStatus;
  isInstant: boolean;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  symptoms: string;
  patientNotes?: string;
  files?: string[];
  prescriptionId?: string;
  paymentMethod: PaymentMethod;
  fee: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  createdAt: string;
  updatedAt: string;
}

export interface Prescription {
  id: string;
  consultationId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  diagnosis: string;
  medicines: PrescriptionMedicine[];
  advice: string;
  followUpDate?: string;
  recommendedTests: string[];
  status: PrescriptionStatus;
  createdAt: string;
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;
  duration: string;
  frequency: string;
  instructions?: string;
}

export interface MedicineOrder {
  id: string;
  prescriptionId: string;
  patientId: string;
  patientName: string;
  pharmacyName: string;
  items: MedicineOrderItem[];
  totalAmount: number;
  deliveryAddress: string;
  status: MedicineOrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  orderedAt: string;
  deliveredAt?: string;
}

export interface MedicineOrderItem {
  name: string;
  dosage: string;
  quantity: number;
  price: number;
}

export interface DiagnosticTest {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  testCategory: string;
  labName: string;
  homeCollection: boolean;
  scheduledAt: string;
  status: DiagnosticTestStatus;
  reportUrl?: string;
  fee: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  bookedAt: string;
  reportReadyAt?: string;
}

// ===== Probashi Card Types =====
export type ProbashiCardStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'card_generated';
export type ProbashiRemittanceChannel = 'bank_transfer' | 'exchange_house' | 'mobile_banking' | 'diplomatic_channel';
export type ProbashiCardTier = 'Standard' | 'Silver' | 'Gold' | 'Platinum';

export interface ProbashiCardApplication {
  id: string;
  userId: string;
  // Step 1: Personal Information
  fullName: string;
  fatherName: string;
  motherName: string;
  gender: string;
  dateOfBirth: string;
  nationality: string;
  nidNumber: string;
  mobileNumber: string;
  overseasAddress: string;
  // Step 2: Passport & Employment Information
  passportNumber: string;
  visaWorkPermitNumber: string;
  bmetRegistrationNumber: string;
  overseasEmploymentCertificate: string;
  currentCountry: string;
  employerName: string;
  jobCategory: string;
  // Step 3: Remittance Information
  bankName: string;
  remittanceChannel: ProbashiRemittanceChannel;
  monthlyRemittanceAmount: number;
  remittanceProof: string;
  // Step 4: Document Uploads
  passportCopy?: string;
  visaWorkPermitCopy?: string;
  bmetCertificateCopy?: string;
  nidCopy?: string;
  passportSizePhoto?: string;
  employmentContract?: string;
  remittanceProofCopy?: string;
  // Status & Approval
  status: ProbashiCardStatus;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  adminRemarks?: string;
  // Smart Card Generation
  probashiCardId?: string;
  cardTier: ProbashiCardTier;
  qrCodeData?: string;
  cardGeneratedAt?: string;
  cardValidity?: string;
  cardBenefits?: string;
  createdAt: string;
  updatedAt: string;
}

export const PROBASHI_COUNTRIES = [
  'Saudi Arabia', 'UAE', 'Qatar', 'Oman', 'Kuwait', 'Bahrain',
  'Malaysia', 'Singapore', 'Japan', 'South Korea', 'Jordan',
  'Maldives', 'Australia', 'Italy', 'UK', 'USA', 'Canada', 'Others'
];

export const PROBASHI_JOB_CATEGORIES = [
  'Welding', 'Driving', 'Nursing', 'Hospitality', 'Electrician',
  'Construction', 'AC Technician', 'Plumbing', 'Caregiving', 'Domestic Work',
  'Scaffolding', 'Chef', 'Security', 'Office Work', 'Engineering', 'IT', 'Others'
];

export const PROBASHI_BANKS = [
  'Sonali Bank', 'Janata Bank', 'Agrani Bank', 'Rupali Bank',
  'Pubali Bank', 'Dutch-Bangla Bank', 'BRAC Bank', 'Islami Bank Bangladesh',
  'City Bank', 'Eastern Bank', 'Prime Bank', 'Mercantile Bank', 'Others'
];

export const PROBASHI_REMITTANCE_CHANNELS = [
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'exchange_house', label: 'Exchange House' },
  { value: 'mobile_banking', label: 'Mobile Banking (bKash/Nagad)' },
  { value: 'diplomatic_channel', label: 'Diplomatic Channel' },
];

export const HEALTHCARE_SPECIALTIES = [
  'General Medicine', 'Gynecology', 'Pediatrics', 'Dermatology',
  'Cardiology', 'Psychiatry', 'Neurology', 'Orthopedics',
  'Diabetes', 'Gastroenterology'
];

export const DIAGNOSTIC_TEST_CATEGORIES = [
  'Blood Test', 'Diabetes Profile', 'COVID Test', 'Health Package', 'Imaging Referral'
];

export const HEALTHCARE_PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'bkash', label: 'bKash' },
  { value: 'nagad', label: 'Nagad' },
  { value: 'rocket', label: 'Rocket' },
  { value: 'sslcommerz', label: 'SSLCommerz' },
  { value: 'card', label: 'Card Payment' },
];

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
