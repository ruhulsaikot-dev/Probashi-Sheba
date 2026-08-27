#!/usr/bin/env python3
"""Bulk translate healthcare-dashboard.tsx strings"""
import re

filepath = '/home/z/my-project/src/components/modules/healthcare-dashboard.tsx'
with open(filepath, 'r') as f:
    content = f.read()

# 1. Convert status configs to functions
old_consult = """const consultationStatusConfig: Record<ConsultationStatus, { color: string; label: string }> = {
  queued: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Queued' },
  in_progress: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'In Progress' },
  completed: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Completed' },
  cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled' },
  no_show: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: 'No Show' },
};"""

new_consult = """function getConsultationStatusConfig(t: (k: string, fb?: string) => string) {
  return {
    queued: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: t('healthcare.queued', 'Queued') },
    in_progress: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: t('healthcare.in_progress', 'In Progress') },
    completed: { color: 'bg-green-100 text-green-800 border-green-200', label: t('common.completed', 'Completed') },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: t('common.cancel', 'Cancelled') },
    no_show: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: t('healthcare.no_show', 'No Show') },
  } as Record<ConsultationStatus, { color: string; label: string }>;
}"""
content = content.replace(old_consult, new_consult)

old_medicine = """const medicineOrderStatusConfig: Record<MedicineOrderStatus, { color: string; label: string; progress: number }> = {
  pending: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: 'Pending', progress: 25 },
  pharmacy_processing: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Processing', progress: 50 },
  out_for_delivery: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Out for Delivery', progress: 75 },
  delivered: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Delivered', progress: 100 },
  cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled', progress: 0 },
};"""

new_medicine = """function getMedicineOrderStatusConfig(t: (k: string, fb?: string) => string) {
  return {
    pending: { color: 'bg-gray-100 text-gray-800 border-gray-200', label: t('common.pending', 'Pending'), progress: 25 },
    pharmacy_processing: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: t('common.processing', 'Processing'), progress: 50 },
    out_for_delivery: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: t('healthcare.out_for_delivery', 'Out for Delivery'), progress: 75 },
    delivered: { color: 'bg-green-100 text-green-800 border-green-200', label: t('healthcare.delivered', 'Delivered'), progress: 100 },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: t('common.cancel', 'Cancelled'), progress: 0 },
  } as Record<MedicineOrderStatus, { color: string; label: string; progress: number }>;
}"""
content = content.replace(old_medicine, new_medicine)

old_diag = """const diagnosticTestStatusConfig: Record<DiagnosticTestStatus, { color: string; label: string; progress: number }> = {
  booked: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'Booked', progress: 25 },
  sample_collected: { color: 'bg-cyan-100 text-cyan-800 border-cyan-200', label: 'Sample Collected', progress: 50 },
  processing: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Processing', progress: 75 },
  report_ready: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Report Ready', progress: 100 },
  cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Cancelled', progress: 0 },
};"""

new_diag = """function getDiagnosticTestStatusConfig(t: (k: string, fb?: string) => string) {
  return {
    booked: { color: 'bg-blue-100 text-blue-800 border-blue-200', label: t('healthcare.booked', 'Booked'), progress: 25 },
    sample_collected: { color: 'bg-cyan-100 text-cyan-800 border-cyan-200', label: t('healthcare.sample_collected', 'Sample Collected'), progress: 50 },
    processing: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: t('common.processing', 'Processing'), progress: 75 },
    report_ready: { color: 'bg-green-100 text-green-800 border-green-200', label: t('healthcare.report_ready', 'Report Ready'), progress: 100 },
    cancelled: { color: 'bg-red-100 text-red-800 border-red-200', label: t('common.cancel', 'Cancelled'), progress: 0 },
  } as Record<DiagnosticTestStatus, { color: string; label: string; progress: number }>;
}"""
content = content.replace(old_diag, new_diag)

old_doctor = """const doctorOnlineStatus = {
  online: { dot: 'bg-green-500', label: 'Online' },
  busy: { dot: 'bg-yellow-500', label: 'Busy' },
  offline: { dot: 'bg-gray-400', label: 'Offline' },
};"""

new_doctor = """function getDoctorOnlineStatus(t: (k: string, fb?: string) => string) {
  return {
    online: { dot: 'bg-green-500', label: t('healthcare.available', 'Online') },
    busy: { dot: 'bg-yellow-500', label: t('healthcare.busy', 'Busy') },
    offline: { dot: 'bg-gray-400', label: t('healthcare.offline', 'Offline') },
  };
}"""
content = content.replace(old_doctor, new_doctor)

