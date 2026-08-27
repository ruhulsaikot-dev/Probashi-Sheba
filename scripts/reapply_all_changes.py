#!/usr/bin/env python3
"""
Re-apply all changes that were rolled back:
1. Brand name change (MigrantJobs → প্রবাসী সেবা / Probashi Sheba)
2. Spacing fixes (Returnees, Healthcare, BMET, Visa pages)
3. Missing skill and job_role translations
"""
from pathlib import Path
import re

# ============================================================
# 1. BRAND NAME CHANGE
# ============================================================
print("=== 1. Brand Name Change ===")

# page.tsx
page_path = Path('src/app/page.tsx')
content = page_path.read_text(encoding='utf-8')
content = content.replace(
    '<span className="font-bold text-lg hidden sm:block">MigrantJobs</span>',
    '<span className="font-bold text-lg hidden sm:block">{t(\'common.app_name\', \'প্রবাসী সেবা\')}</span>'
)
page_path.write_text(content, encoding='utf-8')
print("  page.tsx: updated")

# layout.tsx
layout_path = Path('src/app/layout.tsx')
content = layout_path.read_text(encoding='utf-8')
content = content.replace(
    'title: "MigrantJobs - Global Workforce Management Platform"',
    'title: "প্রবাসী সেবা - Probashi Sheba | Global Workforce Management Platform"'
)
content = content.replace(
    'authors: [{ name: "MigrantJobs Platform" }]',
    'authors: [{ name: "Probashi Sheba Platform" }]'
)
content = content.replace(
    '<html lang="en" suppressHydrationWarning>',
    '<html lang="bn" suppressHydrationWarning>'
)
layout_path.write_text(content, encoding='utf-8')
print("  layout.tsx: updated")

# app-sidebar.tsx
sidebar_path = Path('src/components/shared/app-sidebar.tsx')
content = sidebar_path.read_text(encoding='utf-8')
content = content.replace(
    '<span className="font-bold text-lg text-gray-900 whitespace-nowrap">MigrantJobs</span>',
    '<span className="font-bold text-lg text-gray-900 whitespace-nowrap">{t(\'common.app_name\', \'প্রবাসী সেবা\')}</span>'
)
sidebar_path.write_text(content, encoding='utf-8')
print("  app-sidebar.tsx: updated")

# landing-page.tsx
landing_path = Path('src/components/modules/landing-page.tsx')
content = landing_path.read_text(encoding='utf-8')
content = content.replace(
    '<p className="font-bold text-sm">MigrantJobs</p>',
    '<p className="font-bold text-sm">{t(\'common.app_name\', \'প্রবাসী সেবা\')}</p>'
)
landing_path.write_text(content, encoding='utf-8')
print("  landing-page.tsx: updated")

# exchange-rates.tsx
exchange_path = Path('src/components/modules/remittance/exchange-rates.tsx')
content = exchange_path.read_text(encoding='utf-8')
content = content.replace('MigrantJobs Direct', 'Probashi Sheba Direct')
exchange_path.write_text(content, encoding='utf-8')
print("  exchange-rates.tsx: updated")

# en.ts footer
en_path = Path('src/lib/i18n/en.ts')
content = en_path.read_text(encoding='utf-8')
content = content.replace(
    "'remittance.footer_text': 'MigrantJobs Remittance",
    "'remittance.footer_text': 'Probashi Sheba Remittance"
)
en_path.write_text(content, encoding='utf-8')
print("  en.ts: footer updated")

