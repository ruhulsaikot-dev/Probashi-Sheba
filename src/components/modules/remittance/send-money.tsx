'use client';

import { useState, useMemo } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowRight, ArrowLeft, Send, Shield, Clock, AlertCircle, CheckCircle2,
  CreditCard, Building2, Smartphone, Wallet, ChevronRight, Info, Star,
  Lock, Banknote, TrendingUp, Users
} from 'lucide-react';
import type { RemittanceBeneficiary, PaymentMethod, TransferPurpose, BDReceivingMethod, BeneficiaryType } from '@/lib/types';

const mockBeneficiaries: RemittanceBeneficiary[] = [
  { id: 'b1', userId: 'u1', fullName: 'Amina Begum', country: 'Bangladesh', address: 'House 12, Road 5, Dhanmondi, Dhaka', mobileNumber: '+880171234567', type: 'bank_account', bankName: 'Dutch-Bangla Bank', branch: 'Dhanmondi Branch', accountNumber: '1234567890', swiftCode: 'DBBLBDDH', isFavorite: true, isVerified: true, createdAt: '2025-01-15T10:00:00Z', updatedAt: '2025-01-15T10:00:00Z' },
  { id: 'b2', userId: 'u1', fullName: 'Mohammad Karim', country: 'Bangladesh', mobileNumber: '+880189876543', type: 'mobile_wallet', walletProvider: 'bKash', walletNumber: '+880189876543', isFavorite: true, isVerified: true, createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'b3', userId: 'u1', fullName: 'Salma Akter', country: 'Bangladesh', address: 'Village: Rajapur, Dist: Comilla', mobileNumber: '+880155512345', type: 'cash_pickup', isFavorite: false, isVerified: false, createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
];

const exchangeRates: Record<string, number> = {
  'USD': 121.45, 'SAR': 32.38, 'AED': 33.08, 'MYR': 25.87,
  'QAR': 33.38, 'KWD': 395.20, 'OMR': 315.50, 'BHD': 322.30,
};

const currencies = [
  { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
  { code: 'SAR', name: 'Saudi Riyal', flag: '🇸🇦' },
  { code: 'AED', name: 'UAE Dirham', flag: '🇦🇪' },
  { code: 'MYR', name: 'Malaysian Ringgit', flag: '🇲🇾' },
  { code: 'QAR', name: 'Qatari Riyal', flag: '🇶🇦' },
  { code: 'KWD', name: 'Kuwaiti Dinar', flag: '🇰🇼' },
  { code: 'OMR', name: 'Omani Rial', flag: '🇴🇲' },
  { code: 'BHD', name: 'Bahraini Dinar', flag: '🇧🇭' },
];

const paymentMethods: { id: PaymentMethod; label: string; icon: typeof CreditCard; desc: string }[] = [
  { id: 'visa', label: 'Visa Card', icon: CreditCard, desc: 'Pay with your Visa credit/debit card' },
  { id: 'mastercard', label: 'Mastercard', icon: CreditCard, desc: 'Pay with your Mastercard' },
  { id: 'bank_transfer', label: 'Bank Transfer', icon: Building2, desc: 'Direct bank-to-bank transfer' },
  { id: 'debit_card', label: 'Debit Card', icon: Wallet, desc: 'Pay with your debit card' },
  { id: 'mobile_wallet', label: 'Mobile Wallet', icon: Smartphone, desc: 'Pay via Apple Pay / Google Pay' },
];

const purposes: { id: TransferPurpose; label: string }[] = [
  { id: 'family_maintenance', label: 'Family Maintenance' },
  { id: 'tuition_fee', label: 'Tuition Fee' },
  { id: 'medical_payment', label: 'Medical Payment' },
  { id: 'travel_allowance', label: 'Travel Allowance' },
  { id: 'freelancer_payout', label: 'Freelancer Payout' },
  { id: 'overseas_salary', label: 'Overseas Salary' },
  { id: 'business_payment', label: 'Business Payment' },
  { id: 'import_payment', label: 'Import Payment' },
];

type Step = 'details' | 'beneficiary' | 'payment' | 'review';

export default function SendMoney() {
  const { setCurrentView } = useAppStore();
  const [step, setStep] = useState<Step>('details');
  const [sendCurrency, setSendCurrency] = useState('USD');
  const [sendAmount, setSendAmount] = useState('1000');
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<string>('');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('visa');
  const [selectedPurpose, setSelectedPurpose] = useState<TransferPurpose>('family_maintenance');
  const [selectedReceiving, setSelectedReceiving] = useState<BDReceivingMethod>('bank_transfer');
  const [showConfirm, setShowConfirm] = useState(false);
  const [transferComplete, setTransferComplete] = useState(false);

  const rate = exchangeRates[sendCurrency] || 121.45;
  const amount = parseFloat(sendAmount) || 0;
  const feePercent = amount > 5000 ? 0.003 : 0.005;
  const fee = Math.max(amount * feePercent, 1.50);
  const vat = fee * 0.15;
  const fxMarkup = amount * 0.002;
  const govIncentive = amount * rate * 0.02;
  const receiveAmount = (amount - fee - vat - fxMarkup) * rate;
  const totalDebit = amount;

  const beneficiary = mockBeneficiaries.find(b => b.id === selectedBeneficiary);

  const steps: { id: Step; label: string }[] = [
    { id: 'details', label: 'Transfer Details' },
    { id: 'beneficiary', label: 'Beneficiary' },
    { id: 'payment', label: 'Payment' },
    { id: 'review', label: 'Review & Send' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === step);

  const handleSend = () => {
    setShowConfirm(false);
    setTransferComplete(true);
    setTimeout(() => {
      setCurrentView('remittance-tracking');
    }, 3000);
  };

  if (transferComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md w-full mx-4 border-0 shadow-xl">
          <CardContent className="pt-8 text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Transfer Submitted!</h2>
            <p className="text-gray-600 mb-4">Your transfer of {sendCurrency} {Number(sendAmount).toLocaleString()} has been submitted successfully.</p>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-500 mb-1">Reference Number</p>
              <p className="text-lg font-mono font-bold text-emerald-700">REM-2025-{Math.random().toString(36).substring(2, 8).toUpperCase()}</p>
            </div>
            <p className="text-sm text-gray-500 mb-6">You will be redirected to tracking page...</p>
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setCurrentView('remittance-tracking')}>
              Track Transfer
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white py-6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-4">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10" onClick={() => setCurrentView('remittance-dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-1" /> Back
            </Button>
          </div>
          <h1 className="text-2xl font-bold">Send Money</h1>
          <p className="text-emerald-100">Transfer funds securely to Bangladesh</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Step Progress */}
        <div className="flex items-center mb-8">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1">
              <div className={`flex items-center gap-2 ${i <= currentStepIndex ? 'text-emerald-600' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                  i < currentStepIndex ? 'bg-emerald-600 text-white' :
                  i === currentStepIndex ? 'bg-emerald-100 text-emerald-600 ring-2 ring-emerald-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  {i < currentStepIndex ? <CheckCircle2 className="h-5 w-5" /> : i + 1}
                </div>
                <span className="text-sm font-medium hidden sm:block">{s.label}</span>
              </div>
              {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < currentStepIndex ? 'bg-emerald-600' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Step: Details */}
            {step === 'details' && (
              <Card className="border-0 shadow-md">
                <CardHeader><CardTitle>Transfer Details</CardTitle></CardHeader>
                <CardContent className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Source Currency</Label>
                      <Select value={sendCurrency} onValueChange={setSendCurrency}>
                        <SelectTrigger className="h-11 mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map(c => (
                            <SelectItem key={c.code} value={c.code}>{c.flag} {c.code} - {c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Destination Currency</Label>
                      <div className="h-11 flex items-center px-3 border rounded-md mt-1 bg-gray-50">
                        🇧🇩 BDT - Bangladeshi Taka
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label>You Send</Label>
                    <div className="relative mt-1">
                      <Input type="number" value={sendAmount} onChange={e => setSendAmount(e.target.value)}
                        className="text-2xl font-semibold h-14 pr-16" placeholder="0.00" />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">{sendCurrency}</div>
                    </div>
                  </div>
                  <div>
                    <Label>They Receive</Label>
                    <div className="h-14 flex items-center px-4 border rounded-md bg-emerald-50 mt-1">
                      <span className="text-2xl font-semibold text-emerald-700">৳ {Number(receiveAmount.toFixed(2)).toLocaleString()}</span>
                      <span className="ml-2 text-gray-400">BDT</span>
                    </div>
                  </div>
                  <div>
                    <Label>Transfer Purpose</Label>
                    <Select value={selectedPurpose} onValueChange={(v) => setSelectedPurpose(v as TransferPurpose)}>
                      <SelectTrigger className="h-11 mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {purposes.map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end">
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8" onClick={() => setStep('beneficiary')}>
                      Continue <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step: Beneficiary */}
            {step === 'beneficiary' && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Select Beneficiary</CardTitle>
                    <Button variant="outline" size="sm" className="text-emerald-600" onClick={() => setCurrentView('remittance-beneficiaries')}>
                      + Add New
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {mockBeneficiaries.map(b => (
                    <div key={b.id}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedBeneficiary === b.id ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100 hover:border-gray-200'
                      }`}
                      onClick={() => setSelectedBeneficiary(b.id)}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-semibold">
                            {b.fullName[0]}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold">{b.fullName}</p>
                              {b.isFavorite && <Star className="h-3.5 w-3.5 text-yellow-400 fill-yellow-400" />}
                              {b.isVerified && <Badge className="bg-emerald-100 text-emerald-700 text-[10px] h-5">Verified</Badge>}
                            </div>
                            <p className="text-sm text-gray-500">{b.mobileNumber}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary" className="text-xs">
                            {b.type === 'bank_account' ? '🏦 Bank' : b.type === 'mobile_wallet' ? '📱 Wallet' : '💵 Cash'}
                          </Badge>
                          {b.type === 'bank_account' && <p className="text-xs text-gray-400 mt-1">{b.bankName}</p>}
                          {b.type === 'mobile_wallet' && <p className="text-xs text-gray-400 mt-1">{b.walletProvider}</p>}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('details')}>
                      <ArrowLeft className="mr-1 h-4 w-4" /> Back
                    </Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8"
                      disabled={!selectedBeneficiary} onClick={() => setStep('payment')}>
                      Continue <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step: Payment */}
            {step === 'payment' && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle>Payment Method</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {paymentMethods.map(pm => (
                    <div key={pm.id}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        selectedPayment === pm.id ? 'border-emerald-500 bg-emerald-50' : 'border-gray-100 hover:border-gray-200'
                      }`}
                      onClick={() => setSelectedPayment(pm.id)}>
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          selectedPayment === pm.id ? 'bg-emerald-600' : 'bg-gray-100'
                        }`}>
                          <pm.icon className={`h-5 w-5 ${selectedPayment === pm.id ? 'text-white' : 'text-gray-600'}`} />
                        </div>
                        <div>
                          <p className="font-medium">{pm.label}</p>
                          <p className="text-sm text-gray-500">{pm.desc}</p>
                        </div>
                        {selectedPayment === pm.id && <CheckCircle2 className="h-5 w-5 text-emerald-600 ml-auto" />}
                      </div>
                    </div>
                  ))}

                  <div className="mt-6">
                    <Label>Receiving Method in Bangladesh</Label>
                    <Select value={selectedReceiving} onValueChange={(v) => setSelectedReceiving(v as BDReceivingMethod)}>
                      <SelectTrigger className="h-11 mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bank_transfer">🏦 Bank Transfer</SelectItem>
                        <SelectItem value="bkash">📱 bKash</SelectItem>
                        <SelectItem value="nagad">📱 Nagad</SelectItem>
                        <SelectItem value="rocket">📱 Rocket</SelectItem>
                        <SelectItem value="cash_pickup">💵 Cash Pickup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('beneficiary')}>
                      <ArrowLeft className="mr-1 h-4 w-4" /> Back
                    </Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8" onClick={() => setStep('review')}>
                      Review Transfer <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Step: Review */}
            {step === 'review' && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle>Review & Confirm</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-emerald-50 rounded-xl p-4">
                    <div className="text-center mb-2">
                      <p className="text-sm text-emerald-600">You Send</p>
                      <p className="text-3xl font-bold text-emerald-700">{sendCurrency} {Number(sendAmount).toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-center my-2">
                      <div className="w-10 h-10 rounded-full bg-emerald-200 flex items-center justify-center">
                        <ArrowRight className="h-5 w-5 text-emerald-700" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-emerald-600">They Receive</p>
                      <p className="text-3xl font-bold text-emerald-700">৳ {Number(receiveAmount.toFixed(2)).toLocaleString()}</p>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Beneficiary</span><span className="font-medium">{beneficiary?.fullName}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Receiving Method</span><span className="font-medium">{selectedReceiving.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Payment Method</span><span className="font-medium">{paymentMethods.find(p => p.id === selectedPayment)?.label}</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Purpose</span><span className="font-medium">{purposes.find(p => p.id === selectedPurpose)?.label}</span></div>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex gap-2">
                    <Info className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">Government Incentive</p>
                      <p className="text-xs text-yellow-700">You will receive 2% incentive (৳ {Number(govIncentive.toFixed(2)).toLocaleString()}) in your sender account within 30 days.</p>
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep('payment')}>
                      <ArrowLeft className="mr-1 h-4 w-4" /> Back
                    </Button>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8"
                      onClick={() => setShowConfirm(true)}>
                      <Send className="mr-1 h-4 w-4" /> Confirm & Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Summary Sidebar */}
          <div>
            <Card className="border-0 shadow-md sticky top-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Transfer Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Exchange Rate</span><span className="font-medium">1 {sendCurrency} = {rate} BDT</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Transfer Fee</span><span className="font-medium">{sendCurrency} {fee.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">VAT (15%)</span><span className="font-medium">{sendCurrency} {vat.toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">FX Markup</span><span className="font-medium">{sendCurrency} {fxMarkup.toFixed(2)}</span></div>
                <Separator />
                <div className="flex justify-between"><span className="text-gray-500">Total Debit</span><span className="font-bold text-emerald-700 text-lg">{sendCurrency} {totalDebit.toFixed(2)}</span></div>
                <div className="flex justify-between text-emerald-600"><span>Govt. Incentive</span><span className="font-semibold">+ ৳ {Number(govIncentive.toFixed(2)).toLocaleString()}</span></div>
                <div className="flex justify-between items-center"><span className="text-gray-500">Delivery</span>
                  <Badge className="bg-emerald-100 text-emerald-700"><Clock className="h-3 w-3 mr-1" /> 15-30 min</Badge>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400 pt-2"><Lock className="h-3 w-3" /> 256-bit encrypted transfer</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Confirm Transfer</DialogTitle>
          </DialogHeader>
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="h-8 w-8 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold mb-1">{sendCurrency} {Number(sendAmount).toLocaleString()}</p>
            <p className="text-gray-500">to {beneficiary?.fullName}</p>
            <p className="text-emerald-600 font-semibold mt-2">They receive: ৳ {Number(receiveAmount.toFixed(2)).toLocaleString()}</p>
          </div>
          <DialogFooter className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowConfirm(false)}>Cancel</Button>
            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSend}>
              <Shield className="mr-1 h-4 w-4" /> Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
