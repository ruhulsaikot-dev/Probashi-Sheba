#!/usr/bin/env python3
"""
Translate the mockTrainingCourses data in store.ts from English to Bengali.
Uses precise string replacements to translate all text fields.
Government formal Bengali style.
"""
import re
import sys
from pathlib import Path

STORE_PATH = Path('/home/z/my-project/src/lib/store.ts')

# Read original content
content = STORE_PATH.read_text(encoding='utf-8')
original = content

# ============================================================
# TRANSLATION MAPS
# ============================================================

# Common location translations
LOCATION_TRANSLATIONS = {
    "Gulshan-2, Dhaka": "গুলশান-২, ঢাকা",
    "Eskaton, Dhaka": "এসকাটন, ঢাকা",
    "Online (Assessment at Gulshan-2, Dhaka)": "অনলাইন (মূল্যায়ন গুলশান-২, ঢাকায়)",
    "Eskaton, Dhaka + Online": "এসকাটন, ঢাকা + অনলাইন",
}

# Common agency name translations
AGENCY_TRANSLATIONS = {
    "TechSkill Training Center": "টেকস্কিল প্রশিক্ষণ কেন্দ্র",
    "BMET Training Institute": "বিএমইটি প্রশিক্ষণ প্রতিষ্ঠান",
}

# Duration translations
DURATION_TRANSLATIONS = {
    "30 Days": "৩০ দিন",
    "21 Days": "২১ দিন",
    "45 Days": "৪৫ দিন",
    "25 Days": "২৫ দিন",
    "60 Days": "৬০ দিন",
    "15 Days": "১৫ দিন",
    "14 Days": "১৪ দিন",
    "20 Days": "২০ দিন",
}

# Fees translations
FEES_TRANSLATIONS = {
    "BDT 8,000": "৮,০০০ টাকা",
    "BDT 12,000": "১২,০০০ টাকা",
    "BDT 7,500": "৭,৫০০ টাকা",
    "BDT 10,000": "১০,০০০ টাকা",
    "BDT 4,000": "৪,০০০ টাকা",
    "Free": "বিনামূল্যে",
}

# Course title translations (keyed by English title)
COURSE_TITLES = {
    "Advanced Welding Certification": "উন্নত ওয়েল্ডিং সার্টিফিকেশন",
    "Professional Driving & Safety Course": "পেশাদার চালনা ও নিরাপত্তা কোর্স",
    "Nursing Assistant Certification": "নার্সিং সহকারী সার্টিফিকেশন",
    "Culinary Arts & Food Safety": "রন্ধনশিল্প ও খাদ্য নিরাপত্তা",
    "Electrician Trade Certification": "ইলেকট্রিশিয়ান ট্রেড সার্টিফিকেশন",
    "Caregiver Training Program": "পরিচর্যাকারী প্রশিক্ষণ কর্মসূচি",
    "HVAC & AC Technician Training": "এইচভিএসি ও এসি টেকনিশিয়ান প্রশিক্ষণ",
    "Scaffolding & Safety Certification": "স্ক্যাফোল্ডিং ও নিরাপত্তা সার্টিফিকেশন",
    "Domestic Worker Orientation Program": "গৃহকর্মী ওরিয়েন্টেশন কর্মসূচি",
    "Online Plumbing Skills Upgrade": "অনলাইন প্লাম্বিং দক্ষতা উন্নয়ন",
}