# Add common.app_name key if missing
for path in [Path('src/lib/i18n/bn.ts'), Path('src/lib/i18n/en.ts')]:
    content = path.read_text(encoding='utf-8')
    if "'common.app_name'" not in content:
        if path.name == 'bn.ts':
            block = "\n  // App brand name\n  'common.app_name': 'প্রবাসী সেবা',\n  'common.app_name_full': 'প্রবাসী সেবা',\n  'common.app_subtitle': 'বাংলাদেশ সরকার',\n"
        else:
            block = "\n  // App brand name\n  'common.app_name': 'Probashi Sheba',\n  'common.app_name_full': 'Probashi Sheba',\n  'common.app_subtitle': 'Government of Bangladesh',\n"
        content = content.replace("\n};\n\nexport default", block + "};\n\nexport default", 1)
        path.write_text(content, encoding='utf-8')
        print(f"  {path.name}: added app_name keys")

# ============================================================
# 2. SPACING FIXES
# ============================================================
print("\n=== 2. Spacing Fixes ===")

# Returnees page
returnee_path = Path('src/components/modules/returnee-registry.tsx')
content = returnee_path.read_text(encoding='utf-8')
content = content.replace(
    'return (\n    <div className="space-y-6">',
    'return (\n    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">'
)
returnee_path.write_text(content, encoding='utf-8')
print("  returnee-registry.tsx: spacing added")

# Healthcare public page
healthcare_path = Path('src/components/modules/healthcare-dashboard.tsx')
content = healthcare_path.read_text(encoding='utf-8')
content = content.replace(
    'return (\n      <div className="space-y-8">',
    'return (\n      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">'
)
healthcare_path.write_text(content, encoding='utf-8')
print("  healthcare-dashboard.tsx: spacing added")

# BMET public page
bmet_path = Path('src/components/modules/bmet-registration.tsx')
content = bmet_path.read_text(encoding='utf-8')
content = content.replace(
    '<div className="min-h-screen flex items-center justify-center">',
    '<div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">'
)
content = content.replace(
    '<div className="max-w-4xl mx-auto space-y-6">',
    '<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">'
)
bmet_path.write_text(content, encoding='utf-8')
print("  bmet-registration.tsx: spacing added")

# Visa dashboard
visa_path = Path('src/components/modules/visa-dashboard.tsx')
content = visa_path.read_text(encoding='utf-8')
content = content.replace(
    'return (\n    <div className="space-y-6">',
    'return (\n    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">'
)
visa_path.write_text(content, encoding='utf-8')
print("  visa-dashboard.tsx: spacing added")

# ============================================================
# 3. MISSING SKILL AND JOB_ROLE TRANSLATIONS
# ============================================================
print("\n=== 3. Skill and Job Role Translations ===")

