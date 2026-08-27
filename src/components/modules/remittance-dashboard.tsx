'use client';

import { useAppStore, ROLE_LABELS } from '@/lib/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
  Send, ArrowDownUp, Clock, CheckCircle2, XCircle, AlertTriangle,
  Plus, Users, TrendingUp, Wallet, RefreshCw, Eye, Banknote,
  Sparkles, Globe, ArrowRightLeft, Info, MapPin, Building2,
  Shield, FileText, Upload, ChevronRight, BarChart3, Activity,
  Search, Flag, Settings, AlertCircle, ArrowUpRight, ArrowDownRight,
  UserCheck, UserX, EyeOff, Zap, Calendar, Hash, LayoutDashboard
} from 'lucide-react';
import type { RemittanceTransaction, RemittanceBeneficiary, RemittanceStatus, RemittanceType, RemittanceDirection, SenderAccount, BankExchangeRate } from '@/lib/types';
import { useState, useMemo } from 'react';

const GOVT_INCENTIVE_RATE = 0.025;

const statusConfig: Record<RemittanceStatus, { color: string; icon: any; label: string }> = {
  pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Clock, label: 'Pending' },
  processing: { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: RefreshCw, label: 'Processing' },
  completed: { color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle2, label: 'Completed' },
  failed: { color: 'bg-red-100 text-red-800 border-red-200', icon: XCircle, label: 'Failed' },
  refunded: { color: 'bg-purple-100 text-purple-800 border-purple-200', icon: ArrowDownUp, label: 'Refunded' },
};

const typeLabels: Record<RemittanceType, string> = {
  salary_transfer: 'Salary Transfer',
  family_support: 'Family Support',
  emergency: 'Emergency',
  savings: 'Savings',
  business: 'Business',
};

const INBOUND_CURRENCIES = ['SAR', 'AED', 'MYR', 'OMR', 'QAR', 'KWD', 'BHD'];
const OUTBOUND_CURRENCIES = ['USD', 'GBP', 'EUR', 'INR', 'SGD', 'AUD', 'CAD', 'JPY'];

// KYC Document type
interface KYCDocument {
  id: string;
  name: string;
  status: 'verified' | 'pending' | 'rejected' | 'not_submitted';
  uploadedAt?: string;
  verifiedAt?: string;
  rejectionReason?: string;
}

// ============ SHARED COMPONENTS ============