# Course description translations (keyed by English description)
COURSE_DESCRIPTIONS = {
    "Comprehensive welding training covering TIG, MIG, and arc welding techniques. This course prepares candidates for overseas welding positions in oil & gas, construction, and manufacturing sectors. Includes hands-on practice with real welding equipment, safety protocols, and blueprint reading. Upon completion, candidates receive an internationally recognized welding certification that is accepted by employers in Saudi Arabia, UAE, Qatar, and Malaysia.":
        "টিআইজি, এমআইজি এবং আর্ক ওয়েল্ডিং কৌশল অন্তর্ভুক্ত সমন্বিত ওয়েল্ডিং প্রশিক্ষণ। এই কোর্সটি তেল ও গ্যাস, নির্মাণ এবং উৎপাদন খাতে বিদেশে ওয়েল্ডিং পদের জন্য প্রার্থীদের প্রস্তুত করে। বাস্তব ওয়েল্ডিং সরঞ্জাম, নিরাপত্তা প্রটোকল এবং ব্লুপ্রিন্ট পাঠে হাতে-কলমে অনুশীলন অন্তর্ভুক্ত। সম্পন্নকরণের পর প্রার্থীগণ একটি আন্তর্জাতিকভাবে স্বীকৃত ওয়েল্ডিং সার্টিফিকেশন লাভ করবেন যা সৌদি আরব, সংযুক্ত আরব আমিরাত, কাতার এবং মালয়েশিয়ার নিয়োগকর্তাদের দ্বারা গৃহীত হয়।",
    "Intensive driving course designed for overseas employment in the Middle East. Covers heavy vehicle operation, defensive driving, GPS navigation, and basic vehicle maintenance. The course includes both classroom theory and extensive practical driving sessions. Candidates also receive training on Middle Eastern traffic laws, road signs, and cultural norms related to driving. Successful candidates receive a BMET-certified driving qualification.":
        "মধ্যপ্রাচ্যে বিদেশে কর্মসংস্থানের জন্য নকশা করা গভীর চালনা কোর্স। ভারী যান পরিচালনা, প্রতিরক্ষামূলক চালনা, জিপিএস নেভিগেশন এবং মৌলিক যানবাহন রক্ষণাবেক্ষণ অন্তর্ভুক্ত। কোর্সটি শ্রেণিকক্ষ তত্ত্ব এবং ব্যাপক ব্যবহারিক চালনা সেশন উভয়ই অন্তর্ভুক্ত করে। প্রার্থীগণ মধ্যপ্রাচ্যের ট্রাফিক আইন, রাস্তার সংকেত এবং চালনা সংক্রান্ত সাংস্কৃতিক রীতিনীতি সম্পর্কেও প্রশিক্ষণ লাভ করবেন। সফল প্রার্থীগণ বিএমইটি-স্বীকৃত চালনা যোগ্যতা লাভ করবেন।",
    "A government-subsidized nursing assistant training program designed for candidates seeking overseas nursing positions. The curriculum covers patient care fundamentals, medication administration, IV therapy, emergency response, and infection control. Includes clinical practice at partnered hospitals. This certification is recognized by healthcare authorities in Malaysia, Singapore, and Middle Eastern countries.":
        "বিদেশে নার্সিং পদ অনুসন্ধানকারী প্রার্থীদের জন্য সরকার-ভর্তুকিকৃত নার্সিং সহকারী প্রশিক্ষণ কর্মসূচি। পাঠ্যক্রমে রোগী সেবার মৌলিক বিষয়, ওষুধ প্রয়োগ, আইভি থেরাপি, জরুরি প্রতিক্রিয়া এবং সংক্রমণ নিয়ন্ত্রণ অন্তর্ভুক্ত। অংশীদার হাসপাতালে ক্লিনিক্যাল অনুশীলন অন্তর্ভুক্ত। এই সার্টিফিকেশন মালয়েশিয়া, সিঙ্গাপুর এবং মধ্যপ্রাচ্যের দেশসমূহের স্বাস্থ্যসেবা কর্তৃপক্ষ কর্তৃক স্বীকৃত।",
    "Professional culinary training for aspiring chefs targeting hospitality jobs in UAE, Qatar, and Saudi Arabia. Covers international cuisine preparation, food safety standards (HACCP), kitchen management, menu planning, and presentation techniques. The course includes live kitchen sessions where students prepare meals for real service. Graduates receive a culinary certification recognized by international hotel chains.":
        "সংযুক্ত আরব আমিরাত, কাতার এবং সৌদি আরবে আতিথেয়তা পেশায় কর্মসংস্থান কামনাকারী শেফদের জন্য পেশাদার রন্ধনশিল্প প্রশিক্ষণ। আন্তর্জাতিক খাবার প্রস্তুতি, খাদ্য নিরাপত্তা মান (এইচএসিসিপি), রান্নাঘর ব্যবস্থাপনা, মেনু পরিকল্পনা এবং উপস্থাপনা কৌশল অন্তর্ভুক্ত। কোর্সে লাইভ রান্নাঘর সেশন অন্তর্ভুক্ত যেখানে শিক্ষার্থীগণ বাস্তব পরিসেবার জন্য খাবার প্রস্তুত করেন। সফল শিক্ষার্থীগণ আন্তর্জাতিক হোটেল চেইন কর্তৃক স্বীকৃত রন্ধনশিল্প সার্টিফিকেশন লাভ করবেন।",
    "Trade certification course for electricians seeking employment in Qatar, Saudi Arabia, and Kuwait. Training covers industrial and residential electrical systems, panel board installation, wiring standards, motor control, and troubleshooting. Safety training per IEC standards is included. Practical sessions involve real installation projects.":
        "কাতার, সৌদি আরব এবং কুয়েতে কর্মসংস্থান অনুসন্ধানকারী ইলেকট্রিশিয়ানদের জন্য ট্রেড সার্টিফিকেশন কোর্স। প্রশিক্ষণে শিল্প ও আবাসিক বৈদ্যুতিক ব্যবস্থা, প্যানেল বোর্ড স্থাপন, ওয়্যারিং মান, মোটর নিয়ন্ত্রণ এবং ত্রুটি নিরসন অন্তর্ভুক্ত। আইইসি মান অনুযায়ী নিরাপত্তা প্রশিক্ষণ অন্তর্ভুক্ত। ব্যবহারিক সেশনে বাস্তব স্থাপনা প্রকল্প অন্তর্ভুক্ত।",
    "Comprehensive caregiver training for elderly care and disability support positions in Australia, Japan, and South Korea. Covers personal care assistance, mobility support, medication management, first aid, and communication skills. English language training included for Australia-bound candidates. Practical placement at local care facilities is part of the curriculum.":
        "অস্ট্রেলিয়া, জাপান এবং দক্ষিণ কোরিয়ায় বৃদ্ধ সেবা ও প্রতিবন্ধকতা সহায়তা পদের জন্য সমন্বিত পরিচর্যাকারী প্রশিক্ষণ। ব্যক্তিগত সেবা সহায়তা, চলাফেরা সহায়তা, ওষুধ ব্যবস্থাপনা, প্রাথমিক চিকিৎসা এবং যোগাযোগ দক্ষতা অন্তর্ভুক্ত। অস্ট্রেলিয়াগামী প্রার্থীদের জন্য ইংরেজি ভাষা প্রশিক্ষণ অন্তর্ভুক্ত। স্থানীয় সেবা কেন্দ্রসমূহে ব্যবহারিক নিয়োগ পাঠ্যক্রমের অংশ।",
    "Specialized training for air conditioning and refrigeration technicians. Covers split AC, central AC, and chiller systems. Includes installation, repair, preventive maintenance, and refrigerant handling certification. Candidates gain hands-on experience with major AC brands used in the Gulf region.":
        "এয়ার কন্ডিশনিং এবং রেফ্রিজারেশন টেকনিশিয়ানদের জন্য বিশেষায়িত প্রশিক্ষণ। স্প্লিট এসি, সেন্ট্রাল এসি এবং চিলার সিস্টেম অন্তর্ভুক্ত। স্থাপন, মেরামত, প্রতিরোধমূলক রক্ষণাবেক্ষণ এবং রেফ্রিজারেন্ট পরিচালনা সার্টিফিকেশন অন্তর্ভুক্ত। প্রার্থীগণ উপসাগরীয় অঞ্চলে ব্যবহৃত প্রধান এসি ব্র্যান্ডে হাতে-কলমে অভিজ্ঞতা অর্জন করবেন।",
    "Safety-focused scaffolding training for construction workers targeting Kuwait and Saudi Arabia. Covers scaffold erection, dismantling, inspection, and fall protection. Includes OSHA-aligned safety training and working at heights certification. Government-subsidized course with high placement rate.":
        "কুয়েত এবং সৌদি আরবে নিযুক্ত নির্মাণ শ্রমিকদের জন্য নিরাপত্তা-কেন্দ্রিক স্ক্যাফোল্ডিং প্রশিক্ষণ। স্ক্যাফোল্ড স্থাপন, ভাঙন, পরিদর্শন এবং পতন সুরক্ষা অন্তর্ভুক্ত। ওএসএইচএ-সঙ্গত নিরাপত্তা প্রশিক্ষণ এবং উচ্চতায় কাজ সার্টিফিকেশন অন্তর্ভুক্ত। সরকার-ভর্তুকিকৃত কোর্স যা উচ্চ কর্মসংস্থান হার সহ।",
    "Mandatory orientation and skills training for domestic workers going to the Middle East. Covers household management, cooking, childcare, elderly care, and basic Arabic language. Includes cultural orientation, workers rights awareness, and emergency procedures. This is a BMET-required course for all domestic worker migrants.":
        "মধ্যপ্রাচ্যে যাত্রা করা গৃহকর্মীদের জন্য বাধ্যতামূলক ওরিয়েন্টেশন ও দক্ষতা প্রশিক্ষণ। গৃহস্থালি ব্যবস্থাপনা, রান্না, শিশু সেবা, বৃদ্ধ সেবা এবং প্রাথমিক আরবি ভাষা অন্তর্ভুক্ত। সাংস্কৃতিক ওরিয়েন্টেশন, শ্রমিক অধিকার সচেতনতা এবং জরুরি প্রক্রিয়া অন্তর্ভুক্ত। এটি সকল গৃহকর্মী প্রবাসীর জন্য বিএমইটি-নির্ধারিত বাধ্যতামূলক কোর্স।",
    "An online skills upgrade course for experienced plumbers seeking international placements. Covers modern plumbing techniques, water supply systems, drainage design, swimming pool maintenance, and international plumbing codes. Includes video tutorials and virtual lab simulations. Final assessment is conducted in-person.":
        "আন্তর্জাতিক কর্মসংস্থান অনুসন্ধানকারী অভিজ্ঞ প্লাম্বারদের জন্য অনলাইন দক্ষতা উন্নয়ন কোর্স। আধুনিক প্লাম্বিং কৌশল, পানি সরবরাহ ব্যবস্থা, নিকাশি নকশা, সুইমিং পুল রক্ষণাবেক্ষণ এবং আন্তর্জাতিক প্লাম্বিং কোড অন্তর্ভুক্ত। ভিডিও টিউটোরিয়াল এবং ভার্চুয়াল ল্যাব সিমুলেশন অন্তর্ভুক্ত। চূড়ান্ত মূল্যায়ন সশরীরে অনুষ্ঠিত হয়।",
}