bn_skills = {
    'skill.tig_welding': 'টিআইজি ওয়েল্ডিং',
    'skill.mig_welding': 'এমআইজি ওয়েল্ডিং',
    'skill.arc_welding': 'আর্ক ওয়েল্ডিং',
    'skill.pipe_welding': 'পাইপ ওয়েল্ডিং',
    'skill.blueprint_reading': 'ব্লুপ্রিন্ট পাঠ',
    'skill.heavy_vehicle_driving': 'ভারী যান চালনা',
    'skill.defensive_driving': 'প্রতিরক্ষামূলক চালনা',
    'skill.gps_navigation': 'জিপিএস নেভিগেশন',
    'skill.vehicle_maintenance': 'যানবাহন রক্ষণাবেক্ষণ',
    'skill.patient_care': 'রোগী সেবা',
    'skill.iv_therapy': 'আইভি থেরাপি',
    'skill.medication_administration': 'ওষুধ প্রয়োগ',
    'skill.emergency_response': 'জরুরি প্রতিক্রিয়া',
    'skill.infection_control': 'সংক্রমণ নিয়ন্ত্রণ',
    'skill.cooking': 'রান্না',
    'skill.kitchen_management': 'রান্নাঘর ব্যবস্থাপনা',
    'skill.menu_planning': 'মেনু পরিকল্পনা',
    'skill.food_safety': 'খাদ্য নিরাপত্তা',
    'skill.haccp': 'এইচএসিসিপি',
    'skill.electrical_wiring': 'বৈদ্যুতিক ওয়্যারিং',
    'skill.panel_board_setup': 'প্যানেল বোর্ড সেটআপ',
    'skill.motor_control': 'মোটর নিয়ন্ত্রণ',
    'skill.troubleshooting': 'ত্রুটি নিরসন',
    'skill.elderly_care': 'বৃদ্ধ সেবা',
    'skill.personal_care': 'ব্যক্তিগত সেবা',
    'skill.childcare': 'শিশু সেবা',
    'skill.first_aid': 'প্রাথমিক চিকিৎসা',
    'skill.household_management': 'গৃহস্থালি ব্যবস্থাপনা',
    'skill.arabic_communication': 'আরবি যোগাযোগ',
    'skill.english_communication': 'ইংরেজি যোগাযোগ',
    'skill.scaffolding': 'স্ক্যাফোল্ডিং',
    'skill.safety_protocols': 'নিরাপত্তা প্রটোকল',
    'skill.fall_protection': 'পতন সুরক্ষা',
    'skill.working_at_heights': 'উচ্চতায় কাজ',
    'skill.ac_installation': 'এসি স্থাপন',
    'skill.central_ac_systems': 'সেন্ট্রাল এসি সিস্টেম',
    'skill.refrigerant_handling': 'রেফ্রিজারেন্ট পরিচালনা',
    'skill.preventive_maintenance': 'প্রতিরোধমূলক রক্ষণাবেক্ষণ',
    'skill.plumbing': 'প্লাম্বিং',
    'skill.drainage_systems': 'নিকাশি ব্যবস্থা',
    'skill.pool_maintenance': 'পুল রক্ষণাবেক্ষণ',
    'skill.water_supply_design': 'পানি সরবরাহ নকশা',
    'skill.workers_rights': 'শ্রমিক অধিকার',
    'skill.cultural_orientation': 'সাংস্কৃতিক ওরিয়েন্টেশন',
}

bn_job_roles = {
    'job_role.chef': 'রাঁধুনি',
    'job_role.nurse': 'নার্স',
    'job_role.driver': 'চালক',
    'job_role.welding': 'ওয়েল্ডার',
    'job_role.electrician': 'ইলেকট্রিশিয়ান',
    'job_role.plumber': 'প্লাম্বার',
    'job_role.ac_technician': 'এসি টেকনিশিয়ান',
    'job_role.caregiver': 'পরিচর্যাকারী',
    'job_role.domestic_worker': 'গৃহকর্মী',
    'job_role.construction_worker': 'নির্মাণ শ্রমিক',
    'job_role.scaffold_builder': 'স্ক্যাফোল্ড নির্মাতা',
    'job_role.housekeeper': 'গৃহপরিচারিকা',
    'job_role.others': 'অন্যান্য',
    'job_role.welder': 'ওয়েল্ডার',
}

