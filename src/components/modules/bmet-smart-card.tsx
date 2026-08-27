'use client';

import { useI18n, translateText } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  CheckCircle2, Download, Clock, AlertCircle, XCircle, CreditCard,
  QrCode, IdCard, FileText, Printer, Shield, Globe, User
} from 'lucide-react';
import type { BMETRegistration } from '@/lib/types';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; bgColor: string }> = {
  draft: { label: 'Draft', color: 'text-gray-700', icon: FileText, bgColor: 'bg-gray-100' },
  submitted: { label: 'Submitted', color: 'text-blue-700', icon: Clock, bgColor: 'bg-blue-100' },
  payment_pending: { label: 'Payment Pending', color: 'text-yellow-700', icon: CreditCard, bgColor: 'bg-yellow-100' },
  payment_completed: { label: 'Payment Completed', color: 'text-blue-700', icon: CheckCircle2, bgColor: 'bg-blue-100' },
  under_review: { label: 'Under Review', color: 'text-purple-700', icon: Clock, bgColor: 'bg-purple-100' },
  approved: { label: 'Approved', color: 'text-emerald-700', icon: CheckCircle2, bgColor: 'bg-emerald-100' },
  rejected: { label: 'Rejected', color: 'text-red-700', icon: XCircle, bgColor: 'bg-red-100' },
};