# Skills translations (each skill maps to Bengali)
SKILL_TRANSLATIONS = {
    "TIG Welding": "টিআইজি ওয়েল্ডিং",
    "MIG Welding": "এমআইজি ওয়েল্ডিং",
    "Arc Welding": "আর্ক ওয়েল্ডিং",
    "Blueprint Reading": "ব্লুপ্রিন্ট পাঠ",
    "Safety Protocols": "নিরাপত্তা প্রটোকল",
    "Heavy Vehicle Operation": "ভারী যান পরিচালনা",
    "Defensive Driving": "প্রতিরক্ষামূলক চালনা",
    "GPS Navigation": "জিপিএস নেভিগেশন",
    "Vehicle Maintenance": "যানবাহন রক্ষণাবেক্ষণ",
    "Traffic Laws": "ট্রাফিক আইন",
    "Patient Care": "রোগী সেবা",
    "IV Therapy": "আইভি থেরাপি",
    "Medication Administration": "ওষুধ প্রয়োগ",
    "Emergency Response": "জরুরি প্রতিক্রিয়া",
    "Infection Control": "সংক্রমণ নিয়ন্ত্রণ",
    "International Cuisine": "আন্তর্জাতিক খাবার",
    "Food Safety (HACCP)": "খাদ্য নিরাপত্তা (এইচএসিসিপি)",
    "Kitchen Management": "রান্নাঘর ব্যবস্থাপনা",
    "Menu Planning": "মেনু পরিকল্পনা",
    "Food Presentation": "খাবার উপস্থাপন",
    "Electrical Wiring": "বৈদ্যুতিক ওয়্যারিং",
    "Panel Board Installation": "প্যানেল বোর্ড স্থাপন",
    "Motor Control": "মোটর নিয়ন্ত্রণ",
    "Troubleshooting": "ত্রুটি নিরসন",
    "IEC Safety Standards": "আইইসি নিরাপত্তা মান",
    "Elderly Care": "বৃদ্ধ সেবা",
    "Personal Care": "ব্যক্তিগত সেবা",
    "Medication Management": "ওষুধ ব্যবস্থাপনা",
    "First Aid": "প্রাথমিক চিকিৎসা",
    "English Communication": "ইংরেজি যোগাযোগ",
    "AC Installation": "এসি স্থাপন",
    "Central AC Systems": "সেন্ট্রাল এসি সিস্টেম",
    "Refrigerant Handling": "রেফ্রিজারেন্ট পরিচালনা",
    "Preventive Maintenance": "প্রতিরোধমূলক রক্ষণাবেক্ষণ",
    "System Diagnostics": "সিস্টেম ডায়াগনস্টিকস",
    "Scaffold Erection": "স্ক্যাফোল্ড স্থাপন",
    "Dismantling": "ভাঙন",
    "Safety Inspection": "নিরাপত্তা পরিদর্শন",
    "Fall Protection": "পতন সুরক্ষা",
    "Working at Heights": "উচ্চতায় কাজ",
    "Household Management": "গৃহস্থালি ব্যবস্থাপনা",
    "Cooking": "রান্না",
    "Childcare": "শিশু সেবা",
    "Basic Arabic": "প্রাথমিক আরবি",
    "Workers Rights": "শ্রমিক অধিকার",
    "Modern Plumbing": "আধুনিক প্লাম্বিং",
    "Drainage Systems": "নিকাশি ব্যবস্থা",
    "Pool Maintenance": "পুল রক্ষণাবেক্ষণ",
    "International Codes": "আন্তর্জাতিক কোড",
    "Water Supply Design": "পানি সরবরাহ নকশা",
}

# Qualifications translations
QUALIFICATION_TRANSLATIONS = {
    "Minimum SSC pass, basic welding knowledge preferred": "ন্যূনতম এসএসসি পাস, প্রাথমিক ওয়েল্ডিং জ্ঞান অগ্রাধিকারযোগ্য",
    "Valid driving license, minimum 2 years driving experience": "বৈধ ড্রাইভিং লাইসেন্স, ন্যূনতম ২ বছরের চালনা অভিজ্ঞতা",
    "HSC pass with Science background, age 21-40": "বিজ্ঞান বিভাগ থেকে এইচএসসি পাস, বয়স ২১-৪০ বছর",
    "Minimum SSC pass, basic cooking experience": "ন্যূনতম এসএসসি পাস, প্রাথমিক রান্না অভিজ্ঞতা",
    "Minimum SSC with vocational training, 1 year experience": "ন্যূনতম এসএসসি সহ কারিগরি প্রশিক্ষণ, ১ বছর অভিজ্ঞতা",
    "HSC pass, good health, empathetic nature": "এইচএসসি পাস, সুস্বাস্থ্য, সহানুভূতিশীল স্বভাব",
    "Minimum SSC with vocational training": "ন্যূনতম এসএসসি সহ কারিগরি প্রশিক্ষণ",
    "Physically fit, minimum age 22": "শারীরিকভাবে সক্ষম, ন্যূনতম বয়স ২২ বছর",
    "Minimum age 22, willing to work abroad": "ন্যূনতম বয়স ২২ বছর, বিদেশে কাজ করতে ইচ্ছুক",
    "Existing plumbing experience or vocational certificate": "বিদ্যমান প্লাম্বিং অভিজ্ঞতা বা কারিগরি সার্টিফিকেট",
}

# Certification details translations
CERT_DETAILS_TRANSLATIONS = {
    "Internationally recognized welding certification valid for 3 years": "আন্তর্জাতিকভাবে স্বীকৃত ওয়েল্ডিং সার্টিফিকেশন, ৩ বছর মেয়াদী",
    "BMET Certified Driving Qualification": "বিএমইটি স্বীকৃত চালনা যোগ্যতা",
    "Government-recognized Nursing Assistant Certificate": "সরকার-স্বীকৃত নার্সিং সহকারী সার্টিফিকেট",
    "HACCP-certified Culinary Diploma": "এইচএসিসিপি-স্বীকৃত রন্ধনশিল্প ডিপ্লোমা",
    "Trade Certificate in Electrical Work": "বৈদ্যুতিক কাজে ট্রেড সার্টিফিকেট",
    "Caregiver Certificate + First Aid Certificate": "পরিচর্যাকারী সার্টিফিকেট + প্রাথমিক চিকিৎসা সার্টিফিকেট",
    "HVAC Technician Certificate + Refrigerant Handling License": "এইচভিএসি টেকনিশিয়ান সার্টিফিকেট + রেফ্রিজারেন্ট পরিচালনা লাইসেন্স",
    "Scaffolding Safety Certificate + OSHA Card": "স্ক্যাফোল্ডিং নিরাপত্তা সার্টিফিকেট + ওএসএইচএ কার্ড",
    "BMET Domestic Worker Clearance Certificate": "বিএমইটি গৃহকর্মী ক্লিয়ারেন্স সার্টিফিকেট",
    "Plumbing Skills Certificate": "প্লাম্বিং দক্ষতা সার্টিফিকেট",
}

# Schedule translations
SCHEDULE_TRANSLATIONS = {
    "Mon-Fri, 9:00 AM - 5:00 PM": "শনি-শুক্র, সকাল ৯:০০ - বিকাল ৫:০০",
    "Sat-Thu, 8:00 AM - 4:00 PM": "শনি-বৃহস্পতি, সকাল ৮:০০ - বিকাল ৪:০০",
    "Sat-Thu, 9:00 AM - 5:00 PM": "শনি-বৃহস্পতি, সকাল ৯:০০ - বিকাল ৫:০০",
    "Mon-Fri, 10:00 AM - 6:00 PM": "শনি-শুক্র, সকাল ১০:০০ - বিকাল ৬:০০",
    "Mon-Sat, 9:00 AM - 4:00 PM": "শনি-রবি, সকাল ৯:০০ - বিকাল ৪:০০",
    "Sat-Thu, 9:00 AM - 3:00 PM + Online modules": "শনি-বৃহস্পতি, সকাল ৯:০০ - বিকাল ৩:০০ + অনলাইন মডিউল",
    "Sat-Thu, 8:00 AM - 2:00 PM": "শনি-বৃহস্পতি, সকাল ৮:০০ - দুপুর ২:০০",
    "Sat-Thu, 9:00 AM - 1:00 PM": "শনি-বৃহস্পতি, সকাল ৯:০০ - দুপুর ১:০০",
    "Self-paced + Weekly live sessions (Sat 10AM-12PM)": "স্ব-গতি + সাপ্তাহিক লাইভ সেশন (শনি সকাল ১০টা-১২টা)",
}

# Trainer info translations
TRAINER_TRANSLATIONS = {
    "Engr. Mohammad Ali - 15 years welding experience, AWS Certified": "ইঞ্জিনিয়ার মোহাম্মদ আলী - ১৫ বছরের ওয়েল্ডিং অভিজ্ঞতা, এডব্লিউএস সার্টিফায়েড",
    "Md. Jahangir Alam - Former Saudi Arabia transport supervisor": "মোঃ জাহাঙ্গীর আলম - সাবেক সৌদি আরব ট্রান্সপোর্ট সুপারভাইজার",
    "Dr. Salma Begum - Senior Nurse Educator, BSc Nursing": "ডাঃ সালমা বেগম - সিনিয়র নার্স এডুকেটর, বিএসসি নার্সিং",
    "Chef Rashid Ahmed - 12 years experience in 5-star hotels": "শেফ রশিদ আহমেদ - ৫-তারকা হোটেলে ১২ বছরের অভিজ্ঞতা",
    "Engr. Shahidul Islam - Licensed Electrical Engineer": "ইঞ্জিনিয়ার শহিদুল ইসলাম - লাইসেন্সপ্রাপ্ত বৈদ্যুতিক প্রকৌশলী",
    "Nurjahan Akter - Certified Geriatric Care Specialist": "নূরজাহান আক্তার - সার্টিফায়েড জেরিয়াট্রিক কেয়ার স্পেশালিস্ট",
    "Engr. Kamal Hossain - HVAC Specialist, 10 years Gulf experience": "ইঞ্জিনিয়ার কামাল হোসেন - এইচভিএসি স্পেশালিস্ট, ১০ বছর উপসাগরীয় অভিজ্ঞতা",
    "Md. Faruk - Certified Safety Officer, 8 years Kuwait experience": "মোঃ ফারুক - সার্টিফায়েড সেফটি অফিসার, ৮ বছর কুয়েত অভিজ্ঞতা",
    "Social Worker Team - BMET certified trainers": "সমাজকর্মী দল - বিএমইটি সার্টিফায়েড প্রশিক্ষক",
    "Engr. Rafiqul Islam - Plumbing Consultant": "ইঞ্জিনিয়ার রফিকুল ইসলাম - প্লাম্বিং কনসালট্যান্ট",
}