en_skills = {
    'skill.tig_welding': 'TIG Welding',
    'skill.mig_welding': 'MIG Welding',
    'skill.arc_welding': 'Arc Welding',
    'skill.pipe_welding': 'Pipe Welding',
    'skill.blueprint_reading': 'Blueprint Reading',
    'skill.heavy_vehicle_driving': 'Heavy Vehicle Driving',
    'skill.defensive_driving': 'Defensive Driving',
    'skill.gps_navigation': 'GPS Navigation',
    'skill.vehicle_maintenance': 'Vehicle Maintenance',
    'skill.patient_care': 'Patient Care',
    'skill.iv_therapy': 'IV Therapy',
    'skill.medication_administration': 'Medication Administration',
    'skill.emergency_response': 'Emergency Response',
    'skill.infection_control': 'Infection Control',
    'skill.cooking': 'Cooking',
    'skill.kitchen_management': 'Kitchen Management',
    'skill.menu_planning': 'Menu Planning',
    'skill.food_safety': 'Food Safety',
    'skill.haccp': 'HACCP',
    'skill.electrical_wiring': 'Electrical Wiring',
    'skill.panel_board_setup': 'Panel Board Setup',
    'skill.motor_control': 'Motor Control',
    'skill.troubleshooting': 'Troubleshooting',
    'skill.elderly_care': 'Elderly Care',
    'skill.personal_care': 'Personal Care',
    'skill.childcare': 'Childcare',
    'skill.first_aid': 'First Aid',
    'skill.household_management': 'Household Management',
    'skill.arabic_communication': 'Arabic Communication',
    'skill.english_communication': 'English Communication',
    'skill.scaffolding': 'Scaffolding',
    'skill.safety_protocols': 'Safety Protocols',
    'skill.fall_protection': 'Fall Protection',
    'skill.working_at_heights': 'Working at Heights',
    'skill.ac_installation': 'AC Installation',
    'skill.central_ac_systems': 'Central AC Systems',
    'skill.refrigerant_handling': 'Refrigerant Handling',
    'skill.preventive_maintenance': 'Preventive Maintenance',
    'skill.plumbing': 'Plumbing',
    'skill.drainage_systems': 'Drainage Systems',
    'skill.pool_maintenance': 'Pool Maintenance',
    'skill.water_supply_design': 'Water Supply Design',
    'skill.workers_rights': 'Workers Rights',
    'skill.cultural_orientation': 'Cultural Orientation',
}

en_job_roles = {
    'job_role.chef': 'Chef',
    'job_role.nurse': 'Nurse',
    'job_role.driver': 'Driver',
    'job_role.welding': 'Welding',
    'job_role.electrician': 'Electrician',
    'job_role.plumber': 'Plumber',
    'job_role.ac_technician': 'AC Technician',
    'job_role.caregiver': 'Caregiver',
    'job_role.domestic_worker': 'Domestic Worker',
    'job_role.construction_worker': 'Construction Worker',
    'job_role.scaffold_builder': 'Scaffold Builder',
    'job_role.housekeeper': 'Housekeeper',
    'job_role.others': 'Others',
    'job_role.welder': 'Welder',
}

for path, skills, job_roles in [
    (Path('src/lib/i18n/bn.ts'), bn_skills, bn_job_roles),
    (Path('src/lib/i18n/en.ts'), en_skills, en_job_roles)
]:
    content = path.read_text(encoding='utf-8')
    existing = set(re.findall(r"'((?:skill|job_role)\.[a-z_]+)':", content))
    new_lines = []
    for k, v in {**skills, **job_roles}.items():
        if k not in existing:
            new_lines.append(f"  '{k}': '{v}',")
    if new_lines:
        block = "\n  // Skills and Job Roles\n" + "\n".join(new_lines) + "\n"
        content = content.replace("\n};\n\nexport default", block + "};\n\nexport default", 1)
        path.write_text(content, encoding='utf-8')
        print(f"  {path.name}: added {len(new_lines)} skill/job_role keys")

# ============================================================
# 4. ADD skill.* and job_role.* PREFIX SUPPORT TO translateText
# ============================================================
print("\n=== 4. Update translateText helper ===")

i18n_path = Path('src/lib/i18n/index.tsx')
content = i18n_path.read_text(encoding='utf-8')