function StatCard({ title, value, subtitle, icon: Icon, color }: { title: string; value: string; subtitle: string; icon: any; color: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-400">{subtitle}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TransactionCard({ transaction, onViewDetails }: { transaction: RemittanceTransaction; onViewDetails: (t: RemittanceTransaction) => void }) {
  const config = statusConfig[transaction.status];
  const isInbound = transaction.direction === 'inbound';

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className={`p-2 rounded-lg ${isInbound ? 'bg-emerald-100' : 'bg-blue-100'}`}>
              <ArrowRightLeft className={`h-4 w-4 ${isInbound ? 'text-emerald-600' : 'text-blue-600'}`} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm text-gray-900 truncate">{transaction.recipientName}</p>
                <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${isInbound ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                  {isInbound ? 'INBOUND' : 'OUTBOUND'}
                </Badge>
              </div>
              <p className="text-xs text-gray-500">{transaction.recipientRelation} | {transaction.recipientBank}</p>
              <p className="text-xs text-gray-400 mt-0.5">{transaction.purpose}</p>
              {transaction.selectedBank && <p className="text-xs text-indigo-500 mt-0.5">via {transaction.selectedBank}</p>}
            </div>
          </div>
          <div className="text-right shrink-0">
            <p className="font-bold text-sm text-gray-900">{transaction.amount.toLocaleString()} {transaction.currency}</p>
            <p className="text-xs text-gray-500">{transaction.bdtAmount.toLocaleString()} BDT</p>
            {transaction.govtIncentive > 0 && (
              <p className="text-[10px] text-emerald-600 font-medium">+{transaction.govtIncentive.toLocaleString()} BDT incentive</p>
            )}
            <Badge variant="outline" className={`mt-1 text-[10px] px-1.5 py-0 ${config.color}`}>
              {config.label}
            </Badge>
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-400">Rate: 1 {transaction.currency} = {transaction.exchangeRate} BDT | {transaction.recipientCountry}</span>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => onViewDetails(transaction)}>
            <Eye className="h-3 w-3" /> Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ============ SEND REMITTANCE FORM (existing) ============

function SendRemittanceForm({ onClose }: { onClose: () => void }) {
  const { currentUser, addRemittanceTransaction, remittanceBeneficiaries, addNotification, getSenderAccountsByUser, getBankRatesByCurrency, getBestBankRate } = useAppStore();
  const [direction, setDirection] = useState<RemittanceDirection>('inbound');
  const [selectedSenderAccount, setSelectedSenderAccount] = useState<string>('');
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [currency, setCurrency] = useState<string>('SAR');
  const [selectedBank, setSelectedBank] = useState<string>('');
  const [type, setType] = useState<string>('family_support');
  const [purpose, setPurpose] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [recipientCountry, setRecipientCountry] = useState<string>('Bangladesh');

  const senderAccounts = getSenderAccountsByUser(currentUser?.id || '');
  const filteredSenderAccounts = direction === 'inbound'
    ? senderAccounts.filter(a => a.currency !== 'BDT')
    : senderAccounts.filter(a => a.currency === 'BDT');
  const beneficiaries = remittanceBeneficiaries.filter(b => b.userId === currentUser?.id);
  const selectedBen = beneficiaries.find(b => b.id === selectedBeneficiary);
  const selectedSender = filteredSenderAccounts.find(a => a.id === selectedSenderAccount);

  const bankRates = useMemo(() => getBankRatesByCurrency(currency), [currency, getBankRatesByCurrency]);
  const bestRate = useMemo(() => getBestBankRate(currency), [currency, getBestBankRate]);

  useMemo(() => {
    if (bestRate && !selectedBank) {
      setSelectedBank(bestRate.bankName);
    }
  }, [bestRate]);

  const activeRate = bankRates.find(r => r.bankName === selectedBank)?.rate || bestRate?.rate || 31.45;
  const activeFee = bankRates.find(r => r.bankName === selectedBank)?.fee || bestRate?.fee || 15;
  const amountNum = parseFloat(amount) || 0;

  const bdtAmount = direction === 'inbound'
    ? Math.round(amountNum * activeRate)
    : Math.round(amountNum / activeRate);
  const govtIncentive = direction === 'inbound' ? Math.round(bdtAmount * GOVT_INCENTIVE_RATE) : 0;
  const totalCredited = bdtAmount + govtIncentive;
  const totalDeducted = direction === 'inbound' ? amountNum + activeFee : bdtAmount + activeFee;

  const handleDirectionChange = (dir: RemittanceDirection) => {
    setDirection(dir);
    setSelectedSenderAccount('');
    setCurrency(dir === 'inbound' ? 'SAR' : 'USD');
    setSelectedBank('');
    setRecipientCountry(dir === 'inbound' ? 'Bangladesh' : '');
  };

  const handleSubmit = () => {
    if (!currentUser || !selectedSender || !amountNum) return;
    const targetBen = selectedBen || { name: 'N/A', relation: '', accountNumber: '', bankName: '', branchName: '', phone: '' };

    const transaction: RemittanceTransaction = {
      id: `rem${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderPassport: currentUser.passportNo || '',
      senderCountry: selectedSender.country,
      senderPhone: currentUser.phone || '',
      senderAccountId: selectedSender.id,
      senderAccountLabel: selectedSender.label,
      direction,
      recipientName: targetBen.name,
      recipientRelation: targetBen.relation,
      recipientAccount: targetBen.accountNumber,
      recipientBank: targetBen.bankName,
      recipientBranch: targetBen.branchName,
      recipientPhone: targetBen.phone,
      recipientCountry,
      amount: amountNum,
      currency,
      exchangeRate: activeRate,
      bdtAmount,
      govtIncentive,
      totalCredited,
      selectedBank: selectedBank || bestRate?.bankName || '',
      fee: activeFee,
      totalDeducted: direction === 'inbound' ? amountNum + activeFee : bdtAmount + activeFee,
      type: type as RemittanceType,
      status: 'pending',
      purpose,
      remarks: remarks || undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addRemittanceTransaction(transaction);
    addNotification({
      id: `n-${Date.now()}`,
      userId: currentUser.id,
      title: direction === 'inbound' ? 'Remittance Initiated' : 'International Transfer Initiated',
      message: direction === 'inbound'
        ? `Transfer of ${amountNum} ${currency} to ${targetBen.name} initiated. BDT ${bdtAmount.toLocaleString()} + ${govtIncentive.toLocaleString()} govt incentive will be credited via ${selectedBank || bestRate?.bankName}.`
        : `International transfer of BDT ${bdtAmount.toLocaleString()} to ${recipientCountry} initiated via ${selectedBank || bestRate?.bankName}.`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="space-y-4">
      {/* Direction Toggle */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-lg">
        <button
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all ${direction === 'inbound' ? 'bg-white shadow text-emerald-700' : 'text-gray-500'}`}
          onClick={() => handleDirectionChange('inbound')}
        >
          <ArrowRightLeft className="h-4 w-4" /> Send Money Home
        </button>
        <button
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all ${direction === 'outbound' ? 'bg-white shadow text-blue-700' : 'text-gray-500'}`}
          onClick={() => handleDirectionChange('outbound')}
        >
          <Globe className="h-4 w-4" /> International Transfer
        </button>
      </div>

      {direction === 'outbound' && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-3 flex items-start gap-2 text-xs text-blue-700">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>Send money from your Bangladesh bank account to any country worldwide. No government incentive applies on outbound transfers.</p>
          </CardContent>
        </Card>
      )}

      {/* Sender Account Selection */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5" /> My Account (Source)</Label>
        <Select value={selectedSenderAccount} onValueChange={setSelectedSenderAccount}>
          <SelectTrigger><SelectValue placeholder={direction === 'inbound' ? 'Select your overseas account' : 'Select your Bangladesh account'} /></SelectTrigger>
          <SelectContent>
            {filteredSenderAccounts.map(a => (
              <SelectItem key={a.id} value={a.id}>
                <span className="flex items-center gap-2">{a.label} — {a.bankName} ({a.balance.toLocaleString()} {a.currency})</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filteredSenderAccounts.length === 0 && (
          <p className="text-xs text-gray-400">No {direction === 'inbound' ? 'overseas' : 'Bangladesh'} accounts found. Add one in your profile.</p>
        )}
      </div>

      {selectedSender && (
        <Card className="bg-gray-50">
          <CardContent className="p-3 text-xs text-gray-600">
            <div className="grid grid-cols-2 gap-1">
              <span>Bank:</span><span className="font-medium">{selectedSender.bankName}</span>
              <span>Account:</span><span className="font-mono">{selectedSender.accountNumber}</span>
              <span>Balance:</span><span className="font-semibold text-emerald-700">{selectedSender.balance.toLocaleString()} {selectedSender.currency}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Beneficiary Selection */}
      {direction === 'inbound' && (
        <div className="space-y-2">
          <Label className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Beneficiary Account (Receiver)</Label>
          <Select value={selectedBeneficiary} onValueChange={setSelectedBeneficiary}>
            <SelectTrigger><SelectValue placeholder="Choose a beneficiary in Bangladesh" /></SelectTrigger>
            <SelectContent>
              {beneficiaries.map(b => (
                <SelectItem key={b.id} value={b.id}>
                  {b.name} ({b.relation}) - {b.bankName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedBen && (
            <Card className="bg-gray-50">
              <CardContent className="p-3 text-xs text-gray-600">
                <div className="grid grid-cols-2 gap-1">
                  <span>Account:</span><span className="font-mono">{selectedBen.accountNumber}</span>
                  <span>Branch:</span><span>{selectedBen.branchName}</span>
                  <span>Phone:</span><span>{selectedBen.phone}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Outbound: Recipient Country */}
      {direction === 'outbound' && (
        <div className="space-y-2">
          <Label className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Destination Country</Label>
          <Select value={recipientCountry} onValueChange={setRecipientCountry}>
            <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
            <SelectContent>
              {['United States', 'United Kingdom', 'Europe', 'India', 'Singapore', 'Australia', 'Canada', 'Japan', 'Saudi Arabia', 'UAE', 'Malaysia', 'Other'].map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Amount & Currency */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2"><Label>Amount</Label><Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" /></div>
        <div className="space-y-2"><Label>Currency</Label>
          <Select value={currency} onValueChange={v => { setCurrency(v); setSelectedBank(''); }}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {(direction === 'inbound' ? INBOUND_CURRENCIES : OUTBOUND_CURRENCIES).map(c => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* AI Bank Rate Selection */}
      {bankRates.length > 0 && (
        <div className="space-y-2">
          <Label className="flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-yellow-500" />
            AI-Optimized Bank Selection
            {bestRate && <Badge className="ml-2 bg-yellow-100 text-yellow-700 text-[10px] px-1.5 py-0">Best: {bestRate.bankName}</Badge>}
          </Label>
          <Select value={selectedBank} onValueChange={setSelectedBank}>
            <SelectTrigger><SelectValue placeholder="Select bank for best rate" /></SelectTrigger>
            <SelectContent>
              {bankRates.sort((a, b) => (b.rate - b.fee / 1000) - (a.rate - a.fee / 1000)).map(r => (
                <SelectItem key={r.id} value={r.bankName}>
                  <span className="flex items-center gap-1">
                    {r.bankName} — Rate: {r.rate} | Fee: {r.fee} {currency} | {r.processingTime}
                    {bestRate && r.bankName === bestRate.bankName && <Sparkles className="h-3 w-3 text-yellow-500" />}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Calculation Summary */}
      {amountNum > 0 && (
        <Card className={`border-2 ${direction === 'inbound' ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200'}`}>
          <CardContent className="p-3 space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-gray-600">Exchange Rate:</span><span>1 {currency} = {activeRate} BDT</span></div>
            <div className="flex justify-between"><span className="text-gray-600">{direction === 'inbound' ? 'BDT Amount:' : 'BDT Debited:'}</span><span className="font-semibold">{bdtAmount.toLocaleString()} BDT</span></div>
            {direction === 'inbound' && (
              <div className="flex justify-between items-center">
                <span className="text-gray-600 flex items-center gap-1"><Sparkles className="h-3 w-3 text-yellow-500" /> Govt Incentive (2.5%):</span>
                <span className="font-semibold text-emerald-600">+{govtIncentive.toLocaleString()} BDT</span>
              </div>
            )}
            {direction === 'inbound' && (
              <div className="flex justify-between"><span className="text-gray-600">Total Credited:</span><span className="font-bold text-emerald-700">{totalCredited.toLocaleString()} BDT</span></div>
            )}
            <div className="flex justify-between"><span className="text-gray-600">Transfer Fee:</span><span>{activeFee} {direction === 'inbound' ? currency : 'BDT'}</span></div>
            <Separator />
            <div className="flex justify-between"><span className="font-medium">Total Deducted:</span><span className="font-bold">{totalDeducted.toLocaleString()} {direction === 'inbound' ? currency : 'BDT'}</span></div>
            {selectedBank && <p className="text-xs text-gray-400 mt-1">Processing via {selectedBank}</p>}
          </CardContent>
        </Card>
      )}

      {/* Type & Purpose */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2"><Label>Transfer Type</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {Object.entries(typeLabels).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2"><Label>Purpose</Label><Input value={purpose} onChange={e => setPurpose(e.target.value)} placeholder="e.g. Monthly support" /></div>
      </div>

      <div className="space-y-2"><Label>Remarks (Optional)</Label><Textarea value={remarks} onChange={e => setRemarks(e.target.value)} placeholder="Any additional notes..." rows={2} /></div>

      <div className="flex gap-2 pt-2">
        <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
        <Button className={`flex-1 ${direction === 'inbound' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'}`}
          onClick={handleSubmit} disabled={!selectedSenderAccount || !amountNum || (direction === 'inbound' && !selectedBeneficiary)}>
          <Send className="h-4 w-4 mr-2" /> {direction === 'inbound' ? 'Send Money Home' : 'Send Internationally'}
        </Button>
      </div>
    </div>
  );
}

// ============ BENEFICIARY MANAGER (existing) ============

function BeneficiaryManager() {
  const { currentUser, remittanceBeneficiaries, addRemittanceBeneficiary } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [branchName, setBranchName] = useState('');
  const [phone, setPhone] = useState('');

  const beneficiaries = remittanceBeneficiaries.filter(b => b.userId === currentUser?.id);

  const handleAdd = () => {
    if (!currentUser || !name || !bankName || !accountNumber) return;
    addRemittanceBeneficiary({
      id: `ben${Date.now()}`,
      userId: currentUser.id,
      name, relation, bankName, accountNumber, branchName,
      phone, isDefault: beneficiaries.length === 0,
      createdAt: new Date().toISOString(),
    });
    setName(''); setRelation(''); setBankName(''); setAccountNumber(''); setBranchName(''); setPhone('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Saved Beneficiaries</h3>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </div>

      {showAdd && (
        <Card className="bg-gray-50">
          <CardHeader className="pb-3"><CardTitle className="text-sm">Add New Beneficiary</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Full Name</Label><Input value={name} onChange={e => setName(e.target.value)} placeholder="Recipient name" /></div>
              <div className="space-y-1"><Label className="text-xs">Relation</Label><Input value={relation} onChange={e => setRelation(e.target.value)} placeholder="e.g. Mother, Wife" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Bank Name</Label><Input value={bankName} onChange={e => setBankName(e.target.value)} placeholder="Bank name" /></div>
              <div className="space-y-1"><Label className="text-xs">Account Number</Label><Input value={accountNumber} onChange={e => setAccountNumber(e.target.value)} placeholder="Account number" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label className="text-xs">Branch</Label><Input value={branchName} onChange={e => setBranchName(e.target.value)} placeholder="Branch name" /></div>
              <div className="space-y-1"><Label className="text-xs">Phone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+880..." /></div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={handleAdd}>Save Beneficiary</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        {beneficiaries.map(b => (
          <Card key={b.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{b.name}</p>
                    {b.isDefault && <Badge variant="secondary" className="text-[10px]">Default</Badge>}
                  </div>
                  <p className="text-xs text-gray-500">{b.relation} | {b.bankName} - {b.branchName}</p>
                  <p className="text-xs text-gray-400 font-mono">{b.accountNumber}</p>
                </div>
                <Send className="h-4 w-4 text-gray-300" />
              </div>
            </CardContent>
          </Card>
        ))}
        {beneficiaries.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No beneficiaries added yet</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ NEW: CANDIDATE OVERVIEW TAB ============

function CandidateOverview({ transactions, onTabChange }: { transactions: RemittanceTransaction[]; onTabChange: (tab: string) => void }) {
  const { currentUser, remittanceBeneficiaries } = useAppStore();
  const completed = transactions.filter(t => t.status === 'completed');
  const totalSent = completed.reduce((s, t) => s + t.bdtAmount, 0);
  const totalIncentive = completed.reduce((s, t) => s + t.govtIncentive, 0);
  const pendingCount = transactions.filter(t => t.status === 'pending' || t.status === 'processing').length;
  const benCount = remittanceBeneficiaries.filter(b => b.userId === currentUser?.id).length;
  const recentTx = [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Remitted" value={`${(totalSent / 1000).toFixed(1)}K`} subtitle="BDT completed" icon={Wallet} color="bg-emerald-100 text-emerald-600" />
        <StatCard title="Govt Incentive" value={`${(totalIncentive / 1000).toFixed(1)}K`} subtitle="2.5% earned" icon={Sparkles} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="Pending" value={pendingCount.toString()} subtitle="In progress" icon={Clock} color="bg-blue-100 text-blue-600" />
        <StatCard title="Beneficiaries" value={benCount.toString()} subtitle="Saved contacts" icon={Users} color="bg-purple-100 text-purple-600" />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            <Button className="bg-emerald-600 hover:bg-emerald-700 h-auto py-3 flex-col gap-1" onClick={() => onTabChange('send')}>
              <Send className="h-5 w-5" /><span className="text-xs">Send Money</span>
            </Button>
            <Button variant="outline" className="h-auto py-3 flex-col gap-1 border-emerald-200 text-emerald-700 hover:bg-emerald-50" onClick={() => onTabChange('beneficiaries')}>
              <Plus className="h-5 w-5" /><span className="text-xs">Add Beneficiary</span>
            </Button>
            <Button variant="outline" className="h-auto py-3 flex-col gap-1 border-blue-200 text-blue-700 hover:bg-blue-50" onClick={() => onTabChange('rates')}>
              <BarChart3 className="h-5 w-5" /><span className="text-xs">Check Rates</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => onTabChange('track')}>View All <ChevronRight className="h-3 w-3" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentTx.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Banknote className="h-10 w-10 mx-auto mb-2 opacity-50" />
              <p className="font-medium">No transactions yet</p>
              <p className="text-sm">Start by sending your first remittance</p>
            </div>
          ) : (
            <div className="space-y-2">
              {recentTx.map(t => {
                const cfg = statusConfig[t.status];
                const isIn = t.direction === 'inbound';
                return (
                  <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`p-1.5 rounded ${isIn ? 'bg-emerald-100' : 'bg-blue-100'}`}>
                        {isIn ? <ArrowDownRight className="h-3.5 w-3.5 text-emerald-600" /> : <ArrowUpRight className="h-3.5 w-3.5 text-blue-600" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{t.recipientName}</p>
                        <p className="text-xs text-gray-400">{t.recipientCountry} | {t.purpose || typeLabels[t.type]}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{t.bdtAmount.toLocaleString()} BDT</p>
                      <Badge variant="outline" className={`text-[9px] px-1 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Govt Incentive Info Card */}
      <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-100 rounded-lg"><Sparkles className="h-5 w-5 text-emerald-600" /></div>
            <div>
              <p className="font-semibold text-sm text-emerald-800">Bangladesh Govt 2.5% Incentive</p>
              <p className="text-xs text-emerald-600 mt-1">All inbound remittances to Bangladesh receive an additional 2.5% government incentive credited directly to the beneficiary account. You have earned <span className="font-bold">{totalIncentive.toLocaleString()} BDT</span> so far.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============ NEW: TRACK TRANSFER TAB ============

function TrackTransfer({ transactions, onViewDetails }: { transactions: RemittanceTransaction[]; onViewDetails: (t: RemittanceTransaction) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    let result = [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (statusFilter !== 'all') result = result.filter(t => t.status === statusFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(t => t.recipientName.toLowerCase().includes(q) || t.id.toLowerCase().includes(q));
    }
    return result;
  }, [transactions, statusFilter, searchQuery]);

  const getProgressValue = (status: RemittanceStatus) => {
    switch (status) {
      case 'pending': return 25;
      case 'processing': return 60;
      case 'completed': return 100;
      case 'failed': return 100;
      case 'refunded': return 100;
      default: return 0;
    }
  };

  const getProgressColor = (status: RemittanceStatus) => {
    switch (status) {
      case 'completed': return '[&>div]:bg-emerald-500';
      case 'failed': return '[&>div]:bg-red-500';
      case 'refunded': return '[&>div]:bg-purple-500';
      default: return '[&>div]:bg-blue-500';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input placeholder="Search by recipient name or transaction ID..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Filter status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-gray-400">
            <Search className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No transfers found</p>
            <p className="text-sm">Try adjusting your search or filter</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(t => {
            const cfg = statusConfig[t.status];
            const isIn = t.direction === 'inbound';
            return (
              <Card key={t.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${isIn ? 'bg-emerald-100' : 'bg-blue-100'}`}>
                        {isIn ? <ArrowDownRight className="h-4 w-4 text-emerald-600" /> : <ArrowUpRight className="h-4 w-4 text-blue-600" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{t.recipientName}</p>
                          <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                        </div>
                        <p className="text-xs text-gray-500">{t.recipientCountry} | {typeLabels[t.type]}</p>
                        <p className="text-xs text-gray-400 mt-0.5">ID: {t.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">{t.amount.toLocaleString()} {t.currency}</p>
                      <p className="text-xs text-gray-500">{t.bdtAmount.toLocaleString()} BDT</p>
                      {t.govtIncentive > 0 && <p className="text-[10px] text-emerald-600">+{t.govtIncentive.toLocaleString()} BDT</p>}
                    </div>
                  </div>
                  {/* Progress Timeline */}
                  <div>
                    <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                      <span>Initiated</span><span>Processing</span><span>Completed</span>
                    </div>
                    <Progress value={getProgressValue(t.status)} className={`h-1.5 ${getProgressColor(t.status)}`} />
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Building2 className="h-3 w-3" /> {t.selectedBank || 'N/A'}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(t.createdAt).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Hash className="h-3 w-3" /> 1 {t.currency} = {t.exchangeRate} BDT</span>
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => onViewDetails(t)}>
                      <Eye className="h-3 w-3" /> Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============ NEW: KYC VERIFICATION TAB ============

function KYCVerification() {
  const { currentUser } = useAppStore();
  const [kycLevel, setKycLevel] = useState(2); // 1=Basic, 2=Enhanced, 3=Premium
  const [documents, setDocuments] = useState<KYCDocument[]>([
    { id: 'kyc1', name: 'Passport', status: 'verified', uploadedAt: '2025-01-15', verifiedAt: '2025-01-16' },
    { id: 'kyc2', name: 'National ID (NID)', status: 'verified', uploadedAt: '2025-01-15', verifiedAt: '2025-01-16' },
    { id: 'kyc3', name: 'Passport Photo', status: 'verified', uploadedAt: '2025-01-15', verifiedAt: '2025-01-17' },
    { id: 'kyc4', name: 'Bank Statement', status: 'pending', uploadedAt: '2025-03-10' },
    { id: 'kyc5', name: 'Employment Contract', status: 'not_submitted' },
    { id: 'kyc6', name: 'Salary Slip (Last 3 months)', status: 'not_submitted' },
  ]);

  const handleUpload = (docId: string) => {
    setDocuments(prev => prev.map(d => d.id === docId ? { ...d, status: 'pending' as const, uploadedAt: new Date().toISOString().split('T')[0] } : d));
  };

  const kycLevels = [
    { level: 1, name: 'Basic', limit: '50,000 BDT/month', color: 'bg-yellow-100 text-yellow-700 border-yellow-300', reqDocs: ['Passport', 'National ID (NID)'] },
    { level: 2, name: 'Enhanced', limit: '500,000 BDT/month', color: 'bg-blue-100 text-blue-700 border-blue-300', reqDocs: ['Passport', 'National ID (NID)', 'Passport Photo', 'Bank Statement'] },
    { level: 3, name: 'Premium', limit: 'Unlimited', color: 'bg-emerald-100 text-emerald-700 border-emerald-300', reqDocs: ['Passport', 'National ID (NID)', 'Passport Photo', 'Bank Statement', 'Employment Contract', 'Salary Slip (Last 3 months)'] },
  ];

  const currentLevel = kycLevels.find(l => l.level === kycLevel) || kycLevels[0];
  const docStatusIcon = (status: string) => {
    switch (status) {
      case 'verified': return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-red-500" />;
      default: return <AlertCircle className="h-4 w-4 text-gray-300" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* KYC Status */}
      <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-100 rounded-xl"><Shield className="h-6 w-6 text-emerald-600" /></div>
              <div>
                <p className="font-bold text-emerald-800">KYC Level {kycLevel}: {currentLevel.name}</p>
                <p className="text-sm text-emerald-600">Transfer Limit: {currentLevel.limit}</p>
              </div>
            </div>
            <Badge className={currentLevel.color}>{currentLevel.name} Verified</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Level Progress */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Verification Levels</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {kycLevels.map(l => (
            <div key={l.level} className={`p-3 rounded-lg border-2 ${l.level === kycLevel ? 'border-emerald-300 bg-emerald-50' : l.level < kycLevel ? 'border-gray-200 bg-gray-50' : 'border-gray-200 bg-white'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {l.level <= kycLevel ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Clock className="h-4 w-4 text-gray-300" />}
                  <div>
                    <p className="text-sm font-medium">Level {l.level}: {l.name}</p>
                    <p className="text-xs text-gray-500">Limit: {l.limit}</p>
                  </div>
                </div>
                {l.level === kycLevel && <Badge className="bg-emerald-100 text-emerald-700 text-xs">Current</Badge>}
              </div>
              <p className="text-xs text-gray-400 mt-1 ml-6">Required: {l.reqDocs.join(', ')}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Documents */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Submitted Documents</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {documents.map(doc => (
            <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                {docStatusIcon(doc.status)}
                <div>
                  <p className="text-sm font-medium">{doc.name}</p>
                  <p className="text-xs text-gray-400">
                    {doc.status === 'verified' && `Verified on ${doc.verifiedAt}`}
                    {doc.status === 'pending' && `Uploaded on ${doc.uploadedAt} — Under review`}
                    {doc.status === 'rejected' && `Rejected — ${doc.rejectionReason || 'Please resubmit'}`}
                    {doc.status === 'not_submitted' && 'Not yet submitted'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className={`text-[10px] ${doc.status === 'verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : doc.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' : doc.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
                  {doc.status === 'not_submitted' ? 'Missing' : doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                </Badge>
                {doc.status !== 'verified' && (
                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => handleUpload(doc.id)}>
                    <Upload className="h-3 w-3" /> {doc.status === 'not_submitted' ? 'Upload' : 'Resubmit'}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Requirements */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Upgrade to Premium</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-3">To unlock unlimited transfer limits, please submit the remaining documents:</p>
          <div className="space-y-2">
            {documents.filter(d => d.status !== 'verified').map(d => (
              <div key={d.id} className="flex items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <span>{d.name} — {d.status === 'pending' ? 'Currently under review' : 'Required'}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============ ADMIN: OVERVIEW TAB ============

function AdminOverview({ transactions }: { transactions: RemittanceTransaction[] }) {
  const totalVolume = transactions.filter(t => t.status === 'completed').reduce((s, t) => s + t.bdtAmount, 0);
  const totalIncentive = transactions.filter(t => t.status === 'completed').reduce((s, t) => s + t.govtIncentive, 0);
  const pendingCount = transactions.filter(t => t.status === 'pending').length;
  const processingCount = transactions.filter(t => t.status === 'processing').length;
  const failedCount = transactions.filter(t => t.status === 'failed').length;
  const completedCount = transactions.filter(t => t.status === 'completed').length;
  const uniqueSenders = new Set(transactions.map(t => t.senderId)).size;
  const avgTxSize = completedCount > 0 ? Math.round(totalVolume / completedCount) : 0;
  const successRate = transactions.length > 0 ? Math.round((completedCount / transactions.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Volume" value={`${(totalVolume / 1000000).toFixed(2)}M`} subtitle="BDT completed" icon={Wallet} color="bg-emerald-100 text-emerald-600" />
        <StatCard title="Total Transactions" value={transactions.length.toString()} subtitle={`${completedCount} completed`} icon={ArrowRightLeft} color="bg-blue-100 text-blue-600" />
        <StatCard title="Active Users" value={uniqueSenders.toString()} subtitle="Unique senders" icon={Users} color="bg-purple-100 text-purple-600" />
        <StatCard title="Avg Transaction" value={`${(avgTxSize / 1000).toFixed(1)}K`} subtitle="BDT per transfer" icon={BarChart3} color="bg-amber-100 text-amber-600" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Govt Incentive" value={`${(totalIncentive / 1000).toFixed(1)}K`} subtitle="2.5% distributed" icon={Sparkles} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="Success Rate" value={`${successRate}%`} subtitle="Completion rate" icon={CheckCircle2} color="bg-green-100 text-green-600" />
        <StatCard title="In Pipeline" value={(pendingCount + processingCount).toString()} subtitle="Pending + Processing" icon={Clock} color="bg-orange-100 text-orange-600" />
        <StatCard title="Failed" value={failedCount.toString()} subtitle="Needs attention" icon={XCircle} color="bg-red-100 text-red-600" />
      </div>

      {/* Alerts */}
      {(pendingCount > 0 || failedCount > 0) && (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
              <div className="space-y-1">
                {pendingCount > 0 && <p className="text-sm text-amber-800"><span className="font-semibold">{pendingCount} transactions</span> are pending approval</p>}
                {failedCount > 0 && <p className="text-sm text-amber-800"><span className="font-semibold">{failedCount} transactions</span> have failed and need review</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Volume by Type */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Volume by Transfer Type</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(typeLabels).map(([key, label]) => {
              const typeTx = transactions.filter(t => t.type === key && t.status === 'completed');
              const typeVol = typeTx.reduce((s, t) => s + t.bdtAmount, 0);
              const pct = totalVolume > 0 ? Math.round((typeVol / totalVolume) * 100) : 0;
              return (
                <div key={key}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{label}</span>
                    <span className="text-gray-500">{typeVol.toLocaleString()} BDT ({pct}%)</span>
                  </div>
                  <Progress value={pct} className="h-2 [&>div]:bg-emerald-500" />
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============ ADMIN: COUNTRY ANALYTICS TAB ============

function AdminCountryAnalytics({ transactions }: { transactions: RemittanceTransaction[] }) {
  const countryStats = useMemo(() => {
    const map: Record<string, { volume: number; count: number; inbound: number; outbound: number; incentive: number }> = {};
    transactions.filter(t => t.status === 'completed').forEach(t => {
      const country = t.senderCountry || t.recipientCountry;
      if (!country) return;
      if (!map[country]) map[country] = { volume: 0, count: 0, inbound: 0, outbound: 0, incentive: 0 };
      map[country].volume += t.bdtAmount;
      map[country].count += 1;
      map[country].incentive += t.govtIncentive;
      if (t.direction === 'inbound') map[country].inbound += t.bdtAmount;
      else map[country].outbound += t.bdtAmount;
    });
    return Object.entries(map).sort((a, b) => b[1].volume - a[1].volume);
  }, [transactions]);

  const totalVolume = transactions.filter(t => t.status === 'completed').reduce((s, t) => s + t.bdtAmount, 0);

  const countryFlags: Record<string, string> = {
    'Saudi Arabia': '🇸🇦', 'UAE': '🇦🇪', 'Malaysia': '🇲🇾', 'Qatar': '🇶🇦', 'Oman': '🇴🇲',
    'Kuwait': '🇰🇼', 'Bahrain': '🇧🇭', 'Bangladesh': '🇧🇩', 'United States': '🇺🇸', 'United Kingdom': '🇬🇧',
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Top Remittance Corridors</CardTitle><CardDescription>Country-wise comparison of remittance volumes</CardDescription></CardHeader>
        <CardContent>
          {countryStats.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No data available</p>
          ) : (
            <div className="space-y-3">
              {countryStats.map(([country, stats]) => {
                const pct = totalVolume > 0 ? Math.round((stats.volume / totalVolume) * 100) : 0;
                return (
                  <div key={country} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{countryFlags[country] || '🌍'}</span>
                        <span className="font-medium text-sm">{country}</span>
                      </div>
                      <span className="text-sm font-bold text-emerald-700">{(stats.volume / 1000).toFixed(1)}K BDT</span>
                    </div>
                    <Progress value={pct} className="h-2 mb-2 [&>div]:bg-emerald-500" />
                    <div className="grid grid-cols-4 gap-2 text-xs text-gray-500">
                      <div><span className="text-gray-400">Transactions:</span> <span className="font-medium text-gray-700">{stats.count}</span></div>
                      <div><span className="text-gray-400">Inbound:</span> <span className="font-medium text-emerald-600">{(stats.inbound / 1000).toFixed(1)}K</span></div>
                      <div><span className="text-gray-400">Outbound:</span> <span className="font-medium text-blue-600">{(stats.outbound / 1000).toFixed(1)}K</span></div>
                      <div><span className="text-gray-400">Incentive:</span> <span className="font-medium text-yellow-600">{(stats.incentive / 1000).toFixed(1)}K</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Currency Distribution */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Currency Distribution</CardTitle></CardHeader>
        <CardContent>
          {(() => {
            const currencyMap: Record<string, number> = {};
            transactions.filter(t => t.status === 'completed').forEach(t => {
              currencyMap[t.currency] = (currencyMap[t.currency] || 0) + t.bdtAmount;
            });
            const total = Object.values(currencyMap).reduce((s, v) => s + v, 0);
            const colors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-amber-500', 'bg-red-500', 'bg-cyan-500', 'bg-pink-500'];
            return (
              <div className="space-y-2">
                {Object.entries(currencyMap).sort((a, b) => b[1] - a[1]).map(([curr, vol], i) => {
                  const pct = total > 0 ? Math.round((vol / total) * 100) : 0;
                  return (
                    <div key={curr} className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${colors[i % colors.length]}`} />
                      <span className="text-sm font-medium w-12">{curr}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div className={`h-full rounded-full ${colors[i % colors.length]}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-500 w-20 text-right">{(vol / 1000).toFixed(1)}K BDT</span>
                      <span className="text-xs font-medium w-10 text-right">{pct}%</span>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}

// ============ ADMIN: TRANSACTION ANALYTICS TAB ============

function AdminTransactionAnalytics({ transactions }: { transactions: RemittanceTransaction[] }) {
  const completed = transactions.filter(t => t.status === 'completed');
  const successRate = transactions.length > 0 ? Math.round((completed.length / transactions.length) * 100) : 0;
  const totalFees = transactions.reduce((s, t) => s + t.fee, 0);
  const avgProcessingTime = '1.5 days'; // Simulated

  // Simulated daily volume for last 7 days
  const dailyVolume = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(d => ({ day: d, volume: Math.floor(Math.random() * 500000) + 100000 }));
  }, []);

  const maxVol = Math.max(...dailyVolume.map(d => d.volume));

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Success Rate" value={`${successRate}%`} subtitle="Completion" icon={CheckCircle2} color="bg-green-100 text-green-600" />
        <StatCard title="Fee Revenue" value={`${(totalFees / 1000).toFixed(1)}K`} subtitle="Total fees" icon={Banknote} color="bg-emerald-100 text-emerald-600" />
        <StatCard title="Avg Process Time" value={avgProcessingTime} subtitle="Per transaction" icon={Clock} color="bg-blue-100 text-blue-600" />
        <StatCard title="Total Completed" value={completed.length.toString()} subtitle="Transactions" icon={Activity} color="bg-purple-100 text-purple-600" />
      </div>

      {/* Daily Volume Chart (simulated bar chart) */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Weekly Volume Trend</CardTitle><CardDescription>Daily transaction volume (BDT)</CardDescription></CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 h-48">
            {dailyVolume.map(d => {
              const height = maxVol > 0 ? (d.volume / maxVol) * 100 : 0;
              return (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] text-gray-500">{(d.volume / 1000).toFixed(0)}K</span>
                  <div className="w-full bg-gray-100 rounded-t relative" style={{ height: '100%' }}>
                    <div className="absolute bottom-0 w-full bg-emerald-500 rounded-t transition-all" style={{ height: `${height}%` }} />
                  </div>
                  <span className="text-xs text-gray-500">{d.day}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Transfer Type Distribution */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Transfer Type Distribution</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(typeLabels).map(([key, label]) => {
              const typeTx = transactions.filter(t => t.type === key);
              const count = typeTx.length;
              const pct = transactions.length > 0 ? Math.round((count / transactions.length) * 100) : 0;
              const colors: Record<string, string> = { salary_transfer: 'bg-emerald-500', family_support: 'bg-blue-500', emergency: 'bg-red-500', savings: 'bg-purple-500', business: 'bg-amber-500' };
              return (
                <div key={key} className="flex items-center gap-3">
                  <span className="text-sm w-32 truncate">{label}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div className={`h-full rounded-full ${colors[key] || 'bg-gray-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-500 w-16 text-right">{count} txns</span>
                  <span className="text-xs font-medium w-10 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Peak Hours */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Peak Hours Analysis</CardTitle><CardDescription>Transaction frequency by time of day (simulated)</CardDescription></CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-2">
            {['00-04', '04-08', '08-12', '12-16', '16-20', '20-24'].map(slot => {
              const intensity = slot === '08-12' || slot === '16-20' ? 'bg-emerald-500' : slot === '12-16' ? 'bg-emerald-300' : 'bg-emerald-100';
              const label = slot === '08-12' || slot === '16-20' ? 'High' : slot === '12-16' ? 'Medium' : 'Low';
              return (
                <div key={slot} className="text-center">
                  <div className={`${intensity} rounded-lg p-3 mb-1`}>
                    <p className="text-xs font-bold text-white">{label}</p>
                  </div>
                  <p className="text-[10px] text-gray-500">{slot}h</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============ ADMIN: FLOW MONITORING TAB ============

function AdminFlowMonitoring({ transactions }: { transactions: RemittanceTransaction[] }) {
  const activeTransfers = transactions.filter(t => t.status === 'pending' || t.status === 'processing');
  const bankDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.status === 'completed').forEach(t => {
      if (t.selectedBank) map[t.selectedBank] = (map[t.selectedBank] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [transactions]);

  const anomalyAlerts = useMemo(() => {
    // Simulated anomaly detection
    const alerts: { id: string; type: string; message: string; severity: 'high' | 'medium' | 'low' }[] = [];
    const largeTxs = transactions.filter(t => t.bdtAmount > 200000 && t.status === 'pending');
    if (largeTxs.length > 0) alerts.push({ id: 'a1', type: 'Large Amount', message: `${largeTxs.length} transaction(s) exceeding 200K BDT pending review`, severity: 'high' });
    const failedRecent = transactions.filter(t => t.status === 'failed' && new Date(t.createdAt).getTime() > Date.now() - 86400000);
    if (failedRecent.length > 0) alerts.push({ id: 'a2', type: 'Failed Spike', message: `${failedRecent.length} failed transaction(s) in last 24 hours`, severity: 'medium' });
    return alerts;
  }, [transactions]);

  return (
    <div className="space-y-6">
      {/* Real-time Status */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Active Transfers" value={activeTransfers.length.toString()} subtitle="In pipeline" icon={Activity} color="bg-blue-100 text-blue-600" />
        <StatCard title="Pending Approval" value={transactions.filter(t => t.status === 'pending').length.toString()} subtitle="Awaiting review" icon={Clock} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="Processing" value={transactions.filter(t => t.status === 'processing').length.toString()} subtitle="Bank processing" icon={RefreshCw} color="bg-indigo-100 text-indigo-600" />
        <StatCard title="Banks Active" value={bankDistribution.length.toString()} subtitle="Processing channels" icon={Building2} color="bg-emerald-100 text-emerald-600" />
      </div>

      {/* Anomaly Alerts */}
      {anomalyAlerts.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-red-500" /> Anomaly Detection</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {anomalyAlerts.map(a => (
              <div key={a.id} className="flex items-start gap-2 p-2 bg-white rounded-md">
                <Badge className={a.severity === 'high' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}>{a.severity.toUpperCase()}</Badge>
                <div>
                  <p className="text-sm font-medium">{a.type}</p>
                  <p className="text-xs text-gray-500">{a.message}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Bank Distribution */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Bank-wise Transfer Distribution</CardTitle></CardHeader>
        <CardContent>
          {bankDistribution.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No data available</p>
          ) : (
            <div className="space-y-2">
              {bankDistribution.map(([bank, count]) => {
                const max = bankDistribution[0][1];
                const pct = max > 0 ? Math.round((count / max) * 100) : 0;
                return (
                  <div key={bank} className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 text-gray-400 shrink-0" />
                    <span className="text-sm w-40 truncate">{bank}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-medium w-10 text-right">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Pipeline */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Active Pipeline</CardTitle><CardDescription>Transfers currently being processed</CardDescription></CardHeader>
        <CardContent>
          {activeTransfers.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No active transfers in pipeline</p>
          ) : (
            <div className="space-y-2">
              {activeTransfers.slice(0, 10).map(t => {
                const cfg = statusConfig[t.status];
                return (
                  <div key={t.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <RefreshCw className={`h-4 w-4 ${t.status === 'processing' ? 'text-blue-500 animate-spin' : 'text-yellow-500'}`} />
                      <div>
                        <p className="text-sm font-medium">{t.senderName} → {t.recipientName}</p>
                        <p className="text-xs text-gray-400">{t.selectedBank} | {t.recipientCountry}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">{t.bdtAmount.toLocaleString()} BDT</p>
                      <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ============ ADMIN: USER ACTIVITY TAB ============

function AdminUserActivity({ transactions }: { transactions: RemittanceTransaction[] }) {
  const senderStats = useMemo(() => {
    const map: Record<string, { name: string; count: number; volume: number; lastActive: string }> = {};
    transactions.forEach(t => {
      if (!map[t.senderId]) map[t.senderId] = { name: t.senderName, count: 0, volume: 0, lastActive: t.createdAt };
      map[t.senderId].count += 1;
      map[t.senderId].volume += t.bdtAmount;
      if (new Date(t.createdAt) > new Date(map[t.senderId].lastActive)) map[t.senderId].lastActive = t.createdAt;
    });
    return Object.entries(map).sort((a, b) => b[1].volume - a[1].volume);
  }, [transactions]);

  const segmentData = useMemo(() => {
    const segments = { 'Frequent (10+)': 0, 'Regular (5-9)': 0, 'Occasional (2-4)': 0, 'One-time': 0 };
    senderStats.forEach(([, s]) => {
      if (s.count >= 10) segments['Frequent (10+)']++;
      else if (s.count >= 5) segments['Regular (5-9)']++;
      else if (s.count >= 2) segments['Occasional (2-4)']++;
      else segments['One-time']++;
    });
    return segments;
  }, [senderStats]);

  const total = Object.values(segmentData).reduce((s, v) => s + v, 0);
  const segColors = ['bg-emerald-500', 'bg-blue-500', 'bg-purple-500', 'bg-gray-400'];

  return (
    <div className="space-y-6">
      {/* Top Senders */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Most Active Senders</CardTitle><CardDescription>Ranked by total remittance volume</CardDescription></CardHeader>
        <CardContent>
          {senderStats.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No sender data available</p>
          ) : (
            <div className="space-y-2">
              {senderStats.slice(0, 10).map(([id, s], i) => (
                <div key={id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{s.name}</p>
                      <p className="text-xs text-gray-400">{s.count} transactions | Last: {new Date(s.lastActive).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">{(s.volume / 1000).toFixed(1)}K BDT</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* User Segments */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">User Segment Distribution</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(segmentData).map(([label, count], i) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={label} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${segColors[i]}`} />
                  <span className="text-sm w-40">{label}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div className={`h-full rounded-full ${segColors[i]}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-medium w-10 text-right">{count}</span>
                  <span className="text-xs text-gray-500 w-10 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Geographic Distribution */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Sender Geographic Distribution</CardTitle></CardHeader>
        <CardContent>
          {(() => {
            const geoMap: Record<string, number> = {};
            transactions.forEach(t => {
              const country = t.senderCountry || 'Unknown';
              geoMap[country] = (geoMap[country] || 0) + 1;
            });
            const sorted = Object.entries(geoMap).sort((a, b) => b[1] - a[1]);
            const geoTotal = Object.values(geoMap).reduce((s, v) => s + v, 0);
            const flags: Record<string, string> = { 'Saudi Arabia': '🇸🇦', 'UAE': '🇦🇪', 'Malaysia': '🇲🇾', 'Qatar': '🇶🇦', 'Oman': '🇴🇲', 'Kuwait': '🇰🇼' };
            return (
              <div className="space-y-2">
                {sorted.map(([country, count]) => {
                  const pct = geoTotal > 0 ? Math.round((count / geoTotal) * 100) : 0;
                  return (
                    <div key={country} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <span>{flags[country] || '🌍'}</span>
                        <span className="text-sm">{country}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">{count} senders</span>
                        <Badge variant="outline" className="text-[10px]">{pct}%</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}

// ============ ADMIN: MANAGEMENT TAB ============

function AdminManagement({ transactions }: { transactions: RemittanceTransaction[] }) {
  const flaggedTxs = useMemo(() => transactions.filter(t => t.bdtAmount > 100000 || t.status === 'failed'), [transactions]);
  const [selectedFlagged, setSelectedFlagged] = useState<string | null>(null);
  const { getBankRatesByCurrency, bankExchangeRates } = useAppStore();

  return (
    <div className="space-y-6">
      {/* Flagged Transactions */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2"><Flag className="h-5 w-5 text-red-500" /> Flagged Transactions</CardTitle>
            <Badge className="bg-red-100 text-red-700">{flaggedTxs.length}</Badge>
          </div>
          <CardDescription>Transactions requiring admin review</CardDescription>
        </CardHeader>
        <CardContent>
          {flaggedTxs.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No flagged transactions</p>
          ) : (
            <div className="space-y-2">
              {flaggedTxs.slice(0, 10).map(t => (
                <div key={t.id} className={`p-3 rounded-lg border ${selectedFlagged === t.id ? 'border-blue-300 bg-blue-50' : 'border-gray-200 bg-gray-50'}`} onClick={() => setSelectedFlagged(selectedFlagged === t.id ? null : t.id)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-500" />
                      <div>
                        <p className="text-sm font-medium">{t.senderName} → {t.recipientName}</p>
                        <p className="text-xs text-gray-400">{t.selectedBank} | {t.recipientCountry}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{t.bdtAmount.toLocaleString()} BDT</p>
                      <Badge variant="outline" className={`text-[9px] px-1 py-0 ${statusConfig[t.status].color}`}>{statusConfig[t.status].label}</Badge>
                    </div>
                  </div>
                  {selectedFlagged === t.id && (
                    <div className="mt-3 pt-3 border-t border-gray-200 flex gap-2">
                      <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-xs"><CheckCircle2 className="h-3 w-3 mr-1" /> Approve</Button>
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 text-xs"><XCircle className="h-3 w-3 mr-1" /> Reject</Button>
                      <Button size="sm" variant="ghost" className="text-xs"><Eye className="h-3 w-3 mr-1" /> View Details</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bank Rate Management */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Building2 className="h-5 w-5" /> Bank Rate Management</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 px-2 font-medium text-gray-500">Bank</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-500">Currency</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-500">Rate</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-500">Fee</th>
                  <th className="text-left py-2 px-2 font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {bankExchangeRates.slice(0, 15).map(r => (
                  <tr key={r.id} className="border-b border-gray-50">
                    <td className="py-2 px-2 font-medium">{r.bankName}</td>
                    <td className="py-2 px-2">{r.currency}</td>
                    <td className="py-2 px-2 text-emerald-600 font-medium">{r.rate}</td>
                    <td className="py-2 px-2">{r.fee} {r.currency}</td>
                    <td className="py-2 px-2"><Badge className="bg-green-100 text-green-700 text-[10px]">Active</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Compliance & Config */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Shield className="h-5 w-5" /> Compliance Alerts</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-md">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-sm">AML checks: All clear</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-md">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-sm">KYC compliance: 98.5%</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded-md">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <span className="text-sm">3 users pending KYC upgrade</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-md">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span className="text-sm">Bangladesh Bank guidelines: Compliant</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Settings className="h-5 w-5" /> System Configuration</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Govt Incentive Rate</span>
              <Badge className="bg-emerald-100 text-emerald-700">2.5%</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm">Max Transfer Limit</span>
              <Badge className="bg-blue-100 text-blue-700">500K BDT</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm">Auto-approve threshold</span>
              <Badge className="bg-purple-100 text-purple-700">50K BDT</Badge>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm">Flag threshold</span>
              <Badge className="bg-amber-100 text-amber-700">100K BDT</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============ MAIN COMPONENT ============

export default function RemittanceDashboard() {
  const { currentUser, getRemittancesBySender, remittanceTransactions, getBankRatesByCurrency, getBestBankRate, bankExchangeRates } = useAppStore();
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [detailTransaction, setDetailTransaction] = useState<RemittanceTransaction | null>(null);
  const [candidateTab, setCandidateTab] = useState('overview');
  const [adminTab, setAdminTab] = useState('admin-overview');

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';
  const isCandidate = currentUser.role === 'candidate';

  const myTransactions = isAdmin
    ? remittanceTransactions
    : getRemittancesBySender(currentUser.id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Send className="h-6 w-6 text-emerald-600" />
            {isAdmin ? 'Remittance Administration' : 'Remittance Center'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {isAdmin ? 'Monitor, analyze, and manage all remittance operations' : 'Send money home securely with AI-optimized exchange rates + 2.5% govt incentive'}
          </p>
        </div>
        {isCandidate && (
          <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <Send className="h-4 w-4 mr-2" /> Send Money
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Send Remittance</DialogTitle>
                <DialogDescription>Transfer funds with AI-optimized bank selection</DialogDescription>
              </DialogHeader>
              <SendRemittanceForm onClose={() => setSendDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* ===== CANDIDATE TABS ===== */}
      {isCandidate && (
        <Tabs value={candidateTab} onValueChange={setCandidateTab} className="space-y-4">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="overview" className="gap-1.5 text-xs"><LayoutDashboard className="h-3.5 w-3.5" /> Overview</TabsTrigger>
            <TabsTrigger value="send" className="gap-1.5 text-xs"><Send className="h-3.5 w-3.5" /> Send Money</TabsTrigger>
            <TabsTrigger value="rates" className="gap-1.5 text-xs"><Sparkles className="h-3.5 w-3.5" /> Exchange Rate</TabsTrigger>
            <TabsTrigger value="beneficiaries" className="gap-1.5 text-xs"><Users className="h-3.5 w-3.5" /> Beneficiary</TabsTrigger>
            <TabsTrigger value="track" className="gap-1.5 text-xs"><Activity className="h-3.5 w-3.5" /> Track Transfer</TabsTrigger>
            <TabsTrigger value="kyc" className="gap-1.5 text-xs"><Shield className="h-3.5 w-3.5" /> KYC</TabsTrigger>
          </TabsList>

          <TabsContent value="overview"><CandidateOverview transactions={myTransactions} onTabChange={setCandidateTab} /></TabsContent>

          <TabsContent value="send">
            <Card>
              <CardHeader><CardTitle>Send Money</CardTitle><CardDescription>Transfer funds with AI-optimized bank selection</CardDescription></CardHeader>
              <CardContent><SendRemittanceForm onClose={() => setCandidateTab('overview')} /></CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rates">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2"><Sparkles className="h-5 w-5 text-yellow-500" /> AI-Optimized Bank Exchange Rates</CardTitle>
                <CardDescription>AI compares all banks and auto-selects the best rate for maximum savings. 2.5% Bangladesh Government incentive applies on inbound remittances.</CardDescription>
              </CardHeader>
              <CardContent>
                {[...INBOUND_CURRENCIES, ...OUTBOUND_CURRENCIES].map(currency => {
                  const rates = getBankRatesByCurrency(currency);
                  if (rates.length === 0) return null;
                  const best = getBestBankRate(currency);
                  return (
                    <div key={currency} className="mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-gray-900">{currency}</h4>
                        {best && <Badge className="bg-yellow-100 text-yellow-700 text-xs"><Sparkles className="h-3 w-3 mr-1" />Best: {best.bankName} @ {best.rate}</Badge>}
                        {INBOUND_CURRENCIES.includes(currency) && <Badge className="bg-emerald-100 text-emerald-700 text-xs">+2.5% govt incentive</Badge>}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {rates.sort((a, b) => (b.rate - b.fee / 1000) - (a.rate - a.fee / 1000)).map(r => {
                          const isBest = best && r.bankName === best.bankName;
                          return (
                            <Card key={r.id} className={`border ${isBest ? 'border-yellow-400 bg-yellow-50' : 'bg-gray-50'}`}>
                              <CardContent className="p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-1.5">
                                    <Building2 className="h-3.5 w-3.5 text-gray-500" />
                                    <span className="font-medium text-sm">{r.bankName}</span>
                                    {isBest && <Sparkles className="h-3.5 w-3.5 text-yellow-500" />}
                                  </div>
                                </div>
                                <p className="text-sm font-semibold text-emerald-600">1 {currency} = {r.rate} BDT</p>
                                <p className="text-xs text-gray-400">Fee: {r.fee} {currency} | {r.processingTime}</p>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="beneficiaries"><BeneficiaryManager /></TabsContent>
          <TabsContent value="track"><TrackTransfer transactions={myTransactions} onViewDetails={setDetailTransaction} /></TabsContent>
          <TabsContent value="kyc"><KYCVerification /></TabsContent>
        </Tabs>
      )}

      {/* ===== ADMIN TABS ===== */}
      {isAdmin && (
        <Tabs value={adminTab} onValueChange={setAdminTab} className="space-y-4">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="admin-overview" className="gap-1.5 text-xs"><LayoutDashboard className="h-3.5 w-3.5" /> Overview</TabsTrigger>
            <TabsTrigger value="country" className="gap-1.5 text-xs"><Globe className="h-3.5 w-3.5" /> Country Analytics</TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5 text-xs"><BarChart3 className="h-3.5 w-3.5" /> Transaction Analytics</TabsTrigger>
            <TabsTrigger value="flow" className="gap-1.5 text-xs"><Activity className="h-3.5 w-3.5" /> Flow Monitoring</TabsTrigger>
            <TabsTrigger value="users" className="gap-1.5 text-xs"><Users className="h-3.5 w-3.5" /> User Activity</TabsTrigger>
            <TabsTrigger value="management" className="gap-1.5 text-xs"><Settings className="h-3.5 w-3.5" /> Management</TabsTrigger>
          </TabsList>

          <TabsContent value="admin-overview"><AdminOverview transactions={myTransactions} /></TabsContent>
          <TabsContent value="country"><AdminCountryAnalytics transactions={myTransactions} /></TabsContent>
          <TabsContent value="analytics"><AdminTransactionAnalytics transactions={myTransactions} /></TabsContent>
          <TabsContent value="flow"><AdminFlowMonitoring transactions={myTransactions} /></TabsContent>
          <TabsContent value="users"><AdminUserActivity transactions={myTransactions} /></TabsContent>
          <TabsContent value="management"><AdminManagement transactions={myTransactions} /></TabsContent>
        </Tabs>
      )}

      {/* Transaction Detail Dialog */}
      <Dialog open={!!detailTransaction} onOpenChange={() => setDetailTransaction(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
            <DialogDescription>{detailTransaction?.transactionRef || 'Reference pending'}</DialogDescription>
          </DialogHeader>
          {detailTransaction && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 mb-2">
                <Badge className={statusConfig[detailTransaction.status].color}>{statusConfig[detailTransaction.status].label}</Badge>
                <Badge variant="outline" className={detailTransaction.direction === 'inbound' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}>
                  {detailTransaction.direction === 'inbound' ? 'INBOUND' : 'OUTBOUND'}
                </Badge>
                <span className="text-xs text-gray-400">{typeLabels[detailTransaction.type]}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg">
                <div><span className="text-gray-500">Amount:</span><p className="font-semibold">{detailTransaction.amount.toLocaleString()} {detailTransaction.currency}</p></div>
                <div><span className="text-gray-500">BDT Equivalent:</span><p className="font-semibold text-emerald-700">{detailTransaction.bdtAmount.toLocaleString()} BDT</p></div>
                <div><span className="text-gray-500">Rate:</span><p>{detailTransaction.exchangeRate}</p></div>
                <div><span className="text-gray-500">Fee:</span><p>{detailTransaction.fee} {detailTransaction.currency}</p></div>
                {detailTransaction.govtIncentive > 0 && (
                  <div className="col-span-2"><span className="text-gray-500 flex items-center gap-1"><Sparkles className="h-3 w-3 text-yellow-500" /> Govt Incentive (2.5%):</span><p className="font-semibold text-emerald-600">+{detailTransaction.govtIncentive.toLocaleString()} BDT</p></div>
                )}
                {detailTransaction.totalCredited > 0 && detailTransaction.direction === 'inbound' && (
                  <div className="col-span-2"><span className="text-gray-500">Total Credited:</span><p className="font-bold text-emerald-700">{detailTransaction.totalCredited.toLocaleString()} BDT</p></div>
                )}
              </div>
              <div className="text-xs bg-indigo-50 p-2 rounded flex items-center gap-1.5">
                <Building2 className="h-3 w-3 text-indigo-500" />
                <span className="text-indigo-700">Processed via: {detailTransaction.selectedBank || 'N/A'}</span>
              </div>
              <Separator />
              <div className="space-y-1.5">
                <p><span className="text-gray-500">From:</span> {detailTransaction.senderAccountLabel}</p>
                <p><span className="text-gray-500">Recipient:</span> {detailTransaction.recipientName} ({detailTransaction.recipientRelation})</p>
                <p><span className="text-gray-500">Bank:</span> {detailTransaction.recipientBank} - {detailTransaction.recipientBranch}</p>
                <p><span className="text-gray-500">Account:</span> <span className="font-mono">{detailTransaction.recipientAccount}</span></p>
                <p><span className="text-gray-500">Country:</span> {detailTransaction.recipientCountry}</p>
                <p><span className="text-gray-500">Purpose:</span> {detailTransaction.purpose}</p>
                {detailTransaction.remarks && <p><span className="text-gray-500">Remarks:</span> {detailTransaction.remarks}</p>}
                {detailTransaction.failureReason && (
                  <div className="mt-2 p-2 bg-red-50 rounded-md text-red-700 text-xs flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />{detailTransaction.failureReason}
                  </div>
                )}
              </div>
              <Separator />
              <div className="text-xs text-gray-400">
                <p>Created: {detailTransaction.createdAt}</p>
                {detailTransaction.completedAt && <p>Completed: {detailTransaction.completedAt}</p>}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