# Module title and description translations
MODULE_TRANSLATIONS = {
    # Course 1
    "Introduction to Welding Safety": "ওয়েল্ডিং নিরাপত্তা পরিচিতি",
    "Safety protocols, PPE usage, and workshop safety standards": "নিরাপত্তা প্রটোকল, পিপিই ব্যবহার এবং ওয়ার্কশপ নিরাপত্তা মান",
    "TIG Welding Fundamentals": "টিআইজি ওয়েল্ডিং মৌলিক বিষয়",
    "Tungsten Inert Gas welding theory and practice": "টাংস্টেন ইনার্ট গ্যাস ওয়েল্ডিং তত্ত্ব ও অনুশীলন",
    "MIG & Arc Welding": "এমআইজি ও আর্ক ওয়েল্ডিং",
    "Metal Inert Gas and Arc welding techniques for pipeline work": "পাইপলাইন কাজের জন্য মেটাল ইনার্ট গ্যাস এবং আর্ক ওয়েল্ডিং কৌশল",
    # Course 2
    "Traffic Laws & Road Signs": "ট্রাফিক আইন ও রাস্তার সংকেত",
    "Middle Eastern traffic regulations and international road signs": "মধ্যপ্রাচ্যের ট্রাফিক প্রবিধান এবং আন্তর্জাতিক রাস্তার সংকেত",
    "Defensive Driving Techniques": "প্রতিরক্ষামূলক চালনা কৌশল",
    "Safe driving practices for highway and urban conditions": "মহাসড়ক ও নগর পরিবেশের জন্য নিরাপদ চালনা অনুশীলন",
    "GPS Navigation & Vehicle Maintenance": "জিপিএস নেভিগেশন ও যানবাহন রক্ষণাবেক্ষণ",
    "Using GPS systems and basic vehicle upkeep": "জিপিএস সিস্টেম ব্যবহার এবং মৌলিক যানবাহন রক্ষণাবেক্ষণ",
    # Course 3
    "Patient Care Fundamentals": "রোগী সেবার মৌলিক বিষয়",
    "Basic patient care, vital signs, and hygiene protocols": "মৌলিক রোগী সেবা, ভাইটাল সাইন এবং স্বাস্থ্যবিধি প্রটোকল",
    "Medication & IV Therapy": "ওষুধ ও আইভি থেরাপি",
    "Medication administration and intravenous therapy procedures": "ওষুধ প্রয়োগ এবং ইন্ট্রাভেনাস থেরাপি প্রক্রিয়া",
    "Emergency Response & Infection Control": "জরুরি প্রতিক্রিয়া ও সংক্রমণ নিয়ন্ত্রণ",
    "Emergency procedures and infection prevention": "জরুরি প্রক্রিয়া এবং সংক্রমণ প্রতিরোধ",
    # Course 4
    "Food Safety & HACCP": "খাদ্য নিরাপত্তা ও এইচএসিসিপি",
    "Food safety standards and HACCP certification basics": "খাদ্য নিরাপত্তা মান এবং এইচএসিসিপি সার্টিফিকেশন মৌলিক বিষয়",
    "International Cuisine Techniques": "আন্তর্জাতিক খাবার কৌশল",
    "South Asian and Middle Eastern cooking methods": "দক্ষিণ এশীয় এবং মধ্যপ্রাচ্যের রান্না পদ্ধতি",
    "Kitchen Management & Menu Planning": "রান্নাঘর ব্যবস্থাপনা ও মেনু পরিকল্পনা",
    "Kitchen operations, menu design, and presentation": "রান্নাঘর পরিচালনা, মেনু ডিজাইন এবং উপস্থাপন",
    # Course 5
    "Electrical Safety & Standards": "বৈদ্যুতিক নিরাপত্তা ও মান",
    "IEC safety standards and electrical codes": "আইইসি নিরাপত্তা মান এবং বৈদ্যুতিক কোড",
    "Wiring & Panel Board Installation": "ওয়্যারিং ও প্যানেল বোর্ড স্থাপন",
    "Residential and industrial wiring techniques": "আবাসিক ও শিল্প ওয়্যারিং কৌশল",
    "Motor Control & Troubleshooting": "মোটর নিয়ন্ত্রণ ও ত্রুটি নিরসন",
    "Motor control circuits and fault diagnosis": "মোটর নিয়ন্ত্রণ সার্কিট এবং ত্রুটি নির্ণয়",
    # Course 6
    "Personal Care & Assistance": "ব্যক্তিগত সেবা ও সহায়তা",
    "Daily living assistance and personal care techniques": "দৈনন্দিন জীবন সহায়তা এবং ব্যক্তিগত সেবা কৌশল",
    "Medication & Health Monitoring": "ওষুধ ও স্বাস্থ্য পর্যবেক্ষণ",
    "Medication management and health observation": "ওষুধ ব্যবস্থাপনা এবং স্বাস্থ্য পর্যবেক্ষণ",
    "First Aid & Communication": "প্রাথমিক চিকিৎসা ও যোগাযোগ",
    "Emergency first aid and effective communication": "জরুরি প্রাথমিক চিকিৎসা এবং কার্যকর যোগাযোগ",
    # Course 7
    "AC System Fundamentals": "এসি সিস্টেমের মৌলিক বিষয়",
    "Refrigeration cycle and AC system basics": "রেফ্রিজারেশন চক্র এবং এসি সিস্টেমের মৌলিক বিষয়",
    "Installation & Maintenance": "স্থাপন ও রক্ষণাবেক্ষণ",
    "Split AC and central AC installation procedures": "স্প্লিট এসি এবং সেন্ট্রাল এসি স্থাপন প্রক্রিয়া",
    "Diagnostics & Refrigerant Handling": "ডায়াগনস্টিকস ও রেফ্রিজারেন্ট পরিচালনা",
    "Fault diagnosis and safe refrigerant procedures": "ত্রুটি নির্ণয় এবং নিরাপদ রেফ্রিজারেন্ট প্রক্রিয়া",
    # Course 8
    "Scaffold Safety Fundamentals": "স্ক্যাফোল্ড নিরাপত্তা মৌলিক বিষয়",
    "OSHA safety standards and fall protection": "ওএসএইচএ নিরাপত্তা মান এবং পতন সুরক্ষা",
    "Scaffold Erection & Dismantling": "স্ক্যাফোল্ড স্থাপন ও ভাঙন",
    "Proper scaffold construction and safe dismantling": "সঠিক স্ক্যাফোল্ড নির্মাণ এবং নিরাপদ ভাঙন",
    "Inspection & Working at Heights": "পরিদর্শন ও উচ্চতায় কাজ",
    "Scaffold inspection and working at height protocols": "স্ক্যাফোল্ড পরিদর্শন এবং উচ্চতায় কাজের প্রটোকল",
    # Course 9
    "Household Management & Cooking": "গৃহস্থালি ব্যবস্থাপনা ও রান্না",
    "Home management skills and Middle Eastern cooking": "গৃহ ব্যবস্থাপনা দক্ষতা এবং মধ্যপ্রাচ্যের রান্না",
    "Childcare & Elderly Care": "শিশু সেবা ও বৃদ্ধ সেবা",
    "Care techniques for children and elderly": "শিশু এবং বৃদ্ধদের জন্য সেবা কৌশল",
    "Arabic Language & Workers Rights": "আরবি ভাষা ও শ্রমিক অধিকার",
    "Basic Arabic communication and legal rights": "প্রাথমিক আরবি যোগাযোগ এবং আইনি অধিকার",
    # Course 10
    "Modern Plumbing Techniques": "আধুনিক প্লাম্বিং কৌশল",
    "Advanced plumbing methods and tools": "উন্নত প্লাম্বিং পদ্ধতি এবং সরঞ্জাম",
    "Drainage & Water Supply Design": "নিকাশি ও পানি সরবরাহ নকশা",
    "System design for drainage and water supply": "নিকাশি এবং পানি সরবরাহের জন্য সিস্টেম নকশা",
    "Pool Maintenance & International Codes": "পুল রক্ষণাবেক্ষণ ও আন্তর্জাতিক কোড",
    "Swimming pool systems and international plumbing codes": "সুইমিং পুল সিস্টেম এবং আন্তর্জাতিক প্লাম্বিং কোড",
}