# Check if skill and job_role prefixes are already there
if 'skill.' not in content or 'job_role.' not in content:
    # Add skill and job_role checks after category check
    old = """  // Try category translations
  const catKey = `category.${text.toLowerCase().replace(/ /g, '_')}`;
  const catResult = t(catKey);
  if (catResult !== catKey) return catResult;

  // Try specialty translations (healthcare)"""
    
    new = """  // Try category translations
  const catKey = `category.${text.toLowerCase().replace(/ /g, '_')}`;
  const catResult = t(catKey);
  if (catResult !== catKey) return catResult;

  // Try skill translations
  const skillKey = `skill.${text.toLowerCase().replace(/ /g, '_')}`;
  const skillResult = t(skillKey);
  if (skillResult !== skillKey) return skillResult;

  // Try specialty translations (healthcare)"""
    
    content = content.replace(old, new)
    
    # Add job_role check after payment check
    old2 = """  // Try payment method translations
  const paymentKey = `payment.${text.toLowerCase().replace(/ /g, '_')}`;
  const paymentResult = t(paymentKey);
  if (paymentResult !== paymentKey) return paymentResult;

  return text;"""
    
    new2 = """  // Try payment method translations
  const paymentKey = `payment.${text.toLowerCase().replace(/ /g, '_')}`;
  const paymentResult = t(paymentKey);
  if (paymentResult !== paymentKey) return paymentResult;

  // Try job role translations
  const jobRoleKey = `job_role.${text.toLowerCase().replace(/ /g, '_')}`;
  const jobRoleResult = t(jobRoleKey);
  if (jobRoleResult !== jobRoleKey) return jobRoleResult;

  return text;"""
    
    content = content.replace(old2, new2)
    i18n_path.write_text(content, encoding='utf-8')
    print("  index.tsx: translateText updated with skill and job_role prefixes")
else:
    print("  index.tsx: already has skill and job_role prefixes")

# ============================================================
# 5. VISA DASHBOARD HARDCODED NOTIFICATION STRINGS
# ============================================================
print("\n=== 5. Visa Dashboard Notification Strings ===")

visa_path = Path('src/components/modules/visa-dashboard.tsx')
content = visa_path.read_text(encoding='utf-8')

old_notif = """    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: 'Visa Update',
      message: newStatus === 'approved' ? 'Your visa has been approved!' : `Your visa status has been updated to: ${newStatus}`,
      type: newStatus === 'approved' ? 'success' : newStatus === 'rejected' ? 'error' : 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });"""

new_notif = """    addNotification({
      id: 'n' + Date.now(),
      userId: app.candidateId,
      title: t('visa.update_title', 'Visa Update'),
      message: newStatus === 'approved' ? t('visa.approved_msg', 'Your visa has been approved!') : t('visa.status_updated_msg', 'Your visa status has been updated'),
      type: newStatus === 'approved' ? 'success' : newStatus === 'rejected' ? 'error' : 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });"""

if old_notif in content:
    content = content.replace(old_notif, new_notif)
    visa_path.write_text(content, encoding='utf-8')
    print("  visa-dashboard.tsx: notification strings updated")
else:
    print("  visa-dashboard.tsx: notification strings already updated or pattern not found")

# ============================================================
# 6. HEALTHCARE DOCTOR DASHBOARD FIXES
# ============================================================
print("\n=== 6. Healthcare Doctor Dashboard ===")

healthcare_path = Path('src/components/modules/healthcare-dashboard.tsx')
content = healthcare_path.read_text(encoding='utf-8')

# Fix StatCard hardcoded strings
old_statcards = """                <StatCard title="Today's Consultations" value={todayConsultations.length} subtitle="Scheduled today" icon={Calendar} color="bg-teal-100 text-teal-600" />
                <StatCard title="t('healthcare.total_patients', 'Total Patients')" value={completedConsultations.length} subtitle="Completed consultations" icon={Users} color="bg-cyan-100 text-cyan-600" />
                <StatCard title="Earnings Today" value={`BDT ${todayConsultations.filter(c => c.status === 'completed').reduce((s, c) => s + c.fee, 0)}`} subtitle="From today's consults" icon={DollarSign} color="bg-amber-100 text-amber-600" />
                <StatCard title="Rating" value={doctorProfile?.rating.toFixed(1) || '0.0'} subtitle="Patient rating" icon={Star} color="bg-purple-100 text-purple-600" />"""

