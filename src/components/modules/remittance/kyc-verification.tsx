'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Upload, Camera, Loader2, Shield, AlertCircle, FileText, User } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export default function KYCVerification() {
  const { currentUser } = useAppStore();
  const { t } = useI18n();
  const [kycStatus, setKycStatus] = useState<'not_started' | 'in_progress' | 'submitted' | 'approved' | 'rejected'>('not_started');
  const [steps, setSteps] = useState({
    passport: 'idle' as 'idle' | 'uploading' | 'done',
    nid: 'idle' as 'idle' | 'uploading' | 'done',
    selfie: 'idle' | 'idle' | 'uploading' | 'done',
    address: 'idle' as 'idle' | 'uploading' | 'done',
  });

  const simulateUpload = (step: keyof typeof steps) => {
    setSteps(s => ({ ...s, [step]: 'uploading' }));
    setTimeout(() => {
      setSteps(s => ({ ...s, [step]: 'done' }));
    }, 2000);
  };

  const allDone = Object.values(steps).every(s => s === 'done');

  const kycSteps = [
    { key: 'passport' as const, labelKey: 'remittance.kyc_passport', descKey: 'remittance.kyc_passport_desc', icon: FileText, field: 'passportUploaded' },
    { key: 'nid' as const, labelKey: 'remittance.kyc_nid', descKey: 'remittance.kyc_nid_desc', icon: Shield, field: 'nidUploaded' },
    { key: 'selfie' as const, labelKey: 'remittance.kyc_selfie', descKey: 'remittance.kyc_selfie_desc', icon: Camera, field: 'selfieVerified' },
    { key: 'address' as const, labelKey: 'remittance.kyc_address', descKey: 'remittance.kyc_address_desc', icon: User, field: 'addressVerified' },
  ];

  const completedCount = Object.values(steps).filter(s => s === 'done').length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('remittance.kyc_title')}</h2>
          <p className="text-gray-500 mt-1">{t('remittance.kyc_subtitle')}</p>
        </div>
        <Badge className={`text-sm px-3 py-1 ${
          kycStatus === 'approved' ? 'bg-emerald-100 text-emerald-700' :
          kycStatus === 'submitted' ? 'bg-blue-100 text-blue-700' :
          kycStatus === 'rejected' ? 'bg-red-100 text-red-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {kycStatus === 'approved' ? t('status.verified') :
           kycStatus === 'submitted' ? t('status.under_review') :
           kycStatus === 'rejected' ? t('common.rejected') :
           t('status.not_started')}
        </Badge>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">{t('remittance.verification_progress')}</span>
            <span className="text-sm text-gray-500">{t('remittance.of_4_completed', '{count} of 4 completed').replace('{count}', String(completedCount))}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${(completedCount / 4) * 100}%` }} />
          </div>
        </CardContent>
      </Card>

      {/* KYC Steps */}
      {kycSteps.map((step, idx) => (
        <Card key={step.key} className="overflow-hidden">
          <CardContent className="p-0">
            <div className="flex items-start gap-4 p-6">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                steps[step.key] === 'done' ? 'bg-emerald-100' :
                steps[step.key] === 'uploading' ? 'bg-blue-100' :
                'bg-gray-100'
              }`}>
                {steps[step.key] === 'done' ? (
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                ) : steps[step.key] === 'uploading' ? (
                  <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
                ) : (
                  <step.icon className="h-6 w-6 text-gray-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-gray-900">{t('remittance.step_n', 'Step {n}: {label}').replace('{n}', String(idx + 1)).replace('{label}', t(step.labelKey))}</h3>
                  {steps[step.key] === 'done' && (
                    <Badge className="bg-emerald-100 text-emerald-700 text-xs">{t('common.completed')}</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-4">{t(step.descKey)}</p>
                {steps[step.key] === 'idle' && (
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => simulateUpload(step.key)}>
                    <Upload className="h-4 w-4" /> {t('remittance.upload_document')}
                  </Button>
                )}
                {steps[step.key] === 'uploading' && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Loader2 className="h-4 w-4 animate-spin" /> {t('remittance.processing_document')}
                  </div>
                )}
                {steps[step.key] === 'done' && (
                  <div className="flex items-center gap-2 text-sm text-emerald-600">
                    <CheckCircle className="h-4 w-4" /> {t('remittance.document_verified')}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Submit */}
      <div className="flex justify-end gap-3">
        {kycStatus === 'rejected' && (
          <Card className="w-full mb-4 border-red-200 bg-red-50">
            <CardContent className="p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-800">{t('remittance.verification_rejected')}</p>
                <p className="text-sm text-red-600">{t('remittance.verification_rejected_desc')}</p>
              </div>
            </CardContent>
          </Card>
        )}
        <Button
          size="lg"
          className="bg-emerald-600 hover:bg-emerald-700"
          disabled={!allDone || kycStatus === 'submitted' || kycStatus === 'approved'}
          onClick={() => setKycStatus('submitted')}
        >
          {kycStatus === 'submitted' ? t('status.under_review') : kycStatus === 'approved' ? t('status.verified') : t('remittance.submit_verification')}
        </Button>
      </div>
    </div>
  );
}