# Lesson title translations
LESSON_TRANSLATIONS = {
    # Course 1 lessons
    "Workshop Safety Overview": "ওয়ার্কশপ নিরাপত্তা পরিচিতি",
    "PPE Selection & Usage": "পিপিই নির্বাচন ও ব্যবহার",
    "Safety Protocols Assessment": "নিরাপত্তা প্রটোকল মূল্যায়ন",
    "TIG Welding Theory": "টিআইজি ওয়েল্ডিং তত্ত্ব",
    "TIG Welding Safety & Setup": "টিআইজি ওয়েল্ডিং নিরাপত্তা ও সেটআপ",
    "TIG Practice: Stainless Steel": "টিআইজি অনুশীলন: স্টেইনলেস স্টিল",
    "MIG Welding Overview": "এমআইজি ওয়েল্ডিং পরিচিতি",
    "Arc Welding Techniques": "আর্ক ওয়েল্ডিং কৌশল",
    "Blueprint Reading for Welders": "ওয়েল্ডারদের জন্য ব্লুপ্রিন্ট পাঠ",
    # Course 2 lessons
    "Saudi Traffic Law Overview": "সৌদি ট্রাফিক আইন পরিচিতি",
    "International Road Signs": "আন্তর্জাতিক রাস্তার সংকেত",
    "Traffic Law Quiz": "ট্রাফিক আইন কুইজ",
    "Defensive Driving Principles": "প্রতিরক্ষামূলক চালনা নীতিমালা",
    "Hazard Perception Training": "ঝুঁকি উপলব্ধি প্রশিক্ষণ",
    "GPS Navigation Systems": "জিপিএস নেভিগেশন সিস্টেম",
    "Basic Vehicle Maintenance": "মৌলিক যানবাহন রক্ষণাবেক্ষণ",
    "Route Planning Exercise": "রুট পরিকল্পনা অনুশীলন",
    # Course 3 lessons
    "Patient Assessment Basics": "রোগী মূল্যায়ন মৌলিক বিষয়",
    "Vital Signs Measurement": "ভাইটাল সাইন পরিমাপ",
    "Patient Hygiene Protocol": "রোগী স্বাস্থ্যবিধি প্রটোকল",
    "Medication Administration Safety": "ওষুধ প্রয়োগ নিরাপত্তা",
    "IV Therapy Setup & Monitoring": "আইভি থেরাপি সেটআপ ও পর্যবেক্ষণ",
    "Medication Calculation Exercise": "ওষুধ গণনা অনুশীলন",
    "Emergency Response Protocols": "জরুরি প্রতিক্রিয়া প্রটোকল",
    "Infection Control Guidelines": "সংক্রমণ নিয়ন্ত্রণ নির্দেশিকা",
    "CPR & First Aid Practice": "সিপিআর ও প্রাথমিক চিকিৎসা অনুশীলন",
    # Course 4 lessons
    "HACCP Principles Overview": "এইচএসিসিপি নীতিমালা পরিচিতি",
    "Food Safety Regulations": "খাদ্য নিরাপত্তা প্রবিধান",
    "Food Safety Audit Simulation": "খাদ্য নিরাপত্তা অডিট সিমুলেশন",
    "Middle Eastern Cuisine Basics": "মধ্যপ্রাচ্যের খাবার মৌলিক বিষয়",
    "South Asian Cooking Techniques": "দক্ষিণ এশীয় রান্না কৌশল",
    "Recipe Standardization": "রেসিপি মানসম্মতকরণ",
    "Kitchen Operations Management": "রান্নাঘর পরিচালনা ব্যবস্থাপনা",
    "Menu Planning & Costing": "মেনু পরিকল্পনা ও ব্যয় নির্ধারণ",
    # Course 5 lessons
    "IEC Safety Standards": "আইইসি নিরাপত্তা মান",
    "Electrical Code Reference": "বৈদ্যুতিক কোড রেফারেন্স",
    "Wiring Techniques": "ওয়্যারিং কৌশল",
    "Panel Board Setup": "প্যানেল বোর্ড সেটআপ",
    "Wiring Installation Project": "ওয়্যারিং স্থাপনা প্রকল্প",
    "Motor Control Circuits": "মোটর নিয়ন্ত্রণ সার্কিট",
    "Troubleshooting Methods": "ত্রুটি নিরসন পদ্ধতি",
    # Course 6 lessons
    "Personal Care Fundamentals": "ব্যক্তিগত সেবা মৌলিক বিষয়",
    "Mobility Support Techniques": "চলাফেরা সহায়তা কৌশল",
    "Personal Care Practice": "ব্যক্তিগত সেবা অনুশীলন",
    "Medication Management Safety": "ওষুধ ব্যবস্থাপনা নিরাপত্তা",
    "Health Monitoring Checklist": "স্বাস্থ্য পর্যবেক্ষণ চেকলিস্ট",
    "First Aid Essentials": "প্রাথমিক চিকিৎসা অপরিহার্য বিষয়",
    "Communication with Elderly": "বৃদ্ধদের সাথে যোগাযোগ",
    "Emergency Scenario Practice": "জরুরি পরিস্থিতি অনুশীলন",
    # Course 7 lessons
    "Refrigeration Cycle Theory": "রেফ্রিজারেশন চক্র তত্ত্ব",
    "AC Components Overview": "এসি উপাদান পরিচিতি",
    "Split AC Installation": "স্প্লিট এসি স্থাপন",
    "Central AC Systems": "সেন্ট্রাল এসি সিস্টেম",
    "Installation Practice": "স্থাপন অনুশীলন",
    "System Diagnostics": "সিস্টেম ডায়াগনস্টিকস",
    "Refrigerant Safety": "রেফ্রিজারেন্ট নিরাপত্তা",
    # Course 8 lessons
    "OSHA Safety Standards": "ওএসএইচএ নিরাপত্তা মান",
    "Fall Protection Equipment": "পতন সুরক্ষা সরঞ্জাম",
    "Scaffold Erection Steps": "স্ক্যাফোল্ড স্থাপন ধাপ",
    "Safe Dismantling Procedures": "নিরাপদ ভাঙন প্রক্রিয়া",
    "Erection Practice Session": "স্থাপন অনুশীলন সেশন",
    "Inspection Checklist": "পরিদর্শন চেকলিস্ট",
    "Working at Heights Safety": "উচ্চতায় কাজ নিরাপত্তা",
    # Course 9 lessons
    "Household Management Basics": "গৃহস্থালি ব্যবস্থাপনা মৌলিক বিষয়",
    "Middle Eastern Cooking Basics": "মধ্যপ্রাচ্যের রান্না মৌলিক বিষয়",
    "Childcare Essentials": "শিশু সেবার অপরিহার্য বিষয়",
    "Elderly Care Basics": "বৃদ্ধ সেবা মৌলিক বিষয়",
    "Care Scenario Practice": "সেবা পরিস্থিতি অনুশীলন",
    "Basic Arabic Phrases": "প্রাথমিক আরবি বাক্যাংশ",
    "Workers Rights & Safety": "শ্রমিক অধিকার ও নিরাপত্তা",
    # Course 10 lessons
    "Modern Pipe Fitting Methods": "আধুনিক পাইপ ফিটিং পদ্ধতি",
    "Advanced Tool Usage": "উন্নত সরঞ্জাম ব্যবহার",
    "Drainage System Design": "নিকাশি ব্যবস্থা নকশা",
    "Water Supply Systems": "পানি সরবরাহ ব্যবস্থা",
    "Design Calculation Exercise": "নকশা গণনা অনুশীলন",
    "Pool Maintenance Guide": "পুল রক্ষণাবেক্ষণ নির্দেশিকা",
    "International Plumbing Codes": "আন্তর্জাতিক প্লাম্বিং কোড",
}