# 2. Replace status config usage
content = content.replace('consultationStatusConfig[', 'getConsultationStatusConfig(t)[')
content = content.replace('medicineOrderStatusConfig[', 'getMedicineOrderStatusConfig(t)[')
content = content.replace('diagnosticTestStatusConfig[', 'getDiagnosticTestStatusConfig(t)[')
content = content.replace('doctorOnlineStatus[', 'getDoctorOnlineStatus(t)[')

# 3. Add useI18n hook to components that use the status configs
# We need to add the hook right after the useAppStore call in each component

# Pattern: add after first line that has useAppStore in each component
components = [
    ('BookConsultationDialog', 'addConsultation'),
    ('CreateProfilePrompt', 'addHealthcareProfile'),
    ('FindDoctorTab', None),
    ('ConsultationsTab', None),
    ('PrescriptionsTab', None),
    ('MedicineOrdersTab', None),
    ('DiagnosticTestsTab', None),
    ('FamilyMembersTab', None),
    ('HealthProfileTab', None),
    ('DoctorView', None),
    ('PrescriptionDialog', None),
    ('HealthcareDashboard', None),
]

for comp_name, store_call in components:
    if store_call:
        # Find the pattern: const { ... store_call ...} = useAppStore();
        pattern = f"(  const {{[^}}]*{store_call}[^}}]*}} = useAppStore\(\);)"
        match = re.search(pattern, content)
        if match:
            idx = match.end()
            content = content[:idx] + '\n  const { t } = useI18n();' + content[idx:]
            print(f'Added hook to {comp_name} (after {store_call})')
    else:
        # Find the component function and add hook after the opening brace
        # Look for: function CompName(...)  {
        #   const { ... } = useAppStore();
        pattern = f'(function {comp_name}[^{{]*\{{)\n(  const {{)'
        match = re.search(pattern, content)
        if match:
            content = content[:match.start()] + match.group(1) + '\n  const { t } = useI18n();\n' + match.group(2) + content[match.end():]
            print(f'Added hook to {comp_name}')
        else:
            # Try another pattern - component without useAppStore
            pattern2 = f'(function {comp_name}[^{{]*\{{)\n'
            match2 = re.search(pattern2, content)
            if match2:
                content = content[:match2.end()] + '  const { t } = useI18n();\n' + content[match2.end():]
                print(f'Added hook to {comp_name} (no store)')
            else:
                print(f'WARNING: Could not find {comp_name}')

