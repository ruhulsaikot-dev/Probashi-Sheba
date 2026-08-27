import { create } from 'zustand';
import type { User, Job, Application, TrainingProvider, TrainingCourse, TrainingEnrollment, ReturneeMigrant, Notification, ViewType, UserRole, ReturneeApprovalStatus, TrainingAssignment, BMETRegistration, BMETRegistrationStatus, RemittanceTransaction, RemittanceBeneficiary, SenderAccount, BankExchangeRate, Doctor, Consultation, Prescription, MedicineOrder, DiagnosticTest, HealthcareProfile, FamilyMember, ProbashiCardApplication, ProbashiCardStatus } from './types';

// ============ MOCK DATA ============

const mockUsers: User[] = [
  {
    id: 'u1', email: 'rahim@example.com', name: 'রহিম উদ্দিন', role: 'candidate',
    passportNo: 'AB1234567', phone: '+880171234567', dateOfBirth: '1992-05-15',
    skills: ['Welding', 'Fabrication', 'Pipe Fitting'], experience: '5 years in construction welding',
    preferredCategory: 'Welding', createdAt: '2025-01-15T10:00:00Z'
  },
  {
    id: 'u2', email: 'karim@example.com', name: 'করিম হোসেন', role: 'candidate',
    passportNo: 'CD9876543', phone: '+880189876543', dateOfBirth: '1988-11-20',
    skills: ['রান্না', 'রান্নাঘর ব্যবস্থাপনা', 'Food Safety'], experience: '8 years as Head Chef',
    preferredCategory: 'Chef', createdAt: '2025-01-20T10:00:00Z'
  },
  {
    id: 'u3', email: 'fatima@example.com', name: 'ফাতেমা বেগম', role: 'candidate',
    passportNo: 'EF5551234', phone: '+880155512345', dateOfBirth: '1995-03-08',
    skills: ['Nursing', 'রোগী সেবা', 'প্রাথমিক চিকিৎসা', 'আইভি থেরাপি'], experience: '4 years nursing at Dhaka Medical',
    preferredCategory: 'Nurse', createdAt: '2025-02-01T10:00:00Z'
  },
  {
    id: 'u4', email: 'alam@example.com', name: 'আলম মিয়া', role: 'candidate',
    passportNo: 'GH7778899', phone: '+880167788990', dateOfBirth: '1990-07-22',
    skills: ['Heavy Driving', 'Route Navigation', 'যানবাহন রক্ষণাবেক্ষণ'], experience: '7 years heavy vehicle driving',
    preferredCategory: 'Driver', createdAt: '2025-02-10T10:00:00Z'
  },
  {
    id: 'u5', email: 'nasreen@example.com', name: 'নাসরিন আক্তার', role: 'candidate',
    passportNo: 'IJ3334455', phone: '+880133344556', dateOfBirth: '1993-09-30',
    skills: ['বৃদ্ধ সেবা', 'গৃহস্থালি ব্যবস্থাপনা', 'প্রাথমিক চিকিৎসা'], experience: '3 years domestic work in UAE',
    preferredCategory: 'Domestic Worker', createdAt: '2025-02-15T10:00:00Z'
  },
  {
    id: 'u6', email: 'global.recruit@example.com', name: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড', role: 'recruiter',
    agency: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড', createdAt: '2025-01-01T10:00:00Z'
  },
  {
    id: 'u7', email: 'asia.recruit@example.com', name: 'এশিয়া ওভারসিজ এজেন্সি', role: 'recruiter',
    agency: 'এশিয়া ওভারসিজ এজেন্সি', createdAt: '2025-01-05T10:00:00Z'
  },
  {
    id: 'u8', email: 'techtrain@example.com', name: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র', role: 'training_agency',
    agency: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র', createdAt: '2025-01-02T10:00:00Z'
  },
  {
    id: 'u9', email: 'govt.train@example.com', name: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান', role: 'training_agency',
    agency: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান', createdAt: '2025-01-03T10:00:00Z'
  },
  {
    id: 'u10', email: 'visapro@example.com', name: 'ভিসাপ্রো সার্ভিসেস', role: 'visa_agency',
    agency: 'ভিসাপ্রো সার্ভিসেস', createdAt: '2025-01-04T10:00:00Z'
  },
  {
    id: 'u11', email: 'globalvisa@example.com', name: 'গ্লোবাল ভিসা সলিউশনস', role: 'visa_agency',
    agency: 'গ্লোবাল ভিসা সলিউশনস', createdAt: '2025-01-06T10:00:00Z'
  },
  {
    id: 'u12', email: 'flyaway@example.com', name: 'ফ্লাইঅ্যাওয়ে ট্রাভেলস', role: 'ticketing_agency',
    agency: 'ফ্লাইঅ্যাওয়ে ট্রাভেলস', createdAt: '2025-01-07T10:00:00Z'
  },
  {
    id: 'u13', email: 'skytravel@example.com', name: 'স্কাই ট্রাভেল এজেন্সি', role: 'ticketing_agency',
    agency: 'স্কাই ট্রাভেল এজেন্সি', createdAt: '2025-01-08T10:00:00Z'
  },
  {
    id: 'u14', email: 'admin@migrantplatform.gov', name: 'System Administrator', role: 'admin',
    createdAt: '2025-01-01T10:00:00Z'
  },
  {
    id: 'u15', email: 'dr.aminul@health.bd', name: 'ডাঃ আমিনুল ইসলাম', role: 'doctor',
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
    skills: ['টিআইজি ওয়েল্ডিং', 'এমআইজি ওয়েল্ডিং', 'Pipe Welding', 'ব্লুপ্রিন্ট পাঠ'],
    qualifications: 'Vocational training certificate in welding, minimum 3 years experience', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড',
    createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'j2', title: 'Head Chef - Luxury Hotel', category: 'Chef', country: 'UAE',
    requiredCount: 5, filledCount: 2, salary: 'AED 5,000-7,000/month',
    description: 'A prestigious 5-star hotel in Dubai is seeking an experienced Head Chef to manage the main kitchen. Responsibilities include menu planning, food preparation supervision, inventory management, and ensuring compliance with food safety standards. Must be experienced in South Asian and Middle Eastern cuisine.',
    skills: ['South Asian Cuisine', 'মেনু পরিকল্পনা', 'রান্নাঘর ব্যবস্থাপনা', 'Food Safety'],
    qualifications: 'Culinary diploma, minimum 5 years hotel kitchen experience', ageMin: 28, ageMax: 50,
    status: 'active', postedBy: 'u6', postedByName: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড',
    createdAt: '2025-03-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'j3', title: 'Registered Nurse - Hospital', category: 'Nurse', country: 'Malaysia',
    requiredCount: 20, filledCount: 12, salary: 'MYR 3,000-4,500/month',
    description: 'Multi-specialty hospital in Kuala Lumpur requires registered nurses for various departments including ICU, Emergency, and General Ward. Must be proficient in patient assessment, medication administration, IV therapy, and emergency response procedures. English proficiency is mandatory.',
    skills: ['রোগী সেবা', 'আইভি থেরাপি', 'জরুরি প্রতিক্রিয়া', 'ওষুধ প্রয়োগ'],
    qualifications: 'BSc Nursing, valid nursing license, minimum 2 years hospital experience', ageMin: 23, ageMax: 40,
    status: 'active', postedBy: 'u7', postedByName: 'এশিয়া ওভারসিজ এজেন্সি',
    createdAt: '2025-03-08T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z'
  },
  {
    id: 'j4', title: 'Heavy Vehicle Driver - Logistics', category: 'Driver', country: 'Saudi Arabia',
    requiredCount: 10, filledCount: 3, salary: 'SAR 2,800-3,500/month',
    description: 'Logistics company in Riyadh requires experienced heavy vehicle drivers for long-haul transportation. Must hold a valid heavy vehicle license and have experience driving trailer trucks. Knowledge of Saudi road networks and GPS navigation is essential. Accommodation and transportation provided.',
    skills: ['Heavy Vehicle Driving', 'জিপিএস নেভিগেশন', 'যানবাহন রক্ষণাবেক্ষণ', 'Route Planning'],
    qualifications: 'Valid heavy vehicle license, minimum 3 years driving experience', ageMin: 25, ageMax: 50,
    status: 'active', postedBy: 'u6', postedByName: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড',
    createdAt: '2025-03-10T10:00:00Z', updatedAt: '2025-03-14T10:00:00Z'
  },
  {
    id: 'j5', title: 'Construction Electrician', category: 'Electrician', country: 'Qatar',
    requiredCount: 8, filledCount: 0, salary: 'QAR 3,000-4,000/month',
    description: 'Major construction company in Doha is hiring electricians for stadium and infrastructure projects. Must be experienced in industrial and residential electrical installations, wiring, panel board setup, and troubleshooting. Must follow Qatari electrical codes and safety standards.',
    skills: ['বৈদ্যুতিক ওয়্যারিং', 'প্যানেল বোর্ড সেটআপ', 'ত্রুটি নিরসন', 'Safety Compliance'],
    qualifications: 'Electrical vocational certificate, minimum 3 years experience', ageMin: 24, ageMax: 45,
    status: 'active', postedBy: 'u7', postedByName: 'এশিয়া ওভারসিজ এজেন্সি',
    createdAt: '2025-03-12T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z'
  },
  {
    id: 'j6', title: 'Domestic Helper - Family Household', category: 'Domestic Worker', country: 'Oman',
    requiredCount: 12, filledCount: 6, salary: 'OMR 150-200/month',
    description: 'Families in Muscat are looking for domestic helpers for household management, cooking, childcare, and elderly care. Must be trustworthy, hardworking, and able to communicate basic English or Arabic. Accommodation and meals provided with the employer family.',
    skills: ['গৃহস্থালি ব্যবস্থাপনা', 'রান্না', 'শিশু সেবা', 'বৃদ্ধ সেবা'],
    qualifications: 'Minimum 1 year experience, basic English communication', ageMin: 22, ageMax: 45,
    status: 'active', postedBy: 'u7', postedByName: 'এশিয়া ওভারসিজ এজেন্সি',
    createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-14T10:00:00Z'
  },
  {
    id: 'j7', title: 'Scaffold Builder - Industrial Plant', category: 'Construction', country: 'Kuwait',
    requiredCount: 6, filledCount: 1, salary: 'KWD 250-350/month',
    description: 'Industrial plant maintenance project in Kuwait City requires experienced scaffold builders.',
    skills: ['Scaffolding', 'নিরাপত্তা প্রটোকল', 'ব্লুপ্রিন্ট পাঠ', 'Rigging'],
    qualifications: 'Scaffolding certification, minimum 2 years industrial experience', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড',
    createdAt: '2025-03-15T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'j8', title: 'AC Technician - HVAC Company', category: 'AC Technician', country: 'UAE',
    requiredCount: 4, filledCount: 0, salary: 'AED 3,000-4,000/month',
    description: 'HVAC maintenance company in Abu Dhabi is hiring experienced AC technicians.',
    skills: ['এসি স্থাপন', 'সিস্টেম ডায়াগনস্টিকস', 'প্রতিরোধমূলক রক্ষণাবেক্ষণ', 'রেফ্রিজারেন্ট পরিচালনা'],
    qualifications: 'HVAC diploma, minimum 3 years experience', ageMin: 24, ageMax: 42,
    status: 'active', postedBy: 'u7', postedByName: 'এশিয়া ওভারসিজ এজেন্সি',
    createdAt: '2025-03-16T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
  {
    id: 'j9', title: 'Plumber - Hotel Resort', category: 'Plumber', country: 'Maldives',
    requiredCount: 3, filledCount: 0, salary: 'USD 600-800/month',
    description: 'Luxury resort in the Maldives is hiring experienced plumbers.',
    skills: ['Plumbing', 'Pipe Fitting', 'Water Systems', 'পুল রক্ষণাবেক্ষণ'],
    qualifications: 'Plumbing certification, minimum 2 years experience', ageMin: 23, ageMax: 45,
    status: 'active', postedBy: 'u6', postedByName: 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড',
    createdAt: '2025-03-17T10:00:00Z', updatedAt: '2025-03-17T10:00:00Z'
  },
  {
    id: 'j10', title: 'Caregiver - Aged Care Facility', category: 'Caregiver', country: 'Australia',
    requiredCount: 8, filledCount: 2, salary: 'AUD 2,500-3,200/fortnight',
    description: 'Aged care facility in Sydney requires compassionate caregivers for elderly residents.',
    skills: ['বৃদ্ধ সেবা', 'ব্যক্তিগত সেবা', 'ওষুধ ব্যবস্থাপনা', 'Communication'],
    qualifications: 'Certificate III in Individual Support or equivalent, IELTS 5.5+', ageMin: 25, ageMax: 45,
    status: 'active', postedBy: 'u7', postedByName: 'এশিয়া ওভারসিজ এজেন্সি',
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
  { id: 'tp1', name: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র', type: 'private', address: 'গুলশান-২, ঢাকা', phone: '+8802-8812345', categories: ['Welding', 'Electrician', 'AC Technician', 'Plumbing'], rating: 4.5 },
  { id: 'tp2', name: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান', type: 'govt', address: 'এসকাটন, ঢাকা', phone: '+8802-9345678', categories: ['Nurse', 'Caregiver', 'Domestic Worker', 'রান্না'], rating: 4.2 },
  { id: 'tp3', name: 'জাতীয় দক্ষতা উন্নয়ন কেন্দ্র', type: 'govt', address: 'Mirpur, Dhaka', phone: '+8802-8012345', categories: ['Driver', 'Construction', 'Scaffolding', 'Safety'], rating: 4.0 },
  { id: 'tp4', name: 'ProSkill International', type: 'private', address: 'Dhanmondi, Dhaka', phone: '+8802-9612345', categories: ['Chef', 'Hospitality', 'Food Safety', 'Hotel Management'], rating: 4.7 },
];

// ===== Training Courses Mock Data (Enhanced with curriculum & assessment) =====
const mockTrainingCourses: TrainingCourse[] = [
  {
    id: 'tc1', title: 'উন্নত ওয়েল্ডিং সার্টিফিকেশন', category: 'Welding', agencyId: 'u8', agencyName: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র',
    description: 'টিআইজি, এমআইজি এবং আর্ক ওয়েল্ডিং কৌশল অন্তর্ভুক্ত সমন্বিত ওয়েল্ডিং প্রশিক্ষণ। এই কোর্সটি তেল ও গ্যাস, নির্মাণ এবং উৎপাদন খাতে বিদেশে ওয়েল্ডিং পদের জন্য প্রার্থীদের প্রস্তুত করে। বাস্তব ওয়েল্ডিং সরঞ্জাম, নিরাপত্তা প্রটোকল এবং ব্লুপ্রিন্ট পাঠে হাতে-কলমে অনুশীলন অন্তর্ভুক্ত। সম্পন্নকরণের পর প্রার্থীগণ একটি আন্তর্জাতিকভাবে স্বীকৃত ওয়েল্ডিং সার্টিফিকেশন লাভ করবেন যা সৌদি আরব, সংযুক্ত আরব আমিরাত, কাতার এবং মালয়েশিয়ার নিয়োগকর্তাদের দ্বারা গৃহীত হয়।',
    skills: ['টিআইজি ওয়েল্ডিং', 'এমআইজি ওয়েল্ডিং', 'আর্ক ওয়েল্ডিং', 'ব্লুপ্রিন্ট পাঠ', 'নিরাপত্তা প্রটোকল'],
    qualifications: 'ন্যূনতম এসএসসি পাস, প্রাথমিক ওয়েল্ডিং জ্ঞান অগ্রাধিকারযোগ্য', duration: '৩০ দিন', durationDays: 30,
    mode: 'Offline', location: 'গুলশান-২, ঢাকা', seatCapacity: 20, seatsFilled: 14,
    fees: '৮,০০০ টাকা', feesAmount: 8000, certification: true, certificationDetails: 'আন্তর্জাতিকভাবে স্বীকৃত ওয়েল্ডিং সার্টিফিকেশন, ৩ বছর মেয়াদী',
    schedule: 'শনি-শুক্র, সকাল ৯:০০ - বিকাল ৫:০০', trainerInfo: 'ইঞ্জিনিয়ার মোহাম্মদ আলী - ১৫ বছরের ওয়েল্ডিং অভিজ্ঞতা, এডব্লিউএস সার্টিফায়েড',
    destinationCountry: 'Saudi Arabia', featured: true, published: true, status: 'open',
    level: 'Intermediate', rating: 4.6, ratingCount: 48,
    curriculum: [
      { id: 'm1-1', title: 'ওয়েল্ডিং নিরাপত্তা পরিচিতি', description: 'নিরাপত্তা প্রটোকল, পিপিই ব্যবহার এবং ওয়ার্কশপ নিরাপত্তা মান', order: 1, duration: '৩ ঘন্টা', lessons: [
        { id: 'l1-1-1', title: 'ওয়ার্কশপ নিরাপত্তা পরিচিতি', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l1-1-2', title: 'পিপিই নির্বাচন ও ব্যবহার', type: 'video', duration: '৩০ মিনিট', url: '#' },
        { id: 'l1-1-3', title: 'নিরাপত্তা প্রটোকল মূল্যায়ন', type: 'assignment', duration: '৬০ মিনিট' },
      ]},
      { id: 'm1-2', title: 'টিআইজি ওয়েল্ডিং মৌলিক বিষয়', description: 'টাংস্টেন ইনার্ট গ্যাস ওয়েল্ডিং তত্ত্ব ও অনুশীলন', order: 2, duration: '৮ ঘন্টা', lessons: [
        { id: 'l1-2-1', title: 'টিআইজি ওয়েল্ডিং তত্ত্ব', type: 'video', duration: '৯০ মিনিট', url: '#' },
        { id: 'l1-2-2', title: 'টিআইজি ওয়েল্ডিং নিরাপত্তা ও সেটআপ', type: 'pdf', duration: '৩০ মিনিট' },
        { id: 'l1-2-3', title: 'টিআইজি অনুশীলন: স্টেইনলেস স্টিল', type: 'assignment', duration: '৪ ঘন্টা' },
      ]},
      { id: 'm1-3', title: 'এমআইজি ও আর্ক ওয়েল্ডিং', description: 'পাইপলাইন কাজের জন্য মেটাল ইনার্ট গ্যাস এবং আর্ক ওয়েল্ডিং কৌশল', order: 3, duration: '১০ ঘন্টা', lessons: [
        { id: 'l1-3-1', title: 'এমআইজি ওয়েল্ডিং পরিচিতি', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l1-3-2', title: 'আর্ক ওয়েল্ডিং কৌশল', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l1-3-3', title: 'ওয়েল্ডারদের জন্য ব্লুপ্রিন্ট পাঠ', type: 'pdf', duration: '৪৫ মিনিট' },
      ]},
    ],
    assessment: { id: 'as1', title: 'ওয়েল্ডিং সার্টিফিকেশন পরীক্ষা', description: 'সকল ওয়েল্ডিং কৌশল ও নিরাপত্তা সম্পর্কিত চূড়ান্ত মূল্যায়ন', passMark: 70, totalMarks: 100, duration: '৬০ মিনিট', questions: [
      { id: 'q1-1', question: 'ওয়েল্ডিংয়ে TIG এর পূর্ণরূপ কী?', options: ['টাংস্টেন ইনার্ট গ্যাস', 'থার্মাল ইন্ডাকশন গ্যাস', 'টাইটানিয়াম ইনার্ট গ্যাস', 'টাংস্টেন ইন্টারমিটেন্ট গ্যাস'], correctAnswer: 0, marks: 20 },
      { id: 'q1-2', question: 'আর্ক ওয়েল্ডিংয়ের জন্য কোন পিপিই বাধ্যতামূলক?', options: ['কেবল সেফটি গগলস', 'ফুল ফেস শিল্ড এবং চামড়ার গ্লাভস', 'সানগ্লাস', 'ক্যানভাস অ্যাপ্রন'], correctAnswer: 1, marks: 20 },
      { id: 'q1-3', question: 'এমআইজি ওয়েল্ডিংয়ে প্রাথমিক শিল্ডিং গ্যাস কী?', options: ['অক্সিজেন', 'আর্গন বা আর্গন/কার্বন ডাই-অক্সাইড মিশ্রণ', 'নাইট্রোজেন', 'কেবল হিলিয়াম'], correctAnswer: 1, marks: 20 },
      { id: 'q1-4', question: 'ব্লুপ্রিন্ট পাঠে ত্রিভুজ চিহ্ন কী নির্দেশ করে?', options: ['ওয়েল্ড জয়েন্ট প্রকার', 'পৃষ্ঠ সমাপ্তি', 'উপাদান গ্রেড', 'মাত্রা সহনশীলতা'], correctAnswer: 0, marks: 20 },
      { id: 'q1-5', question: 'ওয়েল্ডিং আগুন নেভানোর সঠিক প্রক্রিয়া কী?', options: ['পানি ব্যবহার করুন', 'ক্লাস ডি অগ্নিনির্বাপক ব্যবহার করুন', 'বালি বা শুকনো গুঁড়ো ব্যবহার করুন', 'ফুঁ দিয়ে নেভান'], correctAnswer: 2, marks: 20 },
    ]},
    createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'tc2', title: 'পেশাদার চালনা ও নিরাপত্তা কোর্স', category: 'Driving', agencyId: 'u9', agencyName: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান',
    description: 'মধ্যপ্রাচ্যে বিদেশে কর্মসংস্থানের জন্য নকশা করা গভীর চালনা কোর্স। ভারী যান পরিচালনা, প্রতিরক্ষামূলক চালনা, জিপিএস নেভিগেশন এবং মৌলিক যানবাহন রক্ষণাবেক্ষণ অন্তর্ভুক্ত। কোর্সটি শ্রেণিকক্ষ তত্ত্ব এবং ব্যাপক ব্যবহারিক চালনা সেশন উভয়ই অন্তর্ভুক্ত করে। প্রার্থীগণ মধ্যপ্রাচ্যের ট্রাফিক আইন, রাস্তার সংকেত এবং চালনা সংক্রান্ত সাংস্কৃতিক রীতিনীতি সম্পর্কেও প্রশিক্ষণ লাভ করবেন। সফল প্রার্থীগণ বিএমইটি-স্বীকৃত চালনা যোগ্যতা লাভ করবেন।',
    skills: ['ভারী যান পরিচালনা', 'প্রতিরক্ষামূলক চালনা', 'জিপিএস নেভিগেশন', 'যানবাহন রক্ষণাবেক্ষণ', 'ট্রাফিক আইন'],
    qualifications: 'বৈধ ড্রাইভিং লাইসেন্স, ন্যূনতম ২ বছরের চালনা অভিজ্ঞতা', duration: '২১ দিন', durationDays: 21,
    mode: 'Offline', location: 'এসকাটন, ঢাকা', seatCapacity: 15, seatsFilled: 8,
    fees: 'বিনামূল্যে', feesAmount: 0, certification: true, certificationDetails: 'বিএমইটি স্বীকৃত চালনা যোগ্যতা',
    schedule: 'শনি-বৃহস্পতি, সকাল ৮:০০ - বিকাল ৪:০০', trainerInfo: 'মোঃ জাহাঙ্গীর আলম - সাবেক সৌদি আরব ট্রান্সপোর্ট সুপারভাইজার',
    destinationCountry: 'Saudi Arabia', featured: true, published: true, status: 'open',
    level: 'Beginner', rating: 4.3, ratingCount: 35,
    curriculum: [
      { id: 'm2-1', title: 'ট্রাফিক আইন ও রাস্তার সংকেত', description: 'মধ্যপ্রাচ্যের ট্রাফিক প্রবিধান এবং আন্তর্জাতিক রাস্তার সংকেত', order: 1, duration: '৪ ঘন্টা', lessons: [
        { id: 'l2-1-1', title: 'সৌদি ট্রাফিক আইন পরিচিতি', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l2-1-2', title: 'আন্তর্জাতিক রাস্তার সংকেত', type: 'pdf', duration: '৩০ মিনিট' },
        { id: 'l2-1-3', title: 'ট্রাফিক আইন কুইজ', type: 'assignment', duration: '৩০ মিনিট' },
      ]},
      { id: 'm2-2', title: 'প্রতিরক্ষামূলক চালনা কৌশল', description: 'মহাসড়ক ও নগর পরিবেশের জন্য নিরাপদ চালনা অনুশীলন', order: 2, duration: '৬ ঘন্টা', lessons: [
        { id: 'l2-2-1', title: 'প্রতিরক্ষামূলক চালনা নীতিমালা', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l2-2-2', title: 'ঝুঁকি উপলব্ধি প্রশিক্ষণ', type: 'video', duration: '৪০ মিনিট', url: '#' },
      ]},
      { id: 'm2-3', title: 'জিপিএস নেভিগেশন ও যানবাহন রক্ষণাবেক্ষণ', description: 'জিপিএস সিস্টেম ব্যবহার এবং মৌলিক যানবাহন রক্ষণাবেক্ষণ', order: 3, duration: '৫ ঘন্টা', lessons: [
        { id: 'l2-3-1', title: 'জিপিএস নেভিগেশন সিস্টেম', type: 'video', duration: '৩৫ মিনিট', url: '#' },
        { id: 'l2-3-2', title: 'মৌলিক যানবাহন রক্ষণাবেক্ষণ', type: 'pdf', duration: '৪৫ মিনিট' },
        { id: 'l2-3-3', title: 'রুট পরিকল্পনা অনুশীলন', type: 'assignment', duration: '৯০ মিনিট' },
      ]},
    ],
    assessment: { id: 'as2', title: 'চালনা নিরাপত্তা মূল্যায়ন', description: 'ট্রাফিক আইন ও প্রতিরক্ষামূলক চালনার জ্ঞান পরীক্ষা', passMark: 60, totalMarks: 100, duration: '৪৫ মিনিট', questions: [
      { id: 'q2-1', question: 'সৌদি আরবে নগর এলাকায় গতিসীমা কত?', options: ['৪০ কিমি/ঘ', '৬০ কিমি/ঘ', '৮০ কিমি/ঘ', '১০০ কিমি/ঘ'], correctAnswer: 2, marks: 25 },
      { id: 'q2-2', question: 'লাল ত্রিভুজ সংকেত কী নির্দেশ করে?', options: ['থামুন', 'সতর্কতা/ঝুঁকি', 'প্রবেশ নিষেধ', 'গতিসীমা'], correctAnswer: 1, marks: 25 },
      { id: 'q2-3', question: 'আপনি কখন হ্যাজার্ড লাইট ব্যবহার করবেন?', options: ['পার্কিংয়ের সময়', 'বৃষ্টিতে চালনার সময়', 'যানবাহন অকেজো হলে বা জরুরি অবস্থায়', 'লেন পরিবর্তনের সময়'], correctAnswer: 2, marks: 25 },
      { id: 'q2-4', question: 'মহাসড়কের গতিতে নিরাপদ অনুসরণ দূরত্ব কত?', options: ['১ সেকেন্ড', '২ সেকেন্ড', '৩ সেকেন্ড', '৫ সেকেন্ড'], correctAnswer: 2, marks: 25 },
    ]},
    createdAt: '2025-02-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'tc3', title: 'নার্সিং সহকারী সার্টিফিকেশন', category: 'Nursing', agencyId: 'u9', agencyName: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান',
    description: 'বিদেশে নার্সিং পদ অনুসন্ধানকারী প্রার্থীদের জন্য সরকার-ভর্তুকিকৃত নার্সিং সহকারী প্রশিক্ষণ কর্মসূচি। পাঠ্যক্রমে রোগী সেবার মৌলিক বিষয়, ওষুধ প্রয়োগ, আইভি থেরাপি, জরুরি প্রতিক্রিয়া এবং সংক্রমণ নিয়ন্ত্রণ অন্তর্ভুক্ত। অংশীদার হাসপাতালে ক্লিনিক্যাল অনুশীলন অন্তর্ভুক্ত। এই সার্টিফিকেশন মালয়েশিয়া, সিঙ্গাপুর এবং মধ্যপ্রাচ্যের দেশসমূহের স্বাস্থ্যসেবা কর্তৃপক্ষ কর্তৃক স্বীকৃত।',
    skills: ['রোগী সেবা', 'আইভি থেরাপি', 'ওষুধ প্রয়োগ', 'জরুরি প্রতিক্রিয়া', 'সংক্রমণ নিয়ন্ত্রণ'],
    qualifications: 'বিজ্ঞান বিভাগ থেকে এইচএসসি পাস, বয়স ২১-৪০ বছর', duration: '৪৫ দিন', durationDays: 45,
    mode: 'Offline', location: 'এসকাটন, ঢাকা', seatCapacity: 25, seatsFilled: 18,
    fees: 'বিনামূল্যে', feesAmount: 0, certification: true, certificationDetails: 'সরকার-স্বীকৃত নার্সিং সহকারী সার্টিফিকেট',
    schedule: 'শনি-বৃহস্পতি, সকাল ৯:০০ - বিকাল ৫:০০', trainerInfo: 'ডাঃ সালমা বেগম - সিনিয়র নার্স এডুকেটর, বিএসসি নার্সিং',
    destinationCountry: 'Malaysia', featured: true, published: true, status: 'open',
    level: 'Intermediate', rating: 4.8, ratingCount: 72,
    curriculum: [
      { id: 'm3-1', title: 'রোগী সেবার মৌলিক বিষয়', description: 'মৌলিক রোগী সেবা, ভাইটাল সাইন এবং স্বাস্থ্যবিধি প্রটোকল', order: 1, duration: '১২ ঘন্টা', lessons: [
        { id: 'l3-1-1', title: 'রোগী মূল্যায়ন মৌলিক বিষয়', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l3-1-2', title: 'ভাইটাল সাইন পরিমাপ', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l3-1-3', title: 'রোগী স্বাস্থ্যবিধি প্রটোকল', type: 'pdf', duration: '৩০ মিনিট' },
      ]},
      { id: 'm3-2', title: 'ওষুধ ও আইভি থেরাপি', description: 'ওষুধ প্রয়োগ এবং ইন্ট্রাভেনাস থেরাপি প্রক্রিয়া', order: 2, duration: '১০ ঘন্টা', lessons: [
        { id: 'l3-2-1', title: 'ওষুধ প্রয়োগ নিরাপত্তা', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l3-2-2', title: 'আইভি থেরাপি সেটআপ ও পর্যবেক্ষণ', type: 'video', duration: '৫৫ মিনিট', url: '#' },
        { id: 'l3-2-3', title: 'ওষুধ গণনা অনুশীলন', type: 'assignment', duration: '৬০ মিনিট' },
      ]},
      { id: 'm3-3', title: 'জরুরি প্রতিক্রিয়া ও সংক্রমণ নিয়ন্ত্রণ', description: 'জরুরি প্রক্রিয়া এবং সংক্রমণ প্রতিরোধ', order: 3, duration: '৮ ঘন্টা', lessons: [
        { id: 'l3-3-1', title: 'জরুরি প্রতিক্রিয়া প্রটোকল', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l3-3-2', title: 'সংক্রমণ নিয়ন্ত্রণ নির্দেশিকা', type: 'pdf', duration: '৩০ মিনিট' },
        { id: 'l3-3-3', title: 'সিপিআর ও প্রাথমিক চিকিৎসা অনুশীলন', type: 'assignment', duration: '১২০ মিনিট' },
      ]},
    ],
    assessment: { id: 'as3', title: 'নার্সিং দক্ষতা পরীক্ষা', description: 'নার্সিং জ্ঞান ও দক্ষতার সমন্বিত মূল্যায়ন', passMark: 65, totalMarks: 100, duration: '৯০ মিনিট', questions: [
      { id: 'q3-1', question: 'প্রাপ্তবয়স্কদের রক্তচাপের স্বাভাবিক পরিসর কত?', options: ['৮০/৪০ mmHg', '১২০/৮০ mmHg', '১৬০/১০০ mmHg', '২০০/১২০ mmHg'], correctAnswer: 1, marks: 20 },
      { id: 'q3-2', question: 'ওষুধ প্রয়োগের ৫টি অধিকার কী কী?', options: ['সঠিক রোগী, ওষুধ, মাত্রা, পথ, সময়', 'সঠিক চিকিৎসক, নার্স, ফার্মেসি, কক্ষ, বিছানা', 'সঠিক সিরিঞ্জ, সুচ, ভায়াল, লেবেল, ব্যাগ', 'সঠিক হাত, বাহু, পা, চোখ, কান'], correctAnswer: 0, marks: 20 },
      { id: 'q3-3', question: 'সংক্রমণ নিয়ন্ত্রণের প্রথম ধাপ কী?', options: ['গ্লাভস পরিধান', 'হাতের স্বাস্থ্যবিধি', 'মাস্ক পরিধান', 'ডিসইনফেক্ট্যান্ট ব্যবহার'], correctAnswer: 1, marks: 20 },
      { id: 'q3-4', question: 'IV এর পূর্ণরূপ কী?', options: ['ইন্ট্রাভেনাস', 'ইন্ট্রাভাসকুলার', 'ইন্ট্রাভাইটাল', 'ইন্ট্রাভেন্ট্রিকুলার'], correctAnswer: 0, marks: 20 },
      { id: 'q3-5', question: 'জরুরি প্রতিক্রিয়ার ABC কী?', options: ['শ্বাসনালী, শ্বাস-প্রশ্বাস, রক্তসঞ্চালন', 'মূল্যায়ন, ব্যান্ডেজ, বহন', 'সতর্ক, পিঠ, বুক', 'বাহু, শরীর, করোটি'], correctAnswer: 0, marks: 20 },
    ]},
    createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z'
  },
  {
    id: 'tc4', title: 'রন্ধনশিল্প ও খাদ্য নিরাপত্তা', category: 'Hospitality', agencyId: 'u8', agencyName: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র',
    description: 'সংযুক্ত আরব আমিরাত, কাতার এবং সৌদি আরবে আতিথেয়তা পেশায় কর্মসংস্থান কামনাকারী শেফদের জন্য পেশাদার রন্ধনশিল্প প্রশিক্ষণ। আন্তর্জাতিক খাবার প্রস্তুতি, খাদ্য নিরাপত্তা মান (এইচএসিসিপি), রান্নাঘর ব্যবস্থাপনা, মেনু পরিকল্পনা এবং উপস্থাপনা কৌশল অন্তর্ভুক্ত। কোর্সে লাইভ রান্নাঘর সেশন অন্তর্ভুক্ত যেখানে শিক্ষার্থীগণ বাস্তব পরিসেবার জন্য খাবার প্রস্তুত করেন। সফল শিক্ষার্থীগণ আন্তর্জাতিক হোটেল চেইন কর্তৃক স্বীকৃত রন্ধনশিল্প সার্টিফিকেশন লাভ করবেন।',
    skills: ['আন্তর্জাতিক খাবার', 'খাদ্য নিরাপত্তা (এইচএসিসিপি)', 'রান্নাঘর ব্যবস্থাপনা', 'মেনু পরিকল্পনা', 'খাবার উপস্থাপন'],
    qualifications: 'ন্যূনতম এসএসসি পাস, প্রাথমিক রান্না অভিজ্ঞতা', duration: '৩০ দিন', durationDays: 30,
    mode: 'Offline', location: 'গুলশান-২, ঢাকা', seatCapacity: 12, seatsFilled: 6,
    fees: '১২,০০০ টাকা', feesAmount: 12000, certification: true, certificationDetails: 'এইচএসিসিপি-স্বীকৃত রন্ধনশিল্প ডিপ্লোমা',
    schedule: 'শনি-শুক্র, সকাল ১০:০০ - বিকাল ৬:০০', trainerInfo: 'শেফ রশিদ আহমেদ - ৫-তারকা হোটেলে ১২ বছরের অভিজ্ঞতা',
    destinationCountry: 'UAE', featured: true, published: true, status: 'open',
    level: 'Intermediate', rating: 4.5, ratingCount: 28,
    curriculum: [
      { id: 'm4-1', title: 'খাদ্য নিরাপত্তা ও এইচএসিসিপি', description: 'খাদ্য নিরাপত্তা মান এবং এইচএসিসিপি সার্টিফিকেশন মৌলিক বিষয়', order: 1, duration: '৬ ঘন্টা', lessons: [
        { id: 'l4-1-1', title: 'এইচএসিসিপি নীতিমালা পরিচিতি', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l4-1-2', title: 'খাদ্য নিরাপত্তা প্রবিধান', type: 'pdf', duration: '৩০ মিনিট' },
        { id: 'l4-1-3', title: 'খাদ্য নিরাপত্তা অডিট সিমুলেশন', type: 'assignment', duration: '৯০ মিনিট' },
      ]},
      { id: 'm4-2', title: 'আন্তর্জাতিক খাবার কৌশল', description: 'দক্ষিণ এশীয় এবং মধ্যপ্রাচ্যের রান্না পদ্ধতি', order: 2, duration: '১২ ঘন্টা', lessons: [
        { id: 'l4-2-1', title: 'মধ্যপ্রাচ্যের খাবার মৌলিক বিষয়', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l4-2-2', title: 'দক্ষিণ এশীয় রান্না কৌশল', type: 'video', duration: '৫৫ মিনিট', url: '#' },
        { id: 'l4-2-3', title: 'রেসিপি মানসম্মতকরণ', type: 'assignment', duration: '১২০ মিনিট' },
      ]},
      { id: 'm4-3', title: 'রান্নাঘর ব্যবস্থাপনা ও মেনু পরিকল্পনা', description: 'রান্নাঘর পরিচালনা, মেনু ডিজাইন এবং উপস্থাপন', order: 3, duration: '৮ ঘন্টা', lessons: [
        { id: 'l4-3-1', title: 'রান্নাঘর পরিচালনা ব্যবস্থাপনা', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l4-3-2', title: 'মেনু পরিকল্পনা ও ব্যয় নির্ধারণ', type: 'pdf', duration: '৩০ মিনিট' },
      ]},
    ],
    assessment: { id: 'as4', title: 'রন্ধনশিল্প দক্ষতা মূল্যায়ন', description: 'খাদ্য নিরাপত্তা ও রন্ধনশিল্প জ্ঞান পরীক্ষা', passMark: 60, totalMarks: 100, duration: '৪৫ মিনিট', questions: [
      { id: 'q4-1', question: 'HACCP এর পূর্ণরূপ কী?', options: ['হ্যাজার্ড অ্যানালিসিস ক্রিটিক্যাল কন্ট্রোল পয়েন্টস', 'স্বাস্থ্য ও রন্ধনশিল্প নিয়ন্ত্রণ পরিকল্পনা', 'স্বাস্থ্যবিধি ও রান্না সার্টিফিকেশন কর্মসূচি', 'হ্যাজার্ড মূল্যায়ন রন্ধনশিল্প নিয়ন্ত্রণ প্রটোকল'], correctAnswer: 0, marks: 25 },
      { id: 'q4-2', question: 'রান্না করা পোল্ট্রির ন্যূনতম নিরাপদ অভ্যন্তরীণ তাপমাত্রা কত?', options: ['৫৫°C', '৬৩°C', '৭৪°C', '৮৫°C'], correctAnswer: 2, marks: 25 },
      { id: 'q4-3', question: 'রান্নাঘর ব্যবস্থাপনায় FIFO পদ্ধতি কী?', options: ['প্রথম ইন প্রথম আউট', 'তাজা উপকরণ প্রথম বিকল্প', 'খাবার অর্ডারের জন্য', 'দ্রুত ইনভেন্টরি খাবার আউটপুট'], correctAnswer: 0, marks: 25 },
      { id: 'q4-4', question: 'মিজ অঁ প্লাস কী?', options: ['একটি রান্নার কৌশল', 'সবকিছু স্থানে / প্রস্তুতি', 'ছুরি কাটার একটি প্রকার', 'একটি ফরাসি খাবার'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-02-15T10:00:00Z', updatedAt: '2025-03-14T10:00:00Z'
  },
  {
    id: 'tc5', title: 'ইলেকট্রিশিয়ান ট্রেড সার্টিফিকেশন', category: 'Electrician', agencyId: 'u8', agencyName: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র',
    description: 'কাতার, সৌদি আরব এবং কুয়েতে কর্মসংস্থান অনুসন্ধানকারী ইলেকট্রিশিয়ানদের জন্য ট্রেড সার্টিফিকেশন কোর্স। প্রশিক্ষণে শিল্প ও আবাসিক বৈদ্যুতিক ব্যবস্থা, প্যানেল বোর্ড স্থাপন, ওয়্যারিং মান, মোটর নিয়ন্ত্রণ এবং ত্রুটি নিরসন অন্তর্ভুক্ত। আইইসি মান অনুযায়ী নিরাপত্তা প্রশিক্ষণ অন্তর্ভুক্ত। ব্যবহারিক সেশনে বাস্তব স্থাপনা প্রকল্প অন্তর্ভুক্ত।',
    skills: ['বৈদ্যুতিক ওয়্যারিং', 'প্যানেল বোর্ড স্থাপন', 'মোটর নিয়ন্ত্রণ', 'ত্রুটি নিরসন', 'আইইসি নিরাপত্তা মান'],
    qualifications: 'ন্যূনতম এসএসসি সহ কারিগরি প্রশিক্ষণ, ১ বছর অভিজ্ঞতা', duration: '২৫ দিন', durationDays: 25,
    mode: 'Offline', location: 'গুলশান-২, ঢাকা', seatCapacity: 18, seatsFilled: 10,
    fees: '৭,৫০০ টাকা', feesAmount: 7500, certification: true, certificationDetails: 'বৈদ্যুতিক কাজে ট্রেড সার্টিফিকেট',
    schedule: 'শনি-রবি, সকাল ৯:০০ - বিকাল ৪:০০', trainerInfo: 'ইঞ্জিনিয়ার শহিদুল ইসলাম - লাইসেন্সপ্রাপ্ত বৈদ্যুতিক প্রকৌশলী',
    destinationCountry: 'Qatar', featured: false, published: true, status: 'open',
    level: 'Intermediate', rating: 4.4, ratingCount: 22,
    curriculum: [
      { id: 'm5-1', title: 'বৈদ্যুতিক নিরাপত্তা ও মান', description: 'আইইসি নিরাপত্তা মান এবং বৈদ্যুতিক কোড', order: 1, duration: '৫ ঘন্টা', lessons: [
        { id: 'l5-1-1', title: 'আইইসি নিরাপত্তা মান', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l5-1-2', title: 'বৈদ্যুতিক কোড রেফারেন্স', type: 'pdf', duration: '৩০ মিনিট' },
      ]},
      { id: 'm5-2', title: 'ওয়্যারিং ও প্যানেল বোর্ড স্থাপন', description: 'আবাসিক ও শিল্প ওয়্যারিং কৌশল', order: 2, duration: '১০ ঘন্টা', lessons: [
        { id: 'l5-2-1', title: 'ওয়্যারিং কৌশল', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l5-2-2', title: 'প্যানেল বোর্ড সেটআপ', type: 'video', duration: '৫৫ মিনিট', url: '#' },
        { id: 'l5-2-3', title: 'ওয়্যারিং স্থাপনা প্রকল্প', type: 'assignment', duration: '১৮০ মিনিট' },
      ]},
      { id: 'm5-3', title: 'মোটর নিয়ন্ত্রণ ও ত্রুটি নিরসন', description: 'মোটর নিয়ন্ত্রণ সার্কিট এবং ত্রুটি নির্ণয়', order: 3, duration: '৮ ঘন্টা', lessons: [
        { id: 'l5-3-1', title: 'মোটর নিয়ন্ত্রণ সার্কিট', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l5-3-2', title: 'ত্রুটি নিরসন পদ্ধতি', type: 'pdf', duration: '৪০ মিনিট' },
      ]},
    ],
    assessment: { id: 'as5', title: 'বৈদ্যুতিক দক্ষতা পরীক্ষা', description: 'বৈদ্যুতিক জ্ঞান ও নিরাপত্তা মূল্যায়ন', passMark: 65, totalMarks: 100, duration: '৬০ মিনিট', questions: [
      { id: 'q5-1', question: 'উপসাগরীয় অঞ্চলে আবাসিক ওয়্যারিংয়ের মানক ভোল্টেজ কত?', options: ['১১০V', '২২০-২৪০V', '৩৮০V', '৪৪০V'], correctAnswer: 1, marks: 25 },
      { id: 'q5-2', question: 'সার্কিট ব্রেকার কী করে?', options: ['ভোল্টেজ বৃদ্ধি করে', 'AC কে DC তে রূপান্তর করে', 'অতিরিক্ত কারেন্ট থেকে সুরক্ষা দেয়', 'বিদ্যুৎ সংরক্ষণ করে'], correctAnswer: 2, marks: 25 },
      { id: 'q5-3', question: 'মানক ওয়্যারিংয়ে আর্থ/গ্রাউন্ড তারের রঙ কী?', options: ['লাল', 'নীল', 'সবুজ/হলুদ', 'কালো'], correctAnswer: 2, marks: 25 },
      { id: 'q5-4', question: 'মোটর নিয়ন্ত্রণে কন্ট্যাক্টরের উদ্দেশ্য কী?', options: ['কারেন্ট পরিমাপ', 'দূর থেকে মোটর পাওয়ার নিয়ন্ত্রণ', 'ভোল্টেজ হ্রাস', 'ফ্রিকোয়েন্সি রূপান্তর'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-02-20T10:00:00Z', updatedAt: '2025-03-08T10:00:00Z'
  },
  {
    id: 'tc6', title: 'পরিচর্যাকারী প্রশিক্ষণ কর্মসূচি', category: 'Caregiving', agencyId: 'u9', agencyName: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান',
    description: 'অস্ট্রেলিয়া, জাপান এবং দক্ষিণ কোরিয়ায় বৃদ্ধ সেবা ও প্রতিবন্ধকতা সহায়তা পদের জন্য সমন্বিত পরিচর্যাকারী প্রশিক্ষণ। ব্যক্তিগত সেবা সহায়তা, চলাফেরা সহায়তা, ওষুধ ব্যবস্থাপনা, প্রাথমিক চিকিৎসা এবং যোগাযোগ দক্ষতা অন্তর্ভুক্ত। অস্ট্রেলিয়াগামী প্রার্থীদের জন্য ইংরেজি ভাষা প্রশিক্ষণ অন্তর্ভুক্ত। স্থানীয় সেবা কেন্দ্রসমূহে ব্যবহারিক নিয়োগ পাঠ্যক্রমের অংশ।',
    skills: ['বৃদ্ধ সেবা', 'ব্যক্তিগত সেবা', 'ওষুধ ব্যবস্থাপনা', 'প্রাথমিক চিকিৎসা', 'ইংরেজি যোগাযোগ'],
    qualifications: 'এইচএসসি পাস, সুস্বাস্থ্য, সহানুভূতিশীল স্বভাব', duration: '৬০ দিন', durationDays: 60,
    mode: 'Hybrid', location: 'এসকাটন, ঢাকা + অনলাইন', seatCapacity: 20, seatsFilled: 12,
    fees: 'বিনামূল্যে', feesAmount: 0, certification: true, certificationDetails: 'পরিচর্যাকারী সার্টিফিকেট + প্রাথমিক চিকিৎসা সার্টিফিকেট',
    schedule: 'শনি-বৃহস্পতি, সকাল ৯:০০ - বিকাল ৩:০০ + অনলাইন মডিউল', trainerInfo: 'নূরজাহান আক্তার - সার্টিফায়েড জেরিয়াট্রিক কেয়ার স্পেশালিস্ট',
    destinationCountry: 'Australia', featured: false, published: true, status: 'open',
    level: 'Beginner', rating: 4.7, ratingCount: 56,
    curriculum: [
      { id: 'm6-1', title: 'ব্যক্তিগত সেবা ও সহায়তা', description: 'দৈনন্দিন জীবন সহায়তা এবং ব্যক্তিগত সেবা কৌশল', order: 1, duration: '১০ ঘন্টা', lessons: [
        { id: 'l6-1-1', title: 'ব্যক্তিগত সেবা মৌলিক বিষয়', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l6-1-2', title: 'চলাফেরা সহায়তা কৌশল', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l6-1-3', title: 'ব্যক্তিগত সেবা অনুশীলন', type: 'assignment', duration: '১২০ মিনিট' },
      ]},
      { id: 'm6-2', title: 'ওষুধ ও স্বাস্থ্য পর্যবেক্ষণ', description: 'ওষুধ ব্যবস্থাপনা এবং স্বাস্থ্য পর্যবেক্ষণ', order: 2, duration: '৮ ঘন্টা', lessons: [
        { id: 'l6-2-1', title: 'ওষুধ ব্যবস্থাপনা নিরাপত্তা', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l6-2-2', title: 'স্বাস্থ্য পর্যবেক্ষণ চেকলিস্ট', type: 'pdf', duration: '৩০ মিনিট' },
      ]},
      { id: 'm6-3', title: 'প্রাথমিক চিকিৎসা ও যোগাযোগ', description: 'জরুরি প্রাথমিক চিকিৎসা এবং কার্যকর যোগাযোগ', order: 3, duration: '৮ ঘন্টা', lessons: [
        { id: 'l6-3-1', title: 'প্রাথমিক চিকিৎসা অপরিহার্য বিষয়', type: 'video', duration: '৫৫ মিনিট', url: '#' },
        { id: 'l6-3-2', title: 'বৃদ্ধদের সাথে যোগাযোগ', type: 'pdf', duration: '২৫ মিনিট' },
        { id: 'l6-3-3', title: 'জরুরি পরিস্থিতি অনুশীলন', type: 'assignment', duration: '৯০ মিনিট' },
      ]},
    ],
    assessment: { id: 'as6', title: 'পরিচর্যাকারী দক্ষতা মূল্যায়ন', description: 'পরিচর্যা দক্ষতা সম্পর্কিত জ্ঞান পরীক্ষা', passMark: 60, totalMarks: 100, duration: '৪৫ মিনিট', questions: [
      { id: 'q6-1', question: 'বৃদ্ধ সেবার সবচেয়ে গুরুত্বপূর্ণ দিক কী?', options: ['গতি', 'মর্যাদা ও সম্মান', 'ব্যয় দক্ষতা', 'শারীরিক শক্তি'], correctAnswer: 1, marks: 25 },
      { id: 'q6-2', question: 'ওষুধ প্রয়োগে সহায়তা করার সময় আপনার করণীয়:', options: ['মিস হলে অতিরিক্ত মাত্রা দিন', '৫টি অধিকার যাচাই করুন', 'সকল বড়ি গুঁড়ো করুন', 'রোগী একবার অস্বীকার করলে বাদ দিন'], correctAnswer: 1, marks: 25 },
      { id: 'q6-3', question: 'পতন ঘটনায় প্রথম করণীয় কী?', options: ['ব্যক্তিকে অবিলম্বে সরিয়ে নিন', 'চেতনা ও আঘাত যাচাই করুন', 'তাদের পরিবারকে কল করুন', 'তাদের মেঝেতে রেখে দিন'], correctAnswer: 1, marks: 25 },
      { id: 'q6-4', question: 'প্রাথমিক চিকিৎসায় RICE এর পূর্ণরূপ কী?', options: ['দৌড়, বরফ, সংকোচন, উত্তোলন', 'বিশ্রাম, বরফ, সংকোচন, উত্তোলন', 'বিশ্রাম, পরিদর্শন, আবৃত, পরীক্ষা', 'পুনরুদ্ধার, বরফ, সেবা, ব্যায়াম'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-02-25T10:00:00Z', updatedAt: '2025-03-16T10:00:00Z'
  },
  {
    id: 'tc7', title: 'এইচভিএসি ও এসি টেকনিশিয়ান প্রশিক্ষণ', category: 'AC Technician', agencyId: 'u8', agencyName: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র',
    description: 'এয়ার কন্ডিশনিং এবং রেফ্রিজারেশন টেকনিশিয়ানদের জন্য বিশেষায়িত প্রশিক্ষণ। স্প্লিট এসি, সেন্ট্রাল এসি এবং চিলার সিস্টেম অন্তর্ভুক্ত। স্থাপন, মেরামত, প্রতিরোধমূলক রক্ষণাবেক্ষণ এবং রেফ্রিজারেন্ট পরিচালনা সার্টিফিকেশন অন্তর্ভুক্ত। প্রার্থীগণ উপসাগরীয় অঞ্চলে ব্যবহৃত প্রধান এসি ব্র্যান্ডে হাতে-কলমে অভিজ্ঞতা অর্জন করবেন।',
    skills: ['এসি স্থাপন', 'সেন্ট্রাল এসি সিস্টেম', 'রেফ্রিজারেন্ট পরিচালনা', 'প্রতিরোধমূলক রক্ষণাবেক্ষণ', 'সিস্টেম ডায়াগনস্টিকস'],
    qualifications: 'ন্যূনতম এসএসসি সহ কারিগরি প্রশিক্ষণ', duration: '৩০ দিন', durationDays: 30,
    mode: 'Offline', location: 'গুলশান-২, ঢাকা', seatCapacity: 15, seatsFilled: 5,
    fees: '১০,০০০ টাকা', feesAmount: 10000, certification: true, certificationDetails: 'এইচভিএসি টেকনিশিয়ান সার্টিফিকেট + রেফ্রিজারেন্ট পরিচালনা লাইসেন্স',
    schedule: 'শনি-শুক্র, সকাল ৯:০০ - বিকাল ৫:০০', trainerInfo: 'ইঞ্জিনিয়ার কামাল হোসেন - এইচভিএসি স্পেশালিস্ট, ১০ বছর উপসাগরীয় অভিজ্ঞতা',
    destinationCountry: 'UAE', featured: false, published: true, status: 'open',
    level: 'Advanced', rating: 4.2, ratingCount: 18,
    curriculum: [
      { id: 'm7-1', title: 'এসি সিস্টেমের মৌলিক বিষয়', description: 'রেফ্রিজারেশন চক্র এবং এসি সিস্টেমের মৌলিক বিষয়', order: 1, duration: '৮ ঘন্টা', lessons: [
        { id: 'l7-1-1', title: 'রেফ্রিজারেশন চক্র তত্ত্ব', type: 'video', duration: '৫৫ মিনিট', url: '#' },
        { id: 'l7-1-2', title: 'এসি উপাদান পরিচিতি', type: 'pdf', duration: '৩০ মিনিট' },
      ]},
      { id: 'm7-2', title: 'স্থাপন ও রক্ষণাবেক্ষণ', description: 'স্প্লিট এসি এবং সেন্ট্রাল এসি স্থাপন প্রক্রিয়া', order: 2, duration: '১২ ঘন্টা', lessons: [
        { id: 'l7-2-1', title: 'স্প্লিট এসি স্থাপন', type: 'video', duration: '৭০ মিনিট', url: '#' },
        { id: 'l7-2-2', title: 'সেন্ট্রাল এসি সিস্টেম', type: 'video', duration: '৬০ মিনিট', url: '#' },
        { id: 'l7-2-3', title: 'স্থাপন অনুশীলন', type: 'assignment', duration: '২৪০ মিনিট' },
      ]},
      { id: 'm7-3', title: 'ডায়াগনস্টিকস ও রেফ্রিজারেন্ট পরিচালনা', description: 'ত্রুটি নির্ণয় এবং নিরাপদ রেফ্রিজারেন্ট প্রক্রিয়া', order: 3, duration: '৮ ঘন্টা', lessons: [
        { id: 'l7-3-1', title: 'সিস্টেম ডায়াগনস্টিকস', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l7-3-2', title: 'রেফ্রিজারেন্ট নিরাপত্তা', type: 'pdf', duration: '৩৫ মিনিট' },
      ]},
    ],
    assessment: { id: 'as7', title: 'এইচভিএসি সার্টিফিকেশন পরীক্ষা', description: 'এইচভিএসি টেকনিশিয়ানদের জন্য কারিগরি মূল্যায়ন', passMark: 70, totalMarks: 100, duration: '৬০ মিনিট', questions: [
      { id: 'q7-1', question: 'এসি সিস্টেমে কম্প্রেসরের কাজ কী?', options: ['বাতাস ঠান্ডা করুন', 'রেফ্রিজারেন্ট গ্যাস সংকুচিত করুন', 'রেফ্রিজারেন্ট প্রসারিত করুন', 'বাতাস ফিল্টার করুন'], correctAnswer: 1, marks: 25 },
      { id: 'q7-2', question: 'আধুনিক এসি সিস্টেমে সর্বাধিক ব্যবহৃত রেফ্রিজারেন্ট কোনটি?', options: ['R-22', 'R-410A', 'R-12', 'অ্যামোনিয়া'], correctAnswer: 1, marks: 25 },
      { id: 'q7-3', question: 'HVAC এর পূর্ণরূপ কী?', options: ['হাই ভোল্টেজ এয়ার কন্ডিশনিং', 'হিটিং ভেন্টিলেশন এবং এয়ার কন্ডিশনিং', 'ভারী যানবাহন এসি', 'হাইব্রিড ভেন্টিলেশন এবং কুলিং'], correctAnswer: 1, marks: 25 },
      { id: 'q7-4', question: 'এসি সিস্টেমে সুপারহিট কী?', options: ['স্ফুটনাঙ্কের উপরে তাপমাত্রা', 'অতিরিক্ত সিস্টেম চাপ', 'অতিরিক্ত রেফ্রিজারেন্ট', 'উচ্চ পরিবেষ্টিত তাপমাত্রা'], correctAnswer: 0, marks: 25 },
    ]},
    createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z'
  },
  {
    id: 'tc8', title: 'স্ক্যাফোল্ডিং ও নিরাপত্তা সার্টিফিকেশন', category: 'Scaffolding', agencyId: 'u9', agencyName: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান',
    description: 'কুয়েত এবং সৌদি আরবে নিযুক্ত নির্মাণ শ্রমিকদের জন্য নিরাপত্তা-কেন্দ্রিক স্ক্যাফোল্ডিং প্রশিক্ষণ। স্ক্যাফোল্ড স্থাপন, ভাঙন, পরিদর্শন এবং পতন সুরক্ষা অন্তর্ভুক্ত। ওএসএইচএ-সঙ্গত নিরাপত্তা প্রশিক্ষণ এবং উচ্চতায় কাজ সার্টিফিকেশন অন্তর্ভুক্ত। সরকার-ভর্তুকিকৃত কোর্স যা উচ্চ কর্মসংস্থান হার সহ।',
    skills: ['স্ক্যাফোল্ড স্থাপন', 'ভাঙন', 'নিরাপত্তা পরিদর্শন', 'পতন সুরক্ষা', 'উচ্চতায় কাজ'],
    qualifications: 'শারীরিকভাবে সক্ষম, ন্যূনতম বয়স ২২ বছর', duration: '১৫ দিন', durationDays: 15,
    mode: 'Offline', location: 'এসকাটন, ঢাকা', seatCapacity: 20, seatsFilled: 16,
    fees: 'বিনামূল্যে', feesAmount: 0, certification: true, certificationDetails: 'স্ক্যাফোল্ডিং নিরাপত্তা সার্টিফিকেট + ওএসএইচএ কার্ড',
    schedule: 'শনি-বৃহস্পতি, সকাল ৮:০০ - দুপুর ২:০০', trainerInfo: 'মোঃ ফারুক - সার্টিফায়েড সেফটি অফিসার, ৮ বছর কুয়েত অভিজ্ঞতা',
    destinationCountry: 'Kuwait', featured: false, published: true, status: 'open',
    level: 'Beginner', rating: 4.0, ratingCount: 15,
    curriculum: [
      { id: 'm8-1', title: 'স্ক্যাফোল্ড নিরাপত্তা মৌলিক বিষয়', description: 'ওএসএইচএ নিরাপত্তা মান এবং পতন সুরক্ষা', order: 1, duration: '৪ ঘন্টা', lessons: [
        { id: 'l8-1-1', title: 'ওএসএইচএ নিরাপত্তা মান', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l8-1-2', title: 'পতন সুরক্ষা সরঞ্জাম', type: 'pdf', duration: '২৫ মিনিট' },
      ]},
      { id: 'm8-2', title: 'স্ক্যাফোল্ড স্থাপন ও ভাঙন', description: 'সঠিক স্ক্যাফোল্ড নির্মাণ এবং নিরাপদ ভাঙন', order: 2, duration: '৮ ঘন্টা', lessons: [
        { id: 'l8-2-1', title: 'স্ক্যাফোল্ড স্থাপন ধাপ', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l8-2-2', title: 'নিরাপদ ভাঙন প্রক্রিয়া', type: 'video', duration: '৪০ মিনিট', url: '#' },
        { id: 'l8-2-3', title: 'স্থাপন অনুশীলন সেশন', type: 'assignment', duration: '১৮০ মিনিট' },
      ]},
      { id: 'm8-3', title: 'পরিদর্শন ও উচ্চতায় কাজ', description: 'স্ক্যাফোল্ড পরিদর্শন এবং উচ্চতায় কাজের প্রটোকল', order: 3, duration: '৬ ঘন্টা', lessons: [
        { id: 'l8-3-1', title: 'পরিদর্শন চেকলিস্ট', type: 'pdf', duration: '২০ মিনিট' },
        { id: 'l8-3-2', title: 'উচ্চতায় কাজ নিরাপত্তা', type: 'video', duration: '৪০ মিনিট', url: '#' },
      ]},
    ],
    assessment: { id: 'as8', title: 'স্ক্যাফোল্ডিং নিরাপত্তা পরীক্ষা', description: 'স্ক্যাফোল্ডিং শ্রমিকদের জন্য নিরাপত্তা জ্ঞান মূল্যায়ন', passMark: 60, totalMarks: 100, duration: '৩০ মিনিট', questions: [
      { id: 'q8-1', question: 'স্বয়ংসম্পূর্ণ স্ক্যাফোল্ডের সর্বোচ্চ উচ্চতা কত?', options: ['২ মিটার', '৩ মিটার', '৪ মিটার', 'কোনো সীমা নেই'], correctAnswer: 2, marks: 25 },
      { id: 'q8-2', question: '২ মিটারের বেশি উচ্চতায় কাজ করার সময় কী পরিধেয়?', options: ['কেবল হার্ড হ্যাট', 'পতন সুরক্ষা হার্নেস', 'সেফটি গ্লাস', 'গ্লাভস'], correctAnswer: 1, marks: 25 },
      { id: 'q8-3', question: 'স্ক্যাফোল্ড কতবার পরিদর্শন করা উচিত?', options: ['মাসিক', 'সাপ্তাহিক', 'প্রতিটি শিফটের পূর্বে', 'কেবল ঝড়ের পরে'], correctAnswer: 2, marks: 25 },
      { id: 'q8-4', question: 'OSHA এর পূর্ণরূপ কী?', options: ['ওভারসিজ সেফটি অ্যান্ড হেলথ অ্যাসোসিয়েশন', 'অকুপেশনাল সেফটি অ্যান্ড হেলথ অ্যাডমিনিস্ট্রেশন', 'অপারেশনাল সিকিউরিটি অ্যান্ড হ্যাজার্ড অ্যাসেসমেন্ট', 'অর্গানাইজেশনাল সেফটি অ্যান্ড হেলথ অথরিটি'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-03-05T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z'
  },
  {
    id: 'tc9', title: 'গৃহকর্মী ওরিয়েন্টেশন কর্মসূচি', category: 'Domestic Work', agencyId: 'u9', agencyName: 'বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান',
    description: 'মধ্যপ্রাচ্যে যাত্রা করা গৃহকর্মীদের জন্য বাধ্যতামূলক ওরিয়েন্টেশন ও দক্ষতা প্রশিক্ষণ। গৃহস্থালি ব্যবস্থাপনা, রান্না, শিশু সেবা, বৃদ্ধ সেবা এবং প্রাথমিক আরবি ভাষা অন্তর্ভুক্ত। সাংস্কৃতিক ওরিয়েন্টেশন, শ্রমিক অধিকার সচেতনতা এবং জরুরি প্রক্রিয়া অন্তর্ভুক্ত। এটি সকল গৃহকর্মী প্রবাসীর জন্য বিএমইটি-নির্ধারিত বাধ্যতামূলক কোর্স।',
    skills: ['গৃহস্থালি ব্যবস্থাপনা', 'রান্না', 'শিশু সেবা', 'প্রাথমিক আরবি', 'শ্রমিক অধিকার'],
    qualifications: 'ন্যূনতম বয়স ২২ বছর, বিদেশে কাজ করতে ইচ্ছুক', duration: '১৪ দিন', durationDays: 14,
    mode: 'Offline', location: 'এসকাটন, ঢাকা', seatCapacity: 30, seatsFilled: 22,
    fees: 'বিনামূল্যে', feesAmount: 0, certification: true, certificationDetails: 'বিএমইটি গৃহকর্মী ক্লিয়ারেন্স সার্টিফিকেট',
    schedule: 'শনি-বৃহস্পতি, সকাল ৯:০০ - দুপুর ১:০০', trainerInfo: 'সমাজকর্মী দল - বিএমইটি সার্টিফায়েড প্রশিক্ষক',
    destinationCountry: 'Oman', featured: false, published: true, status: 'open',
    level: 'Beginner', rating: 4.1, ratingCount: 95,
    curriculum: [
      { id: 'm9-1', title: 'গৃহস্থালি ব্যবস্থাপনা ও রান্না', description: 'গৃহ ব্যবস্থাপনা দক্ষতা এবং মধ্যপ্রাচ্যের রান্না', order: 1, duration: '৬ ঘন্টা', lessons: [
        { id: 'l9-1-1', title: 'গৃহস্থালি ব্যবস্থাপনা মৌলিক বিষয়', type: 'video', duration: '৪০ মিনিট', url: '#' },
        { id: 'l9-1-2', title: 'মধ্যপ্রাচ্যের রান্না মৌলিক বিষয়', type: 'video', duration: '৫০ মিনিট', url: '#' },
      ]},
      { id: 'm9-2', title: 'শিশু সেবা ও বৃদ্ধ সেবা', description: 'শিশু এবং বৃদ্ধদের জন্য সেবা কৌশল', order: 2, duration: '৬ ঘন্টা', lessons: [
        { id: 'l9-2-1', title: 'শিশু সেবার অপরিহার্য বিষয়', type: 'video', duration: '৪৫ মিনিট', url: '#' },
        { id: 'l9-2-2', title: 'বৃদ্ধ সেবা মৌলিক বিষয়', type: 'pdf', duration: '৩০ মিনিট' },
        { id: 'l9-2-3', title: 'সেবা পরিস্থিতি অনুশীলন', type: 'assignment', duration: '৬০ মিনিট' },
      ]},
      { id: 'm9-3', title: 'আরবি ভাষা ও শ্রমিক অধিকার', description: 'প্রাথমিক আরবি যোগাযোগ এবং আইনি অধিকার', order: 3, duration: '৬ ঘন্টা', lessons: [
        { id: 'l9-3-1', title: 'প্রাথমিক আরবি বাক্যাংশ', type: 'video', duration: '৪০ মিনিট', url: '#' },
        { id: 'l9-3-2', title: 'শ্রমিক অধিকার ও নিরাপত্তা', type: 'pdf', duration: '৩৫ মিনিট' },
      ]},
    ],
    assessment: { id: 'as9', title: 'গৃহকর্মী প্রস্তুতি পরীক্ষা', description: 'বিদেশে গৃহকর্মের জন্য প্রস্তুতি মূল্যায়ন', passMark: 60, totalMarks: 100, duration: '৩০ মিনিট', questions: [
      { id: 'q9-1', question: '"হ্যালো" এর আরবি শব্দ কী?', options: ['শুকরান', 'মারহাবা', 'মা আস-সালামা', 'নাম'], correctAnswer: 1, marks: 25 },
      { id: 'q9-2', question: 'নিয়োগকর্তা নিপীড়নকারী হলে আপনার করণীয় কী?', options: ['কাজ চালিয়ে যান', 'আপনার দূতাবাস বা হেল্পলাইনে যোগাযোগ করুন', 'তাদের সাথে তর্ক করুন', 'কাউকে না জানিয়ে চলে যান'], correctAnswer: 1, marks: 25 },
      { id: 'q9-3', question: 'রান্না করা খাবার সংরক্ষণের নিরাপদ তাপমাত্রা কত?', options: ['কক্ষ তাপমাত্রা', '৫°C এর নিচে বা ৬০°C এর উপরে', '২০°C এর নিচে', 'যেকোনো তাপমাত্রা'], correctAnswer: 1, marks: 25 },
      { id: 'q9-4', question: 'শিশুর সেবায় সবচেয়ে গুরুত্বপূর্ণ কী?', options: ['শৃঙ্খলা', 'নিরাপত্তা ও তত্ত্বাবধান', 'বিনোদন', 'একাডেমিক শিক্ষা'], correctAnswer: 1, marks: 25 },
    ]},
    createdAt: '2025-03-08T10:00:00Z', updatedAt: '2025-03-22T10:00:00Z'
  },
  {
    id: 'tc10', title: 'অনলাইন প্লাম্বিং দক্ষতা উন্নয়ন', category: 'Plumbing', agencyId: 'u8', agencyName: 'টেকস্কিল প্রশিক্ষণ কেন্দ্র',
    description: 'আন্তর্জাতিক কর্মসংস্থান অনুসন্ধানকারী অভিজ্ঞ প্লাম্বারদের জন্য অনলাইন দক্ষতা উন্নয়ন কোর্স। আধুনিক প্লাম্বিং কৌশল, পানি সরবরাহ ব্যবস্থা, নিকাশি নকশা, সুইমিং পুল রক্ষণাবেক্ষণ এবং আন্তর্জাতিক প্লাম্বিং কোড অন্তর্ভুক্ত। ভিডিও টিউটোরিয়াল এবং ভার্চুয়াল ল্যাব সিমুলেশন অন্তর্ভুক্ত। চূড়ান্ত মূল্যায়ন সশরীরে অনুষ্ঠিত হয়।',
    skills: ['আধুনিক প্লাম্বিং', 'নিকাশি ব্যবস্থা', 'পুল রক্ষণাবেক্ষণ', 'আন্তর্জাতিক কোড', 'পানি সরবরাহ নকশা'],
    qualifications: 'বিদ্যমান প্লাম্বিং অভিজ্ঞতা বা কারিগরি সার্টিফিকেট', duration: '২০ দিন', durationDays: 20,
    mode: 'Online', location: 'অনলাইন (মূল্যায়ন গুলশান-২, ঢাকায়)', seatCapacity: 40, seatsFilled: 15,
    fees: '৪,০০০ টাকা', feesAmount: 4000, certification: true, certificationDetails: 'প্লাম্বিং দক্ষতা সার্টিফিকেট',
    schedule: 'স্ব-গতি + সাপ্তাহিক লাইভ সেশন (শনি সকাল ১০টা-১২টা)', trainerInfo: 'ইঞ্জিনিয়ার রফিকুল ইসলাম - প্লাম্বিং কনসালট্যান্ট',
    featured: false, published: true, status: 'open',
    level: 'Advanced', rating: 4.3, ratingCount: 20,
    curriculum: [
      { id: 'm10-1', title: 'আধুনিক প্লাম্বিং কৌশল', description: 'উন্নত প্লাম্বিং পদ্ধতি এবং সরঞ্জাম', order: 1, duration: '৬ ঘন্টা', lessons: [
        { id: 'l10-1-1', title: 'আধুনিক পাইপ ফিটিং পদ্ধতি', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l10-1-2', title: 'উন্নত সরঞ্জাম ব্যবহার', type: 'pdf', duration: '৩০ মিনিট' },
      ]},
      { id: 'm10-2', title: 'নিকাশি ও পানি সরবরাহ নকশা', description: 'নিকাশি এবং পানি সরবরাহের জন্য সিস্টেম নকশা', order: 2, duration: '৮ ঘন্টা', lessons: [
        { id: 'l10-2-1', title: 'নিকাশি ব্যবস্থা নকশা', type: 'video', duration: '৫৫ মিনিট', url: '#' },
        { id: 'l10-2-2', title: 'পানি সরবরাহ ব্যবস্থা', type: 'video', duration: '৫০ মিনিট', url: '#' },
        { id: 'l10-2-3', title: 'নকশা গণনা অনুশীলন', type: 'assignment', duration: '৯০ মিনিট' },
      ]},
      { id: 'm10-3', title: 'পুল রক্ষণাবেক্ষণ ও আন্তর্জাতিক কোড', description: 'সুইমিং পুল সিস্টেম এবং আন্তর্জাতিক প্লাম্বিং কোড', order: 3, duration: '৬ ঘন্টা', lessons: [
        { id: 'l10-3-1', title: 'পুল রক্ষণাবেক্ষণ নির্দেশিকা', type: 'video', duration: '৪০ মিনিট', url: '#' },
        { id: 'l10-3-2', title: 'আন্তর্জাতিক প্লাম্বিং কোড', type: 'pdf', duration: '৩৫ মিনিট' },
      ]},
    ],
    assessment: { id: 'as10', title: 'প্লাম্বিং দক্ষতা সার্টিফিকেশন', description: 'প্লাম্বিং জ্ঞান ও দক্ষতা মূল্যায়ন', passMark: 65, totalMarks: 100, duration: '৪৫ মিনিট', questions: [
      { id: 'q10-1', question: 'নিকাশি পাইপের মানক ঢাল কত?', options: ['প্রতি ফুটে ১/৪ ইঞ্চি', 'প্রতি ফুটে ১/৮ ইঞ্চি', 'প্রতি ফুটে ১/২ ইঞ্চি', 'প্রতি ফুটে ১ ইঞ্চি'], correctAnswer: 0, marks: 25 },
      { id: 'q10-2', question: 'গরম পানি সরবরাহের জন্য কোন ধরনের পাইপ ব্যবহৃত হয়?', options: ['PVC', 'CPVC বা PPR', 'কেবল গ্যালভানাইজড আয়রন', 'ক্লে পাইপ'], correctAnswer: 1, marks: 25 },
      { id: 'q10-3', question: 'পি-ট্র্যাপ কী কাজে ব্যবহৃত হয়?', options: ['চাপ নিয়ন্ত্রণ', 'সিউয়ের গ্যাস প্রবেশ রোধ', 'পানি প্রবাহ বৃদ্ধি', 'আবর্জনা ফিল্টার'], correctAnswer: 1, marks: 25 },
      { id: 'q10-4', question: 'প্রধান পানি সরবরাহ লাইনের ন্যূনতম পাইপ সাইজ কত?', options: ['১/২ ইঞ্চি', '৩/৪ ইঞ্চি', '১ ইঞ্চি', '২ ইঞ্চি'], correctAnswer: 1, marks: 25 },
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
    id: 'r1', userId: 'u2', passportNo: 'CD9876543', fullName: 'করিম হোসেন', age: 36,
    previousCountry: 'UAE', previousJobRole: 'Chef',
    experienceYears: 5, experienceDetails: 'Worked as Sous Chef at Hilton Dubai Creek for 5 years. Managed a team of 8 kitchen staff, handled menu planning and food procurement.',
    skills: ['রান্না', 'রান্নাঘর ব্যবস্থাপনা', 'মেনু পরিকল্পনা', 'Food Safety', 'HACCP'], available: true,
    approvalStatus: 'approved', approvedBy: 'u14', approvedAt: '2025-02-02T10:00:00Z',
    createdAt: '2025-02-01T10:00:00Z'
  },
  {
    id: 'r2', userId: 'u5', passportNo: 'IJ3334455', fullName: 'নাসরিন আক্তার', age: 31,
    previousCountry: 'Saudi Arabia', previousJobRole: 'Domestic Worker',
    experienceYears: 3, experienceDetails: 'Worked for a Saudi family in Jeddah for 3 years. Managed household operations, cooking, and childcare for a family of 6.',
    skills: ['গৃহস্থালি ব্যবস্থাপনা', 'রান্না', 'শিশু সেবা', 'Arabic Communication'], available: true,
    approvalStatus: 'approved', approvedBy: 'u14', approvedAt: '2025-02-06T10:00:00Z',
    createdAt: '2025-02-05T10:00:00Z'
  },
  {
    id: 'r3', userId: 'u1', passportNo: 'AB1234567', fullName: 'রহিম উদ্দিন', age: 32,
    previousCountry: 'Malaysia', previousJobRole: 'Welder',
    experienceYears: 4, experienceDetails: 'Worked on petrochemical plant construction in Johor Bahru. Specialized in TIG welding for stainless steel pipelines.',
    skills: ['টিআইজি ওয়েল্ডিং', 'এমআইজি ওয়েল্ডিং', 'Pipe Welding', 'ব্লুপ্রিন্ট পাঠ'], available: true,
    approvalStatus: 'approved', approvedBy: 'u14', approvedAt: '2025-02-11T10:00:00Z',
    createdAt: '2025-02-10T10:00:00Z'
  },
  {
    id: 'r4', userId: 'u4', passportNo: 'GH7778899', fullName: 'আলম মিয়া', age: 35,
    previousCountry: 'Saudi Arabia', previousJobRole: 'Driver',
    experienceYears: 7, experienceDetails: 'Worked as heavy vehicle driver for a logistics company in Riyadh for 7 years. Experienced in long-haul routes across the Kingdom, GPS navigation, and vehicle maintenance.',
    skills: ['Heavy Vehicle Driving', 'জিপিএস নেভিগেশন', 'যানবাহন রক্ষণাবেক্ষণ', 'প্রতিরক্ষামূলক চালনা', 'Arabic Communication'], available: true,
    certificationFile: 'Saudi_Driving_License_gh7778899.pdf',
    approvalStatus: 'pending',
    createdAt: '2025-03-25T10:00:00Z'
  }
];

const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'u1', title: 'Application Update', message: 'Your application for Senior Welder has been moved to Visa Processing stage.', type: 'success', read: false, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n2', userId: 'u1', title: 'Training Completed', message: 'Your welding training at টেকস্কিল প্রশিক্ষণ কেন্দ্র has been marked as completed.', type: 'success', read: false, createdAt: '2025-03-18T10:00:00Z' },
  { id: 'n3', userId: 'u2', title: 'Training Enrollment', message: 'You have been enrolled in রন্ধনশিল্প ও খাদ্য নিরাপত্তা training at টেকস্কিল প্রশিক্ষণ কেন্দ্র.', type: 'info', read: true, createdAt: '2025-03-15T10:00:00Z' },
  { id: 'n4', userId: 'u6', title: 'New Application', message: 'রহিম উদ্দিন has applied for your Scaffold Builder position.', type: 'info', read: false, createdAt: '2025-03-16T10:00:00Z' },
  { id: 'n5', userId: 'u6', title: 'Visa Update', message: 'ভিসাপ্রো সার্ভিসেস has updated visa status to Processing for রহিম উদ্দিন.', type: 'info', read: true, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n6', userId: 'u3', title: 'Application Completed', message: 'Congratulations! Your application for Registered Nurse - Hospital has been completed. Ticket has been issued.', type: 'success', read: false, createdAt: '2025-03-25T10:00:00Z' },
  { id: 'n7', userId: 'u8', title: 'New Training Assignment', message: 'রহিম উদ্দিন has been assigned to your training center for Welding certification.', type: 'info', read: true, createdAt: '2025-03-05T10:00:00Z' },
  { id: 'n8', userId: 'u10', title: 'New Visa Assignment', message: 'A candidate has been assigned for visa processing.', type: 'info', read: false, createdAt: '2025-03-19T10:00:00Z' },
  { id: 'n9', userId: 'u12', title: 'Ticket Processing Complete', message: 'Ticket for ফাতেমা বেগম (Malaysia) has been issued successfully.', type: 'success', read: true, createdAt: '2025-03-25T10:00:00Z' },
  { id: 'n10', userId: 'u4', title: 'Application Under Review', message: 'Your application for Heavy Vehicle Driver position is under screening.', type: 'info', read: false, createdAt: '2025-03-11T10:00:00Z' },
  { id: 'n11', userId: 'u4', title: 'Enrollment Confirmed', message: 'Your enrollment for পেশাদার চালনা ও নিরাপত্তা কোর্স has been confirmed.', type: 'success', read: false, createdAt: '2025-03-20T10:00:00Z' },
  { id: 'n12', userId: 'u3', title: 'Training Certification', message: 'Congratulations! You have been certified for নার্সিং সহকারী সার্টিফিকেশন.', type: 'success', read: false, createdAt: '2025-04-01T10:00:00Z' },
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
    fullNameEnglish: 'রহিম উদ্দিন', fatherName: 'Abdul Karim', motherName: 'Ayesha Begum',
    gender: 'Male', dateOfBirth: '1992-05-15', maritalStatus: 'Married', nationality: 'বাংলাদেশী',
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
    fullNameEnglish: 'ফাতেমা বেগম', fatherName: 'Mohammad Ali', motherName: 'Rahima Begum',
    gender: 'Female', dateOfBirth: '1995-03-08', maritalStatus: 'Single', nationality: 'বাংলাদেশী',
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
    fullNameEnglish: 'আলম মিয়া', fatherName: 'Shahid Mia', motherName: 'Kohinoor Begum',
    gender: 'Male', dateOfBirth: '1990-07-22', maritalStatus: 'Married', nationality: 'বাংলাদেশী',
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
    id: 'rem1', senderId: 'u1', senderName: 'রহিম উদ্দিন', senderPassport: 'AB1234567',
    senderCountry: 'Saudi Arabia', senderPhone: '+966501234567',
    recipientName: 'Fatema Begum', recipientRelation: 'মাতা', recipientAccount: 'BDT-1203456789',
    recipientBank: 'Dutch-Bangla Bank', recipientBranch: 'Gulshan, Dhaka', recipientPhone: '+880171234567',
    amount: 1500, currency: 'SAR', exchangeRate: 31.45, bdtAmount: 47175, fee: 15, totalDeducted: 1515,
    type: 'family_support', status: 'completed', purpose: 'মাসিক family support',
    transactionRef: 'TXN-SAR-2025-001', completedAt: '2025-03-20T14:30:00Z',
    createdAt: '2025-03-20T10:00:00Z', updatedAt: '2025-03-20T14:30:00Z'
  },
  {
    id: 'rem2', senderId: 'u2', senderName: 'করিম হোসেন', senderPassport: 'CD9876543',
    senderCountry: 'UAE', senderPhone: '+971501234567',
    recipientName: 'Selina Hossain', recipientRelation: 'স্ত্রী', recipientAccount: 'BDT-9876543210',
    recipientBank: 'ব্র্যাক ব্যাংক', recipientBranch: 'Dhanmondi, Dhaka', recipientPhone: '+880189876543',
    amount: 3000, currency: 'AED', exchangeRate: 32.15, bdtAmount: 96450, fee: 20, totalDeducted: 3020,
    type: 'salary_transfer', status: 'completed', purpose: 'মাসিক salary transfer',
    transactionRef: 'TXN-AED-2025-002', completedAt: '2025-03-22T16:00:00Z',
    createdAt: '2025-03-22T12:00:00Z', updatedAt: '2025-03-22T16:00:00Z'
  },
  {
    id: 'rem3', senderId: 'u3', senderName: 'ফাতেমা বেগম', senderPassport: 'EF5551234',
    senderCountry: 'Malaysia', senderPhone: '+60123456789',
    recipientName: 'Abdul Karim', recipientRelation: 'Father', recipientAccount: 'BDT-5551234567',
    recipientBank: 'পুত্রali Bank', recipientBranch: 'Motijheel, Dhaka', recipientPhone: '+880155512345',
    amount: 800, currency: 'MYR', exchangeRate: 22.80, bdtAmount: 18240, fee: 10, totalDeducted: 810,
    type: 'savings', status: 'processing', purpose: 'Savings deposit',
    createdAt: '2025-03-25T09:00:00Z', updatedAt: '2025-03-25T09:00:00Z'
  },
  {
    id: 'rem4', senderId: 'u4', senderName: 'আলম মিয়া', senderPassport: 'GH7778899',
    senderCountry: 'Saudi Arabia', senderPhone: '+966509876543',
    recipientName: 'Roksana Mia', recipientRelation: 'Sister', recipientAccount: 'BDT-7778899000',
    recipientBank: 'ইসলামী ব্যাংক বাংলাদেশ', recipientBranch: 'Chattogram', recipientPhone: '+880167788990',
    amount: 2000, currency: 'SAR', exchangeRate: 31.45, bdtAmount: 62900, fee: 15, totalDeducted: 2015,
    type: 'emergency', status: 'pending', purpose: 'Medical emergency - hospital bills',
    remarks: 'Urgent: Father hospitalization expenses',
    createdAt: '2025-03-26T08:00:00Z', updatedAt: '2025-03-26T08:00:00Z'
  },
  {
    id: 'rem5', senderId: 'u5', senderName: 'নাসরিন আক্তার', senderPassport: 'IJ3334455',
    senderCountry: 'Oman', senderPhone: '+96899887766',
    recipientName: 'Jahanara Akter', recipientRelation: 'মাতা', recipientAccount: 'BDT-3344556677',
    recipientBank: 'অগ্রণী ব্যাংক', recipientBranch: 'Sylhet', recipientPhone: '+880133344556',
    amount: 100, currency: 'OMR', exchangeRate: 305.20, bdtAmount: 30520, fee: 2, totalDeducted: 102,
    type: 'family_support', status: 'completed', purpose: 'মাসিক family support',
    transactionRef: 'TXN-OMR-2025-005', completedAt: '2025-03-18T11:30:00Z',
    createdAt: '2025-03-18T10:00:00Z', updatedAt: '2025-03-18T11:30:00Z'
  },
  {
    id: 'rem6', senderId: 'u1', senderName: 'রহিম উদ্দিন', senderPassport: 'AB1234567',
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
  { id: 'ben1', userId: 'u1', name: 'Fatema Begum', relation: 'মাতা', bankName: 'Dutch-Bangla Bank', accountNumber: 'BDT-1203456789', branchName: 'Gulshan, Dhaka', routingNumber: '120345678', phone: '+880171234567', isDefault: true, createdAt: '2025-01-15T10:00:00Z' },
  { id: 'ben2', userId: 'u1', name: 'Kamal Uddin', relation: 'Brother', bankName: 'Prime Bank', accountNumber: 'BDT-1122334455', branchName: 'Uttara, Dhaka', routingNumber: '112233445', phone: '+880181122334', isDefault: false, createdAt: '2025-02-10T10:00:00Z' },
  { id: 'ben3', userId: 'u2', name: 'Selina Hossain', relation: 'স্ত্রী', bankName: 'ব্র্যাক ব্যাংক', accountNumber: 'BDT-9876543210', branchName: 'Dhanmondi, Dhaka', routingNumber: '987654321', phone: '+880189876543', isDefault: true, createdAt: '2025-01-20T10:00:00Z' },
  { id: 'ben4', userId: 'u3', name: 'Abdul Karim', relation: 'Father', bankName: 'পুত্রali Bank', accountNumber: 'BDT-5551234567', branchName: 'Motijheel, Dhaka', routingNumber: '555123456', phone: '+880155512345', isDefault: true, createdAt: '2025-02-01T10:00:00Z' },
  { id: 'ben5', userId: 'u4', name: 'Roksana Mia', relation: 'Sister', bankName: 'ইসলামী ব্যাংক বাংলাদেশ', accountNumber: 'BDT-7778899000', branchName: 'Chattogram', routingNumber: '777889900', phone: '+880167788990', isDefault: true, createdAt: '2025-02-10T10:00:00Z' },
  { id: 'ben6', userId: 'u5', name: 'Jahanara Akter', relation: 'মাতা', bankName: 'অগ্রণী ব্যাংক', accountNumber: 'BDT-3344556677', branchName: 'Sylhet', routingNumber: '334455667', phone: '+880133344556', isDefault: true, createdAt: '2025-02-15T10:00:00Z' },
];

// ===== Sender Accounts Mock Data (Source accounts for remittance) =====
const mockSenderAccounts: SenderAccount[] = [
  { id: 'sa1', userId: 'u1', label: 'My Al Rajhi Account', bankName: 'Al Rajhi Bank', accountNumber: 'SAR-9988776655', branchName: 'রিয়াদ, সৌদি আরব', balance: 12500, currency: 'SAR', country: 'Saudi Arabia', isDefault: true, createdAt: '2025-01-20T10:00:00Z' },
  { id: 'sa2', userId: 'u1', label: 'My NCB Account', bankName: 'National Commercial Bank', accountNumber: 'SAR-5544332211', branchName: 'জেদ্দা, সৌদি আরব', balance: 8300, currency: 'SAR', country: 'Saudi Arabia', isDefault: false, createdAt: '2025-02-15T10:00:00Z' },
  { id: 'sa3', userId: 'u2', label: 'My Emirates NBD Account', bankName: 'Emirates NBD', accountNumber: 'AED-1122334455', branchName: 'Dubai, UAE', balance: 18000, currency: 'AED', country: 'UAE', isDefault: true, createdAt: '2025-01-25T10:00:00Z' },
  { id: 'sa4', userId: 'u3', label: 'My Maybank Account', bankName: 'Maybank', accountNumber: 'MYR-6677889900', branchName: 'কুয়ালালামপুর, মালয়েশিয়া', balance: 6500, currency: 'MYR', country: 'Malaysia', isDefault: true, createdAt: '2025-02-05T10:00:00Z' },
  { id: 'sa5', userId: 'u4', label: 'My Alinma Account', bankName: 'Alinma Bank', accountNumber: 'SAR-3344556677', branchName: 'রিয়াদ, সৌদি আরব', balance: 9800, currency: 'SAR', country: 'Saudi Arabia', isDefault: true, createdAt: '2025-02-12T10:00:00Z' },
  { id: 'sa6', userId: 'u5', label: 'My Bank Muscat Account', bankName: 'Bank Muscat', accountNumber: 'OMR-7788990011', branchName: 'মাসকাট, ওমান', balance: 420, currency: 'OMR', country: 'Oman', isDefault: true, createdAt: '2025-02-18T10:00:00Z' },
  // BDT accounts for outbound remittance from Bangladesh
  { id: 'sa-bdt1', userId: 'u1', label: 'My Dutch-Bangla Account', bankName: 'Dutch-Bangla Bank', accountNumber: 'BDT-1203456789', branchName: 'Gulshan, Dhaka', balance: 250000, currency: 'BDT', country: 'Bangladesh', isDefault: false, createdAt: '2025-03-01T10:00:00Z' },
  { id: 'sa-bdt2', userId: 'u2', label: 'My BRAC Account', bankName: 'ব্র্যাক ব্যাংক', accountNumber: 'BDT-9876543210', branchName: 'Dhanmondi, Dhaka', balance: 380000, currency: 'BDT', country: 'Bangladesh', isDefault: false, createdAt: '2025-03-05T10:00:00Z' },
];

// ===== Bank Exchange Rates (for AI comparison) =====
const mockBankExchangeRates: BankExchangeRate[] = [
  // SAR rates
  { id: 'br1', bankName: 'পুত্রali Bank', currency: 'SAR', rate: 31.50, fee: 10, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br2', bankName: 'Dutch-Bangla Bank', currency: 'SAR', rate: 31.45, fee: 15, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br3', bankName: 'ব্র্যাক ব্যাংক', currency: 'SAR', rate: 31.40, fee: 12, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br4', bankName: 'ইসলামী ব্যাংক বাংলাদেশ', currency: 'SAR', rate: 31.55, fee: 8, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br5', bankName: 'Prime Bank', currency: 'SAR', rate: 31.35, fee: 18, processingTime: '2-4 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  // AED rates
  { id: 'br6', bankName: 'পুত্রali Bank', currency: 'AED', rate: 32.20, fee: 15, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br7', bankName: 'Dutch-Bangla Bank', currency: 'AED', rate: 32.15, fee: 20, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br8', bankName: 'ব্র্যাক ব্যাংক', currency: 'AED', rate: 32.10, fee: 18, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br9', bankName: 'ইসলামী ব্যাংক বাংলাদেশ', currency: 'AED', rate: 32.25, fee: 12, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  // MYR rates
  { id: 'br10', bankName: 'পুত্রali Bank', currency: 'MYR', rate: 22.85, fee: 8, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br11', bankName: 'Dutch-Bangla Bank', currency: 'MYR', rate: 22.80, fee: 10, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br12', bankName: 'ব্র্যাক ব্যাংক', currency: 'MYR', rate: 22.75, fee: 10, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  // OMR rates
  { id: 'br13', bankName: 'পুত্রali Bank', currency: 'OMR', rate: 305.30, fee: 1.5, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br14', bankName: 'ইসলামী ব্যাংক বাংলাদেশ', currency: 'OMR', rate: 305.20, fee: 2, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  // QAR rates
  { id: 'br15', bankName: 'পুত্রali Bank', currency: 'QAR', rate: 29.40, fee: 10, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br16', bankName: 'Dutch-Bangla Bank', currency: 'QAR', rate: 29.35, fee: 12, processingTime: 'Instant', lastUpdated: '2025-03-26T10:00:00Z' },
  // KWD rates
  { id: 'br17', bankName: 'পুত্রali Bank', currency: 'KWD', rate: 370.60, fee: 1, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br18', bankName: 'ব্র্যাক ব্যাংক', currency: 'KWD', rate: 370.50, fee: 1.5, processingTime: '1-3 hours', lastUpdated: '2025-03-26T10:00:00Z' },
  // BHD rates
  { id: 'br19', bankName: 'পুত্রali Bank', currency: 'BHD', rate: 299.20, fee: 1, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br20', bankName: 'ইসলামী ব্যাংক বাংলাদেশ', currency: 'BHD', rate: 299.10, fee: 1.5, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  // BDT outbound rates (Bangladesh to foreign)
  { id: 'br21', bankName: 'Dutch-Bangla Bank', currency: 'USD', rate: 0.0083, fee: 500, processingTime: '2-3 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br22', bankName: 'ব্র্যাক ব্যাংক', currency: 'USD', rate: 0.0082, fee: 600, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br23', bankName: 'পুত্রali Bank', currency: 'USD', rate: 0.0084, fee: 400, processingTime: '3-৫ দিন', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br24', bankName: 'Dutch-Bangla Bank', currency: 'GBP', rate: 0.0065, fee: 500, processingTime: '2-3 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br25', bankName: 'ব্র্যাক ব্যাংক', currency: 'EUR', rate: 0.0076, fee: 600, processingTime: '1-2 days', lastUpdated: '2025-03-26T10:00:00Z' },
  { id: 'br26', bankName: 'পুত্রali Bank', currency: 'INR', rate: 0.70, fee: 300, processingTime: '2-3 days', lastUpdated: '2025-03-26T10:00:00Z' },
];

// ============ HEALTHCARE MOCK DATA ============

const mockDoctors: Doctor[] = [
  { id: 'doc1', name: 'ডাঃ আমিনুল ইসলাম', email: 'aminul@health.bd', phone: '+8801711000001', gender: 'Male', specialty: 'General Medicine', bmdcNumber: 'BMDC-45231', qualifications: 'এমবিবিএস, এফসিপিএস (মেডিসিন)', experience: 15, consultationFee: 500, available: true, onlineStatus: 'online', rating: 4.8, ratingCount: 234, totalConsultations: 1520, status: 'active', verifiedAt: '2025-01-10T10:00:00Z', approvedAt: '2025-01-12T10:00:00Z', createdAt: '2025-01-08T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  { id: 'doc2', name: 'ডাঃ নাদিয়া রহমান', email: 'nadia@health.bd', phone: '+8801711000002', gender: 'Female', specialty: 'Gynecology', bmdcNumber: 'BMDC-38921', qualifications: 'এমবিবিএস, এমএস (গাইনি)', experience: 12, consultationFee: 800, available: true, onlineStatus: 'online', rating: 4.9, ratingCount: 189, totalConsultations: 980, status: 'active', verifiedAt: '2025-01-15T10:00:00Z', approvedAt: '2025-01-16T10:00:00Z', createdAt: '2025-01-12T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z' },
  { id: 'doc3', name: 'ডাঃ সুরেশ চন্দ্র', email: 'suresh@health.bd', phone: '+8801711000003', gender: 'Male', specialty: 'Cardiology', bmdcNumber: 'BMDC-51023', qualifications: 'এমবিবিএস, এমডি (কার্ডিওলজি)', experience: 20, consultationFee: 1200, available: true, onlineStatus: 'busy', rating: 4.7, ratingCount: 312, totalConsultations: 2100, status: 'active', verifiedAt: '2025-02-01T10:00:00Z', approvedAt: '2025-02-03T10:00:00Z', createdAt: '2025-01-28T10:00:00Z', updatedAt: '2025-03-22T10:00:00Z' },
  { id: 'doc4', name: 'ডাঃ ফারহানা আক্তার', email: 'farhana@health.bd', phone: '+8801711000004', gender: 'Female', specialty: 'Dermatology', bmdcNumber: 'BMDC-42110', qualifications: 'এমবিবিএস, ডিডি (ডার্মাটোলজি)', experience: 8, consultationFee: 600, available: true, onlineStatus: 'online', rating: 4.6, ratingCount: 156, totalConsultations: 720, status: 'active', verifiedAt: '2025-02-10T10:00:00Z', approvedAt: '2025-02-12T10:00:00Z', createdAt: '2025-02-05T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z' },
  { id: 'doc5', name: 'ডাঃ ইমরান হোসেন', email: 'imran@health.bd', phone: '+8801711000005', gender: 'Male', specialty: 'Pediatrics', bmdcNumber: 'BMDC-39874', qualifications: 'এমবিবিএস, ডিসিএইচ', experience: 10, consultationFee: 500, available: true, onlineStatus: 'offline', rating: 4.5, ratingCount: 98, totalConsultations: 540, status: 'active', verifiedAt: '2025-02-15T10:00:00Z', approvedAt: '2025-02-17T10:00:00Z', createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z' },
  { id: 'doc6', name: 'ডাঃ রাশিদা বেগম', email: 'rashida@health.bd', phone: '+8801711000006', gender: 'Female', specialty: 'Psychiatry', bmdcNumber: 'BMDC-44567', qualifications: 'এমবিবিএস, এমফিল (সাইকিয়াট্রি)', experience: 14, consultationFee: 900, available: true, onlineStatus: 'online', rating: 4.8, ratingCount: 76, totalConsultations: 420, status: 'active', verifiedAt: '2025-03-01T10:00:00Z', approvedAt: '2025-03-03T10:00:00Z', createdAt: '2025-02-25T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  { id: 'doc7', name: 'ডাঃ মাহবুব আলম', email: 'mahbub@health.bd', phone: '+8801711000007', gender: 'Male', specialty: 'Neurology', bmdcNumber: 'BMDC-55432', qualifications: 'এমবিবিএস, এমডি (নিউরোলজি)', experience: 18, consultationFee: 1500, available: false, onlineStatus: 'offline', rating: 4.9, ratingCount: 201, totalConsultations: 1340, status: 'active', verifiedAt: '2025-01-20T10:00:00Z', approvedAt: '2025-01-22T10:00:00Z', createdAt: '2025-01-18T10:00:00Z', updatedAt: '2025-03-05T10:00:00Z' },
  { id: 'doc8', name: 'ডাঃ সালমা খাতুন', email: 'salma@health.bd', phone: '+8801711000008', gender: 'Female', specialty: 'Diabetes', bmdcNumber: 'BMDC-41234', qualifications: 'এমবিবিএস, এমডি (এন্ডোক্রিনোলজি)', experience: 11, consultationFee: 700, available: true, onlineStatus: 'online', rating: 4.7, ratingCount: 145, totalConsultations: 890, status: 'active', verifiedAt: '2025-02-20T10:00:00Z', approvedAt: '2025-02-22T10:00:00Z', createdAt: '2025-02-15T10:00:00Z', updatedAt: '2025-03-18T10:00:00Z' },
  { id: 'doc9', name: 'ডাঃ কমল দাস', email: 'kamal@health.bd', phone: '+8801711000009', gender: 'Male', specialty: 'Orthopedics', bmdcNumber: 'BMDC-48901', qualifications: 'এমবিবিএস, এমএস (অর্থো)', experience: 16, consultationFee: 1000, available: true, onlineStatus: 'busy', rating: 4.6, ratingCount: 178, totalConsultations: 1100, status: 'active', verifiedAt: '2025-01-25T10:00:00Z', approvedAt: '2025-01-27T10:00:00Z', createdAt: '2025-01-22T10:00:00Z', updatedAt: '2025-03-12T10:00:00Z' },
  { id: 'doc10', name: 'ডাঃ রাবেয়া সুলতানা', email: 'rabeya@health.bd', phone: '+8801711000010', gender: 'Female', specialty: 'Gastroenterology', bmdcNumber: 'BMDC-52345', qualifications: 'এমবিবিএস, এমডি (গ্যাস্ট্রো)', experience: 13, consultationFee: 800, available: true, onlineStatus: 'online', rating: 4.5, ratingCount: 112, totalConsultations: 680, status: 'active', verifiedAt: '2025-03-05T10:00:00Z', approvedAt: '2025-03-07T10:00:00Z', createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  // Pending doctors (for admin approval)
  { id: 'doc11', name: 'ডাঃ হাসান মাহমুদ', email: 'hasan@health.bd', phone: '+8801711000011', gender: 'Male', specialty: 'General Medicine', bmdcNumber: 'BMDC-60001', qualifications: 'এমবিবিএস', experience: 3, consultationFee: 300, available: false, onlineStatus: 'offline', rating: 0, ratingCount: 0, totalConsultations: 0, status: 'pending', createdAt: '2025-03-20T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
  { id: 'doc12', name: 'ডাঃ জাহানারা বেগম', email: 'jahanara@health.bd', phone: '+8801711000012', gender: 'Female', specialty: 'Pediatrics', bmdcNumber: 'BMDC-60002', qualifications: 'এমবিবিএস, ডিসিএইচ', experience: 5, consultationFee: 400, available: false, onlineStatus: 'offline', rating: 0, ratingCount: 0, totalConsultations: 0, status: 'bmdc_verified', verifiedAt: '2025-03-22T10:00:00Z', createdAt: '2025-03-18T10:00:00Z', updatedAt: '2025-03-22T10:00:00Z' },
];

const mockHealthcareProfiles: HealthcareProfile[] = [
  { id: 'hp1', userId: 'u1', fullName: 'রহিম উদ্দিন', gender: 'Male', dateOfBirth: '1992-05-15', bloodGroup: 'O+', allergyInfo: 'পেনিসিলিন', chronicDiseases: 'নেই', emergencyContact: '+880171234567', medicalHistory: '২০১৮ সালে অ্যাপেনডেক্টমি', createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z' },
  { id: 'hp2', userId: 'u2', fullName: 'করিম হোসেন', gender: 'Male', dateOfBirth: '1988-11-20', bloodGroup: 'A+', allergyInfo: 'নেই', chronicDiseases: 'হালকা উচ্চরক্তচাপ', emergencyContact: '+880189876543', medicalHistory: 'নিয়মিত বিপি ওষুধ সেবনরত', createdAt: '2025-02-05T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z' },
  { id: 'hp3', userId: 'u3', fullName: 'ফাতেমা বেগম', gender: 'Female', dateOfBirth: '1995-03-08', bloodGroup: 'B+', allergyInfo: 'সালফা ড্রাগস', chronicDiseases: 'নেই', emergencyContact: '+880155512345', medicalHistory: 'কোনো উল্লেখযোগ্য ইতিহাস নেই', createdAt: '2025-02-10T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z' },
];

const mockFamilyMembers: FamilyMember[] = [
  { id: 'fm1', userId: 'u1', name: 'সেলিনা বেগম', relation: 'স্ত্রী', gender: 'Female', dateOfBirth: '1995-08-12', bloodGroup: 'A+', allergyInfo: 'নেই', chronicDiseases: 'নেই', createdAt: '2025-02-01T10:00:00Z' },
  { id: 'fm2', userId: 'u1', name: 'আরিফ উদ্দিন', relation: 'পুত্র', gender: 'Male', dateOfBirth: '2020-03-20', bloodGroup: 'O+', allergyInfo: 'নেই', chronicDiseases: 'নেই', createdAt: '2025-02-01T10:00:00Z' },
  { id: 'fm3', userId: 'u2', name: 'আয়েশা খাতুন', relation: 'মাতা', gender: 'Female', dateOfBirth: '1965-06-10', bloodGroup: 'AB+', allergyInfo: 'অ্যাসপিরিন', chronicDiseases: 'টাইপ ২ ডায়াবেটিস', createdAt: '2025-02-05T10:00:00Z' },
  { id: 'fm4', userId: 'u3', name: 'রফিক ইসলাম', relation: 'স্বামী', gender: 'Male', dateOfBirth: '1990-12-01', bloodGroup: 'B+', allergyInfo: 'নেই', chronicDiseases: 'নেই', createdAt: '2025-02-10T10:00:00Z' },
];

const mockConsultations: Consultation[] = [
  { id: 'con1', patientId: 'u1', patientName: 'রহিম উদ্দিন', doctorId: 'doc1', doctorName: 'ডাঃ আমিনুল ইসলাম', doctorSpecialty: 'General Medicine', type: 'video', status: 'completed', isInstant: false, scheduledAt: '2025-03-10T10:00:00Z', startedAt: '2025-03-10T10:02:00Z', completedAt: '2025-03-10T10:32:00Z', symptoms: 'মাথাব্যথা, ২ দিন ধরে হালকা জ্বর', prescriptionId: 'pres1', paymentMethod: 'bkash', fee: 500, paymentStatus: 'paid', createdAt: '2025-03-09T15:00:00Z', updatedAt: '2025-03-10T10:32:00Z' },
  { id: 'con2', patientId: 'u1', patientName: 'রহিম উদ্দিন', doctorId: 'doc4', doctorName: 'ডাঃ ফারহানা আক্তার', doctorSpecialty: 'Dermatology', familyMemberId: 'fm1', familyMemberName: 'সেলিনা বেগম', type: 'chat', status: 'completed', isInstant: true, startedAt: '2025-03-12T14:00:00Z', completedAt: '2025-03-12T14:25:00Z', symptoms: '১ সপ্তাহ ধরে বাহুতে ত্বকের ফুসকুড়ি', prescriptionId: 'pres2', paymentMethod: 'nagad', fee: 600, paymentStatus: 'paid', createdAt: '2025-03-12T13:55:00Z', updatedAt: '2025-03-12T14:25:00Z' },
  { id: 'con3', patientId: 'u2', patientName: 'করিম হোসেন', doctorId: 'doc3', doctorName: 'ডাঃ সুরেশ চন্দ্র', doctorSpecialty: 'Cardiology', type: 'video', status: 'completed', isInstant: false, scheduledAt: '2025-03-15T11:00:00Z', startedAt: '2025-03-15T11:02:00Z', completedAt: '2025-03-15T11:35:00Z', symptoms: 'বুকে অস্বস্তি, শ্বাসকষ্ট', prescriptionId: 'pres3', paymentMethod: 'card', fee: 1200, paymentStatus: 'paid', createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-15T11:35:00Z' },
  { id: 'con4', patientId: 'u3', patientName: 'ফাতেমা বেগম', doctorId: 'doc2', doctorName: 'ডাঃ নাদিয়া রহমান', doctorSpecialty: 'Gynecology', type: 'video', status: 'queued', isInstant: false, scheduledAt: '2025-03-28T09:00:00Z', symptoms: 'নিয়মিত স্বাস্থ্য পরীক্ষা', paymentMethod: 'bkash', fee: 800, paymentStatus: 'paid', createdAt: '2025-03-25T10:00:00Z', updatedAt: '2025-03-25T10:00:00Z' },
  { id: 'con5', patientId: 'u1', patientName: 'রহিম উদ্দিন', doctorId: 'doc8', doctorName: 'ডাঃ সালমা খাতুন', doctorSpecialty: 'Diabetes', familyMemberId: 'fm3', familyMemberName: 'আয়েশা খাতুন', type: 'audio', status: 'in_progress', isInstant: true, startedAt: '2025-03-26T16:00:00Z', symptoms: 'রক্তে শর্করার মাত্রা ওঠানামা করছে', paymentMethod: 'nagad', fee: 700, paymentStatus: 'paid', createdAt: '2025-03-26T15:58:00Z', updatedAt: '2025-03-26T16:00:00Z' },
];

const mockPrescriptions: Prescription[] = [
  { id: 'pres1', consultationId: 'con1', patientId: 'u1', patientName: 'রহিম উদ্দিন', doctorId: 'doc1', doctorName: 'ডাঃ আমিনুল ইসলাম', doctorSpecialty: 'General Medicine', diagnosis: 'ভাইরাল জ্বর ও মাথাব্যথা', medicines: [{ name: 'প্যারাসিটামল ৫০০মিগ্রা', dosage: '১+০+১', duration: '৫ দিন', frequency: 'ভরা পেটে' }, { name: 'ওমেপ্রাজল ২০মিগ্রা', dosage: '০+০+১', duration: '৭ দিন', frequency: 'খালি পেটে' }], advice: 'পর্যাপ্ত পানি পান করুন, বিশ্রাম নিন, ঠান্ডা খাবার এড়িয়ে চলুন', followUpDate: '2025-03-17', recommendedTests: ['রক্ত পরীক্ষা (সিবিসি)'], status: 'active', createdAt: '2025-03-10T10:30:00Z' },
  { id: 'pres2', consultationId: 'con2', patientId: 'u1', patientName: 'সেলিনা বেগম', doctorId: 'doc4', doctorName: 'ডাঃ ফারহানা আক্তার', doctorSpecialty: 'Dermatology', diagnosis: 'অ্যালার্জিক ডার্মাটাইটিস', medicines: [{ name: 'সেটিরিজিন ১০মিগ্রা', dosage: '০+০+১', duration: '১৪ দিন', frequency: 'রাতে ঘুমানোর আগে' }, { name: 'বেটাডার্ম ক্রিম', dosage: 'পাতলা প্রলেপ লাগান', duration: '১০ দিন', frequency: 'আক্রান্ত স্থানে দিনে দুবার' }], advice: 'অ্যালার্জেন এড়িয়ে চলুন, হালকা সাবান ব্যবহার করুন, ত্বক আর্দ্র রাখুন', followUpDate: '2025-03-26', recommendedTests: [], status: 'active', createdAt: '2025-03-12T14:20:00Z' },
  { id: 'pres3', consultationId: 'con3', patientId: 'u2', patientName: 'করিম হোসেন', doctorId: 'doc3', doctorName: 'ডাঃ সুরেশ চন্দ্র', doctorSpecialty: 'Cardiology', diagnosis: 'হালকা অ্যাঞ্জাইনা, উচ্চরক্তচাপ', medicines: [{ name: 'অ্যামলোডিপিন ৫মিগ্রা', dosage: '১+০+০', duration: '৩০ দিন', frequency: 'সকালে' }, { name: 'নাইট্রোগ্লিসারিন ০.৪মিগ্রা এসএল', dosage: 'প্রয়োজন অনুযায়ী', duration: 'প্রয়োজন অনুযায়ী', frequency: 'বুকে ব্যথার সময়' }, { name: 'অ্যাসপিরিন 75mg', dosage: '০+০+১', duration: 'চলমান', frequency: 'রাতের খাবারের পর' }], advice: 'লবণ গ্রহণ হ্রাস, প্রতিদিন ৩০ মিনিট হাঁটুন, নিয়মিত রক্তচাপ পর্যবেক্ষণ করুন', followUpDate: '2025-04-15', recommendedTests: ['ইসিজি', 'Blood Test (লিপিড প্রোফাইল)'], status: 'active', createdAt: '2025-03-15T11:30:00Z' },
];

const mockMedicineOrders: MedicineOrder[] = [
  { id: 'mo1', prescriptionId: 'pres1', patientId: 'u1', patientName: 'রহিম উদ্দিন', pharmacyName: 'লাজ্জ ফার্মা', items: [{ name: 'প্যারাসিটামল ৫০০মিগ্রা', dosage: '১+০+১', quantity: 10, price: 50 }, { name: 'ওমেপ্রাজল ২০মিগ্রা', dosage: '০+০+১', quantity: 7, price: 70 }], totalAmount: 120, deliveryAddress: 'বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা', status: 'delivered', paymentMethod: 'bkash', paymentStatus: 'paid', orderedAt: '2025-03-10T11:00:00Z', deliveredAt: '2025-03-11T09:30:00Z' },
  { id: 'mo2', prescriptionId: 'pres2', patientId: 'u1', patientName: 'রহিম উদ্দিন (for সেলিনা বেগম)', pharmacyName: 'স্কয়ার ফার্মা', items: [{ name: 'সেটিরিজিন ১০মিগ্রা', dosage: '০+০+১', quantity: 14, price: 56 }, { name: 'বেটাডার্ম ক্রিম', dosage: 'পাতলা প্রলেপ লাগান', quantity: 1, price: 120 }], totalAmount: 176, deliveryAddress: 'বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা', status: 'out_for_delivery', paymentMethod: 'nagad', paymentStatus: 'paid', orderedAt: '2025-03-12T15:00:00Z' },
  { id: 'mo3', prescriptionId: 'pres3', patientId: 'u2', patientName: 'করিম হোসেন', pharmacyName: 'পপুলার ডায়াগনস্টিক ফার্মেসি', items: [{ name: 'অ্যামলোডিপিন ৫মিগ্রা', dosage: '১+০+০', quantity: 30, price: 150 }, { name: 'নাইট্রোগ্লিসারিন ০.৪মিগ্রা এসএল', dosage: 'প্রয়োজন অনুযায়ী', quantity: 1, price: 200 }, { name: 'অ্যাসপিরিন 75mg', dosage: '০+০+১', quantity: 30, price: 60 }], totalAmount: 410, deliveryAddress: 'ফ্ল্যাট ৩বি, গ্রিন টাওয়ার, গুলশান, ঢাকা', status: 'pharmacy_processing', paymentMethod: 'card', paymentStatus: 'paid', orderedAt: '2025-03-15T12:00:00Z' },
];

const mockDiagnosticTests: DiagnosticTest[] = [
  { id: 'dt1', patientId: 'u1', patientName: 'রহিম উদ্দিন', testName: 'সম্পূর্ণ রক্ত গণনা (সিবিসি)', testCategory: 'Blood Test', labName: 'পপুলার ডায়াগনস্টিক সেন্টার', homeCollection: true, scheduledAt: '2025-03-18T08:00:00Z', status: 'report_ready', reportUrl: '#', fee: 400, paymentMethod: 'bkash', paymentStatus: 'paid', bookedAt: '2025-03-16T10:00:00Z', reportReadyAt: '2025-03-19T10:00:00Z' },
  { id: 'dt2', patientId: 'u2', patientName: 'করিম হোসেন', testName: 'লিপিড প্রোফাইল', testCategory: 'Blood Test', labName: 'ইবনে সিনা ডায়াগনস্টিক', homeCollection: true, scheduledAt: '2025-03-20T09:00:00Z', status: 'sample_collected', fee: 600, paymentMethod: 'card', paymentStatus: 'paid', bookedAt: '2025-03-18T10:00:00Z' },
  { id: 'dt3', patientId: 'u2', patientName: 'করিম হোসেন', testName: 'ইসিজি', testCategory: 'Health Package', labName: 'জাতীয় হৃদরোগ ফাউন্ডেশন', homeCollection: false, scheduledAt: '2025-03-22T10:00:00Z', status: 'booked', fee: 800, paymentMethod: 'card', paymentStatus: 'paid', bookedAt: '2025-03-19T10:00:00Z' },
  { id: 'dt4', patientId: 'u3', patientName: 'ফাতেমা বেগম', testName: 'এইচবিএ১সি - ডায়াবেটিস প্রোফাইল', testCategory: 'Diabetes Profile', labName: 'পপুলার ডায়াগনস্টিক সেন্টার', homeCollection: true, scheduledAt: '2025-03-25T08:00:00Z', status: 'processing', fee: 500, paymentMethod: 'nagad', paymentStatus: 'paid', bookedAt: '2025-03-23T10:00:00Z' },
];

// ===== Probashi Card Mock Data =====
const mockProbashiCards: ProbashiCardApplication[] = [
  {
    id: 'pc1', userId: 'u1', fullName: 'রহিম উদ্দিন', fatherName: 'Abdul Karim', motherName: 'Ayesha Begum',
    gender: 'Male', dateOfBirth: '1992-05-15', nationality: 'বাংলাদেশী', nidNumber: '1992567890',
    mobileNumber: '+966501234567', overseasAddress: 'আল খোবার, পূর্ব প্রদেশ, সৌদি আরব',
    passportNumber: 'AB1234567', visaWorkPermitNumber: 'SA-WP-2024-78901',
    bmetRegistrationNumber: 'BMET-2024-12345', overseasEmploymentCertificate: 'OEC-2024-54321',
    currentCountry: 'Saudi Arabia', employerName: 'সৌদি আরামকো কন্ট্রাক্টর', jobCategory: 'Welding',
    bankName: 'পুত্রali Bank', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 1500, remittanceProof: 'RP-001',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'card_generated', submittedAt: '2025-02-10T10:00:00Z', reviewedBy: 'u14', reviewedAt: '2025-02-15T10:00:00Z',
    probashiCardId: 'PC-2025-000001', cardTier: 'Gold',
    qrCodeData: 'PC-2025-000001|RAHIM UDDIN|AB1234567|SAUDI ARABIA|WELDING|2028-02-15',
    cardGeneratedAt: '2025-02-16T10:00:00Z', cardValidity: '2028-02-15',
    cardBenefits: 'দ্রুত ইমিগ্রেশন, বিমানবন্দর সহায়তা, অগ্রাধিকার সরকারি সেবা, বিনিয়োগ সুবিধা, কল্যাণ সুবিধা',
    createdAt: '2025-02-08T10:00:00Z', updatedAt: '2025-02-16T10:00:00Z'
  },
  {
    id: 'pc2', userId: 'u2', fullName: 'করিম হোসেন', fatherName: 'Mohammad Hossain', motherName: 'Rahela Khatun',
    gender: 'Male', dateOfBirth: '1988-11-20', nationality: 'বাংলাদেশী', nidNumber: '1988345678',
    mobileNumber: '+971509876543', overseasAddress: 'দেইরা, দুবাই, সংযুক্ত আরব আমিরাত',
    passportNumber: 'CD9876543', visaWorkPermitNumber: 'AE-WP-2024-45678',
    bmetRegistrationNumber: 'BMET-2024-23456', overseasEmploymentCertificate: 'OEC-2024-65432',
    currentCountry: 'UAE', employerName: 'আল হাবতুর গ্রুপ', jobCategory: 'Chef',
    bankName: 'ইসলামী ব্যাংক বাংলাদেশ', remittanceChannel: 'exchange_house', monthlyRemittanceAmount: 2000, remittanceProof: 'RP-002',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'approved', submittedAt: '2025-03-01T10:00:00Z', reviewedBy: 'u14', reviewedAt: '2025-03-05T10:00:00Z',
    cardTier: 'Platinum',
    createdAt: '2025-02-28T10:00:00Z', updatedAt: '2025-03-05T10:00:00Z'
  },
  {
    id: 'pc3', userId: 'u3', fullName: 'ফাতেমা বেগম', fatherName: 'Abdur Rahman', motherName: 'Salma Begum',
    gender: 'Female', dateOfBirth: '1995-03-08', nationality: 'বাংলাদেশী', nidNumber: '1995456789',
    mobileNumber: '+60123456789', overseasAddress: 'কুয়ালালামপুর, মালয়েশিয়া',
    passportNumber: 'EF5551234', visaWorkPermitNumber: 'MY-WP-2024-11223',
    bmetRegistrationNumber: 'BMET-2024-34567', overseasEmploymentCertificate: 'OEC-2024-76543',
    currentCountry: 'Malaysia', employerName: 'কুয়ালালামপুর জেনারেল হাসপাতাল', jobCategory: 'Nursing',
    bankName: 'ব্র্যাক ব্যাংক', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 800, remittanceProof: 'RP-003',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'under_review', submittedAt: '2025-03-10T10:00:00Z',
    cardTier: 'Silver',
    createdAt: '2025-03-08T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z'
  },
  {
    id: 'pc4', userId: 'u5', fullName: 'নাসরিন আক্তার', fatherName: 'Shamsul Haque', motherName: 'Nurjahan Begum',
    gender: 'Female', dateOfBirth: '1993-09-30', nationality: 'বাংলাদেশী', nidNumber: '1993567890',
    mobileNumber: '+96898765432', overseasAddress: 'মাসকাট, ওমান',
    passportNumber: 'IJ3334455', visaWorkPermitNumber: 'OM-WP-2024-44556',
    bmetRegistrationNumber: 'BMET-2024-45678', overseasEmploymentCertificate: 'OEC-2024-87654',
    currentCountry: 'Oman', employerName: 'আল বাহজা পরিবার', jobCategory: 'Domestic Work',
    bankName: 'অগ্রণী ব্যাংক', remittanceChannel: 'mobile_banking', monthlyRemittanceAmount: 300, remittanceProof: 'RP-004',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded', bmetCertificateCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'submitted', submittedAt: '2025-03-15T10:00:00Z',
    cardTier: 'Standard',
    createdAt: '2025-03-14T10:00:00Z', updatedAt: '2025-03-15T10:00:00Z'
  },
  {
    id: 'pc5', userId: 'u4', fullName: 'আলম মিয়া', fatherName: 'Siraj Mia', motherName: 'Husna Ara',
    gender: 'Male', dateOfBirth: '1990-07-22', nationality: 'বাংলাদেশী', nidNumber: '1990678901',
    mobileNumber: '+966531112233', overseasAddress: 'রিয়াদ, সৌদি আরব',
    passportNumber: 'GH7778899', visaWorkPermitNumber: 'SA-WP-2025-11223',
    bmetRegistrationNumber: 'BMET-2025-56789', overseasEmploymentCertificate: 'OEC-2025-98765',
    currentCountry: 'Saudi Arabia', employerName: 'আল রাজহি কনস্ট্রাকশন কো.', jobCategory: 'Driving',
    bankName: 'পুত্রali Bank', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 2500, remittanceProof: 'RP-005',
    passportCopy: 'uploaded', visaWorkPermitCopy: 'uploaded',
    nidCopy: 'uploaded', passportSizePhoto: 'uploaded',
    status: 'rejected', submittedAt: '2025-03-18T10:00:00Z', reviewedBy: 'u14', reviewedAt: '2025-03-20T10:00:00Z',
    rejectionReason: 'বিএমইটি নিবন্ধন নম্বর যাচাই করা যায়নি। বৈধ বিএমইটি নিবন্ধন সহ পুনরায় আবেদন করুন।',
    cardTier: 'Platinum',
    createdAt: '2025-03-17T10:00:00Z', updatedAt: '2025-03-20T10:00:00Z'
  },
  {
    id: 'pc6', userId: 'u1', fullName: 'রহিম উদ্দিন', fatherName: 'Abdul Karim', motherName: 'Ayesha Begum',
    gender: 'Male', dateOfBirth: '1992-05-15', nationality: 'বাংলাদেশী', nidNumber: '1992567890',
    mobileNumber: '+966501234567', overseasAddress: 'জেদ্দা, সৌদি আরব',
    passportNumber: 'AB1234567', visaWorkPermitNumber: 'SA-WP-2025-44556',
    bmetRegistrationNumber: 'BMET-2025-67890', overseasEmploymentCertificate: 'OEC-2025-11111',
    currentCountry: 'Saudi Arabia', employerName: 'জেদ্দা গেট হোটেল', jobCategory: 'Construction',
    bankName: 'ইসলামী ব্যাংক বাংলাদেশ', remittanceChannel: 'bank_transfer', monthlyRemittanceAmount: 600, remittanceProof: 'RP-006',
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
  ongoing: 'চলমান',
};