# Assessment title translations
ASSESSMENT_TITLE_TRANSLATIONS = {
    "Welding Certification Exam": "ওয়েল্ডিং সার্টিফিকেশন পরীক্ষা",
    "Driving Safety Assessment": "চালনা নিরাপত্তা মূল্যায়ন",
    "Nursing Competency Exam": "নার্সিং দক্ষতা পরীক্ষা",
    "Culinary Skills Assessment": "রন্ধনশিল্প দক্ষতা মূল্যায়ন",
    "Electrical Competency Test": "বৈদ্যুতিক দক্ষতা পরীক্ষা",
    "Caregiver Competency Assessment": "পরিচর্যাকারী দক্ষতা মূল্যায়ন",
    "HVAC Certification Exam": "এইচভিএসি সার্টিফিকেশন পরীক্ষা",
    "Scaffolding Safety Exam": "স্ক্যাফোল্ডিং নিরাপত্তা পরীক্ষা",
    "Domestic Worker Readiness Test": "গৃহকর্মী প্রস্তুতি পরীক্ষা",
    "Plumbing Skills Certification": "প্লাম্বিং দক্ষতা সার্টিফিকেশন",
}

# Assessment description translations
ASSESSMENT_DESC_TRANSLATIONS = {
    "Final assessment covering all welding techniques and safety": "সকল ওয়েল্ডিং কৌশল ও নিরাপত্তা সম্পর্কিত চূড়ান্ত মূল্যায়ন",
    "Knowledge test on traffic laws and defensive driving": "ট্রাফিক আইন ও প্রতিরক্ষামূলক চালনার জ্ঞান পরীক্ষা",
    "Comprehensive assessment of nursing knowledge and skills": "নার্সিং জ্ঞান ও দক্ষতার সমন্বিত মূল্যায়ন",
    "Test covering food safety and culinary knowledge": "খাদ্য নিরাপত্তা ও রন্ধনশিল্প জ্ঞান পরীক্ষা",
    "Assessment of electrical knowledge and safety": "বৈদ্যুতিক জ্ঞান ও নিরাপত্তা মূল্যায়ন",
    "Knowledge test on caregiving skills": "পরিচর্যা দক্ষতা সম্পর্কিত জ্ঞান পরীক্ষা",
    "Technical assessment for HVAC technicians": "এইচভিএসি টেকনিশিয়ানদের জন্য কারিগরি মূল্যায়ন",
    "Safety knowledge assessment for scaffolding workers": "স্ক্যাফোল্ডিং শ্রমিকদের জন্য নিরাপত্তা জ্ঞান মূল্যায়ন",
    "Assessment of readiness for domestic work abroad": "বিদেশে গৃহকর্মের জন্য প্রস্তুতি মূল্যায়ন",
    "Assessment of plumbing knowledge and skills": "প্লাম্বিং জ্ঞান ও দক্ষতা মূল্যায়ন",
}

# Assessment question translations (keyed by question text)
QUESTION_TRANSLATIONS = {
    # Welding questions
    "What does TIG stand for in welding?": "ওয়েল্ডিংয়ে TIG এর পূর্ণরূপ কী?",
    "Which PPE is mandatory for arc welding?": "আর্ক ওয়েল্ডিংয়ের জন্য কোন পিপিই বাধ্যতামূলক?",
    "What is the primary shielding gas used in MIG welding?": "এমআইজি ওয়েল্ডিংয়ে প্রাথমিক শিল্ডিং গ্যাস কী?",
    "What does a blue print reading symbol with a triangle indicate?": "ব্লুপ্রিন্ট পাঠে ত্রিভুজ চিহ্ন কী নির্দেশ করে?",
    "What is the correct procedure for extinguishing a welding fire?": "ওয়েল্ডিং আগুন নেভানোর সঠিক প্রক্রিয়া কী?",
    # Driving questions
    "What is the speed limit in urban areas in Saudi Arabia?": "সৌদি আরবে নগর এলাকায় গতিসীমা কত?",
    "What does a red triangle sign indicate?": "লাল ত্রিভুজ সংকেত কী নির্দেশ করে?",
    "When should you use your hazard lights?": "আপনি কখন হ্যাজার্ড লাইট ব্যবহার করবেন?",
    "What is the safe following distance at highway speed?": "মহাসড়কের গতিতে নিরাপদ অনুসরণ দূরত্ব কত?",
    # Nursing questions
    "What is the normal range for adult blood pressure?": "প্রাপ্তবয়স্কদের রক্তচাপের স্বাভাবিক পরিসর কত?",
    "What are the 5 rights of medication administration?": "ওষুধ প্রয়োগের ৫টি অধিকার কী কী?",
    "What is the first step in infection control?": "সংক্রমণ নিয়ন্ত্রণের প্রথম ধাপ কী?",
    "What does IV stand for?": "IV এর পূর্ণরূপ কী?",
    "What is the ABC of emergency response?": "জরুরি প্রতিক্রিয়ার ABC কী?",
    # Culinary questions
    "What does HACCP stand for?": "HACCP এর পূর্ণরূপ কী?",
    "What is the minimum safe internal temperature for cooked poultry?": "রান্না করা পোল্ট্রির ন্যূনতম নিরাপদ অভ্যন্তরীণ তাপমাত্রা কত?",
    "What is the FIFO method in kitchen management?": "রান্নাঘর ব্যবস্থাপনায় FIFO পদ্ধতি কী?",
    "What is a mis en place?": "মিজ অঁ প্লাস কী?",
    # Electrician questions
    "What is the standard voltage for residential wiring in the Gulf?": "উপসাগরীয় অঞ্চলে আবাসিক ওয়্যারিংয়ের মানক ভোল্টেজ কত?",
    "What does a circuit breaker do?": "সার্কিট ব্রেকার কী করে?",
    "What color is the earth/ground wire in standard wiring?": "মানক ওয়্যারিংয়ে আর্থ/গ্রাউন্ড তারের রঙ কী?",
    "What is the purpose of a contactor in motor control?": "মোটর নিয়ন্ত্রণে কন্ট্যাক্টরের উদ্দেশ্য কী?",
    # Caregiver questions
    "What is the most important aspect of elderly care?": "বৃদ্ধ সেবার সবচেয়ে গুরুত্বপূর্ণ দিক কী?",
    "When assisting with medication, you should:": "ওষুধ প্রয়োগে সহায়তা করার সময় আপনার করণীয়:",
    "What is the first thing to do in a fall incident?": "পতন ঘটনায় প্রথম করণীয় কী?",
    "What does RICE stand for in first aid?": "প্রাথমিক চিকিৎসায় RICE এর পূর্ণরূপ কী?",
    # HVAC questions
    "What is the function of a compressor in an AC system?": "এসি সিস্টেমে কম্প্রেসরের কাজ কী?",
    "What refrigerant is most commonly used in modern AC systems?": "আধুনিক এসি সিস্টেমে সর্বাধিক ব্যবহৃত রেফ্রিজারেন্ট কোনটি?",
    "What does HVAC stand for?": "HVAC এর পূর্ণরূপ কী?",
    "What is superheat in AC systems?": "এসি সিস্টেমে সুপারহিট কী?",
    # Scaffolding questions
    "What is the maximum height for a free-standing scaffold?": "স্বয়ংসম্পূর্ণ স্ক্যাফোল্ডের সর্বোচ্চ উচ্চতা কত?",
    "What must be worn when working at heights above 2m?": "২ মিটারের বেশি উচ্চতায় কাজ করার সময় কী পরিধেয়?",
    "How often should scaffolds be inspected?": "স্ক্যাফোল্ড কতবার পরিদর্শন করা উচিত?",
    "What does OSHA stand for?": "OSHA এর পূর্ণরূপ কী?",
    # Domestic worker questions
    "What is the Arabic word for \"hello\"?": "\"হ্যালো\" এর আরবি শব্দ কী?",
    "What should you do if your employer is abusive?": "নিয়োগকর্তা নিপীড়নকারী হলে আপনার করণীয় কী?",
    "What is the safe temperature for storing cooked food?": "রান্না করা খাবার সংরক্ষণের নিরাপদ তাপমাত্রা কত?",
    "When caring for a child, what is most important?": "শিশুর সেবায় সবচেয়ে গুরুত্বপূর্ণ কী?",
    # Plumbing questions
    "What is the standard slope for a drainage pipe?": "নিকাশি পাইপের মানক ঢাল কত?",
    "What type of pipe is used for hot water supply?": "গরম পানি সরবরাহের জন্য কোন ধরনের পাইপ ব্যবহৃত হয়?",
    "What is a P-trap used for?": "পি-ট্র্যাপ কী কাজে ব্যবহৃত হয়?",
    "What is the minimum pipe size for a main water supply line?": "প্রধান পানি সরবরাহ লাইনের ন্যূনতম পাইপ সাইজ কত?",
}