new_statcards = """                <StatCard title={t('healthcare.todays_consultations', "Today's Consultations")} value={todayConsultations.length} subtitle={t('healthcare.scheduled_today', 'Scheduled today')} icon={Calendar} color="bg-teal-100 text-teal-600" />
                <StatCard title={t('healthcare.total_patients', 'Total Patients')} value={completedConsultations.length} subtitle={t('healthcare.completed_consultations_short', 'Completed consultations')} icon={Users} color="bg-cyan-100 text-cyan-600" />
                <StatCard title={t('healthcare.earnings_today', 'Earnings Today')} value={`${t('common.bdt', 'BDT')} ${todayConsultations.filter(c => c.status === 'completed').reduce((s, c) => s + c.fee, 0)}`} subtitle={t('healthcare.from_todays_consults', "From today's consults")} icon={DollarSign} color="bg-amber-100 text-amber-600" />
                <StatCard title={t('healthcare.rating', 'Rating')} value={doctorProfile?.rating.toFixed(1) || '0.0'} subtitle={t('healthcare.patient_rating', 'Patient rating')} icon={Star} color="bg-purple-100 text-purple-600" />"""

if old_statcards in content:
    content = content.replace(old_statcards, new_statcards)
    print("  StatCard strings updated")

# Fix quick action cards
old_quick1 = '<p className="text-sm font-medium text-teal-800">{t(\'healthcare.consultation_queue_card\', \'Consultation Queue\')}</p><p className="text-xs text-teal-600">{queuedConsultations.length} waiting</p>'
new_quick1 = '<p className="text-sm font-medium text-teal-800">{t(\'healthcare.consultation_queue_card\', \'Consultation Queue\')}</p><p className="text-xs text-teal-600">{queuedConsultations.length} {t(\'healthcare.waiting\', \'waiting\')}</p>'
if old_quick1 in content:
    content = content.replace(old_quick1, new_quick1)
    print("  Queue waiting text updated")

old_quick2 = '<p className="text-sm font-medium text-cyan-800">t(\'healthcare.write_prescription\', \'Write Prescription\')</p><p className="text-xs text-cyan-600">{doctorPrescriptions.length} written</p>'
new_quick2 = '<p className="text-sm font-medium text-cyan-800">{t(\'healthcare.write_prescription\', \'Write Prescription\')}</p><p className="text-xs text-cyan-600">{doctorPrescriptions.length} {t(\'healthcare.written\', \'written\')}</p>'
if old_quick2 in content:
    content = content.replace(old_quick2, new_quick2)
    print("  Write prescription text updated")

old_quick3 = '<p className="text-sm font-medium text-purple-800">{t(\'healthcare.tab_earnings\', \'View Earnings\')}</p><p className="text-xs text-purple-600">BDT {thisMonthEarnings.toLocaleString()} this month</p>'
new_quick3 = '<p className="text-sm font-medium text-purple-800">{t(\'healthcare.tab_earnings\', \'View Earnings\')}</p><p className="text-xs text-purple-600">{t(\'common.bdt\', \'BDT\')} {thisMonthEarnings.toLocaleString()} {t(\'healthcare.this_month\', \'this month\')}</p>'
if old_quick3 in content:
    content = content.replace(old_quick3, new_quick3)
    print("  Earnings text updated")

# Fix Today's Appointment Queue title
old_title = "<Clock className=\"h-4 w-4 text-teal-600\" /> Today's Appointment Queue"
new_title = "<Clock className=\"h-4 w-4 text-teal-600\" /> {t('healthcare.todays_appointment_queue', \"Today's Appointment Queue\")}"
if old_title in content:
    content = content.replace(old_title, new_title)
    print("  Appointment queue title updated")

# Fix doctor profile specialty and consultations
old_profile = """                    <div className="flex items-center gap-2 text-xs text-teal-600">
                      <span>{doctorProfile.specialty}</span>
                      <span>|</span>
                      <span>{doctorProfile.qualifications}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <RatingStars rating={doctorProfile.rating} />
                      <span className="text-xs text-gray-500">{doctorProfile.totalConsultations} consultations</span>
                    </div>"""
