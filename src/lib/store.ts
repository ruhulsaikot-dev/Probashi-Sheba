import { create } from 'zustand';
import type { User, Job, Application, TrainingProvider, TrainingCourse, TrainingEnrollment, ReturneeMigrant, Notification, ViewType, UserRole, ReturneeApprovalStatus, TrainingAssignment, BMETRegistration, BMETRegistrationStatus, RemittanceTransaction, RemittanceBeneficiary, SenderAccount, BankExchangeRate, Doctor, Consultation, Prescription, MedicineOrder, DiagnosticTest, HealthcareProfile, FamilyMember, ProbashiCardApplication, ProbashiCardStatus } from './types';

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
  },
  {
    id: 'u15', email: 'dr.aminul@health.bd', name: 'Dr. Aminul Islam', role: 'doctor',
    passportNo: 'DOC-BMDC-45231', phone: '+8801711000001', dateOfBirth: '1975-06-20',
    skills: ['General Medicine', 'FCPS'], experience: '15 years in medicine',
    preferredCategory: 'General Medicine', createdAt: '2025-01-08T10:00:00Z'
  }
];

const countryFlags: Record<string, string> = {
  'Saudi Arabia': '🇸🇦', 'UAE': '🇦🇪', 'Malaysia': '🇲🇾', 'Australia': '🇦🇺',
  'Qatar': '🇶🇦', 'Oman': '🇴🇲', 'Kuwait': '🇰🇼', 'Singapore': '🇸🇬',
  'Japan': '🇯🇵', 'South Korea': '🇰🇷', 'Bahrain': '🇧🇭', 'Jordan': '🇯🇴', 'Maldives': '🇲🇻'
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
    description: 'Industrial plant maintenance project in Kuwait City requires experienced scaffold builders.',
    skills: ['Scaffolding', 'Safety Protocols', 'Blueprint Reading', 'Rigging'],
    qualifications: 'Scaffolding certification, minimum 2 years industrial experience', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-15T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'j8', title: 'AC Technician - HVAC Company', category: 'AC Technician', country: 'UAE',
    requiredCount: 4, filledCount: 0, salary: 'AED 3,000-4,000/month',
    description: 'HVAC maintenance company in Abu Dhabi is hiring experienced AC technicians.',
    skills: ['AC Installation', 'System Diagnostics', 'Preventive Maintenance', 'Refrigerant Handling'],
    qualifications: 'HVAC diploma, minimum 3 years experience', ageMin: 24, ageMax: 42,
    status: 'active', postedBy: 'u7', postedByName: 'Asia Overseas Agency',
    createdAt: '2025-03-16T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
  {
    id: 'j9', title: 'Plumber - Hotel Resort', category: 'Plumber', country: 'Maldives',
    requiredCount: 3, filledCount: 0, salary: 'USD 600-800/month',
    description: 'Luxury resort in the Maldives is hiring experienced plumbers.',
    skills: ['Plumbing', 'Pipe Fitting', 'Water Systems', 'Pool Maintenance'],
    qualifications: 'Plumbing certification, minimum 2 years experience', ageMin: 23, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'Global Recruitment Ltd',
    createdAt: '2025-03-17T10:00:00Z', updatedAt: '2025-03-17T10:00:00Z'
  },
  {
    id: 'j10', title: 'Caregiver - Aged Care Facility', category: 'Caregiver', country: 'Australia',
    requiredCount: 8, filledCount: 2, salary: 'AUD 2,500-3,200/fortnight',
    description: 'Aged care facility in Sydney requires compassionate caregivers for elderly residents.',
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

// ===== Training Courses Mock Data (Enhanced with curriculum & assessment) =====
const mockTrainingCourses: TrainingCourse[] = [
  {
    id: 'tc1', title: 'Advanced Welding Certification', category: 'Welding', agencyId: 'u8', agencyName: 'TechSkill Training Center',
    description: 'Comprehensive welding training covering TIG, MIG, and arc welding techniques. This course prepares candidates for overseas welding positions in oil & gas, construction, and manufacturing sectors. Includes hands-on practice with real welding equipment, safety protocols, and blueprint reading. Upon completion, candidates receive an internationally recognized welding certification that is accepted by employers in Saudi Arabia, UAE, Qatar, and Malaysia.',
    skills: ['TIG Welding', 'MIG Welding', 'Arc Welding', 'Blueprint Reading', 'Safety Protocols'],
    qualifications: 'Minimum SSC pass, basic welding knowledge preferred', duration: '30 Days', durationDays: 30,
    mode: 'Offline', location: 'Gulshan-2, Dhaka', seatCapacity: 20, seatsFilled: 14,
    fees: 'BDT 8,000', feesAmount: 8000, certification: true, certificationDetails: 'Internationally recognized welding certification valid for 3 years',
    schedule: 'Mon-Fri, 9:00 AM - 5:00 PM', trainerInfo: 'Engr. Mohammad Ali - 15 years welding experience, AWS Certified',
    destinationCountry: 'Saudi Arabia', featured: true, published: true, status: 'open',
    level: 'Intermediate', rating: 4.6, ratingCount: 48,
    curriculum: [
      { id: 'm1-1', title: 'Introduction to Welding Safety', description: 'Safety protocols, PPE usage, and workshop safety standards', order: 1, duration: '3 hours', lessons: [
        { id: 'l1-1-1', title: 'Workshop Safety Overview', type: 'video', duration: '45 min', url: '#' },
        { id: 'l1-1-2', title: 'PPE Selection & Usage', type: 'video', duration: '30 min', url: '#' },
        { id: 'l1-1-3', title: 'Safety Protocols Assessment', type: 'assignment', duration: '60 min' },
      ]},
      { id: 'm1-2', title: 'TIG Welding Fundamentals', description: 'Tungsten Inert Gas welding theory and practice', order: 2, duration: '8 hours', lessons: [
        { id: 'l1-2-1', title: 'TIG Welding Theory', type: 'video', duration: '90 min', url: '#' },
        { id: 'l1-2-2', title: 'TIG Welding Safety & Setup', type: 'pdf', duration: '30 min' },
        { id: 'l1-2-3', title: 'TIG Practice: Stainless Steel', type: 'assignment', duration: '4 hours' },
      ]},
      { id: 'm1-3', title: 'MIG & Arc Welding', description: 'Metal Inert Gas and Arc welding techniques for pipeline work', order: 3, duration: '10 hours', lessons: [
        { id: 'l1-3-1', title: 'MIG Welding Overview', type: 'video', duration: '60 min', url: '#' },
        { id: 'l1-3-2', title: 'Arc Welding Techniques', type: 'video', duration: '60 min', url: '#' },
        { id: 'l1-3-3', title: 'Blueprint Reading for Welders', type: 'pdf', duration: '45 min' },
      ]},
    ],
    assessment: { id: 'as1', title: 'Welding Certification Exam', description: 'Final assessment covering all welding techniques and safety', passMark: 70, totalMarks: 100, duration: '60 minutes', questions: [
      { id: 'q1-1', question: 'What does TIG stand for in welding?', options: ['Tungsten Inert Gas', 'Thermal Induction Gas', 'Titanum Inert Gas', 'Tungsten Intermittent Gas'], correctAnswer: 0, marks: 20 },
      { id: 'q1-2', question: 'Which PPE is mandatory for arc welding?', options: ['Safety goggles only', 'Full face shield and leather gloves', 'Sunglasses', 'Canvas apron'], correctAnswer: 1, marks: 20 },
      { id: 'q1-3', question: 'What is the primary shielding gas used in MIG welding?', options: ['Oxygen', 'Argon or Argon/CO2 mix', 'Nitrogen', 'Helium only'], correctAnswer: 1, marks: 20 },
      { id: 'q1-4', question: 'What does a blue print reading symbol with a triangle indicate?', options: ['Weld joint type', 'Surface finish', 'Material grade', 'Dimension tolerance'], correctAnswer: 0, marks: 20 },
      { id: 'q1-5', question: 'What is the correct procedure for extinguishing a welding fire?', options: ['Use water', 'Use Class D fire extinguisher', 'Use sand or dry powder', 'Blow it out'], correctAnswer: 2, marks: 20 },
    ]},
    createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'tc2', title: 'Professional Driving & Safety Course', category: 'Driving', agencyId: 'u9', agencyName: 'BMET Training Institute',
    description: 'Intensive driving course designed for overseas employment in the Middle East. Covers heavy vehicle operation, defensive driving, GPS navigation, and basic vehicle maintenance. The course includes both classroom theory and extensive practical driving sessions. Candidates also receive training on Middle Eastern traffic laws, road signs, and cultural norms related to driving. Successful candidates receive a BMET-certified driving qualification.',
    skills: ['Heavy Vehicle Operation', 'Defensive Driving', 'GPS Navigation', 'Vehicle Maintenance', 'Traffic Laws'],
    qualifications: 'Valid driving license, minimum 2 years driving experience', duration: '21 Days', durationDays: 21,
    mode: 'Offline', location: 'Eskaton, Dhaka', seatCapacity: 15, seatsFilled: 8,
    fees: 'Free', feesAmount: 0, certification: true, certificationDetails: 'BMET Certified Driving Qualification',
    schedule: 'Sat-Thu, 8:00 AM - 4:00 PM', trainerInfo: 'Md. Jahangir Alam - Former Saudi Arabia transport supervisor',
    destinationCountry: 'Saudi Arabia', featured: true, published: true, status: 'open',
    level: 'Beginner', rating: 4.3, ratingCount: 35,
    curriculum: [
      { id: 'm2-1', title: 'Traffic Laws & Road Signs', description: 'Middle Eastern traffic regulations and international road signs', order: 1, duration: '4 hours', lessons: [
        { id: 'l2-1-1', title: 'Saudi Traffic Law Overview', type: 'video', duration: '60 min', url: '#' },
        { id: 'l2-1-2', title: 'International Road Signs', type: 'pdf', duration: '30 min' },
        { id: 'l2-1-3', title: 'Traffic Law Quiz', type: 'assignment', duration: '30 min' },
      ]},
      { id: 'm2-2', title: 'Defensive Driving Techniques', description: 'Safe driving practices for highway and urban conditions', order: 2, duration: '6 hours', lessons: [
        { id: 'l2-2-1', title: 'Defensive Driving Principles', type: 'video', duration: '45 min', url: '#' },
        { id: 'l2-2-2', title: 'Hazard Perception Training', type: 'video', duration: '40 min', url: '#' },
      ]},
      { id: 'm2-3', title: 'GPS Navigation & Vehicle Maintenance', description: 'Using GPS systems and basic vehicle upkeep', order: 3, duration: '5 hours', lessons: [
        { id: 'l2-3-1', title: 'GPS Navigation Systems', type: 'video', duration: '35 min', url: '#' },
        { id: 'l2-3-2', title: 'Basic Vehicle Maintenance', type: 'pdf', duration: '45 min' },
        { id: 'l2-3-3', title: 'Route Planning Exercise', type: 'assignment', duration: '90 min' },
      ]},
    ],
    assessment: { id: 'as2', title: 'Driving Safety Assessment', description: 'Knowledge test on traffic laws and defensive driving', passMark: 60, totalMarks: 100, duration: '45 minutes', questions: [
      { id: 'q2-1', question: 'What is the speed limit in urban areas in Saudi Arabia?', options: ['40 km/h', '60 km/h', '80 km/h', '100 km/h'], correctAnswer: 2, marks: 25 },
      { id: 'q2-2', question: 'What does a red triangle sign indicate?', options: ['Stop', 'Warning/Hazard', 'No Entry', 'Speed Limit'], correctAnswer: 1, marks: 25 },
      { id: 'q2-3', question: 'When should you use your hazard lights?', options: ['When parking', 'When driving in rain', 'When your vehicle is disabled or in emergency', 'When changing lanes'], correctAnswer: 2, marks: 25 },
      { id: 'q2-4', question: 'What is the safe following distance at highway speed?', options: ['1 second', '2 seconds', '3 seconds', '5 seconds'], correctAnswer: 2, marks: 25 },
    ]},
    createdAt: '2025-02-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'tc3', title: 'Nursing Assistant Certification', category: 'Nursing', agencyId: 'u9', agencyName: 'BMET Training Institute',
    description: 'A government-subsidized nursing assistant training program designed for candidates seeking overseas nursing positions. The curriculum covers patient care fundamentals, medication administration, IV therapy, emergency response, and infection control. Includes clinical practice at partnered hospitals. This certification is recognized by healthcare authorities in Malaysia, Singapore, and Middle Eastern countries.',
    skills: ['Patient Care', 'IV Therapy', 'Medication Administration', 'Emergency Response', 'Infection Control'],
    qualifications: 'HSC pass with Science background, age 21-40', duration: '45 Days', durationDays: 45,
    mode: 'Offline', location: 'Eskaton, Dhaka', seatCapacity: 25, seatsFilled: 18,
    fees: 'Free', feesAmount: 0, certification: true, certificationDetails: 'Government-recognized Nursing Assistant Certificate',
    schedule: 'Sat-Thu, 9:00 AM - 5:00 PM', trainerInfo: 'Dr. Salma Begum - Senior Nurse Educator, BSc Nursing',
    destinationCountry: 'Malaysia', featured: true, published: true, status: 'open',
    level: 'Intermediate', rating: 4.8, ratingCount: 72,
    curriculum: [
      { id: 'm3-1', title: 'Patient Care Fundamentals', description: 'Basic patient care, vital signs, and hygiene protocols', order: 1, duration: '12 hours', lessons: [
        { id: 'l3-1-1', title: 'Patient Assessment Basics', type: 'video', duration: '60 min', url: '#' },
        { id: 'l3-1-2', title: 'Vital Signs Measurement', type: 'video', duration: '45 min', url: '#' },
        { id: 'l3-1-3', title: 'Patient Hygiene Protocol', type: 'pdf', duration: '30 min' },
      ]},
      { id: 'm3-2', title: 'Medication & IV Therapy', description: 'Medication administration and intravenous therapy procedures', order: 2, duration: '10 hours', lessons: [
        { id: 'l3-2-1', title: 'Medication Administration Safety', type: 'video', duration: '50 min', url: '#' },
        { id: 'l3-2-2', title: 'IV Therapy Setup & Monitoring', type: 'video', duration: '55 min', url: '#' },
        { id: 'l3-2-3', title: 'Medication Calculation Exercise', type: 'assignment', duration: '60 min' },
      ]},
      { id: 'm3-3', title: 'Emergency Response & Infection Control', description: 'Emergency procedures and infection prevention', order: 3, duration: '8 hours', lessons: [
        { id: 'l3-3-1', title: 'Emergency Response Protocols', type: 'video', duration: '60 min', url: '#' },
        { id: 'l3-3-2', title: 'Infection Control Guidelines', type: 'pdf', duration: '30 min' },
        { id: 'l3-3-3', title: 'CPR & First Aid Practice', type: 'assignment', duration: '120 min' },
      ]},
    ],
    assessment: { id: 'as3', title: 'Nursing Competency Exam', description: 'Comprehensive assessment of nursing knowledge and skills', passMark: 65, totalMarks: 100, duration: '90 minutes', questions: [
      { id: 'q3-1', question: 'What is the normal range for adult blood pressure?', options: ['80/40 mmHg', '120/80 mmHg', '160/100 mmHg', '200/120 mmHg'], correctAnswer: 1, marks: 20 },
      { id: 'q3-2', question: 'What are the 5 rights of medication administration?', options: ['Right patient, drug, dose, route, time', 'Right doctor, nurse, pharmacy, room, bed', 'Right syringe, needle, vial, label, bag', 'Right hand, arm, leg, eye, ear'], correctAnswer: 0, marks: 20 },
      { id: 'q3-3', question: 'What is the first step in infection control?', options: ['Wearing gloves', 'Hand hygiene', 'Wearing a mask', 'Using disinfectant'], correctAnswer: 1, marks: 20 },
      { id: 'q3-4', question: 'What does IV stand for?', options: ['Intravenous', 'Intravascular', 'Intravital', 'Intraventricular'], correctAnswer: 0, marks: 20 },
      { id: 'q3-5', question: 'What is the ABC of emergency response?', options: ['Airway, Breathing, Circulation', 'Assess, Bandage, Carry', 'Alert, Back, Chest', 'Arm, Body, Cranium'], correctAnswer: 0, marks: 20 },
    ]},
    createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z'
  },
  {
    id: 'tc4', title: 'Culinary Arts & Food Safety', category: 'Hospitality', agencyId: 'u8', agencyName: 'TechSkill Training Center',
    description: 'Professional culinary training for aspiring chefs targeting hospitality jobs in UAE, Qatar, and Saudi Arabia. Covers international cuisine preparation, food safety standards (HACCP), kitchen management, menu planning, and presentation techniques. The course includes live kitchen sessions where students prepare meals for real service. Graduates receive a culinary certification recognized by international hotel chains.',
    skills: ['International Cuisine', 'Food Safety (HACCP)', 'Kitchen Management', 'Menu Planning', 'Food Presentation'],
    qualifications: 'Minimum SSC pass, basic cooking experience', duration: '30 Days', durationDays: 30,
    mode: 'Offline', location: 'Gulshan-2, Dhaka', seatCapacity: 12, seatsFilled: 6,
    fees: 'BDT 12,000', feesAmount: 12000, certification: true, certificationDetails: 'HACCP-certified Culinary Diploma',
    schedule: 'Mon-Fri, 10:00 AM - 6:00 PM', trainerInfo: 'Chef Rashid Ahmed - 12 years experience in 5-star hotels',
    destinationCountry: 'UAE', featured: true, published: true, status: 'open',
    level: 'Intermediate', rating: 4.5, ratingCount: 28,
    curriculum: [
      { id: 'm4-1', title: 'Food Safety & HACCP', description: 'Food safety standards and HACCP certification basics', order: 1, duration: '6 hours', lessons: [
        { id: 'l4-1-1', title: 'HACCP Principles Overview', type: 'video', duration: '50 min', url: '#' },
        { id: 'l4-1-2', title: 'Food Safety Regulations', type: 'pdf', duration: '30 min' },
        { id: 'l4-1-3', title: 'Food Safety Audit Simulation', type: 'assignment', duration: '90 min' },
      ]},
      { id: 'm4-2', title: 'International Cuisine Techniques', description: 'South Asian and Middle Eastern cooking methods', order: 2, duration: '12 hours', lessons: [
        { id: 'l4-2-1', title: 'Middle Eastern Cuisine Basics', type: 'video', duration: '60 min', url: '#' },
        { id: 'l4-2-2', title: 'South Asian Cooking Techniques', type: 'video', duration: '55 min', url: '#' },
        { id: 'l4-2-3', title: 'Recipe Standardization', type: 'assignment', duration: '120 min' },
      ]},
      { id: 'm4-3', title: 'Kitchen Management & Menu Planning', description: 'Kitchen operations, menu design, and presentation', order: 3, duration: '8 hours', lessons: [
        { id: 'l4-3-1', title: 'Kitchen Operations Management', type: 'video', duration: '45 min', url: '#' },
        { id: 'l4-3-2', title: 'Menu Planning & Costing', type: 'pdf', duration: '30 min' },
      ]},
    ],
    assessment: { id: 'as4', title: 'Culinary Skills Assessment', description: 'Test covering food safety and culinary knowledge', passMark: 60, totalMarks: 100, duration: '45 minutes', questions: [
      { id: 'q4-1', question: 'What does HACCP stand for?', options: ['Hazard Analysis Critical Control Points', 'Health And Culinary Control Plan', 'Hygiene And Cooking Certification Program', 'Hazard Assessment Culinary Control Protocol'], correctAnswer: 0, marks: 25 },
      { id: 'q4-2', question: 'What is the minimum safe internal temperature for cooked poultry?', options: ['55°C', '63°C', '74°C', '85°C'], correctAnswer: 2, marks: 25 },
      { id: 'q4-3', question: 'What is the FIFO method in kitchen management?', options: ['First In First Out', 'Fresh Ingredients First Option', 'Food Is For Orders', 'Fast Inventory Food Output'], correctAnswer: 0, marks: 25 },
      { id: 'q4-4', question: 'What is a mis en place?', options: ['A cooking technique', 'Everything in its place / preparation', 'A type of knife cut', 'A French dish'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-02-15T10:00:00Z', updatedAt: '2025-03-14T10:00:00Z'
  },
  {
    id: 'tc5', title: 'Electrician Trade Certification', category: 'Electrician', agencyId: 'u8', agencyName: 'TechSkill Training Center',
    description: 'Trade certification course for electricians seeking employment in Qatar, Saudi Arabia, and Kuwait. Training covers industrial and residential electrical systems, panel board installation, wiring standards, motor control, and troubleshooting. Safety training per IEC standards is included. Practical sessions involve real installation projects.',
    skills: ['Electrical Wiring', 'Panel Board Installation', 'Motor Control', 'Troubleshooting', 'IEC Safety Standards'],
    qualifications: 'Minimum SSC with vocational training, 1 year experience', duration: '25 Days', durationDays: 25,
    mode: 'Offline', location: 'Gulshan-2, Dhaka', seatCapacity: 18, seatsFilled: 10,
    fees: 'BDT 7,500', feesAmount: 7500, certification: true, certificationDetails: 'Trade Certificate in Electrical Work',
    schedule: 'Mon-Sat, 9:00 AM - 4:00 PM', trainerInfo: 'Engr. Shahidul Islam - Licensed Electrical Engineer',
    destinationCountry: 'Qatar', featured: false, published: true, status: 'open',
    level: 'Intermediate', rating: 4.4, ratingCount: 22,
    curriculum: [
      { id: 'm5-1', title: 'Electrical Safety & Standards', description: 'IEC safety standards and electrical codes', order: 1, duration: '5 hours', lessons: [
        { id: 'l5-1-1', title: 'IEC Safety Standards', type: 'video', duration: '50 min', url: '#' },
        { id: 'l5-1-2', title: 'Electrical Code Reference', type: 'pdf', duration: '30 min' },
      ]},
      { id: 'm5-2', title: 'Wiring & Panel Board Installation', description: 'Residential and industrial wiring techniques', order: 2, duration: '10 hours', lessons: [
        { id: 'l5-2-1', title: 'Wiring Techniques', type: 'video', duration: '60 min', url: '#' },
        { id: 'l5-2-2', title: 'Panel Board Setup', type: 'video', duration: '55 min', url: '#' },
        { id: 'l5-2-3', title: 'Wiring Installation Project', type: 'assignment', duration: '180 min' },
      ]},
      { id: 'm5-3', title: 'Motor Control & Troubleshooting', description: 'Motor control circuits and fault diagnosis', order: 3, duration: '8 hours', lessons: [
        { id: 'l5-3-1', title: 'Motor Control Circuits', type: 'video', duration: '45 min', url: '#' },
        { id: 'l5-3-2', title: 'Troubleshooting Methods', type: 'pdf', duration: '40 min' },
      ]},
    ],
    assessment: { id: 'as5', title: 'Electrical Competency Test', description: 'Assessment of electrical knowledge and safety', passMark: 65, totalMarks: 100, duration: '60 minutes', questions: [
      { id: 'q5-1', question: 'What is the standard voltage for residential wiring in the Gulf?', options: ['110V', '220-240V', '380V', '440V'], correctAnswer: 1, marks: 25 },
      { id: 'q5-2', question: 'What does a circuit breaker do?', options: ['Increases voltage', 'Converts AC to DC', 'Protects from overcurrent', 'Stores electricity'], correctAnswer: 2, marks: 25 },
      { id: 'q5-3', question: 'What color is the earth/ground wire in standard wiring?', options: ['Red', 'Blue', 'Green/Yellow', 'Black'], correctAnswer: 2, marks: 25 },
      { id: 'q5-4', question: 'What is the purpose of a contactor in motor control?', options: ['Measure current', 'Switch motor power remotely', 'Reduce voltage', 'Convert frequency'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-02-20T10:00:00Z', updatedAt: '2025-03-08T10:00:00Z'
  },
  {
    id: 'tc6', title: 'Caregiver Training Program', category: 'Caregiving', agencyId: 'u9', agencyName: 'BMET Training Institute',
    description: 'Comprehensive caregiver training for elderly care and disability support positions in Australia, Japan, and South Korea. Covers personal care assistance, mobility support, medication management, first aid, and communication skills. English language training included for Australia-bound candidates. Practical placement at local care facilities is part of the curriculum.',
    skills: ['Elderly Care', 'Personal Care', 'Medication Management', 'First Aid', 'English Communication'],
    qualifications: 'HSC pass, good health, empathetic nature', duration: '60 Days', durationDays: 60,
    mode: 'Hybrid', location: 'Eskaton, Dhaka + Online', seatCapacity: 20, seatsFilled: 12,
    fees: 'Free', feesAmount: 0, certification: true, certificationDetails: 'Caregiver Certificate + First Aid Certificate',
    schedule: 'Sat-Thu, 9:00 AM - 3:00 PM + Online modules', trainerInfo: 'Nurjahan Akter - Certified Geriatric Care Specialist',
    destinationCountry: 'Australia', featured: false, published: true, status: 'open',
    level: 'Beginner', rating: 4.7, ratingCount: 56,
    curriculum: [
      { id: 'm6-1', title: 'Personal Care & Assistance', description: 'Daily living assistance and personal care techniques', order: 1, duration: '10 hours', lessons: [
        { id: 'l6-1-1', title: 'Personal Care Fundamentals', type: 'video', duration: '60 min', url: '#' },
        { id: 'l6-1-2', title: 'Mobility Support Techniques', type: 'video', duration: '45 min', url: '#' },
        { id: 'l6-1-3', title: 'Personal Care Practice', type: 'assignment', duration: '120 min' },
      ]},
      { id: 'm6-2', title: 'Medication & Health Monitoring', description: 'Medication management and health observation', order: 2, duration: '8 hours', lessons: [
        { id: 'l6-2-1', title: 'Medication Management Safety', type: 'video', duration: '50 min', url: '#' },
        { id: 'l6-2-2', title: 'Health Monitoring Checklist', type: 'pdf', duration: '30 min' },
      ]},
      { id: 'm6-3', title: 'First Aid & Communication', description: 'Emergency first aid and effective communication', order: 3, duration: '8 hours', lessons: [
        { id: 'l6-3-1', title: 'First Aid Essentials', type: 'video', duration: '55 min', url: '#' },
        { id: 'l6-3-2', title: 'Communication with Elderly', type: 'pdf', duration: '25 min' },
        { id: 'l6-3-3', title: 'Emergency Scenario Practice', type: 'assignment', duration: '90 min' },
      ]},
    ],
    assessment: { id: 'as6', title: 'Caregiver Competency Assessment', description: 'Knowledge test on caregiving skills', passMark: 60, totalMarks: 100, duration: '45 minutes', questions: [
      { id: 'q6-1', question: 'What is the most important aspect of elderly care?', options: ['Speed', 'Dignity and respect', 'Cost efficiency', 'Physical strength'], correctAnswer: 1, marks: 25 },
      { id: 'q6-2', question: 'When assisting with medication, you should:', options: ['Give extra dose if missed', 'Check the 5 rights', 'Crush all pills', 'Skip if patient refuses once'], correctAnswer: 1, marks: 25 },
      { id: 'q6-3', question: 'What is the first thing to do in a fall incident?', options: ['Move the person immediately', 'Check for consciousness and injuries', 'Call their family', 'Leave them on the floor'], correctAnswer: 1, marks: 25 },
      { id: 'q6-4', question: 'What does RICE stand for in first aid?', options: ['Run, Ice, Compress, Elevate', 'Rest, Ice, Compression, Elevation', 'Rest, Inspect, Cover, Examine', 'Recover, Ice, Care, Exercise'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-02-25T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
  {
    id: 'tc7', title: 'HVAC & AC Technician Training', category: 'AC Technician', agencyId: 'u8', agencyName: 'TechSkill Training Center',
    description: 'Specialized training for air conditioning and refrigeration technicians. Covers split AC, central AC, and chiller systems. Includes installation, repair, preventive maintenance, and refrigerant handling certification. Candidates gain hands-on experience with major AC brands used in the Gulf region.',
    skills: ['AC Installation', 'Central AC Systems', 'Refrigerant Handling', 'Preventive Maintenance', 'System Diagnostics'],
    qualifications: 'Minimum SSC with vocational training', duration: '30 Days', durationDays: 30,
    mode: 'Offline', location: 'Gulshan-2, Dhaka', seatCapacity: 15, seatsFilled: 5,
    fees: 'BDT 10,000', feesAmount: 10000, certification: true, certificationDetails: 'HVAC Technician Certificate + Refrigerant Handling License',
    schedule: 'Mon-Fri, 9:00 AM - 5:00 PM', trainerInfo: 'Engr. Kamal Hossain - HVAC Specialist, 10 years Gulf experience',
    destinationCountry: 'UAE', featured: false, published: true, status: 'open',
    level: 'Advanced', rating: 4.2, ratingCount: 18,
    curriculum: [
      { id: 'm7-1', title: 'AC System Fundamentals', description: 'Refrigeration cycle and AC system basics', order: 1, duration: '8 hours', lessons: [
        { id: 'l7-1-1', title: 'Refrigeration Cycle Theory', type: 'video', duration: '55 min', url: '#' },
        { id: 'l7-1-2', title: 'AC Components Overview', type: 'pdf', duration: '30 min' },
      ]},
      { id: 'm7-2', title: 'Installation & Maintenance', description: 'Split AC and central AC installation procedures', order: 2, duration: '12 hours', lessons: [
        { id: 'l7-2-1', title: 'Split AC Installation', type: 'video', duration: '70 min', url: '#' },
        { id: 'l7-2-2', title: 'Central AC Systems', type: 'video', duration: '60 min', url: '#' },
        { id: 'l7-2-3', title: 'Installation Practice', type: 'assignment', duration: '240 min' },
      ]},
      { id: 'm7-3', title: 'Diagnostics & Refrigerant Handling', description: 'Fault diagnosis and safe refrigerant procedures', order: 3, duration: '8 hours', lessons: [
        { id: 'l7-3-1', title: 'System Diagnostics', type: 'video', duration: '50 min', url: '#' },
        { id: 'l7-3-2', title: 'Refrigerant Safety', type: 'pdf', duration: '35 min' },
      ]},
    ],
    assessment: { id: 'as7', title: 'HVAC Certification Exam', description: 'Technical assessment for HVAC technicians', passMark: 70, totalMarks: 100, duration: '60 minutes', questions: [
      { id: 'q7-1', question: 'What is the function of a compressor in an AC system?', options: ['Cool the air', 'Compress refrigerant gas', 'Expand refrigerant', 'Filter the air'], correctAnswer: 1, marks: 25 },
      { id: 'q7-2', question: 'What refrigerant is most commonly used in modern AC systems?', options: ['R-22', 'R-410A', 'R-12', 'Ammonia'], correctAnswer: 1, marks: 25 },
      { id: 'q7-3', question: 'What does HVAC stand for?', options: ['High Voltage Air Conditioning', 'Heating Ventilation and Air Conditioning', 'Heavy Vehicle AC', 'Hybrid Ventilation and Cooling'], correctAnswer: 1, marks: 25 },
      { id: 'q7-4', question: 'What is superheat in AC systems?', options: ['Temperature above boiling point', 'Excessive system pressure', 'Over-charged refrigerant', 'High ambient temperature'], correctAnswer: 0, marks: 25 },
    ]},
    createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z'
  },
  {
    id: 'tc8', title: 'Scaffolding & Safety Certification', category: 'Scaffolding', agencyId: 'u9', agencyName: 'BMET Training Institute',
    description: 'Safety-focused scaffolding training for construction workers targeting Kuwait and Saudi Arabia. Covers scaffold erection, dismantling, inspection, and fall protection. Includes OSHA-aligned safety training and working at heights certification. Government-subsidized course with high placement rate.',
    skills: ['Scaffold Erection', 'Dismantling', 'Safety Inspection', 'Fall Protection', 'Working at Heights'],
    qualifications: 'Physically fit, minimum age 22', duration: '15 Days', durationDays: 15,
    mode: 'Offline', location: 'Eskaton, Dhaka', seatCapacity: 20, seatsFilled: 16,
    fees: 'Free', feesAmount: 0, certification: true, certificationDetails: 'Scaffolding Safety Certificate + OSHA Card',
    schedule: 'Sat-Thu, 8:00 AM - 2:00 PM', trainerInfo: 'Md. Faruk - Certified Safety Officer, 8 years Kuwait experience',
    destinationCountry: 'Kuwait', featured: false, published: true, status: 'open',
    level: 'Beginner', rating: 4.0, ratingCount: 15,
    curriculum: [
      { id: 'm8-1', title: 'Scaffold Safety Fundamentals', description: 'OSHA safety standards and fall protection', order: 1, duration: '4 hours', lessons: [
        { id: 'l8-1-1', title: 'OSHA Safety Standards', type: 'video', duration: '45 min', url: '#' },
        { id: 'l8-1-2', title: 'Fall Protection Equipment', type: 'pdf', duration: '25 min' },
      ]},
      { id: 'm8-2', title: 'Scaffold Erection & Dismantling', description: 'Proper scaffold construction and safe dismantling', order: 2, duration: '8 hours', lessons: [
        { id: 'l8-2-1', title: 'Scaffold Erection Steps', type: 'video', duration: '50 min', url: '#' },
        { id: 'l8-2-2', title: 'Safe Dismantling Procedures', type: 'video', duration: '40 min', url: '#' },
        { id: 'l8-2-3', title: 'Erection Practice Session', type: 'assignment', duration: '180 min' },
      ]},
      { id: 'm8-3', title: 'Inspection & Working at Heights', description: 'Scaffold inspection and working at height protocols', order: 3, duration: '6 hours', lessons: [
        { id: 'l8-3-1', title: 'Inspection Checklist', type: 'pdf', duration: '20 min' },
        { id: 'l8-3-2', title: 'Working at Heights Safety', type: 'video', duration: '40 min', url: '#' },
      ]},
    ],
    assessment: { id: 'as8', title: 'Scaffolding Safety Exam', description: 'Safety knowledge assessment for scaffolding workers', passMark: 60, totalMarks: 100, duration: '30 minutes', questions: [
      { id: 'q8-1', question: 'What is the maximum height for a free-standing scaffold?', options: ['2 meters', '3 meters', '4 meters', 'No limit'], correctAnswer: 2, marks: 25 },
      { id: 'q8-2', question: 'What must be worn when working at heights above 2m?', options: ['Hard hat only', 'Fall protection harness', 'Safety glasses', 'Gloves'], correctAnswer: 1, marks: 25 },
      { id: 'q8-3', question: 'How often should scaffolds be inspected?', options: ['Monthly', 'Weekly', 'Before each shift', 'Only after storms'], correctAnswer: 2, marks: 25 },
      { id: 'q8-4', question: 'What does OSHA stand for?', options: ['Overseas Safety & Health Association', 'Occupational Safety and Health Administration', 'Operational Security & Hazard Assessment', 'Organizational Safety & Health Authority'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-03-05T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z'
  },
  {
    id: 'tc9', title: 'Domestic Worker Orientation Program', category: 'Domestic Work', agencyId: 'u9', agencyName: 'BMET Training Institute',
    description: 'Mandatory orientation and skills training for domestic workers going to the Middle East. Covers household management, cooking, childcare, elderly care, and basic Arabic language. Includes cultural orientation, workers rights awareness, and emergency procedures. This is a BMET-required course for all domestic worker migrants.',
    skills: ['Household Management', 'Cooking', 'Childcare', 'Basic Arabic', 'Workers Rights'],
    qualifications: 'Minimum age 22, willing to work abroad', duration: '14 Days', durationDays: 14,
    mode: 'Offline', location: 'Eskaton, Dhaka', seatCapacity: 30, seatsFilled: 22,
    fees: 'Free', feesAmount: 0, certification: true, certificationDetails: 'BMET Domestic Worker Clearance Certificate',
    schedule: 'Sat-Thu, 9:00 AM - 1:00 PM', trainerInfo: 'Social Worker Team - BMET certified trainers',
    destinationCountry: 'Oman', featured: false, published: true, status: 'open',
    level: 'Beginner', rating: 4.1, ratingCount: 95,
    curriculum: [
      { id: 'm9-1', title: 'Household Management & Cooking', description: 'Home management skills and Middle Eastern cooking', order: 1, duration: '6 hours', lessons: [
        { id: 'l9-1-1', title: 'Household Management Basics', type: 'video', duration: '40 min', url: '#' },
        { id: 'l9-1-2', title: 'Middle Eastern Cooking Basics', type: 'video', duration: '50 min', url: '#' },
      ]},
      { id: 'm9-2', title: 'Childcare & Elderly Care', description: 'Care techniques for children and elderly', order: 2, duration: '6 hours', lessons: [
        { id: 'l9-2-1', title: 'Childcare Essentials', type: 'video', duration: '45 min', url: '#' },
        { id: 'l9-2-2', title: 'Elderly Care Basics', type: 'pdf', duration: '30 min' },
        { id: 'l9-2-3', title: 'Care Scenario Practice', type: 'assignment', duration: '60 min' },
      ]},
      { id: 'm9-3', title: 'Arabic Language & Workers Rights', description: 'Basic Arabic communication and legal rights', order: 3, duration: '6 hours', lessons: [
        { id: 'l9-3-1', title: 'Basic Arabic Phrases', type: 'video', duration: '40 min', url: '#' },
        { id: 'l9-3-2', title: 'Workers Rights & Safety', type: 'pdf', duration: '35 min' },
      ]},
    ],
    assessment: { id: 'as9', title: 'Domestic Worker Readiness Test', description: 'Assessment of readiness for domestic work abroad', passMark: 60, totalMarks: 100, duration: '30 minutes', questions: [
      { id: 'q9-1', question: 'What is the Arabic word for "hello"?', options: ['Shukran', 'Marhaba', 'Ma as-salama', 'Naam'], correctAnswer: 1, marks: 25 },
      { id: 'q9-2', question: 'What should you do if your employer is abusive?', options: ['Continue working', 'Contact your embassy or helpline', 'Argue with them', 'Leave without telling anyone'], correctAnswer: 1, marks: 25 },
      { id: 'q9-3', question: 'What is the safe temperature for storing cooked food?', options: ['Room temperature', 'Below 5°C or above 60°C', 'Below 20°C', 'Any temperature'], correctAnswer: 1, marks: 25 },
      { id: 'q9-4', question: 'When caring for a child, what is most important?', options: ['Discipline', 'Safety and supervision', 'Entertainment', 'Academic learning'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-03-08T10:00:00Z', updatedAt: '2025-03-22T10:00:00Z'
  },
  {
    id: 'tc10', title: 'Online Plumbing Skills Upgrade', category: 'Plumbing', agencyId: 'u8', agencyName: 'TechSkill Training Center',
    description: 'An online skills upgrade course for experienced plumbers seeking international placements. Covers modern plumbing techniques, water supply systems, drainage design, swimming pool maintenance, and international plumbing codes. Includes video tutorials and virtual lab simulations. Final assessment is conducted in-person.',
    skills: ['Modern Plumbing', 'Drainage Systems', 'Pool Maintenance', 'International Codes', 'Water Supply Design'],
    qualifications: 'Existing plumbing experience or vocational certificate', duration: '20 Days', durationDays: 20,
    mode: 'Online', location: 'Online (Assessment at Gulshan-2, Dhaka)', seatCapacity: 40, seatsFilled: 15,
    fees: 'BDT 4,000', feesAmount: 4000, certification: true, certificationDetails: 'Plumbing Skills Certificate',
    schedule: 'Self-paced + Weekly live sessions (Sat 10AM-12PM)', trainerInfo: 'Engr. Rafiqul Islam - Plumbing Consultant',
    featured: false, published: true, status: 'open',
    level: 'Advanced', rating: 4.3, ratingCount: 20,
    curriculum: [
      { id: 'm10-1', title: 'Modern Plumbing Techniques', description: 'Advanced plumbing methods and tools', order: 1, duration: '6 hours', lessons: [
        { id: 'l10-1-1', title: 'Modern Pipe Fitting Methods', type: 'video', duration: '50 min', url: '#' },
        { id: 'l10-1-2', title: 'Advanced Tool Usage', type: 'pdf', duration: '30 min' },
      ]},
      { id: 'm10-2', title: 'Drainage & Water Supply Design', description: 'System design for drainage and water supply', order: 2, duration: '8 hours', lessons: [
        { id: 'l10-2-1', title: 'Drainage System Design', type: 'video', duration: '55 min', url: '#' },
        { id: 'l10-2-2', title: 'Water Supply Systems', type: 'video', duration: '50 min', url: '#' },
        { id: 'l10-2-3', title: 'Design Calculation Exercise', type: 'assignment', duration: '90 min' },
      ]},
      { id: 'm10-3', title: 'Pool Maintenance & International Codes', description: 'Swimming pool systems and international plumbing codes', order: 3, duration: '6 hours', lessons: [
        { id: 'l10-3-1', title: 'Pool Maintenance Guide', type: 'video', duration: '40 min', url: '#' },
        { id: 'l10-3-2', title: 'International Plumbing Codes', type: 'pdf', duration: '35 min' },
      ]},
    ],
    assessment: { id: 'as10', title: 'Plumbing Skills Certification', description: 'Assessment of plumbing knowledge and skills', passMark: 65, totalMarks: 100, duration: '45 minutes', questions: [
      { id: 'q10-1', question: 'What is the standard slope for a drainage pipe?', options: ['1/4 inch per foot', '1/8 inch per foot', '1/2 inch per foot', '1 inch per foot'], correctAnswer: 0, marks: 25 },
      { id: 'q10-2', question: 'What type of pipe is used for hot water supply?', options: ['PVC', 'CPVC or PPR', 'Galvanized iron only', 'Clay pipe'], correctAnswer: 1, marks: 25 },
      { id: 'q10-3', question: 'What is a P-trap used for?', options: ['Pressure regulation', 'Prevent sewer gas entry', 'Increase water flow', 'Filter debris'], correctAnswer: 1, marks: 25 },
      { id: 'q10-4', question: 'What is the minimum pipe size for a main water supply line?', options: ['1/2 inch', '3/4 inch', '1 inch', '2 inches'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-03-10T10:00:00Z', updatedAt: '2025-03-24T10:00:00Z'
  }
];

// ===== Training Enrollments Mock Data (Enhanced with progress tracking) =====
const mockTrainingEnrollments: TrainingEnrollment[] = [
  {
    id: 'te1', courseId: 'tc1', candidateId: 'u1', agencyId: 'u8',
    status: 'completed', enrollmentType: 'recruiter_assigned', batch: 'WEL-2025-B1',
    attendance: 95, performanceRating: 4, candidateFeedback: 'Excellent training program. Instructors were very knowledgeable.',
    agencyRemarks: 'Good performance. Ready for deployment.', certificateUrl: '#',
    applicationId: 'a1', enrolledAt: '2025-03-03T10:00:00Z', completedAt: '2025-04-02T10:00:00Z',
    progress: 100, completedLessons: ['l1-1-1','l1-1-2','l1-1-3','l1-2-1','l1-2-2','l1-2-3','l1-3-1','l1-3-2','l1-3-3'],
    completedModules: ['m1-1','m1-2','m1-3'], assessmentScore: 85, assessmentAttemptedAt: '2025-04-01T10:00:00Z'
  },
  {
    id: 'te2', courseId: 'tc4', candidateId: 'u2', agencyId: 'u8',
    status: 'ongoing', enrollmentType: 'recruiter_assigned', batch: 'HOS-2025-B1',
    attendance: 80, performanceRating: 0,
    applicationId: 'a2', enrolledAt: '2025-03-07T10:00:00Z',
    progress: 45, completedLessons: ['l4-1-1','l4-1-2','l4-1-3','l4-2-1'],
    completedModules: ['m4-1']
  },
  {
    id: 'te3', courseId: 'tc3', candidateId: 'u3', agencyId: 'u9',
    status: 'certified', enrollmentType: 'self', batch: 'NUR-2025-B2',
    attendance: 100, performanceRating: 5, candidateFeedback: 'The nursing training was comprehensive and well-structured. Helped me pass the Malaysia licensing exam.',
    agencyRemarks: 'Outstanding candidate. Top of the class.', certificateUrl: '#',
    enrolledAt: '2025-02-15T10:00:00Z', completedAt: '2025-04-01T10:00:00Z',
    progress: 100, completedLessons: ['l3-1-1','l3-1-2','l3-1-3','l3-2-1','l3-2-2','l3-2-3','l3-3-1','l3-3-2','l3-3-3'],
    completedModules: ['m3-1','m3-2','m3-3'], assessmentScore: 92, assessmentAttemptedAt: '2025-03-30T10:00:00Z',
    certificateGeneratedAt: '2025-04-01T10:00:00Z'
  },
  {
    id: 'te4', courseId: 'tc2', candidateId: 'u4', agencyId: 'u9',
    status: 'pending', enrollmentType: 'self',
    enrolledAt: '2025-03-20T10:00:00Z',
    progress: 0, completedLessons: [], completedModules: []
  },
  {
    id: 'te5', courseId: 'tc9', candidateId: 'u5', agencyId: 'u9',
    status: 'completed', enrollmentType: 'recruiter_assigned', batch: 'DOM-2025-B3',
    attendance: 92, performanceRating: 4, candidateFeedback: 'Good orientation. The Arabic language basics were very helpful.',
    agencyRemarks: 'Completed successfully. Culturally prepared.', certificateUrl: '#',
    applicationId: 'a8', enrolledAt: '2025-03-15T10:00:00Z', completedAt: '2025-03-29T10:00:00Z',
    progress: 100, completedLessons: ['l9-1-1','l9-1-2','l9-2-1','l9-2-2','l9-2-3','l9-3-1','l9-3-2'],
    completedModules: ['m9-1','m9-2','m9-3'], assessmentScore: 75, assessmentAttemptedAt: '2025-03-28T10:00:00Z'
  },
  {
    id: 'te6', courseId: 'tc6', candidateId: 'u5', agencyId: 'u9',
    status: 'pending', enrollmentType: 'self',
    enrolledAt: '2025-03-22T10:00:00Z',
    progress: 0, completedLessons: [], completedModules: []
  }
];

// ===== Returnee Migrants (Enhanced) =====
const mockReturnees: ReturneeMigrant[] = [
  {
    id: 'r1', userId: 'u2', passportNo: 'CD9876543', fullName: 'Karim Hossain', age: 36,
    previousCountry: 'UAE', previousJobRole: 'Chef',
    experienceYears: 5, experienceDetails: 'Worked as Sous Chef at Hilton Dubai Creek for 5 years. Managed a team of 8 kitchen staff, handled menu planning and food procurement.',
    skills: ['Cooking', 'Kitchen Management', 'Menu Planning', 'Food Safety', 'HACCP'], available: true,
    approvalStatus: 'approved', approvedBy: 'u14', approvedAt: '2025-02-02T10:00:00Z',
    createdAt: '2025-02-01T10:00:00Z'
  },
  {
    id: 'r2', userId: 'u5', passportNo: 'IJ3334455', fullName: 'Nasreen Akter', age: 31,
    previousCountry: 'Saudi Arabia', previousJobRole: 'Domestic Worker',
    experienceYears: 3, experienceDetails: 'Worked for a Saudi family in Jeddah for 3 years. Managed household operations, cooking, and childcare for a family of 6.',
    skills: ['Household Management', 'Cooking', 'Childcare', 'Arabic Communication'], available: true,
    approvalStatus: 'approved', approvedBy: 'u14', approvedAt: '2025-02-06T10:00:00Z',
    createdAt: '2025-02-05T10:00:00Z'
  },
  {
    id: 'r3', userId: 'u1', passportNo: 'AB1234567', fullName: 'Rahim Uddin', age: 32,
    previousCountry: 'Malaysia', previousJobRole: 'Welder',
    experienceYears: 4, experienceDetails: 'Worked on petrochemical plant construction in Johor Bahru. Specialized in TIG welding for stainless steel pipelines.',
    skills: ['TIG Welding', 'MIG Welding', 'Pipe Welding', 'Blueprint Reading'], available: true,
    approvalStatus: 'approved', approvedBy: 'u14', approvedAt: '2025-02-11T10:00:00Z',
    createdAt: '2025-02-10T10:00:00Z'
  },
  {
    id: 'r4', userId: 'u4', passportNo: 'GH7778899', fullName: 'Alam Mia', age: 35,
    previousCountry: 'Saudi Arabia', previousJobRole: 'Driver',
    experienceYears: 7, experienceDetails: 'Worked as heavy vehicle driver for a logistics company in Riyadh for 7 years. Experienced in long-haul routes across the Kingdom, GPS navigation, and vehicle maintenance.',
    skills: ['Heavy Vehicle Driving', 'GPS Navigation', 'Vehicle Maintenance', 'Defensive Driving', 'Arabic Communication'], available: true,
    certificationFile: 'Saudi_Driving_License_gh7778899.pdf',
    approvalStatus: 'pending',
    createdAt: '2025-03-25T10:00:00Z'
  }
];

const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'u1', title: 'Application Update', message: 'Your application for Senior Welder has been moved to Visa Processing stage.', type: 'success', read: false, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n2', userId: 'u1', title: 'Training Completed', message: 'Your welding training at TechSkill Training Center has been marked as completed.', type: 'success', read: false, createdAt: '2025-03-18T10:00:00Z' },
  { id: 'n3', userId: 'u2', title: 'Training Enrollment', message: 'You have been enrolled in Culinary Arts & Food Safety training at TechSkill Training Center.', type: 'info', read: true, createdAt: '2025-03-15T10:00:00Z' },
  { id: 'n4', userId: 'u6', title: 'New Application', message: 'Rahim Uddin has applied for your Scaffold Builder position.', type: 'info', read: false, createdAt: '2025-03-16T10:00:00Z' },
  { id: 'n5', userId: 'u6', title: 'Visa Update', message: 'VisaPro Services has updated visa status to Processing for Rahim Uddin.', type: 'info', read: true, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n6', userId: 'u3', title: 'Application Completed', message: 'Congratulations! Your application for Registered Nurse - Hospital has been completed. Ticket has been issued.', type: 'success', read: false, createdAt: '2025-03-25T10:00:00Z' },
  { id: 'n7', userId: 'u8', title: 'New Training Assignment', message: 'Rahim Uddin has been assigned to your training center for Welding certification.', type: 'info', read: true, createdAt: '2025-03-05T10:00:00Z' },
  { id: 'n8', userId: 'u10', title: 'New Visa Assignment', message: 'A candidate has been assigned for visa processing.', type: 'info', read: false, createdAt: '2025-03-19T10:00:00Z' },
  { id: 'n9', userId: 'u12', title: 'Ticket Processing Complete', message: 'Ticket for Fatima Begum (Malaysia) has been issued successfully.', type: 'success', read: true, createdAt: '2025-03-25T10:00:00Z' },
  { id: 'n10', userId: 'u4', title: 'Application Under Review', message: 'Your application for Heavy Vehicle Driver position is under screening.', type: 'info', read: false, createdAt: '2025-03-11T10:00:00Z' },
  { id: 'n11', userId: 'u4', title: 'Enrollment Confirmed', message: 'Your enrollment for Professional Driving & Safety Course has been confirmed.', type: 'success', read: false, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n12', userId: 'u3', title: 'Training Certification', message: 'Congratulations! You have been certified for Nursing Assistant Certification.', type: 'success', read: false, createdAt: '2025-04-01T10:00:00Z' },
];

// ===== Mock Training Assignments =====
const mockTrainingAssignments: TrainingAssignment[] = [
  {
    id: 'ta1', candidateId: 'u1', jobId: 'j1', recruiterId: 'u6', trainingAgencyId: 'u8',
    requiredSkill: 'Welding', remarks: 'Candidate needs advanced welding certification for oil & gas project', deadline: '2025-05-30',
    status: 'course_assigned', assignedCourseId: 'tc1', assignedBatch: 'WEL-2025-B3', startDate: '2025-04-01', endDate: '2025-04-30',
    createdAt: '2025-03-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'ta2', candidateId: 'u2', jobId: 'j2', recruiterId: 'u6', trainingAgencyId: 'u8',
    requiredSkill: 'Hospitality', remarks: 'Need HACCP certification for hotel chef position', deadline: '2025-06-15',
    status: 'pending',
    createdAt: '2025-03-06T10:00:00Z', updatedAt: '2025-03-06T10:00:00Z'
  },
  {
    id: 'ta3', candidateId: 'u1', jobId: 'j7', recruiterId: 'u6', trainingAgencyId: 'u8',
    requiredSkill: 'Scaffolding', remarks: 'Safety certification required before deployment', deadline: '2025-06-01',
    status: 'pending',
    createdAt: '2025-03-16T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
];

// ===== Mock BMET Registrations =====
const mockBMETRegistrations: BMETRegistration[] = [
  {
    id: 'bmet1', userId: 'u1',
    fullNameEnglish: 'Rahim Uddin', fatherName: 'Abdul Karim', motherName: 'Ayesha Begum',
    gender: 'Male', dateOfBirth: '1992-05-15', maritalStatus: 'Married', nationality: 'Bangladeshi',
    religion: 'Islam', nidNumber: '1992151234', birthRegNumber: 'BR-1992-DHK-12345',
    passportNumber: 'AB1234567', passportType: 'Ordinary', passportIssueDate: '2023-01-10', passportExpiryDate: '2033-01-09',
    occupationCategory: 'Welding', skillType: 'Skilled', yearsOfExperience: 5, previousOverseasExperience: true, preferredCountry: 'Saudi Arabia',
    passportCopy: 'passport_AB1234567.pdf', nidCopy: 'nid_1992151234.pdf', passportPhoto: 'photo_rahim.jpg',
    paymentMethod: 'bkash', paymentStatus: 'completed', paymentAmount: 500, paymentTransactionId: 'TXN8K5M3N2', paymentDate: '2025-03-05T10:00:00Z',
    status: 'approved', registrationId: 'BMET-2025-001234', submittedAt: '2025-03-05T09:30:00Z',
    reviewedBy: 'u14', reviewedAt: '2025-03-07T14:00:00Z',
    smartCardGenerated: true, smartCardGeneratedAt: '2025-03-07T14:30:00Z',
    qrCodeData: 'BMET-2025-001234|RAHIM UDDIN|AB1234567|https://verify.bmet.gov.bd/BMET-2025-001234',
    registrationValidity: '2028-03-07',
    createdAt: '2025-03-04T10:00:00Z', updatedAt: '2025-03-07T14:30:00Z'
  },
  {
    id: 'bmet2', userId: 'u3',
    fullNameEnglish: 'Fatima Begum', fatherName: 'Mohammad Ali', motherName: 'Rahima Begum',
    gender: 'Female', dateOfBirth: '1995-03-08', maritalStatus: 'Single', nationality: 'Bangladeshi',
    religion: 'Islam', nidNumber: '1995081234', birthRegNumber: 'BR-1995-DHK-67890',
    passportNumber: 'EF5551234', passportType: 'Ordinary', passportIssueDate: '2022-06-15', passportExpiryDate: '2032-06-14',
    occupationCategory: 'Nursing', skillType: 'Skilled', yearsOfExperience: 4, previousOverseasExperience: false, preferredCountry: 'Malaysia',
    passportCopy: 'passport_EF5551234.pdf', nidCopy: 'nid_1995081234.pdf', passportPhoto: 'photo_fatima.jpg',
    trainingCertificate: 'nursing_cert_fatima.pdf',
    paymentMethod: 'nagad', paymentStatus: 'completed', paymentAmount: 500, paymentTransactionId: 'TXN2P7Q4R1', paymentDate: '2025-03-10T11:00:00Z',
    status: 'under_review', registrationId: 'BMET-2025-001235', submittedAt: '2025-03-10T10:30:00Z',
    createdAt: '2025-03-09T10:00:00Z', updatedAt: '2025-03-10T11:00:00Z'
  },
  {
    id: 'bmet3', userId: 'u4',
    fullNameEnglish: 'Alam Mia', fatherName: 'Shahid Mia', motherName: 'Kohinoor Begum',
    gender: 'Male', dateOfBirth: '1990-07-22', maritalStatus: 'Married', nationality: 'Bangladeshi',
    religion: 'Islam', nidNumber: '1990221234', birthRegNumber: 'BR-1990-CTG-11223',
    passportNumber: 'GH7778899', passportType: 'Ordinary', passportIssueDate: '2023-09-01', passportExpiryDate: '2033-08-31',
    occupationCategory: 'Driving', skillType: 'Skilled', yearsOfExperience: 7, previousOverseasExperience: true, preferredCountry: 'Saudi Arabia',
    passportCopy: 'passport_GH7778899.pdf', nidCopy: 'nid_1990221234.pdf', passportPhoto: 'photo_alam.jpg',
    experienceCertificate: 'driving_exp_alam.pdf',
    paymentMethod: 'rocket', paymentStatus: 'completed', paymentAmount: 500, paymentTransactionId: 'TXN9L3M6K2', paymentDate: '2025-03-15T14:00:00Z',
    status: 'payment_completed', registrationId: 'BMET-2025-001236', submittedAt: '2025-03-15T13:30:00Z',
    createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-15T14:00:00Z'
  },
];

// ===== Remittance Mock Data =====
const mockRemittanceTransactions: RemittanceTransaction[] = [
  {
    id: 'rem1', senderId: 'u1', senderName: 'Rahim Uddin', senderPassport: 'AB1234567',
    senderCountry: 'Saudi Arabia', senderPhone: '+966501234567',
    recipientName: 'Fatema Begum', recipientRelation: 'Mother', recipientAccount: 'BDT-1203456789',
    recipientBank: 'Dutch-Bangla Bank', recipientBranch: 'Gulshan, Dhaka', recipientPhone: '+880171234567',
    amount: 1500, currency: 'SAR', exchangeRate: 31.45, bdtAmount: 47175, fee: 15, totalDeducted: 1515,
    type: 'family_support', status: 'completed', purpose: 'Monthly family support',
    transactionRef: 'TXN-SAR-2025-001', completedAt: '2025-03-20T14:30:00Z',
    createdAt: '2025-03-20T10:00:00Z', updatedAt: '2025-03-20T14:30:00Z'
  },
  {
    id: 'rem2', senderId: 'u2', senderName: 'Karim Hossain', senderPassport: 'CD9876543',
    senderCountry: 'UAE', senderPhone: '+971501234567',
    recipientName: 'Selina Hossain', recipientRelation: 'Wife', recipientAccount: 'BDT-9876543210',
    recipientBank: 'BRAC Bank', recipientBranch: 'Dhanmondi, Dhaka', recipientPhone: '+880189876543',
    amount: 3000, currency: 'AED', exchangeRate: 32.15, bdtAmount: 96450, fee: 20, totalDeducted: 3020,
    type: 'salary_transfer', status: 'completed', purpose: 'Monthly salary transfer',
    transactionRef: 'TXN-AED-2025-002', completedAt: '2025-03-22T16:00:00Z',
    createdAt: '2025-03-22T12:00:00Z', updatedAt: '2025-03-22T16:00:00Z'
  },
  {
    id: 'rem3', senderId: 'u3', senderName: 'Fatima Begum', senderPassport: 'EF5551234',
    senderCountry: 'Malaysia', senderPhone: '+60123456789',
    recipientName: 'Abdul Karim', recipientRelation: 'Father', recipientAccount: 'BDT-5551234567',
    recipientBank: 'Sonali Bank', recipientBranch: 'Motijheel, Dhaka', recipientPhone: '+880155512345',
    amount: 800, currency: 'MYR', exchangeRate: 22.80, bdtAmount: 18240, fee: 10, totalDeducted: 810,
    type: 'savings', status: 'processing', purpose: 'Savings deposit',
    createdAt: '2025-03-25T09:00:00Z', updatedAt: '2025-03-25T09:00:00Z'
  },
  {
    id: 'rem4', senderId: 'u4', senderName: 'Alam Mia', senderPassport: 'GH7778899',
    senderCountry: 'Saudi Arabia', senderPhone: '+966509876543',
    recipientName: 'Roksana Mia', recipientRelation: 'Sister', recipientAccount: 'BDT-7778899000',
    recipientBank: 'Islami Bank Bangladesh', recipientBranch: 'Chattogram', recipientPhone: '+880167788990',
    amount: 2000, currency: 'SAR', exchangeRate: 31.45, bdtAmount: 62900, fee: 15, totalDeducted: 2015,
    type: 'emergency', status: 'pending', purpose: 'Medical emergency - hospital bills',
    remarks: 'Urgent: Father hospitalization expenses',
    createdAt: '2025-03-26T08:00:00Z', updatedAt: '2025-03-26T08:00:00Z'
  },
  {
    id: 'rem5', senderId: 'u5', senderName: 'Nasreen Akter', senderPassport: 'IJ3334455',
    senderCountry: 'Oman', senderPhone: '+96899887766',
    recipientName: 'Jahanara Akter', recipientRelation: 'Mother', recipientAccount: 'BDT-3344556677',
    recipientBank: 'Agrani Bank', recipientBranch: 'Sylhet', recipientPhone: '+880133344556',
    amount: 100, currency: 'OMR', exchangeRate: 305.20, bdtAmount: 30520, fee: 2, totalDeducted: 102,
    type: 'family_support', status: 'completed', purpose: 'Monthly family support',
    transactionRef: 'TXN-OMR-2025-005', completedAt: '2025-03-18T11:30:00Z',
    createdAt: '2025-03-18T10:00:00Z', updatedAt: '2025-03-18T11:30:00Z'
  },
  {
    id: 'rem6', senderId: 'u1', senderName: 'Rahim Uddin', senderPassport: 'AB1234567',
    senderCountry: 'Saudi Arabia', senderPhone: '+966501234567',
    recipientName: 'Kamal Uddin', recipientRelation: 'Brother', recipientAccount: 'BDT-1122334455',
    recipientBank: 'Prime Bank', recipientBranch: 'Uttara, Dhaka', recipientPhone: '+880181122334',
    amount: 500, currency: 'SAR', exchangeRate: 31.45, bdtAmount: 15725, fee: 15, totalDeducted: 515,
    type: 'business', status: 'failed', purpose: 'Business investment',
    failureReason: 'Recipient account verification failed. Please update beneficiary details.',
    createdAt: '2025-03-24T15:00:00Z', updatedAt: '2025-03-24T16:00:00Z'
  },
];

const mockRemittanceBeneficiaries: RemittanceBeneficiary[] = [
  { id: 'ben1', userId: 'u1', name: 'Fatema Begum', relation: 'Mother', bankName: 'Dutch-Bangla Bank', accountNumber: 'BDT-1203456789', branchName: 'Gulshan, Dhaka', routingNumber: '120345678', phone: '+880171234567', isDefault: true, createdAt: '2025-01-15T10:00:00Z' },
  { id: 'ben2', userId: 'u1', name: 'Kamal Uddin', relation: 'Brother', bankName: 'Prime Bank', accountNumber: 'BDT-1122334455', branchName: 'Uttara, Dhaka', routingNumber: '112233445', phone: '+880181122334', isDefault: false, createdAt: '2025-02-10T10:00:00Z' },
  { id: 'ben3', userId: 'u2', name: 'Selina Hossain', relation: 'Wife', bankName: 'BRAC Bank', accountNumber: 'BDT-9876543210', branchName: 'Dhanmondi, Dhaka', routingNumber: '987654321', phone: '+880189876543', isDefault: true, createdAt: '2025-01-20T10:00:00Z' },
  { id: 'ben4', userId: 'u3', name: 'Abdul Karim', relation: 'Father', bankName: 'Sonali Bank', accountNumber: 'BDT-5551234567', branchName: 'Motijheel, Dhaka', routingNumber: '555123456', phone: '+880155512345', isDefault: true, createdAt: '2025-02-01T10:00:00Z' },
  { id: 'ben5', userId: 'u4', name: 'Roksana Mia', relation: 'Sister', bankName: 'Islami Bank Bangladesh', accountNumber: 'BDT-7778899000', branchName: 'Chattogram', routingNumber: '777889900', phone: '+880167788990', isDefault: true, createdAt: '2025-02-10T10:00:00Z' },
  { id: 'ben6', userId: 'u5', name: 'Jahanara Akter', relation: 'Mother', bankName: 'Agrani Bank', accountNumber: 'BDT-3344556677', branchName: 'Sylhet', routingNumber: '334455667', phone: '+880133344556', isDefault: true, createdAt: '2025-02-15T10:00:00Z' },
];

// ===== Sender Accounts Mock Data (Source accounts for remittance) =====
const mockSenderAccounts: SenderAccount[] = [
  { id: 'sa1', userId: 'u1', label: 'My Al Rajhi Account', bankName: 'Al Rajhi Bank', accountNumber: 'SAR-9988776655', branchName: 'Riyadh, Saudi Arabia', balance: 12500, currency: 'SAR', country: 'Saudi Arabia', isDefault: true, createdAt: '2025-01-20T10:00:00Z' },
  { id: 'sa2', userId: 'u1', label: 'My NCB Account', bankName: 'National Commercial Bank', accountNumber: 'SAR-5544332211', branchName: 'Jeddah, Saudi Arabia', balance: 8300, currency: 'SAR', country: 'Saudi Arabia', isDefault: false, createdAt: '2025-02-15T10:00:00Z' },
  { id: 'sa3', userId: 'u2', label: 'My Emirates NBD Account', bankName: 'Emirates NBD', accountNumber: 'AED-1122334455', branchName: 'Dubai, UAE', balance: 18000, currency: 'AED', country: 'UAE', isDefault: true, createdAt: '2025-01-25T10:00:00Z' },
  { id: 'sa4', userId: 'u3', label: 'My Maybank Account', bankName: 'Maybank', accountNumber: 'MYR-6677889900', branchName: 'Kuala Lumpur, Malaysia', balance: 6500, currency: 'MYR', country: 'Malaysia', isDefault: true, createdAt: '2025-02-05T10:00:00Z' },
  { id: 'sa5', userId: 'u4', label: 'My Alinma Account', bankName: 'Alinma Bank', accountNumber: 'SAR-3344556677', branchName: 'Riyadh, Saudi Arabia', balance: 9800, currency: 'SAR', country: 'Saudi Arabia', isDefault: true, createdAt: '2025-02-12T10:00:00Z' },
  { id: 'sa6', userId: 'u5', label: 'My Bank Muscat Account', bankName: 'Bank Muscat', accountNumber: 'OMR-7788990011', branchName: 'Muscat, Oman', balance: 420, currency: 'OMR', country: 'Oman', isDefault: true, createdAt: '2025-02-18T10:00:00Z' },
  // BDT accounts for outbound remittance from Bangladesh
  { id: 'sa-bdt1', userId: 'u1', label: 'My Dutch-Bangla Account', bankName: 'Dutch-Bangla Bank', accountNumber: 'BDT-1203456789', branchName: 'Gulshan, Dhaka', balance: 250000, currency: 'BDT', country: 'Bangladesh', isDefault: false, createdAt: '2025-03-01T10:00:00Z' },
  { id: 'sa-bdt2', userId: 'u2', label: 'My BRAC Account', bankName: 'BRAC Bank', accountNumber: 'BDT-9876543210', branchName: 'Dhanmondi, Dhaka', balance: 380000, currency: 'BDT', country: 'Bangladesh', isDefault: false, createdAt: '2025-03-05T10:00:00Z' },
];

// ===== Bank Exchange Rates (for AI comparison) =====
const mockBankExchangeRates: BankExchangeRate[] = [
  // SAR rates
  { id: 'br1', bankName: 'Sonali Bank', currency: 'SAR', rate: 31.50, fee: 10, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br2', bankName: 'Dutch-Bangla Bank', currency: 'SAR', rate: 31.45, fee: 15, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br3', bankName: 'BRAC Bank', currency: 'SAR', rate: 31.40, fee: 12, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br4', bankName: 'Islami Bank Bangladesh', currency: 'SAR', rate: 31.55, fee: 8, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br5', bankName: 'Prime Bank', currency: 'SAR', rate: 31.35, fee: 18, processingTime: '2-4 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  // AED rates
  { id: 'br6', bankName: 'Sonali Bank', currency: 'AED', rate: 32.20, fee: 15, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br7', bankName: 'Dutch-Bangla Bank', currency: 'AED', rate: 32.15, fee: 20, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br8', bankName: 'BRAC Bank', currency: 'AED', rate: 32.10, fee: 18, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br9', bankName: 'Islami Bank Bangladesh', currency: 'AED', rate: 32.25, fee: 12, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  // MYR rates
  { id: 'br10', bankName: 'Sonali Bank', currency: 'MYR', rate: 22.85, fee: 8, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br11', bankName: 'Dutch-Bangla Bank', currency: 'MYR', rate: 22.80, fee: 10, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br12', bankName: 'BRAC Bank', currency: 'MYR', rate: 22.75, fee: 10, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  // OMR rates
  { id: 'br13', bankName: 'Sonali Bank', currency: 'OMR', rate: 305.30, fee: 1.5, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br14', bankName: 'Islami Bank Bangladesh', currency: 'OMR', rate: 305.20, fee: 2, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  // QAR rates
  { id: 'br15', bankName: 'Sonali Bank', currency: 'QAR', rate: 29.40, fee: 10, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br16', bankName: 'Dutch-Bangla Bank', currency: 'QAR', rate: 29.35, fee: 12, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  // KWD rates
  { id: 'br17', bankName: 'Sonali Bank', currency: 'KWD', rate: 370.60, fee: 1, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br18', bankName: 'BRAC Bank', currency: 'KWD', rate: 370.50, fee: 1.5, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  // BHD rates
  { id: 'br19', bankName: 'Sonali Bank', currency: 'BHD', rate: 299.20, fee: 1, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br20', bankName: 'Islami Bank Bangladesh', currency: 'BHD', rate: 299.10, fee: 1.5, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  // BDT outbound rates (Bangladesh to foreign)
  { id: 'br21', bankName: 'Dutch-Bangla Bank', currency: 'USD', rate: 0.0083, fee: 500, processingTime: '2-3 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br22', bankName: 'BRAC Bank', currency: 'USD', rate: 0.0082, fee: 600, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br23', bankName: 'Sonali Bank', currency: 'USD', rate: 0.0084, fee: 400, processingTime: '3-5 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br24', bankName: 'Dutch-Bangla Bank', currency: 'GBP', rate: 0.0065, fee: 500, processingTime: '2-3 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br25', bankName: 'BRAC Bank', currency: 'EUR', rate: 0.0076, fee: 600, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br26', bankName: 'Sonali Bank', currency: 'INR', rate: 0.70, fee: 300, processingTime: '2-3 days', lastUpdated: '2025-03-26T10:00:00Z' },
];

// ============ HEALTHCARE MOCK DATA ============

const mockDoctors: Doctor[] = [
  { id: 'doc1', name: 'Dr. Aminul Islam', email: 'aminul@health.bd', phone: '+8801711000001', gender: 'Male', specialty: 'General Medicine', bmdcNumber: 'BMDC-45231', qualifications: 'MBBS, FCPS (Medicine)', experience: 15, consultationFee: 500, available: true, onlineStatus: 'online', rating: 4.8, ratingCount: 234, totalConsultations: 1520, status: 'active', verifiedAt: '2025-01-10T10:00:00Z', approvedAt: '2025-01-12T10:00:00Z', createdAt: '2025-01-08T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  { id: 'doc2', name: 'Dr. Nadia Rahman', email: 'nadia@health.bd', phone: '+8801711000002', gender: 'Female', specialty: 'Gynecology', bmdcNumber: 'BMDC-38921', qualifications: 'MBBS, MS (Gynae)', experience: 12, consultationFee: 800, available: true, onlineStatus: 'online', rating: 4.9, ratingCount: 189, totalConsultations: 980, status: 'active', verifiedAt: '2025-01-15T10:00:00Z', approvedAt: '2025-01-16T10:00:00Z', createdAt: '2025-01-12T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z' },
  { id: 'doc3', name: 'Dr. Suresh Chandra', email: 'suresh@health.bd', phone: '+8801711000003', gender: 'Male', specialty: 'Cardiology', bmdcNumber: 'BMDC-51023', qualifications: 'MBBS, MD (Cardiology)', experience: 20, consultationFee: 1200, available: true, onlineStatus: 'busy', rating: 4.7, ratingCount: 312, totalConsultations: 2100, status: 'active', verifiedAt: '2025-02-01T10:00:00Z', approvedAt: '2025-02-03T10:00:00Z', createdAt: '2025-01-28T10:00:00Z', updatedAt: '2025-03-22T10:00:00Z' },
  { id: 'doc4', name: 'Dr. Farhana Akter', email: 'farhana@health.bd', phone: '+8801711000004', gender: 'Female', specialty: 'Dermatology', bmdcNumber: 'BMDC-42110', qualifications: 'MBBS, DD (Dermatology)', experience: 8, consultationFee: 600, available: true, onlineStatus: 'online', rating: 4.6, ratingCount: 156, totalConsultations: 720, status: 'active', verifiedAt: '2025-02-10T10:00:00Z', approvedAt: '2025-02-12T10:00:00Z', createdAt: '2025-02-05T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z' },
  { id: 'doc5', name: 'Dr. Imran Hossain', email: 'imran@health.bd', phone: '+8801711000005', gender: 'Male', specialty: 'Pediatrics', bmdcNumber: 'BMDC-39874', qualifications: 'MBBS, DCH', experience: 10, consultationFee: 500, available: true, onlineStatus: 'offline', rating: 4.5, ratingCount: 98, totalConsultations: 540, status: 'active', verifiedAt: '2025-02-15T10:00:00Z', approvedAt: '2025-02-17T10:00:00Z', createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z' },
  { id: 'doc6', name: 'Dr. Rashida Begum', email: 'rashida@health.bd', phone: '+8801711000006', gender: 'Female', specialty: 'Psychiatry', bmdcNumber: 'BMDC-44567', qualifications: 'MBBS, MPhil (Psychiatry)', experience: 14, consultationFee: 900, available: true, onlineStatus: 'online', rating: 4.8, ratingCount: 76, totalConsultations: 420, status: 'active', verifiedAt: '2025-03-01T10:00:00Z', approvedAt: '2025-03-03T10:00:00Z', createdAt: '2025-02-25T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  { id: 'doc7', name: 'Dr. Mahbub Alam', email: 'mahbub@health.bd', phone: '+8801711000007', gender: 'Male', specialty: 'Neurology', bmdcNumber: 'BMDC-55432', qualifications: 'MBBS, MD (Neurology)', experience: 18, consultationFee: 1500, available: false, onlineStatus: 'offline', rating: 4.9, ratingCount: 201, totalConsultations: 1340, status: 'active', verifiedAt: '2025-01-20T10:00:00Z', approvedAt: '2025-01-22T10:00:00Z', createdAt: '2025-01-18T10:00:00Z', updatedAt: '2025-03-05T10:00:00Z' },
  { id: 'doc8', name: 'Dr. Salma Khatun', email: 'salma@health.bd', phone: '+8801711000008', gender: 'Female', specialty: 'Diabetes', bmdcNumber: 'BMDC-41234', qualifications: 'MBBS, MD (Endocrinology)', experience: 11, consultationFee: 700, available: true, onlineStatus: 'online', rating: 4.7, ratingCount: 145, totalConsultations: 890, status: 'active', verifiedAt: '2025-02-20T10:00:00Z', approvedAt: '2025-02-22T10:00:00Z', createdAt: '2025-02-15T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z' },
  { id: 'doc9', name: 'Dr. Kamal Das', email: 'kamal@health.bd', phone: '+8801711000009', gender: 'Male', specialty: 'Orthopedics', bmdcNumber: 'BMDC-48901', qualifications: 'MBBS, MS (Ortho)', experience: 16, consultationFee: 1000, available: true, onlineStatus: 'busy', rating: 4.6, ratingCount: 178, totalConsultations: 1100, status: 'active', verifiedAt: '2025-01-25T10:00:00Z', approvedAt: '2025-01-27T10:00:00Z', createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z' },
  { id: 'doc10', name: 'Dr. Rabeya Sultana', email: 'rabeya@health.bd', phone: '+8801711000010', gender: 'Female', specialty: 'Gastroenterology', bmdcNumber: 'BMDC-52345', qualifications: 'MBBS, MD (Gastro)', experience: 13, consultationFee: 800, available: true, onlineStatus: 'online', rating: 4.5, ratingCount: 112, totalConsultations: 680, status: 'active', verifiedAt: '2025-03-05T10:00:00Z', approvedAt: '2025-03-07T10:00:00Z', createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  // Pending doctors (for admin approval)
  { id: 'doc11', name: 'Dr. Hasan Mahmud', email: 'hasan@health.bd', phone: '+8801711000011', gender: 'Male', specialty: 'General Medicine', bmdcNumber: 'BMDC-60001', qualifications: 'MBBS', experience: 3, consultationFee: 300, available: false, onlineStatus: 'offline', rating: 0, ratingCount: 0, totalConsultations: 0, status: 'pending', createdAt: '2025-03-20T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  { id: 'doc12', name: 'Dr. Jahanara Begum', email: 'jahanara@health.bd', phone: '+8801711000012', gender: 'Female', specialty: 'Pediatrics', bmdcNumber: 'BMDC-60002', qualifications: 'MBBS, DCH', experience: 5, consultationFee: 400, available: false, onlineStatus: 'offline', rating: 0, ratingCount: 0, totalConsultations: 0, status: 'bmdc_verified', verifiedAt: '2025-03-22T10:00:00Z', createdAt: '2025-03-18T10:00:00Z', updatedAt: '2025-03-22T10:00:00Z' },
];

const mockHealthcareProfiles: HealthcareProfile[] = [
  { id: 'hp1', userId: 'u1', fullName: 'Rahim Uddin', gender: 'Male', dateOfBirth: '1992-05-15', bloodGroup: 'O+', allergyInfo: 'Penicillin', chronicDiseases: 'None', emergencyContact: '+880171234567', medicalHistory: 'Appendectomy in 2018', createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z' },
  { id: 'hp2', userId: 'u2', fullName: 'Karim Hossain', gender: 'Male', dateOfBirth: '1988-11-20', bloodGroup: 'A+', allergyInfo: 'None', chronicDiseases: 'Mild hypertension', emergencyContact: '+880189876543', medicalHistory: 'On regular BP medication', createdAt: '2025-02-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z' },
  { id: 'hp3', userId: 'u3', fullName: 'Fatima Begum', gender: 'Female', dateOfBirth: '1995-03-08', bloodGroup: 'B+', allergyInfo: 'Sulfa drugs', chronicDiseases: 'None', emergencyContact: '+880155512345', medicalHistory: 'No significant history', createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
];

const mockFamilyMembers: FamilyMember[] = [
  { id: 'fm1', userId: 'u1', name: 'Selina Begum', relation: 'Wife', gender: 'Female', dateOfBirth: '1995-08-12', bloodGroup: 'A+', allergyInfo: 'None', chronicDiseases: 'None', createdAt: '2025-02-01T10:00:00Z' },
  { id: 'fm2', userId: 'u1', name: 'Arif Uddin', relation: 'Son', gender: 'Male', dateOfBirth: '2020-03-20', bloodGroup: 'O+', allergyInfo: 'None', chronicDiseases: 'None', createdAt: '2025-02-01T10:00:00Z' },
  { id: 'fm3', userId: 'u2', name: 'Aisha Khatun', relation: 'Mother', gender: 'Female', dateOfBirth: '1965-06-10', bloodGroup: 'AB+', allergyInfo: 'Aspirin', chronicDiseases: 'Diabetes Type 2', createdAt: '2025-02-05T10:00:00Z' },
  { id: 'fm4', userId: 'u3', name: 'Rafiq Islam', relation: 'Husband', gender: 'Male', dateOfBirth: '1990-12-01', bloodGroup: 'B+', allergyInfo: 'None', chronicDiseases: 'None', createdAt: '2025-02-10T10:00:00Z' },
];

const mockConsultations: Consultation[] = [
  { id: 'con1', patientId: 'u1', patientName: 'Rahim Uddin', doctorId: 'doc1', doctorName: 'Dr. Aminul Islam', doctorSpecialty: 'General Medicine', type: 'video', status: 'completed', isInstant: false, scheduledAt: '2025-03-10T10:00:00Z', startedAt: '2025-03-10T10:02:00Z', completedAt: '2025-03-10T10:32:00Z', symptoms: 'Headache, mild fever for 2 days', prescriptionId: 'pres1', paymentMethod: 'bkash', fee: 500, paymentStatus: 'paid', createdAt: '2025-03-09T15:00:00Z', updatedAt: '2025-03-10T10:32:00Z' },
  { id: 'con2', patientId: 'u1', patientName: 'Rahim Uddin', doctorId: 'doc4', doctorName: 'Dr. Farhana Akter', doctorSpecialty: 'Dermatology', familyMemberId: 'fm1', familyMemberName: 'Selina Begum', type: 'chat', status: 'completed', isInstant: true, startedAt: '2025-03-12T14:00:00Z', completedAt: '2025-03-12T14:25:00Z', symptoms: 'Skin rash on arms for 1 week', prescriptionId: 'pres2', paymentMethod: 'nagad', fee: 600, paymentStatus: 'paid', createdAt: '2025-03-12T13:55:00Z', updatedAt: '2025-03-12T14:25:00Z' },
  { id: 'con3', patientId: 'u2', patientName: 'Karim Hossain', doctorId: 'doc3', doctorName: 'Dr. Suresh Chandra', doctorSpecialty: 'Cardiology', type: 'video', status: 'completed', isInstant: false, scheduledAt: '2025-03-15T11:00:00Z', startedAt: '2025-03-15T11:02:00Z', completedAt: '2025-03-15T11:35:00Z', symptoms: 'Chest discomfort, shortness of breath', prescriptionId: 'pres3', paymentMethod: 'card', fee: 1200, paymentStatus: 'paid', createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-15T11:35:00Z' },
  { id: 'con4', patientId: 'u3', patientName: 'Fatima Begum', doctorId: 'doc2', doctorName: 'Dr. Nadia Rahman', doctorSpecialty: 'Gynecology', type: 'video', status: 'queued', isInstant: false, scheduledAt: '2025-03-28T09:00:00Z', symptoms: 'Routine checkup', paymentMethod: 'bkash', fee: 800, paymentStatus: 'paid', createdAt: '2025-03-25T10:00:00Z', updatedAt: '2025-03-25T10:00:00Z' },
  { id: 'con5', patientId: 'u1', patientName: 'Rahim Uddin', doctorId: 'doc8', doctorName: 'Dr. Salma Khatun', doctorSpecialty: 'Diabetes', familyMemberId: 'fm3', familyMemberName: 'Aisha Khatun', type: 'audio', status: 'in_progress', isInstant: true, startedAt: '2025-03-26T16:00:00Z', symptoms: 'Blood sugar levels fluctuating', paymentMethod: 'nagad', fee: 700, paymentStatus: 'paid', createdAt: '2025-03-26T15:58:00Z', updatedAt: '2025-03-26T16:00:00Z' },
];

const mockPrescriptions: Prescription[] = [
  { id: 'pres1', consultationId: 'con1', patientId: 'u1', patientName: 'Rahim Uddin', doctorId: 'doc1', doctorName: 'Dr. Aminul Islam', doctorSpecialty: 'General Medicine', diagnosis: 'Viral fever with headache', medicines: [{ name: 'Paracetamol 500mg', dosage: '1+0+1', duration: '5 days', frequency: 'After meal' }, { name: 'Omeprazole 20mg', dosage: '0+0+1', duration: '7 days', frequency: 'Before meal' }], advice: 'Drink plenty of water, take rest, avoid cold food', followUpDate: '2025-03-17', recommendedTests: ['Blood Test (CBC)'], status: 'active', createdAt: '2025-03-10T10:30:00Z' },
  { id: 'pres2', consultationId: 'con2', patientId: 'u1', patientName: 'Selina Begum', doctorId: 'doc4', doctorName: 'Dr. Farhana Akter', doctorSpecialty: 'Dermatology', diagnosis: 'Allergic dermatitis', medicines: [{ name: 'Cetirizine 10mg', dosage: '0+0+1', duration: '14 days', frequency: 'At bedtime' }, { name: 'Betaderm Cream', dosage: 'Apply thin layer', duration: '10 days', frequency: 'Twice daily on affected area' }], advice: 'Avoid allergen exposure, use mild soap, keep skin moisturized', followUpDate: '2025-03-26', recommendedTests: [], status: 'active', createdAt: '2025-03-12T14:20:00Z' },
  { id: 'pres3', consultationId: 'con3', patientId: 'u2', patientName: 'Karim Hossain', doctorId: 'doc3', doctorName: 'Dr. Suresh Chandra', doctorSpecialty: 'Cardiology', diagnosis: 'Mild angina, hypertension', medicines: [{ name: 'Amlodipine 5mg', dosage: '1+0+0', duration: '30 days', frequency: 'Morning' }, { name: 'Nitroglycerin 0.4mg SL', dosage: 'As needed', duration: 'As needed', frequency: 'During chest pain' }, { name: 'Aspirin 75mg', dosage: '0+0+1', duration: 'Ongoing', frequency: 'After dinner' }], advice: 'Reduce salt intake, walk 30 min daily, monitor BP regularly', followUpDate: '2025-04-15', recommendedTests: ['ECG', 'Blood Test (Lipid Profile)'], status: 'active', createdAt: '2025-03-15T11:30:00Z' },
];

const mockMedicineOrders: MedicineOrder[] = [
  { id: 'mo1', prescriptionId: 'pres1', patientId: 'u1', patientName: 'Rahim Uddin', pharmacyName: 'Lazz Pharma', items: [{ name: 'Paracetamol 500mg', dosage: '1+0+1', quantity: 10, price: 50 }, { name: 'Omeprazole 20mg', dosage: '0+0+1', quantity: 7, price: 70 }], totalAmount: 120, deliveryAddress: 'House 12, Road 5, Dhanmondi, Dhaka', status: 'delivered', paymentMethod: 'bkash', paymentStatus: 'paid', orderedAt: '2025-03-10T11:00:00Z', deliveredAt: '2025-03-11T09:30:00Z' },
  { id: 'mo2', prescriptionId: 'pres2', patientId: 'u1', patientName: 'Rahim Uddin (for Selina Begum)', pharmacyName: 'Square Pharma', items: [{ name: 'Cetirizine 10mg', dosage: '0+0+1', quantity: 14, price: 56 }, { name: 'Betaderm Cream', dosage: 'Apply thin layer', quantity: 1, price: 120 }], totalAmount: 176, deliveryAddress: 'House 12, Road 5, Dhanmondi, Dhaka', status: 'out_for_delivery', paymentMethod: 'nagad', paymentStatus: 'paid', orderedAt: '2025-03-12T15:00:00Z' },
  { id: 'mo3', prescriptionId: 'pres3', patientId: 'u2', patientName: 'Karim Hossain', pharmacyName: 'Popular Diagnostic Pharmacy', items: [{ name: 'Amlodipine 5mg', dosage: '1+0+0', quantity: 30, price: 150 }, { name: 'Nitroglycerin 0.4mg SL', dosage: 'As needed', quantity: 1, price: 200 }, { name: 'Aspirin 75mg', dosage: '0+0+1', quantity: 30, price: 60 }], totalAmount: 410, deliveryAddress: 'Flat 3B, Green Tower, Gulshan, Dhaka', status: 'pharmacy_processing', paymentMethod: 'card', paymentStatus: 'paid', orderedAt: '2025-03-15T12:00:00Z' },
];

const mockDiagnosticTests: DiagnosticTest[] = [
  { id: 'dt1', patientId: 'u1', patientName: 'Rahim Uddin', testName: 'Complete Blood Count (CBC)', testCategory: 'Blood Test', labName: 'Popular Diagnostic Center', homeCollection: true, scheduledAt: '2025-03-18T08:00:00Z', status: 'report_ready', reportUrl: '#', fee: 400, paymentMethod: 'bkash', paymentStatus: 'paid', bookedAt: '2025-03-16T10:00:00Z', reportReadyAt: '2025-03-19T10:00:00Z' },
  { id: 'dt2', patientId: 'u2', patientName: 'Karim Hossain', testName: 'Lipid Profile', testCategory: 'Blood Test', labName: 'Ibn Sina Diagnostic', homeCollection: true, scheduledAt: '2025-03-20T09:00:00Z', status: 'sample_collected', fee: 600, paymentMethod: 'card', paymentStatus: 'paid', bookedAt: '2025-03-18T10:00:00Z' },
  { id: 'dt3', patientId: 'u2', patientName: 'Karim Hossain', testName: 'ECG', testCategory: 'Health Package', labName: 'National Heart Foundation', homeCollection: false, scheduledAt: '2025-03-22T10:00:00Z', status: 'booked', fee: 800, paymentMethod: 'card', paymentStatus: 'paid', bookedAt: '2025-03-19T10:00:00Z' },
  { id: 'dt4', patientId: 'u3', patientName: 'Fatima Begum', testName: 'HbA1c - Diabetes Profile', testCategory: 'Diabetes Profile', labName: 'Popular Diagnostic Center', homeCollection: true, scheduledAt: '2025-03-25T08:00:00Z', status: 'processing', fee: 500, paymentMethod: 'nagad', paymentStatus: 'paid', bookedAt: '2025-03-23T10:00:00Z' },
];

// ===== Probashi Card Mock Data =====
const mockProbashiCards: ProbashiCardApplication[] = [
  {
    id: 'pc1', userId: 'u1', fullName: 'Rahim Uddin', fatherName: 'Abdul Karim', motherName: 'Ayesha Begum',
    gender: 'Male', dateOfBirth: '1992-05-15', nationality: 'Bangladeshi', nidNumber: '1992567890',
    mobileNumber: '+966501234567', overseasAddress: 'Al Khobar, Eastern Province, Saudi Arabia',
    passportNumber: 'AB1234567', visaWorkPermitNumber: 'SA-WP-2024-78901',
    bmetRegistrationNumber: 'BMET-2024-12345', overseasEmploymentCertificate: 'OEC-2024-54321',
    currentCountry: 'Saudi Arabia', employerName: 'Saudi Aramco Contractor', jobCategory: 'Welding',
    bankName: 'Sonali Bank', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 1500, remittanceProof: 'RP-001',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'card_generated', submittedAt: '2025-02-10T10:00:00Z', reviewedBy: 'u14', reviewedAt: '2025-02-15T10:00:00Z',
    probashiCardId: 'PC-2025-000001', cardTier: 'Gold',
    qrCodeData: 'PC-2025-000001|RAHIM UDDIN|AB1234567|SAUDI ARABIA|WELDING|2028-02-15',
    cardGeneratedAt: '2025-02-16T10:00:00Z', cardValidity: '2028-02-15',
    cardBenefits: 'Fast-track immigration, Airport assistance, Priority government services, Investment facilities, Welfare benefits',
    createdAt: '2025-02-08T10:00:00Z', updatedAt: '2025-02-16T10:00:00Z'
  },
  {
    id: 'pc2', userId: 'u2', fullName: 'Karim Hossain', fatherName: 'Mohammad Hossain', motherName: 'Rahela Khatun',
    gender: 'Male', dateOfBirth: '1988-11-20', nationality: 'Bangladeshi', nidNumber: '1988345678',
    mobileNumber: '+971509876543', overseasAddress: 'Deira, Dubai, UAE',
    passportNumber: 'CD9876543', visaWorkPermitNumber: 'AE-WP-2024-45678',
    bmetRegistrationNumber: 'BMET-2024-23456', overseasEmploymentCertificate: 'OEC-2024-65432',
    currentCountry: 'UAE', employerName: 'Al Habtoor Group', jobCategory: 'Chef',
    bankName: 'Islami Bank Bangladesh', remittanceChannel: 'exchange_house', monthlyRemittanceAmount: 2000, remittanceProof: 'RP-002',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'approved', submittedAt: '2025-03-01T10:00:00Z', reviewedBy: 'u14', reviewedAt: '2025-03-05T10:00:00Z',
    cardTier: 'Platinum',
    createdAt: '2025-02-28T10:00:00Z', updatedAt: '2025-03-05T10:00:00Z'
  },
  {
    id: 'pc3', userId: 'u3', fullName: 'Fatima Begum', fatherName: 'Abdur Rahman', motherName: 'Salma Begum',
    gender: 'Female', dateOfBirth: '1995-03-08', nationality: 'Bangladeshi', nidNumber: '1995456789',
    mobileNumber: '+60123456789', overseasAddress: 'Kuala Lumpur, Malaysia',
    passportNumber: 'EF5551234', visaWorkPermitNumber: 'MY-WP-2024-11223',
    bmetRegistrationNumber: 'BMET-2024-34567', overseasEmploymentCertificate: 'OEC-2024-76543',
    currentCountry: 'Malaysia', employerName: 'Kuala Lumpur General Hospital', jobCategory: 'Nursing',
    bankName: 'BRAC Bank', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 800, remittanceProof: 'RP-003',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'under_review', submittedAt: '2025-03-10T10:00:00Z',
    cardTier: 'Silver',
    createdAt: '2025-03-08T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'pc4', userId: 'u5', fullName: 'Nasreen Akter', fatherName: 'Shamsul Haque', motherName: 'Nurjahan Begum',
    gender: 'Female', dateOfBirth: '1993-09-30', nationality: 'Bangladeshi', nidNumber: '1993567890',
    mobileNumber: '+96898765432', overseasAddress: 'Muscat, Oman',
    passportNumber: 'IJ3334455', visaWorkPermitNumber: 'OM-WP-2024-44556',
    bmetRegistrationNumber: 'BMET-2024-45678', overseasEmploymentCertificate: 'OEC-2024-87654',
    currentCountry: 'Oman', employerName: 'Al Bahja Family', jobCategory: 'Domestic Work',
    bankName: 'Agrani Bank', remittanceChannel: 'mobile_banking', monthlyRemittanceAmount: 300, remittanceProof: 'RP-004',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'submitted', submittedAt: '2025-03-15T10:00:00Z',
    cardTier: 'Standard',
    createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'pc5', userId: 'u4', fullName: 'Alam Mia', fatherName: 'Siraj Mia', motherName: 'Husna Ara',
    gender: 'Male', dateOfBirth: '1990-07-22', nationality: 'Bangladeshi', nidNumber: '1990678901',
    mobileNumber: '+966531112233', overseasAddress: 'Riyadh, Saudi Arabia',
    passportNumber: 'GH7778899', visaWorkPermitNumber: 'SA-WP-2025-11223',
    bmetRegistrationNumber: 'BMET-2025-56789', overseasEmploymentCertificate: 'OEC-2025-98765',
    currentCountry: 'Saudi Arabia', employerName: 'Al Rajhi Construction Co.', jobCategory: 'Driving',
    bankName: 'Sonali Bank', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 2500, remittanceProof: 'RP-005',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'rejected', submittedAt: '2025-03-18T10:00:00Z', reviewedBy: 'u14', reviewedAt: '2025-03-20T10:00:00Z',
    rejectionReason: 'BMET registration number could not be verified. Please re-apply with valid BMET registration.',
    cardTier: 'Platinum',
    createdAt: '2025-03-17T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z'
  },
  {
    id: 'pc6', userId: 'u1', fullName: 'Rahim Uddin', fatherName: 'Abdul Karim', motherName: 'Ayesha Begum',
    gender: 'Male', dateOfBirth: '1992-05-15', nationality: 'Bangladeshi', nidNumber: '1992567890',
    mobileNumber: '+966501234567', overseasAddress: 'Jeddah, Saudi Arabia',
    passportNumber: 'AB1234567', visaWorkPermitNumber: 'SA-WP-2025-44556',
    bmetRegistrationNumber: 'BMET-2025-67890', overseasEmploymentCertificate: 'OEC-2025-11111',
    currentCountry: 'Saudi Arabia', employerName: 'Jeddah Gate Hotel', jobCategory: 'Construction',
    bankName: 'Islami Bank Bangladesh', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 600, remittanceProof: 'RP-006',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'submitted', submittedAt: '2025-03-25T10:00:00Z',
    cardTier: 'Silver',
    createdAt: '2025-03-24T10:00:00Z', updatedAt: '2025-03-25T10:00:00Z'
  },
];

// ============ ZUSTAND STORE ============

interface AppState {
  currentUser: User | null;
  currentView: ViewType;
  selectedJobId: string | null;
  selectedTrainingId: string | null;

  users: User[];
  jobs: Job[];
  applications: Application[];
  trainingProviders: TrainingProvider[];
  trainingCourses: TrainingCourse[];
  trainingEnrollments: TrainingEnrollment[];
  trainingAssignments: TrainingAssignment[];
  returnees: ReturneeMigrant[];
  bmetRegistrations: BMETRegistration[];
  remittanceTransactions: RemittanceTransaction[];
  remittanceBeneficiaries: RemittanceBeneficiary[];
  senderAccounts: SenderAccount[];
  bankExchangeRates: BankExchangeRate[];
  notifications: Notification[];

  // Healthcare state
  doctors: Doctor[];
  healthcareProfiles: HealthcareProfile[];
  familyMembers: FamilyMember[];
  consultations: Consultation[];
  prescriptions: Prescription[];
  medicineOrders: MedicineOrder[];
  diagnosticTests: DiagnosticTest[];

  // Probashi Card state
  probashiCards: ProbashiCardApplication[];

  searchQuery: string;
  filterCategory: string;
  filterCountry: string;
  filterAgeRange: string;
  trainingSearchQuery: string;
  trainingFilterCategory: string;
  trainingFilterMode: string;
  trainingFilterLocation: string;
  showAuthDialog: boolean;
  authMode: 'login' | 'register';
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;

  setCurrentUser: (user: User | null) => void;
  setCurrentView: (view: ViewType) => void;
  setSelectedJobId: (id: string | null) => void;
  setSelectedTrainingId: (id: string | null) => void;
  setSearchQuery: (q: string) => void;
  setFilterCategory: (c: string) => void;
  setFilterCountry: (c: string) => void;
  setFilterAgeRange: (r: string) => void;
  setTrainingSearchQuery: (q: string) => void;
  setTrainingFilterCategory: (c: string) => void;
  setTrainingFilterMode: (m: string) => void;
  setTrainingFilterLocation: (l: string) => void;
  setShowAuthDialog: (show: boolean) => void;
  setAuthMode: (mode: 'login' | 'register') => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  addJob: (job: Job) => void;
  updateJob: (id: string, updates: Partial<Job>) => void;
  addApplication: (app: Application) => void;
  updateApplication: (id: string, updates: Partial<Application>) => void;
  addNotification: (notif: Notification) => void;
  markNotificationRead: (id: string) => void;
  addReturnee: (r: ReturneeMigrant) => void;
  updateReturnee: (id: string, updates: Partial<ReturneeMigrant>) => void;
  addBMETRegistration: (r: BMETRegistration) => void;
  updateBMETRegistration: (id: string, updates: Partial<BMETRegistration>) => void;
  getBMETRegistrationsByUser: (userId: string) => BMETRegistration[];
  getBMETRegistrationsByStatus: (status: BMETRegistrationStatus) => BMETRegistration[];

  // Remittance actions
  addRemittanceTransaction: (t: RemittanceTransaction) => void;
  updateRemittanceTransaction: (id: string, updates: Partial<RemittanceTransaction>) => void;
  getRemittancesBySender: (senderId: string) => RemittanceTransaction[];
  addRemittanceBeneficiary: (b: RemittanceBeneficiary) => void;
  updateRemittanceBeneficiary: (id: string, updates: Partial<RemittanceBeneficiary>) => void;
  getBeneficiariesByUser: (userId: string) => RemittanceBeneficiary[];
  getSenderAccountsByUser: (userId: string) => SenderAccount[];
  getBankRatesByCurrency: (currency: string) => BankExchangeRate[];
  getBestBankRate: (currency: string) => BankExchangeRate | undefined;
  addUser: (u: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;

  // Training actions
  addTrainingCourse: (course: TrainingCourse) => void;
  updateTrainingCourse: (id: string, updates: Partial<TrainingCourse>) => void;
  addTrainingEnrollment: (enrollment: TrainingEnrollment) => void;
  updateTrainingEnrollment: (id: string, updates: Partial<TrainingEnrollment>) => void;

  // Training Assignment actions
  addTrainingAssignment: (assignment: TrainingAssignment) => void;
  updateTrainingAssignment: (id: string, updates: Partial<TrainingAssignment>) => void;
  getAssignmentsByAgency: (agencyId: string) => TrainingAssignment[];
  getAssignmentsByRecruiter: (recruiterId: string) => TrainingAssignment[];
  getAssignmentsByCandidate: (candidateId: string) => TrainingAssignment[];

  // Healthcare actions
  addDoctor: (d: Doctor) => void;
  updateDoctor: (id: string, updates: Partial<Doctor>) => void;
  getDoctorsBySpecialty: (specialty: string) => Doctor[];
  getDoctorsByStatus: (status: string) => Doctor[];
  addHealthcareProfile: (p: HealthcareProfile) => void;
  updateHealthcareProfile: (id: string, updates: Partial<HealthcareProfile>) => void;
  getHealthcareProfileByUser: (userId: string) => HealthcareProfile | undefined;
  addFamilyMember: (f: FamilyMember) => void;
  getFamilyMembersByUser: (userId: string) => FamilyMember[];
  addConsultation: (c: Consultation) => void;
  updateConsultation: (id: string, updates: Partial<Consultation>) => void;
  getConsultationsByPatient: (patientId: string) => Consultation[];
  getConsultationsByDoctor: (doctorId: string) => Consultation[];
  addPrescription: (p: Prescription) => void;
  getPrescriptionsByPatient: (patientId: string) => Prescription[];
  getPrescriptionsByDoctor: (doctorId: string) => Prescription[];
  addMedicineOrder: (o: MedicineOrder) => void;
  updateMedicineOrder: (id: string, updates: Partial<MedicineOrder>) => void;
  getMedicineOrdersByPatient: (patientId: string) => MedicineOrder[];
  addDiagnosticTest: (t: DiagnosticTest) => void;
  updateDiagnosticTest: (id: string, updates: Partial<DiagnosticTest>) => void;
  getDiagnosticTestsByPatient: (patientId: string) => DiagnosticTest[];

  // Probashi Card actions
  addProbashiCard: (app: ProbashiCardApplication) => void;
  updateProbashiCard: (id: string, updates: Partial<ProbashiCardApplication>) => void;
  getProbashiCardsByUser: (userId: string) => ProbashiCardApplication[];
  getProbashiCardsByStatus: (status: ProbashiCardStatus) => ProbashiCardApplication[];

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

  // Training derived
  getFilteredTrainingCourses: () => TrainingCourse[];
  getTrainingCourseById: (id: string) => TrainingCourse | undefined;
  getEnrollmentsByCandidate: (candidateId: string) => TrainingEnrollment[];
  getEnrollmentsByCourse: (courseId: string) => TrainingEnrollment[];
  getEnrollmentsByAgency: (agencyId: string) => TrainingEnrollment[];
  getCoursesByAgency: (agencyId: string) => TrainingCourse[];
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  currentView: 'landing',
  selectedJobId: null,
  selectedTrainingId: null,

  users: mockUsers,
  jobs: mockJobs,
  applications: mockApplications,
  trainingProviders: mockTrainingProviders,
  trainingCourses: mockTrainingCourses,
  trainingEnrollments: mockTrainingEnrollments,
  trainingAssignments: mockTrainingAssignments,
  returnees: mockReturnees,
  bmetRegistrations: mockBMETRegistrations,
  remittanceTransactions: mockRemittanceTransactions,
  remittanceBeneficiaries: mockRemittanceBeneficiaries,
  senderAccounts: mockSenderAccounts,
  bankExchangeRates: mockBankExchangeRates,
  notifications: mockNotifications,

  // Healthcare state
  doctors: mockDoctors,
  healthcareProfiles: mockHealthcareProfiles,
  familyMembers: mockFamilyMembers,
  consultations: mockConsultations,
  prescriptions: mockPrescriptions,
  medicineOrders: mockMedicineOrders,
  diagnosticTests: mockDiagnosticTests,

  probashiCards: mockProbashiCards,

  searchQuery: '',
  filterCategory: '',
  filterCountry: '',
  filterAgeRange: '',
  trainingSearchQuery: '',
  trainingFilterCategory: '',
  trainingFilterMode: '',
  trainingFilterLocation: '',
  showAuthDialog: false,
  authMode: 'login',
  sidebarOpen: false,
  sidebarCollapsed: false,

  setCurrentUser: (user) => set({ currentUser: user }),
  setCurrentView: (view) => set({ currentView: view }),
  setSelectedJobId: (id) => set({ selectedJobId: id }),
  setSelectedTrainingId: (id) => set({ selectedTrainingId: id }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setFilterCategory: (c) => set({ filterCategory: c }),
  setFilterCountry: (c) => set({ filterCountry: c }),
  setFilterAgeRange: (r) => set({ filterAgeRange: r }),
  setTrainingSearchQuery: (q) => set({ trainingSearchQuery: q }),
  setTrainingFilterCategory: (c) => set({ trainingFilterCategory: c }),
  setTrainingFilterMode: (m) => set({ trainingFilterMode: m }),
  setTrainingFilterLocation: (l) => set({ trainingFilterLocation: l }),
  setShowAuthDialog: (show) => set({ showAuthDialog: show }),
  setAuthMode: (mode) => set({ authMode: mode }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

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
  updateReturnee: (id, updates) => set((s) => ({
    returnees: s.returnees.map((r) => r.id === id ? { ...r, ...updates } : r)
  })),
  addBMETRegistration: (r) => set((s) => ({ bmetRegistrations: [...s.bmetRegistrations, r] })),
  updateBMETRegistration: (id, updates) => set((s) => ({
    bmetRegistrations: s.bmetRegistrations.map((r) => r.id === id ? { ...r, ...updates } : r)
  })),
  getBMETRegistrationsByUser: (userId) => get().bmetRegistrations.filter(r => r.userId === userId),
  getBMETRegistrationsByStatus: (status) => get().bmetRegistrations.filter(r => r.status === status),

  // Remittance actions
  addRemittanceTransaction: (t) => set((s) => ({ remittanceTransactions: [...s.remittanceTransactions, t] })),
  updateRemittanceTransaction: (id, updates) => set((s) => ({
    remittanceTransactions: s.remittanceTransactions.map((t) => t.id === id ? { ...t, ...updates } : t)
  })),
  getRemittancesBySender: (senderId) => get().remittanceTransactions.filter(t => t.senderId === senderId),
  addRemittanceBeneficiary: (b) => set((s) => ({ remittanceBeneficiaries: [...s.remittanceBeneficiaries, b] })),
  updateRemittanceBeneficiary: (id, updates) => set((s) => ({
    remittanceBeneficiaries: s.remittanceBeneficiaries.map((b) => b.id === id ? { ...b, ...updates } : b)
  })),
  getBeneficiariesByUser: (userId) => get().remittanceBeneficiaries.filter(b => b.userId === userId),
  getSenderAccountsByUser: (userId) => get().senderAccounts.filter(a => a.userId === userId),
  getBankRatesByCurrency: (currency) => get().bankExchangeRates.filter(r => r.currency === currency),
  getBestBankRate: (currency) => {
    const rates = get().bankExchangeRates.filter(r => r.currency === currency);
    if (rates.length === 0) return undefined;
    // AI optimization: select bank with highest rate (best conversion for sender)
    return rates.reduce((best, curr) => {
      const bestEffective = best.rate - (best.fee / 1000); // penalize fees
      const currEffective = curr.rate - (curr.fee / 1000);
      return currEffective > bestEffective ? curr : best;
    });
  },
  addUser: (u) => set((s) => ({ users: [...s.users, u] })),
  updateUser: (id, updates) => set((s) => ({
    users: s.users.map((u) => u.id === id ? { ...u, ...updates } : u),
    currentUser: s.currentUser?.id === id ? { ...s.currentUser, ...updates } : s.currentUser,
  })),

  // Training actions
  addTrainingCourse: (course) => set((s) => ({ trainingCourses: [...s.trainingCourses, course] })),
  updateTrainingCourse: (id, updates) => set((s) => ({
    trainingCourses: s.trainingCourses.map((c) => c.id === id ? { ...c, ...updates } : c)
  })),
  addTrainingEnrollment: (enrollment) => set((s) => ({ trainingEnrollments: [...s.trainingEnrollments, enrollment] })),
  updateTrainingEnrollment: (id, updates) => set((s) => ({
    trainingEnrollments: s.trainingEnrollments.map((e) => e.id === id ? { ...e, ...updates } : e)
  })),

  addTrainingAssignment: (assignment) => set((s) => ({ trainingAssignments: [...s.trainingAssignments, assignment] })),
  updateTrainingAssignment: (id, updates) => set((s) => ({
    trainingAssignments: s.trainingAssignments.map((a) => a.id === id ? { ...a, ...updates } : a)
  })),

  // Healthcare actions
  addDoctor: (d) => set((s) => ({ doctors: [...s.doctors, d] })),
  updateDoctor: (id, updates) => set((s) => ({
    doctors: s.doctors.map((d) => d.id === id ? { ...d, ...updates } : d)
  })),
  getDoctorsBySpecialty: (specialty) => get().doctors.filter(d => d.specialty === specialty && d.status === 'active'),
  getDoctorsByStatus: (status) => get().doctors.filter(d => d.status === status),
  addHealthcareProfile: (p) => set((s) => ({ healthcareProfiles: [...s.healthcareProfiles, p] })),
  updateHealthcareProfile: (id, updates) => set((s) => ({
    healthcareProfiles: s.healthcareProfiles.map((p) => p.id === id ? { ...p, ...updates } : p)
  })),
  getHealthcareProfileByUser: (userId) => get().healthcareProfiles.find(p => p.userId === userId),
  addFamilyMember: (f) => set((s) => ({ familyMembers: [...s.familyMembers, f] })),
  getFamilyMembersByUser: (userId) => get().familyMembers.filter(f => f.userId === userId),
  addConsultation: (c) => set((s) => ({ consultations: [...s.consultations, c] })),
  updateConsultation: (id, updates) => set((s) => ({
    consultations: s.consultations.map((c) => c.id === id ? { ...c, ...updates } : c)
  })),
  getConsultationsByPatient: (patientId) => get().consultations.filter(c => c.patientId === patientId),
  getConsultationsByDoctor: (doctorId) => get().consultations.filter(c => c.doctorId === doctorId),
  addPrescription: (p) => set((s) => ({ prescriptions: [...s.prescriptions, p] })),
  getPrescriptionsByPatient: (patientId) => get().prescriptions.filter(p => p.patientId === patientId),
  getPrescriptionsByDoctor: (doctorId) => get().prescriptions.filter(p => p.doctorId === doctorId),
  addMedicineOrder: (o) => set((s) => ({ medicineOrders: [...s.medicineOrders, o] })),
  updateMedicineOrder: (id, updates) => set((s) => ({
    medicineOrders: s.medicineOrders.map((o) => o.id === id ? { ...o, ...updates } : o)
  })),
  getMedicineOrdersByPatient: (patientId) => get().medicineOrders.filter(o => o.patientId === patientId),
  addDiagnosticTest: (t) => set((s) => ({ diagnosticTests: [...s.diagnosticTests, t] })),
  updateDiagnosticTest: (id, updates) => set((s) => ({
    diagnosticTests: s.diagnosticTests.map((t) => t.id === id ? { ...t, ...updates } : t)
  })),
  getDiagnosticTestsByPatient: (patientId) => get().diagnosticTests.filter(t => t.patientId === patientId),

  // Probashi Card actions
  addProbashiCard: (app) => set((s) => ({ probashiCards: [...s.probashiCards, app] })),
  updateProbashiCard: (id, updates) => set((s) => ({
    probashiCards: s.probashiCards.map((c) => c.id === id ? { ...c, ...updates } : c)
  })),
  getProbashiCardsByUser: (userId) => get().probashiCards.filter(c => c.userId === userId),
  getProbashiCardsByStatus: (status) => get().probashiCards.filter(c => c.status === status),

  getFilteredJobs: () => {
    const { jobs, searchQuery, filterCategory, filterCountry, filterAgeRange, currentUser } = get();
    return jobs.filter((j) => {
      if (j.status !== 'active') return false;
      if (searchQuery && !j.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
          !j.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (filterCategory && filterCategory !== 'all' && j.category !== filterCategory) return false;
      if (filterCountry && filterCountry !== 'all' && j.country !== filterCountry) return false;
      // Age range filter
      if (filterAgeRange) {
        let ageMin = 0, ageMax = 100;
        if (filterAgeRange === '18-25') { ageMin = 18; ageMax = 25; }
        else if (filterAgeRange === '26-35') { ageMin = 26; ageMax = 35; }
        else if (filterAgeRange === '36-45') { ageMin = 36; ageMax = 45; }
        else if (filterAgeRange === '45+') { ageMin = 45; ageMax = 100; }
        // Check if the age range overlaps with job's ageMin/ageMax
        const jobAgeMin = j.ageMin || 0;
        const jobAgeMax = j.ageMax || 100;
        // Overlap: ageMin <= jobAgeMax && ageMax >= jobAgeMin
        if (!(ageMin <= jobAgeMax && ageMax >= jobAgeMin)) return false;
      }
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

  // Training derived
  getFilteredTrainingCourses: () => {
    const { trainingCourses, trainingSearchQuery, trainingFilterCategory, trainingFilterMode, trainingFilterLocation } = get();
    return trainingCourses.filter((c) => {
      if (!c.published) return false;
      if (trainingSearchQuery && !c.title.toLowerCase().includes(trainingSearchQuery.toLowerCase()) &&
          !c.description.toLowerCase().includes(trainingSearchQuery.toLowerCase()) &&
          !c.category.toLowerCase().includes(trainingSearchQuery.toLowerCase())) return false;
      if (trainingFilterCategory && trainingFilterCategory !== 'all' && c.category !== trainingFilterCategory) return false;
      if (trainingFilterMode && trainingFilterMode !== 'all' && c.mode !== trainingFilterMode) return false;
      if (trainingFilterLocation && trainingFilterLocation !== 'all' && !c.location.toLowerCase().includes(trainingFilterLocation.toLowerCase())) return false;
      return true;
    });
  },

  getTrainingCourseById: (id) => get().trainingCourses.find((c) => c.id === id),

  getEnrollmentsByCandidate: (candidateId) => {
    const { trainingEnrollments, trainingCourses, users } = get();
    return trainingEnrollments
      .filter((e) => e.candidateId === candidateId)
      .map((e) => ({
        ...e,
        course: trainingCourses.find((c) => c.id === e.courseId),
        candidate: users.find((u) => u.id === e.candidateId)
      }));
  },

  getEnrollmentsByCourse: (courseId) => {
    const { trainingEnrollments, trainingCourses, users } = get();
    return trainingEnrollments
      .filter((e) => e.courseId === courseId)
      .map((e) => ({
        ...e,
        course: trainingCourses.find((c) => c.id === e.courseId),
        candidate: users.find((u) => u.id === e.candidateId)
      }));
  },

  getEnrollmentsByAgency: (agencyId) => {
    const { trainingEnrollments, trainingCourses, users } = get();
    return trainingEnrollments
      .filter((e) => e.agencyId === agencyId)
      .map((e) => ({
        ...e,
        course: trainingCourses.find((c) => c.id === e.courseId),
        candidate: users.find((u) => u.id === e.candidateId)
      }));
  },

  getCoursesByAgency: (agencyId) => {
    return get().trainingCourses.filter((c) => c.agencyId === agencyId);
  },

  getAssignmentsByAgency: (agencyId) => {
    const { trainingAssignments, users, jobs, trainingCourses } = get();
    return trainingAssignments
      .filter((a) => a.trainingAgencyId === agencyId)
      .map((a) => ({
        ...a,
        candidate: users.find((u) => u.id === a.candidateId),
        job: jobs.find((j) => j.id === a.jobId),
        recruiter: users.find((u) => u.id === a.recruiterId),
        trainingAgency: users.find((u) => u.id === a.trainingAgencyId),
        course: trainingCourses.find((c) => c.id === a.assignedCourseId),
      }));
  },

  getAssignmentsByRecruiter: (recruiterId) => {
    const { trainingAssignments, users, jobs, trainingCourses } = get();
    return trainingAssignments
      .filter((a) => a.recruiterId === recruiterId)
      .map((a) => ({
        ...a,
        candidate: users.find((u) => u.id === a.candidateId),
        job: jobs.find((j) => j.id === a.jobId),
        recruiter: users.find((u) => u.id === a.recruiterId),
        trainingAgency: users.find((u) => u.id === a.trainingAgencyId),
        course: trainingCourses.find((c) => c.id === a.assignedCourseId),
      }));
  },

  getAssignmentsByCandidate: (candidateId) => {
    const { trainingAssignments, users, jobs, trainingCourses } = get();
    return trainingAssignments
      .filter((a) => a.candidateId === candidateId)
      .map((a) => ({
        ...a,
        candidate: users.find((u) => u.id === a.candidateId),
        job: jobs.find((j) => j.id === a.jobId),
        recruiter: users.find((u) => u.id === a.recruiterId),
        trainingAgency: users.find((u) => u.id === a.trainingAgencyId),
        course: trainingCourses.find((c) => c.id === a.assignedCourseId),
      }));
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
  doctor: 'Doctor',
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
  certified: 'bg-emerald-200 text-emerald-900',
  submitted: 'bg-blue-100 text-blue-800',
  processing: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-200 text-green-900',
  documents_verified: 'bg-cyan-100 text-cyan-800',
  ticket_issued: 'bg-teal-100 text-teal-800',
  // Training enrollment statuses
  ongoing: 'bg-blue-100 text-blue-800',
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
  pending: 'Pending Approval',
  enrolled: 'Enrolled',
  in_progress: 'In Progress',
  certified: 'Certified',
  submitted: 'Submitted',
  processing: 'Processing',
  approved: 'Approved',
  documents_verified: 'Documents Verified',
  ticket_issued: 'Ticket Issued',
  // Training enrollment statuses
  ongoing: 'Ongoing',
};