# Assessment option translations (keyed by option text)
OPTION_TRANSLATIONS = {
    # Welding options
    "Tungsten Inert Gas": "টাংস্টেন ইনার্ট গ্যাস",
    "Thermal Induction Gas": "থার্মাল ইন্ডাকশন গ্যাস",
    "Titanum Inert Gas": "টাইটানিয়াম ইনার্ট গ্যাস",
    "Tungsten Intermittent Gas": "টাংস্টেন ইন্টারমিটেন্ট গ্যাস",
    "Safety goggles only": "কেবল সেফটি গগলস",
    "Full face shield and leather gloves": "ফুল ফেস শিল্ড এবং চামড়ার গ্লাভস",
    "Sunglasses": "সানগ্লাস",
    "Canvas apron": "ক্যানভাস অ্যাপ্রন",
    "Oxygen": "অক্সিজেন",
    "Argon or Argon/CO2 mix": "আর্গন বা আর্গন/কার্বন ডাই-অক্সাইড মিশ্রণ",
    "Nitrogen": "নাইট্রোজেন",
    "Helium only": "কেবল হিলিয়াম",
    "Weld joint type": "ওয়েল্ড জয়েন্ট প্রকার",
    "Surface finish": "পৃষ্ঠ সমাপ্তি",
    "Material grade": "উপাদান গ্রেড",
    "Dimension tolerance": "মাত্রা সহনশীলতা",
    "Use water": "পানি ব্যবহার করুন",
    "Use Class D fire extinguisher": "ক্লাস ডি অগ্নিনির্বাপক ব্যবহার করুন",
    "Use sand or dry powder": "বালি বা শুকনো গুঁড়ো ব্যবহার করুন",
    "Blow it out": "ফুঁ দিয়ে নেভান",
    # Driving options
    "40 km/h": "৪০ কিমি/ঘ",
    "60 km/h": "৬০ কিমি/ঘ",
    "80 km/h": "৮০ কিমি/ঘ",
    "100 km/h": "১০০ কিমি/ঘ",
    "Stop": "থামুন",
    "Warning/Hazard": "সতর্কতা/ঝুঁকি",
    "No Entry": "প্রবেশ নিষেধ",
    "Speed Limit": "গতিসীমা",
    "When parking": "পার্কিংয়ের সময়",
    "When driving in rain": "বৃষ্টিতে চালনার সময়",
    "When your vehicle is disabled or in emergency": "যানবাহন অকেজো হলে বা জরুরি অবস্থায়",
    "When changing lanes": "লেন পরিবর্তনের সময়",
    "1 second": "১ সেকেন্ড",
    "2 seconds": "২ সেকেন্ড",
    "3 seconds": "৩ সেকেন্ড",
    "5 seconds": "৫ সেকেন্ড",
    # Nursing options
    "80/40 mmHg": "৮০/৪০ mmHg",
    "120/80 mmHg": "১২০/৮০ mmHg",
    "160/100 mmHg": "১৬০/১০০ mmHg",
    "200/120 mmHg": "২০০/১২০ mmHg",
    "Right patient, drug, dose, route, time": "সঠিক রোগী, ওষুধ, মাত্রা, পথ, সময়",
    "Right doctor, nurse, pharmacy, room, bed": "সঠিক চিকিৎসক, নার্স, ফার্মেসি, কক্ষ, বিছানা",
    "Right syringe, needle, vial, label, bag": "সঠিক সিরিঞ্জ, সুচ, ভায়াল, লেবেল, ব্যাগ",
    "Right hand, arm, leg, eye, ear": "সঠিক হাত, বাহু, পা, চোখ, কান",
    "Wearing gloves": "গ্লাভস পরিধান",
    "Hand hygiene": "হাতের স্বাস্থ্যবিধি",
    "Wearing a mask": "মাস্ক পরিধান",
    "Using disinfectant": "ডিসইনফেক্ট্যান্ট ব্যবহার",
    "Intravenous": "ইন্ট্রাভেনাস",
    "Intravascular": "ইন্ট্রাভাসকুলার",
    "Intravital": "ইন্ট্রাভাইটাল",
    "Intraventricular": "ইন্ট্রাভেন্ট্রিকুলার",
    "Airway, Breathing, Circulation": "শ্বাসনালী, শ্বাস-প্রশ্বাস, রক্তসঞ্চালন",
    "Assess, Bandage, Carry": "মূল্যায়ন, ব্যান্ডেজ, বহন",
    "Alert, Back, Chest": "সতর্ক, পিঠ, বুক",
    "Arm, Body, Cranium": "বাহু, শরীর, করোটি",
    # Culinary options
    "Hazard Analysis Critical Control Points": "হ্যাজার্ড অ্যানালিসিস ক্রিটিক্যাল কন্ট্রোল পয়েন্টস",
    "Health And Culinary Control Plan": "স্বাস্থ্য ও রন্ধনশিল্প নিয়ন্ত্রণ পরিকল্পনা",
    "Hygiene And Cooking Certification Program": "স্বাস্থ্যবিধি ও রান্না সার্টিফিকেশন কর্মসূচি",
    "Hazard Assessment Culinary Control Protocol": "হ্যাজার্ড মূল্যায়ন রন্ধনশিল্প নিয়ন্ত্রণ প্রটোকল",
    "55°C": "৫৫°C",
    "63°C": "৬৩°C",
    "74°C": "৭৪°C",
    "85°C": "৮৫°C",
    "First In First Out": "প্রথম ইন প্রথম আউট",
    "Fresh Ingredients First Option": "তাজা উপকরণ প্রথম বিকল্প",
    "Food Is For Orders": "খাবার অর্ডারের জন্য",
    "Fast Inventory Food Output": "দ্রুত ইনভেন্টরি খাবার আউটপুট",
    "A cooking technique": "একটি রান্নার কৌশল",
    "Everything in its place / preparation": "সবকিছু স্থানে / প্রস্তুতি",
    "A type of knife cut": "ছুরি কাটার একটি প্রকার",
    "A French dish": "একটি ফরাসি খাবার",
    # Electrician options
    "110V": "১১০V",
    "220-240V": "২২০-২৪০V",
    "380V": "৩৮০V",
    "440V": "৪৪০V",
    "Increases voltage": "ভোল্টেজ বৃদ্ধি করে",
    "Converts AC to DC": "AC কে DC তে রূপান্তর করে",
    "Protects from overcurrent": "অতিরিক্ত কারেন্ট থেকে সুরক্ষা দেয়",
    "Stores electricity": "বিদ্যুৎ সংরক্ষণ করে",
    "Red": "লাল",
    "Blue": "নীল",
    "Green/Yellow": "সবুজ/হলুদ",
    "Black": "কালো",
    "Measure current": "কারেন্ট পরিমাপ",
    "Switch motor power remotely": "দূর থেকে মোটর পাওয়ার নিয়ন্ত্রণ",
    "Reduce voltage": "ভোল্টেজ হ্রাস",
    "Convert frequency": "ফ্রিকোয়েন্সি রূপান্তর",
    # Caregiver options
    "Speed": "গতি",
    "Dignity and respect": "মর্যাদা ও সম্মান",
    "Cost efficiency": "ব্যয় দক্ষতা",
    "Physical strength": "শারীরিক শক্তি",
    "Give extra dose if missed": "মিস হলে অতিরিক্ত মাত্রা দিন",
    "Check the 5 rights": "৫টি অধিকার যাচাই করুন",
    "Crush all pills": "সকল বড়ি গুঁড়ো করুন",
    "Skip if patient refuses once": "রোগী একবার অস্বীকার করলে বাদ দিন",
    "Move the person immediately": "ব্যক্তিকে অবিলম্বে সরিয়ে নিন",
    "Check for consciousness and injuries": "চেতনা ও আঘাত যাচাই করুন",
    "Call their family": "তাদের পরিবারকে কল করুন",
    "Leave them on the floor": "তাদের মেঝেতে রেখে দিন",
    "Run, Ice, Compress, Elevate": "দৌড়, বরফ, সংকোচন, উত্তোলন",
    "Rest, Ice, Compression, Elevation": "বিশ্রাম, বরফ, সংকোচন, উত্তোলন",
    "Rest, Inspect, Cover, Examine": "বিশ্রাম, পরিদর্শন, আবৃত, পরীক্ষা",
    "Recover, Ice, Care, Exercise": "পুনরুদ্ধার, বরফ, সেবা, ব্যায়াম",
    # HVAC options
    "Cool the air": "বাতাস ঠান্ডা করুন",
    "Compress refrigerant gas": "রেফ্রিজারেন্ট গ্যাস সংকুচিত করুন",
    "Expand refrigerant": "রেফ্রিজারেন্ট প্রসারিত করুন",
    "Filter the air": "বাতাস ফিল্টার করুন",
    "R-22": "R-22",
    "R-410A": "R-410A",
    "R-12": "R-12",
    "Ammonia": "অ্যামোনিয়া",
    "High Voltage Air Conditioning": "হাই ভোল্টেজ এয়ার কন্ডিশনিং",
    "Heating Ventilation and Air Conditioning": "হিটিং ভেন্টিলেশন এবং এয়ার কন্ডিশনিং",
    "Heavy Vehicle AC": "ভারী যানবাহন এসি",
    "Hybrid Ventilation and Cooling": "হাইব্রিড ভেন্টিলেশন এবং কুলিং",
    "Temperature above boiling point": "স্ফুটনাঙ্কের উপরে তাপমাত্রা",
    "Excessive system pressure": "অতিরিক্ত সিস্টেম চাপ",
    "Over-charged refrigerant": "অতিরিক্ত রেফ্রিজারেন্ট",
    "High ambient temperature": "উচ্চ পরিবেষ্টিত তাপমাত্রা",
    # Scaffolding options
    "2 meters": "২ মিটার",
    "3 meters": "৩ মিটার",
    "4 meters": "৪ মিটার",
    "No limit": "কোনো সীমা নেই",
    "Hard hat only": "কেবল হার্ড হ্যাট",
    "Fall protection harness": "পতন সুরক্ষা হার্নেস",
    "Safety glasses": "সেফটি গ্লাস",
    "Gloves": "গ্লাভস",
    "Monthly": "মাসিক",
    "Weekly": "সাপ্তাহিক",
    "Before each shift": "প্রতিটি শিফটের পূর্বে",
    "Only after storms": "কেবল ঝড়ের পরে",
    "Overseas Safety & Health Association": "ওভারসিজ সেফটি অ্যান্ড হেলথ অ্যাসোসিয়েশন",
    "Occupational Safety and Health Administration": "অকুপেশনাল সেফটি অ্যান্ড হেলথ অ্যাডমিনিস্ট্রেশন",
    "Operational Security & Hazard Assessment": "অপারেশনাল সিকিউরিটি অ্যান্ড হ্যাজার্ড অ্যাসেসমেন্ট",
    "Organizational Safety & Health Authority": "অর্গানাইজেশনাল সেফটি অ্যান্ড হেলথ অথরিটি",
    # Domestic worker options
    "Shukran": "শুকরান",
    "Marhaba": "মারহাবা",
    "Ma as-salama": "মা আস-সালামা",
    "Naam": "নাম",
    "Continue working": "কাজ চালিয়ে যান",
    "Contact your embassy or helpline": "আপনার দূতাবাস বা হেল্পলাইনে যোগাযোগ করুন",
    "Argue with them": "তাদের সাথে তর্ক করুন",
    "Leave without telling anyone": "কাউকে না জানিয়ে চলে যান",
    "Room temperature": "কক্ষ তাপমাত্রা",
    "Below 5°C or above 60°C": "৫°C এর নিচে বা ৬০°C এর উপরে",
    "Below 20°C": "২০°C এর নিচে",
    "Any temperature": "যেকোনো তাপমাত্রা",
    "Discipline": "শৃঙ্খলা",
    "Safety and supervision": "নিরাপত্তা ও তত্ত্বাবধান",
    "Entertainment": "বিনোদন",
    "Academic learning": "একাডেমিক শিক্ষা",
    # Plumbing options
    "1/4 inch per foot": "প্রতি ফুটে ১/৪ ইঞ্চি",
    "1/8 inch per foot": "প্রতি ফুটে ১/৮ ইঞ্চি",
    "1/2 inch per foot": "প্রতি ফুটে ১/২ ইঞ্চি",
    "1 inch per foot": "প্রতি ফুটে ১ ইঞ্চি",
    "PVC": "PVC",
    "CPVC or PPR": "CPVC বা PPR",
    "Galvanized iron only": "কেবল গ্যালভানাইজড আয়রন",
    "Clay pipe": "ক্লে পাইপ",
    "Pressure regulation": "চাপ নিয়ন্ত্রণ",
    "Prevent sewer gas entry": "সিউয়ের গ্যাস প্রবেশ রোধ",
    "Increase water flow": "পানি প্রবাহ বৃদ্ধি",
    "Filter debris": "আবর্জনা ফিল্টার",
    "1/2 inch": "১/২ ইঞ্চি",
    "3/4 inch": "৩/৪ ইঞ্চি",
    "1 inch": "১ ইঞ্চি",
    "2 inches": "২ ইঞ্চি",
}