new_profile = """                    <div className="flex items-center gap-2 text-xs text-teal-600">
                      <span>{translateText(doctorProfile.specialty, t)}</span>
                      <span>|</span>
                      <span>{doctorProfile.qualifications}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <RatingStars rating={doctorProfile.rating} />
                      <span className="text-xs text-gray-500">{doctorProfile.totalConsultations} {t('healthcare.consultations_lower', 'consultations')}</span>
                    </div>"""
if old_profile in content:
    content = content.replace(old_profile, new_profile)
    print("  Doctor profile updated")

healthcare_path.write_text(content, encoding='utf-8')

# Add missing healthcare keys
for path, extra in [
    (Path('src/lib/i18n/bn.ts'), {
        'healthcare.todays_consultations': "আজকের পরামর্শ",
        'healthcare.scheduled_today': "আজ নির্ধারিত",
        'healthcare.completed_consultations_short': "সম্পন্ন পরামর্শ",
        'healthcare.earnings_today': "আজকের আয়",
        'healthcare.from_todays_consults': "আজকের পরামর্শ থেকে",
        'healthcare.waiting': "অপেক্ষমান",
        'healthcare.written': "লিখিত",
        'healthcare.todays_appointment_queue': "আজকের অ্যাপয়েন্টমেন্ট সারি",
        'healthcare.consultations_lower': "পরামর্শ",
    }),
    (Path('src/lib/i18n/en.ts'), {
        'healthcare.todays_consultations': "Today's Consultations",
        'healthcare.scheduled_today': "Scheduled today",
        'healthcare.completed_consultations_short': "Completed consultations",
        'healthcare.earnings_today': "Earnings Today",
        'healthcare.from_todays_consults': "From today's consults",
        'healthcare.waiting': "waiting",
        'healthcare.written': "written",
        'healthcare.todays_appointment_queue': "Today's Appointment Queue",
        'healthcare.consultations_lower': "consultations",
    })
]:
    content = path.read_text(encoding='utf-8')
    existing = set(re.findall(r"'(healthcare\.[a-z_]+)':", content))
    new_lines = []
    for k, v in extra.items():
        if k not in existing:
            new_lines.append(f"  '{k}': '{v}',")
    if new_lines:
        block = "\n  // Healthcare doctor dashboard\n" + "\n".join(new_lines) + "\n"
        content = content.replace("\n};\n\nexport default", block + "};\n\nexport default", 1)
        path.write_text(content, encoding='utf-8')
        print(f"  {path.name}: added {len(new_lines)} healthcare doctor keys")

# ============================================================
# 7. AGENCY NAME TRANSLATIONS IN STORE.TS
# ============================================================
print("\n=== 7. Agency Name Translations ===")

store_path = Path('src/lib/store.ts')
content = store_path.read_text(encoding='utf-8')

agency_translations = {
    'VisaPro Services': 'ভিসাপ্রো সার্ভিসেস',
    'Global Visa Solutions': 'গ্লোবাল ভিসা সলিউশনস',
    'Global Recruitment Ltd': 'গ্লোবাল রিক্রুটমেন্ট লিমিটেড',
    'Asia Overseas Agency': 'এশিয়া ওভারসিজ এজেন্সি',
    'FlyAway Travels': 'ফ্লাইঅ্যাওয়ে ট্রাভেলস',
    'Sky Travel Agency': 'স্কাই ট্রাভেল এজেন্সি',
    'National Skill Development Center': 'জাতীয় দক্ষতা উন্নয়ন কেন্দ্র',
}

count = 0
for eng, bn in agency_translations.items():
    if eng in content:
        occurrences = content.count(eng)
        content = content.replace(eng, bn)
        count += occurrences

if count > 0:
    store_path.write_text(content, encoding='utf-8')
    print(f"  store.ts: translated {count} agency name occurrences")
else:
    print("  store.ts: no agency names to translate (already done)")

print("\n=== All changes re-applied successfully! ===")
