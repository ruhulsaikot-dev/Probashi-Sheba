'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Upload, Camera, Loader2, Shield, AlertCircle, FileText, User } from 'lucide-react';

export default function KYCVerification() {
  const { currentUser } = useAppStore();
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
    { key: 'passport' as const, label: 'Passport Upload', icon: FileText, desc: 'Upload a clear photo of your passport information page', field: 'passportUploaded' },
    { key: 'nid' as const, label: 'National ID Upload', icon: Shield, desc: 'Upload front and back of your National ID card', field: 'nidUploaded' },
    { key: 'selfie' as const, label: 'Selfie Verification', icon: Camera, desc: 'Take a selfie holding your passport for identity verification', field: 'selfieVerified' },
    { key: 'address' as const, label: 'Address Verification', icon: User, desc: 'Upload a utility bill or bank statement as proof of address', field: 'addressVerified' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">KYC Verification</h2>
          <p className="text-gray-500 mt-1">Complete identity verification to unlock full remittance features</p>
        </div>
        <Badge className={`text-sm px-3 py-1 ${
          kycStatus === 'approved' ? 'bg-emerald-100 text-emerald-700' :
          kycStatus === 'submitted' ? 'bg-blue-100 text-blue-700' :
          kycStatus === 'rejected' ? 'bg-red-100 text-red-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {kycStatus === 'approved' ? 'Verified' :
           kycStatus === 'submitted' ? 'Under Review' :
           kycStatus === 'rejected' ? 'Rejected' :
           'Not Started'}
        </Badge>
      </div>

      {/* Progress Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700">Verification Progress</span>
            <span className="text-sm text-gray-500">{Object.values(steps).filter(s => s === 'done').length} of 4 completed</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${(Object.values(steps).filter(s => s === 'done').length / 4) * 100}%` }} />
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
                  <h3 className="font-semibold text-gray-900">Step {idx + 1}: {step.label}</h3>
                  {steps[step.key] === 'done' && (
                    <Badge className="bg-emerald-100 text-emerald-700 text-xs">Completed</Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-4">{step.desc}</p>
                {steps[step.key] === 'idle' && (
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => simulateUpload(step.key)}>
                    <Upload className="h-4 w-4" /> Upload Document
                  </Button>
                )}
                {steps[step.key] === 'uploading' && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Loader2 className="h-4 w-4 animate-spin" /> Processing document...
                  </div>
                )}
                {steps[step.key] === 'done' && (
                  <div className="flex items-center gap-2 text-sm text-emerald-600">
                    <CheckCircle className="h-4 w-4" /> Document verified successfully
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
                <p className="font-medium text-red-800">Verification Rejected</p>
                <p className="text-sm text-red-600">Your documents could not be verified. Please re-upload clear, legible documents.</p>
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
          {kycStatus === 'submitted' ? 'Under Review' : kycStatus === 'approved' ? 'Verified' : 'Submit for Verification'}
        </Button>
      </div>
    </div>
  );
}