# ============================================================
# APPLY TRANSLATIONS
# ============================================================

def apply_translations(content, translations, field_name):
    """Apply a dictionary of translations to content."""
    count = 0
    for eng, bn in translations.items():
        if eng in content:
            content = content.replace(eng, bn)
            count += 1
    print(f"  {field_name}: {count} translations applied")
    return content

print("Applying translations to store.ts...")

# Apply each translation map in order (smallest/most specific first to avoid conflicts)
content = apply_translations(content, AGENCY_TRANSLATIONS, "agency names")
content = apply_translations(content, LOCATION_TRANSLATIONS, "locations")
content = apply_translations(content, DURATION_TRANSLATIONS, "durations")
content = apply_translations(content, FEES_TRANSLATIONS, "fees")
content = apply_translations(content, COURSE_TITLES, "course titles")
content = apply_translations(content, CERT_DETAILS_TRANSLATIONS, "certification details")
content = apply_translations(content, SCHEDULE_TRANSLATIONS, "schedules")
content = apply_translations(content, TRAINER_TRANSLATIONS, "trainer info")
content = apply_translations(content, QUALIFICATION_TRANSLATIONS, "qualifications")
content = apply_translations(content, COURSE_DESCRIPTIONS, "course descriptions")
content = apply_translations(content, MODULE_TRANSLATIONS, "module titles/descriptions")
content = apply_translations(content, LESSON_TRANSLATIONS, "lesson titles")
content = apply_translations(content, ASSESSMENT_TITLE_TRANSLATIONS, "assessment titles")
content = apply_translations(content, ASSESSMENT_DESC_TRANSLATIONS, "assessment descriptions")
content = apply_translations(content, QUESTION_TRANSLATIONS, "questions")
content = apply_translations(content, OPTION_TRANSLATIONS, "options")
content = apply_translations(content, SKILL_TRANSLATIONS, "skills")

# Write back
STORE_PATH.write_text(content, encoding='utf-8')

print(f"\nDone! Translations applied to {STORE_PATH}")
print(f"Original size: {len(original)} chars")
print(f"New size: {len(content)} chars")
