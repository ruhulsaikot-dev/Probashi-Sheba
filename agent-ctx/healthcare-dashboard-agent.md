# Task: Healthcare & Telemedicine Dashboard Component

## Summary
Created a comprehensive Healthcare & Telemedicine Dashboard component at `/home/z/my-project/src/components/modules/healthcare-dashboard.tsx` with full patient portal and admin management views.

## Files Created/Modified
- **Created**: `src/components/modules/healthcare-dashboard.tsx` - Main dashboard component (~750 lines)
- **Modified**: `src/app/page.tsx` - Added import and route for healthcare-dashboard
- **Modified**: `src/components/shared/app-sidebar.tsx` - Added Healthcare navigation for candidate and admin roles

## Component Architecture

### Patient Portal (6 tabs for candidate role):
1. **Overview** - Stats cards (Total Consultations, Active Prescriptions, Medicine Orders, Diagnostic Tests), quick actions, recent consultations, health tips
2. **Find Doctor** - Search/filter by specialty, gender, availability; card-based doctor listing with rating, fee, online status; book consultation button
3. **My Consultations** - List with status/type filters, consultation type icons (video/audio/chat), doctor info, symptoms
4. **Prescriptions** - Prescription history with diagnosis, medicines list, advice, follow-up dates, download button
5. **Medicine Orders** - Order tracking with status pipeline (pending -> pharmacy_processing -> out_for_delivery -> delivered) via Progress bar
6. **Diagnostic Tests** - Test booking and report tracking with status pipeline

### Admin Portal (5 tabs for admin role):
1. **Overview** - Stats (Total Doctors, Active Consultations, Prescriptions Today, Revenue), specialty bar charts, consultation type breakdown
2. **Doctor Approval** - Pending/BMDC verified doctors with approve/reject buttons and verification status
3. **Consultation Monitoring** - All consultations with filters by status/doctor/type
4. **Prescription Audit** - All prescriptions with doctor and patient info
5. **Analytics** - Specialty-wise consultation counts, revenue breakdown, medicine order stats, diagnostic test stats

## Key Features
- **Book Consultation Dialog**: Select consultation type (video/audio/chat), schedule option (instant/scheduled), symptoms textarea, family member select, payment method select
- **Create Profile Prompt**: If patient has no healthcare profile, shows a create profile form
- **Health Profile Card**: Shows blood group, gender, DOB, allergy info
- **Status Badges**: Color-coded for consultations (queued=yellow, in_progress=blue, completed=green, cancelled=red), medicine orders, diagnostic tests
- **Doctor Cards**: Show name, specialty, rating (stars), experience, fee, online status indicator (green=online, yellow=busy, gray=offline)
- **Teal/Cyan Healthcare Theme**: Consistent with `bg-gradient-to-r from-teal-50 to-cyan-50 border-teal-200` patterns

## Technical Details
- Uses Zustand store (`useAppStore`) for all data access
- Uses shadcn/ui components throughout
- Uses lucide-react icons exclusively (no emoji characters)
- Handles role-based views (candidate vs admin)
- No TypeScript errors in the component
- ESLint passes clean
