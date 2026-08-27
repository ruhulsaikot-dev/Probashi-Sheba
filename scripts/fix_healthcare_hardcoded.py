#!/usr/bin/env python3
"""
Fix hardcoded English strings in healthcare-dashboard.tsx by wrapping them with t() calls.
Uses precise replacements to translate all remaining UI text.
"""
import re
from pathlib import Path

FILE_PATH = Path('/home/z/my-project/src/components/modules/healthcare-dashboard.tsx')

content = FILE_PATH.read_text(encoding='utf-8')
original = content

# Define replacement map: old_string -> new_string
# Each old_string should be unique enough to not cause conflicts
REPLACEMENTS = [
    # BookConsultationDialog
    (">Consultation Type<", ">{t('healthcare.consultation_type', 'Consultation Type')}<"),
    (">Schedule<", ">{t('healthcare.schedule', 'Schedule')}<"),
    (">Payment Method<", ">{t('healthcare.payment_method', 'Payment Method')}<"),
    (">Cancel<", ">{t('common.cancel', 'Cancel')}<"),
    
    # CreateProfilePrompt
    (">Full Name<", ">{t('healthcare.full_name', 'Full Name')}<"),
    (">Gender<", ">{t('healthcare.gender', 'Gender')}<"),
    (">Male<", ">{t('common.male', 'Male')}<"),
    (">Female<", ">{t('common.female', 'Female')}<"),
    (">Other<", ">{t('common.other_gender', 'Other')}<"),
    (">Date of Birth<", ">{t('healthcare.date_of_birth', 'Date of Birth')}<"),
    (">Blood Group<", ">{t('healthcare.blood_group', 'Blood Group')}<"),
    (">Allergy Info<", ">{t('healthcare.allergy_info', 'Allergy Info')}<"),
    (">Chronic Diseases<", ">{t('healthcare.chronic_diseases', 'Chronic Diseases')}<"),
    (">Emergency Contact<", ">{t('healthcare.emergency_contact', 'Emergency Contact')}<"),
    
    # PatientOverview
    ('placeholder="Search specialists"', "placeholder={t('healthcare.search_specialists', 'Search specialists')}"),
    (">Instant Consult<", ">{t('healthcare.instant_consult_card', 'Instant Consult')}<"),
    (">Video call now<", ">{t('healthcare.video_call_now', 'Video call now')}<"),
    (">Diagnostic tests<", ">{t('healthcare.diagnostic_tests_card', 'Diagnostic tests')}<"),
    (">Recent Consultations<", ">{t('healthcare.recent_consultations', 'Recent Consultations')}<"),
    (">Health Tips<", ">{t('healthcare.health_tips', 'Health Tips')}<"),
    
    # MyConsultationsTab filters
    (">All Status<", ">{t('healthcare.all_status', 'All Status')}<"),
    (">Queued<", ">{t('status.queued', 'Queued')}<"),
    (">In Progress<", ">{t('status.in_progress', 'In Progress')}<"),
    (">Completed<", ">{t('common.completed', 'Completed')}<"),
    (">Cancelled<", ">{t('status.cancelled', 'Cancelled')}<"),
    (">All Types<", ">{t('healthcare.all_types', 'All Types')}<"),
    (">Video<", ">{t('healthcare.video', 'Video')}<"),
    (">Audio<", ">{t('healthcare.audio', 'Audio')}<"),
    (">Chat<", ">{t('healthcare.chat', 'Chat')}<"),
    (">No consultations found<", ">{t('healthcare.no_consultations_found', 'No consultations found')}<"),
    (">Symptoms:<", ">{t('healthcare.symptoms', 'Symptoms:')}<"),
    (">Instant<", ">{t('healthcare.instant', 'Instant')}<"),
    (">Prescriptions will appear after consultations<", ">{t('healthcare.prescriptions_after_consultations', 'Prescriptions will appear after consultations')}<"),
    
    # MedicineOrdersTab pipeline
    (">Pending<", ">{t('healthcare.pipeline_pending', 'Pending')}<"),
    (">Processing<", ">{t('healthcare.pipeline_processing', 'Processing')}<"),
    (">Delivery<", ">{t('healthcare.pipeline_delivery', 'Delivery')}<"),
    (">Delivered<", ">{t('healthcare.pipeline_delivered', 'Delivered')}<"),
    (">Items<", ">{t('healthcare.items', 'Items')}<"),
    
    # AdminOverview labels
    (">Medicine Orders<", ">{t('healthcare.medicine_orders', 'Medicine Orders')}<"),
    (">Diagnostic Tests<", ">{t('healthcare.diagnostic_tests', 'Diagnostic Tests')}<"),
    (">Pending Doctor Approvals<", ">{t('healthcare.pending_doctor_approvals', 'Pending Doctor Approvals')}<"),
    (">No pending approvals<", ">{t('healthcare.no_pending_approvals', 'No pending approvals')}<"),
    (">All doctor applications have been reviewed<", ">{t('healthcare.all_doctor_applications_reviewed', 'All doctor applications have been reviewed')}<"),
]

count = 0
for old, new in REPLACEMENTS:
    if old in content:
        occurrences = content.count(old)
        content = content.replace(old, new)
        count += occurrences

FILE_PATH.write_text(content, encoding='utf-8')
print(f"Applied {count} replacements")
print(f"File size: {len(original)} -> {len(content)} chars")