export default function BMETSmartCard() {
  const { t } = useI18n();
  const { currentUser, bmetRegistrations, setCurrentView } = useAppStore();

  if (!currentUser) return null;

  const myRegistrations = bmetRegistrations.filter(r => r.userId === currentUser.id);
  const approvedReg = myRegistrations.find(r => r.status === 'approved' && r.smartCardGenerated);

  if (!approvedReg) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <IdCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('bmet.no_card', 'No Smart Card Available')}</h3>
            <p className="text-gray-500 mb-6">{t('bmet.no_card_desc', 'Your BMET Smart Card will be generated after your registration is approved by the administrator.')}</p>
            <Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('candidate-dashboard')}>
              {t('bmet.back_to_dashboard', 'Back to Dashboard')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('bmet.smart_card', 'BMET Smart Card')}</h2>
          <p className="text-sm text-gray-500">{t('bmet.smart_card_desc', 'Your digital BMET registration card with QR verification')}</p>
        </div>
        <Badge className="bg-emerald-100 text-emerald-700 px-3 py-1 text-sm">
          <CheckCircle2 className="h-4 w-4 mr-1" /> {t('bmet.approved', 'Approved')}
        </Badge>
      </div>

      {/* Smart Card */}
      <Card className="border-2 border-emerald-500 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 p-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8" />
              <div>
                <p className="font-bold text-lg">{t('bmet.bmet_abbr', 'BMET')}</p>
                <p className="text-xs text-emerald-200">{t('bmet.bureau_name', 'Bureau of Manpower, Employment & Training')}</p>
              </div>
            </div>
            <Badge className="bg-white/20 text-white border-white/30">{t('bmet.smart_card_label', 'SMART CARD')}</Badge>
          </div>
        </div>
        <CardContent className="p-6">
          <div className="flex gap-6">
            {/* Photo placeholder */}
            <div className="shrink-0">
              <div className="w-24 h-28 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center">
                <User className="h-10 w-10 text-gray-400" />
                <span className="text-[10px] text-gray-400 mt-1">{t('bmet.photo', 'Photo')}</span>
              </div>
            </div>
            {/* Info */}
            <div className="flex-1 space-y-2">
              <div>
                <p className="text-xs text-gray-500">{t('common.name', 'Full Name')}</p>
                <p className="font-bold text-gray-900 text-lg">{approvedReg.fullNameEnglish}</p>
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <div>
                  <p className="text-xs text-gray-500">{t('bmet.registration_id', 'BMET Registration ID')}</p>
                  <p className="text-sm font-semibold text-emerald-700">{approvedReg.registrationId}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('probashi.passport_no', 'Passport Number')}</p>
                  <p className="text-sm font-semibold">{approvedReg.passportNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('bmet.occupation_category', 'Occupation')}</p>
                  <p className="text-sm font-medium">{translateText(approvedReg.occupationCategory, t)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">{t('bmet.preferred_country', 'Preferred Country')}</p>
                  <p className="text-sm font-medium">{translateText(approvedReg.preferredCountry, t)}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div>
                <p className="text-xs text-gray-500">{t('bmet.registration_validity', 'Registration Validity')}</p>
                <p className="text-sm font-medium text-gray-700">{approvedReg.registrationValidity || t('bmet.validity_3_years', '3 Years from Approval')}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">{t('bmet.approved_on', 'Approved On')}</p>
                <p className="text-sm text-gray-600">{approvedReg.reviewedAt ? new Date(approvedReg.reviewedAt).toLocaleDateString() : '-'}</p>
              </div>
            </div>
            {/* QR Code */}
            <div className="text-center">
              <div className="w-24 h-24 bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center">
                <QrCode className="h-16 w-16 text-gray-800" />
              </div>
              <p className="text-[10px] text-gray-400 mt-1">{t('bmet.scan_to_verify', 'Scan to Verify')}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* QR Code Details */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2"><QrCode className="h-4 w-4 text-emerald-600" /> {t('bmet.qr_info', 'QR Code Information')}</h4>
          <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
            <p><span className="text-gray-500">{t('bmet.registration_id', 'Registration ID')}:</span> <span className="font-mono font-medium">{approvedReg.registrationId}</span></p>
            <p><span className="text-gray-500">{t('bmet.candidate_name', 'Candidate Name')}:</span> <span className="font-medium">{approvedReg.fullNameEnglish}</span></p>
            <p><span className="text-gray-500">{t('probashi.passport_no', 'Passport Number')}:</span> <span className="font-mono font-medium">{approvedReg.passportNumber}</span></p>
            <p><span className="text-gray-500">{t('bmet.verification_url', 'Verification URL')}:</span> <span className="font-mono text-emerald-600 text-xs">https://verify.bmet.gov.bd/{approvedReg.registrationId}</span></p>
          </div>
        </CardContent>
      </Card>

      {/* Download Options */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <h4 className="font-semibold mb-3 flex items-center gap-2"><Download className="h-4 w-4 text-emerald-600" /> {t('bmet.download_options', 'Download Options')}</h4>
          <div className="flex gap-3">
            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700">
              <Download className="h-4 w-4 mr-2" /> {t('bmet.download_pdf', 'Download PDF Smart Card')}
            </Button>
            <Button variant="outline" className="flex-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50">
              <Printer className="h-4 w-4 mr-2" /> {t('bmet.print_card', 'Print Smart Card')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ===== Helper: Registration Status Card (used in Candidate Dashboard) =====
export function BMETRegistrationStatus({ registration }: { registration: BMETRegistration }) {
  const { t } = useI18n();
  const config = STATUS_CONFIG[registration.status] || STATUS_CONFIG.draft;

  return (
    <Card className="border-0 shadow-sm border-l-4 border-l-emerald-400">
      <CardContent className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-lg ${config.bgColor} flex items-center justify-center shrink-0`}>
              <config.icon className={`h-6 w-6 ${config.color}`} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{t('bmet.title', 'BMET Registration')}</h4>
              <p className="text-sm text-gray-500">{translateText(registration.occupationCategory, t)} - {translateText(registration.preferredCountry, t)}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                <span>{t('bmet.registration_id', 'ID')}: {registration.registrationId}</span>
                <span>•</span>
                <span>{t('probashi.applied_label', 'Applied')}: {new Date(registration.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <Badge className={`${config.bgColor} ${config.color}`}>{translateText(config.label, t)}</Badge>
        </div>

        {/* Status-specific info */}
        {registration.status === 'under_review' && (
          <div className="mt-3 bg-purple-50 rounded-lg p-3 border border-purple-200">
            <div className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-purple-600 mt-0.5" />
              <p className="text-sm text-purple-700">{t('bmet.under_review_msg', 'Your application is being reviewed by BMET authorities. This typically takes 1-3 business days.')}</p>
            </div>
          </div>
        )}

        {registration.status === 'payment_completed' && (
          <div className="mt-3 bg-blue-50 rounded-lg p-3 border border-blue-200">
            <div className="flex items-start gap-2">
              <CreditCard className="h-4 w-4 text-blue-600 mt-0.5" />
              <p className="text-sm text-blue-700">{t('bmet.payment_completed_msg', 'Payment completed. Your application will be forwarded for review shortly.')}</p>
            </div>
          </div>
        )}

        {registration.status === 'rejected' && (
          <div className="mt-3 bg-red-50 rounded-lg p-3 border border-red-200">
            <div className="flex items-start gap-2">
              <XCircle className="h-4 w-4 text-red-600 mt-0.5" />
              <div>
                <p className="text-sm text-red-700 font-medium">{t('bmet.registration_rejected', 'Registration Rejected')}</p>
                {registration.rejectionReason && <p className="text-sm text-red-600 mt-1">{t('probashi.rejection_reason', 'Reason')}: {registration.rejectionReason}</p>}
              </div>
            </div>
          </div>
        )}

        {registration.status === 'approved' && registration.smartCardGenerated && (
          <div className="mt-3 space-y-3">
            <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-200">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5" />
                <div>
                  <p className="text-sm text-emerald-700 font-medium">{t('bmet.approved_card_generated', 'Registration Approved & Smart Card Generated')}</p>
                  <p className="text-xs text-emerald-600 mt-1">{t('bmet.card_ready_msg', 'Your BMET Smart Card with QR code is ready for download.')}</p>
                </div>
              </div>
            </div>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => {
              const { setCurrentView } = useAppStore.getState();
              setCurrentView('bmet-smart-card');
            }}>
              <IdCard className="h-3 w-3 mr-1" /> {t('bmet.view_card', 'View Smart Card')}
            </Button>
          </div>
        )}

        {/* Payment info */}
        {registration.paymentStatus === 'completed' && (
          <div className="mt-3 text-xs text-gray-400 flex items-center gap-3">
            <span className="flex items-center gap-1"><CreditCard className="h-3 w-3" /> {t('status.paid', 'Paid')} BDT {registration.paymentAmount}</span>
            <span>via {registration.paymentMethod?.toUpperCase()}</span>
            <span>Txn: {registration.paymentTransactionId}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