# 4. Common string replacements
replacements = [
    ('Book Consultation', "t('healthcare.book_appointment', 'Book Consultation')"),
    ('Consultation Type', "t('healthcare.consultation_type', 'Consultation Type')"),
    ('Symptoms / Reason', "t('healthcare.symptoms', 'Symptoms / Reason')"),
    ('Describe your symptoms or reason for consultation...', "t('healthcare.describe_symptoms', 'Describe your symptoms or reason for consultation...')"),
    ('Consulting for (Optional)', "t('healthcare.consulting_for', 'Consulting for (Optional)')"),
    ('Self (default)', "t('healthcare.self_default', 'Self (default)')"),
    ('Payment Method', "t('healthcare.payment_method', 'Payment Method')"),
    ('Consultation Fee:', "t('healthcare.consultation_fee', 'Consultation Fee') + ':'"),
    ('Book Now', "t('healthcare.book_now', 'Book Now')"),
    ('Fee: BDT', "t('healthcare.fee_label', 'Fee') + ': BDT'"),
    ('Create Health Profile', "t('healthcare.create_health_profile', 'Create Health Profile')"),
    ('Complete your health profile to access telemedicine services', "t('healthcare.profile_prompt', 'Complete your health profile to access telemedicine services')"),
    ('Find Doctor', "t('healthcare.find_doctor', 'Find Doctor')"),
    ('My Consultations', "t('healthcare.my_consultations', 'My Consultations')"),
    ('Prescriptions', "t('healthcare.prescriptions', 'Prescriptions')"),
    ('Medicine Orders', "t('healthcare.medicine_orders', 'Medicine Orders')"),
    ('Diagnostic Tests', "t('healthcare.diagnostic_tests', 'Diagnostic Tests')"),
    ('Family Members', "t('healthcare.family_members', 'Family Members')"),
    ('Health Profile', "t('healthcare.health_profile', 'Health Profile')"),
    ("Today's Appointments", "t('healthcare.today_appointments', \"Today's Appointments\")"),
    ('Total Patients', "t('healthcare.total_patients', 'Total Patients')"),
    ('Pending Consultations', "t('healthcare.pending_consultations', 'Pending Consultations')"),
    ('Consult Now', "t('healthcare.consult_now', 'Consult Now')"),
    ('No consultations yet', "t('healthcare.no_consultations', 'No consultations yet')"),
    ('No prescriptions yet', "t('healthcare.no_prescriptions', 'No prescriptions yet')"),
    ('No medicine orders', "t('healthcare.no_medicine_orders', 'No medicine orders')"),
    ('No diagnostic tests', "t('healthcare.no_diagnostic_tests', 'No diagnostic tests')"),
    ('No family members', "t('healthcare.no_family_members', 'No family members')"),
    ('Add Family Member', "t('healthcare.add_family_member', 'Add Family Member')"),
    ('Specialty', "t('healthcare.specialty', 'Specialty')"),
    ('Diagnosis', "t('healthcare.diagnosis', 'Diagnosis')"),
    ('Medicines', "t('healthcare.medicines', 'Medicines')"),
    ('Advice', "t('healthcare.advice', 'Advice')"),
    ('Follow Up', "t('healthcare.follow_up', 'Follow Up')"),
    ('Order Medicine', "t('healthcare.order_medicine', 'Order Medicine')"),
    ('Book Test', "t('healthcare.book_test', 'Book Test')"),
    ('Home Collection', "t('healthcare.home_collection', 'Home Collection')"),
    ('Report', "t('healthcare.report', 'Report')"),
    ('Search doctors...', "t('healthcare.search_doctors', 'Search doctors...')"),
    ('Filter by specialty', "t('healthcare.filter_specialty', 'Filter by specialty')"),
    ('All Specialties', "t('healthcare.all_specialties', 'All Specialties')"),
    ('Available Doctors', "t('healthcare.available_doctors', 'Available Doctors')"),
    ('Add Member', "t('healthcare.add_member', 'Add Member')"),
    ('Medical History', "t('healthcare.medical_history', 'Medical History')"),
    ('Book Diagnostic Test', "t('healthcare.book_diagnostic_test', 'Book Diagnostic Test')"),
    ('Test Name', "t('healthcare.test_name', 'Test Name')"),
    ('Test Category', "t('healthcare.test_category', 'Test Category')"),
    ('Lab Name', "t('healthcare.lab_name', 'Lab Name')"),
    ('Scheduled Date', "t('healthcare.scheduled_date', 'Scheduled Date')"),
    ('Home Sample Collection', "t('healthcare.home_sample', 'Home Sample Collection')"),
    ('Patient Portal', "t('healthcare.patient_portal', 'Patient Portal')"),
    ('Doctor Portal', "t('healthcare.doctor_portal', 'Doctor Portal')"),
    ('Access healthcare from abroad', "t('healthcare.access_from_abroad', 'Access healthcare from abroad')"),
    ('Manage patients, consultations & prescriptions', "t('healthcare.manage_patients', 'Manage patients, consultations & prescriptions')"),
    ('Start Consultation', "t('healthcare.start_consultation', 'Start Consultation')"),
    ('End Consultation', "t('healthcare.end_consultation', 'End Consultation')"),
    ('Complete Consultation', "t('healthcare.complete_consultation', 'Complete Consultation')"),
    ('Prescription Details', "t('healthcare.prescription_details', 'Prescription Details')"),
    ('Patient Name', "t('healthcare.patient_name', 'Patient Name')"),
    ('Doctor Name', "t('healthcare.doctor_name', 'Doctor Name')"),
    ('Dosage', "t('healthcare.dosage', 'Dosage')"),
    ('Frequency', "t('healthcare.frequency', 'Frequency')"),
    ('Instructions', "t('healthcare.instructions', 'Instructions')"),
    ('Add Medicine', "t('healthcare.add_medicine', 'Add Medicine')"),
    ('Recommended Tests', "t('healthcare.recommended_tests', 'Recommended Tests')"),
    ('years exp', "t('healthcare.years_exp', 'years exp')"),
    ('consultations', "t('healthcare.consultations_lower', 'consultations')"),
    ('New Consultation', "t('healthcare.new_consultation', 'New Consultation')"),
    ('Write Prescription', "t('healthcare.write_prescription', 'Write Prescription')"),
]

for old, new in replacements:
    count = content.count(old)
    if count > 0 and 't(\'' not in old:
        content = content.replace(old, new, 1)  # Replace first occurrence
        print(f'Replaced "{old}" ({count} found)')

with open(filepath, 'w') as f:
    f.write(content)

print('\nDone! Healthcare dashboard translated.')