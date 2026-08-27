'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft, Plus, Star, Shield, Phone, MapPin, Building2, Smartphone,
  Banknote, Trash2, Edit2, Search, User, CheckCircle2, AlertCircle, Heart, MoreVertical
} from 'lucide-react';
import type { RemittanceBeneficiary, BeneficiaryType } from '@/lib/types';
import { useI18n, translateText } from '@/lib/i18n';

const initialBeneficiaries: RemittanceBeneficiary[] = [
  { id: 'b1', userId: 'u1', fullName: 'Amina Begum', country: 'Bangladesh', address: 'House 12, Road 5, Dhanmondi, Dhaka 1205', mobileNumber: '+880171234567', type: 'bank_account', bankName: 'Dutch-Bangla Bank', branch: 'Dhanmondi Branch', accountNumber: '1234567890', swiftCode: 'DBBLBDDH', isFavorite: true, isVerified: true, createdAt: '2025-01-15T10:00:00Z', updatedAt: '2025-01-15T10:00:00Z' },
  { id: 'b2', userId: 'u1', fullName: 'Mohammad Karim', country: 'Bangladesh', mobileNumber: '+880189876543', type: 'mobile_wallet', walletProvider: 'bKash', walletNumber: '+880189876543', isFavorite: true, isVerified: true, createdAt: '2025-02-01T10:00:00Z', updatedAt: '2025-02-01T10:00:00Z' },
  { id: 'b3', userId: 'u1', fullName: 'Salma Akter', country: 'Bangladesh', address: 'Village: Rajapur, P.O: Debidwar, Dist: Comilla', mobileNumber: '+880155512345', type: 'cash_pickup', isFavorite: false, isVerified: false, createdAt: '2025-03-01T10:00:00Z', updatedAt: '2025-03-01T10:00:00Z' },
  { id: 'b4', userId: 'u1', fullName: 'Jahid Hasan', country: 'Bangladesh', address: '45/A, Mirpur Road, Dhaka 1216', mobileNumber: '+880167788990', type: 'bank_account', bankName: 'Sonali Bank', branch: 'Mirpur Branch', accountNumber: '9876543210', swiftCode: 'BSONBDDH', isFavorite: false, isVerified: true, createdAt: '2025-03-10T10:00:00Z', updatedAt: '2025-03-10T10:00:00Z' },
  { id: 'b5', userId: 'u1', fullName: 'Roksana Parvin', country: 'Bangladesh', mobileNumber: '+880133344556', type: 'mobile_wallet', walletProvider: 'Nagad', walletNumber: '+880133344556', isFavorite: true, isVerified: true, createdAt: '2025-04-01T10:00:00Z', updatedAt: '2025-04-01T10:00:00Z' },
];

const walletProviders = ['bKash', 'Nagad', 'Rocket', 'Upay'];

export default function BeneficiaryManagement() {
  const { setCurrentView } = useAppStore();
  const { t } = useI18n();
  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingBeneficiary, setEditingBeneficiary] = useState<RemittanceBeneficiary | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formCountry] = useState('Bangladesh');
  const [formAddress, setFormAddress] = useState('');
  const [formType, setFormType] = useState<BeneficiaryType>('bank_account');
  const [formBankName, setFormBankName] = useState('');
  const [formBranch, setFormBranch] = useState('');
  const [formAccountNumber, setFormAccountNumber] = useState('');
  const [formSwiftCode, setFormSwiftCode] = useState('');
  const [formWalletProvider, setFormWalletProvider] = useState('bKash');
  const [formWalletNumber, setFormWalletNumber] = useState('');

  const resetForm = () => {
    setFormName(''); setFormMobile(''); setFormAddress(''); setFormType('bank_account');
    setFormBankName(''); setFormBranch(''); setFormAccountNumber(''); setFormSwiftCode('');
    setFormWalletProvider('bKash'); setFormWalletNumber('');
  };

  const openAdd = () => { resetForm(); setEditingBeneficiary(null); setShowAddDialog(true); };

  const openEdit = (b: RemittanceBeneficiary) => {
    setFormName(b.fullName); setFormMobile(b.mobileNumber); setFormAddress(b.address || '');
    setFormType(b.type); setFormBankName(b.bankName || ''); setFormBranch(b.branch || '');
    setFormAccountNumber(b.accountNumber || ''); setFormSwiftCode(b.swiftCode || '');
    setFormWalletProvider(b.walletProvider || 'bKash'); setFormWalletNumber(b.walletNumber || '');
    setEditingBeneficiary(b); setShowAddDialog(true);
  };

  const handleSave = () => {
    if (editingBeneficiary) {
      setBeneficiaries(prev => prev.map(b => b.id === editingBeneficiary.id ? {
        ...b, fullName: formName, mobileNumber: formMobile, address: formAddress, type: formType,
        bankName: formBankName || undefined, branch: formBranch || undefined,
        accountNumber: formAccountNumber || undefined, swiftCode: formSwiftCode || undefined,
        walletProvider: formWalletProvider || undefined, walletNumber: formWalletNumber || undefined,
        updatedAt: new Date().toISOString()
      } : b));
    } else {
      const newBeneficiary: RemittanceBeneficiary = {
        id: `b${Date.now()}`, userId: 'u1', fullName: formName, country: formCountry,
        address: formAddress || undefined, mobileNumber: formMobile, type: formType,
        bankName: formBankName || undefined, branch: formBranch || undefined,
        accountNumber: formAccountNumber || undefined, swiftCode: formSwiftCode || undefined,
        walletProvider: formWalletProvider || undefined, walletNumber: formWalletNumber || undefined,
        isFavorite: false, isVerified: false,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
      };
      setBeneficiaries(prev => [...prev, newBeneficiary]);
    }
    setShowAddDialog(false); resetForm();
  };

  const handleDelete = (id: string) => {
    setBeneficiaries(prev => prev.filter(b => b.id !== id));
    setDeleteConfirm(null);
  };

  const toggleFavorite = (id: string) => {
    setBeneficiaries(prev => prev.map(b => b.id === id ? { ...b, isFavorite: !b.isFavorite } : b));
  };

  const filtered = beneficiaries.filter(b => {
    const matchSearch = b.fullName.toLowerCase().includes(search.toLowerCase()) || b.mobileNumber.includes(search);
    const matchType = filterType === 'all' || b.type === filterType;
    return matchSearch && matchType;
  });

  const getTypeIcon = (type: BeneficiaryType) => {
    switch (type) {
      case 'bank_account': return <Building2 className="h-4 w-4" />;
      case 'mobile_wallet': return <Smartphone className="h-4 w-4" />;
      case 'cash_pickup': return <Banknote className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: BeneficiaryType) => {
    switch (type) {
      case 'bank_account': return t('remittance.bank_account');
      case 'mobile_wallet': return t('remittance.mobile_wallet');
      case 'cash_pickup': return t('remittance.cash_pickup');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white py-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-3 mb-2">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10" onClick={() => setCurrentView('remittance-dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-1" /> {t('common.back')}
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">{t('remittance.beneficiaries_title')}</h1>
              <p className="text-emerald-100">{t('remittance.manage_recipients')}</p>
            </div>
            <Button className="bg-yellow-400 text-emerald-900 hover:bg-yellow-300 font-semibold" onClick={openAdd}>
              <Plus className="h-4 w-4 mr-1" /> {t('remittance.add_beneficiary')}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input placeholder={t('remittance.search_beneficiary')} value={search} onChange={e => setSearch(e.target.value)}
              className="pl-10 h-11" />
          </div>
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="h-11 w-full sm:w-48">
              <SelectValue placeholder={t('remittance.all_types')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t('remittance.all_types')}</SelectItem>
              <SelectItem value="bank_account">🏦 {t('remittance.bank_account')}</SelectItem>
              <SelectItem value="mobile_wallet">📱 {t('remittance.mobile_wallet')}</SelectItem>
              <SelectItem value="cash_pickup">💵 {t('remittance.cash_pickup')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-emerald-700">{beneficiaries.length}</p>
              <p className="text-xs text-gray-500">{t('remittance.total_beneficiaries')}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-emerald-700">{beneficiaries.filter(b => b.isVerified).length}</p>
              <p className="text-xs text-gray-500">{t('remittance.verified')}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">{beneficiaries.filter(b => b.isFavorite).length}</p>
              <p className="text-xs text-gray-500">{t('remittance.favorites')}</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-700">{beneficiaries.filter(b => !b.isVerified).length}</p>
              <p className="text-xs text-gray-500">{t('remittance.pending_verification')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Beneficiary List */}
        <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto">
          {filtered.map(b => (
            <Card key={b.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-semibold text-lg shrink-0">
                      {b.fullName[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-lg">{b.fullName}</h3>
                        {b.isFavorite && <Heart className="h-4 w-4 text-red-400 fill-red-400" />}
                        {b.isVerified ? (
                          <Badge className="bg-emerald-100 text-emerald-700 text-xs"><CheckCircle2 className="h-3 w-3 mr-1" /> {t('remittance.verified')}</Badge>
                        ) : (
                          <Badge className="bg-yellow-100 text-yellow-700 text-xs"><AlertCircle className="h-3 w-3 mr-1" /> {t('common.pending')}</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                        <Phone className="h-3.5 w-3.5" /> {b.mobileNumber}
                      </div>
                      {b.address && (
                        <div className="flex items-center gap-1 text-sm text-gray-500 mt-0.5">
                          <MapPin className="h-3.5 w-3.5" /> <span className="truncate">{b.address}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {getTypeIcon(b.type)} {getTypeLabel(b.type)}
                        </Badge>
                        {b.type === 'bank_account' && (
                          <span className="text-xs text-gray-400">{translateText(b.bankName || '', t)} ••• {b.accountNumber?.slice(-4)}</span>
                        )}
                        {b.type === 'mobile_wallet' && (
                          <span className="text-xs text-gray-400">{translateText(b.walletProvider || '', t)} • {b.walletNumber}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => toggleFavorite(b.id)}>
                      <Star className={`h-4 w-4 ${b.isFavorite ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => openEdit(b)}>
                      <Edit2 className="h-4 w-4 text-gray-400" />
                    </Button>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setDeleteConfirm(b.id)}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-12">
              <User className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600">{t('remittance.no_beneficiaries_found')}</h3>
              <p className="text-gray-400 mb-4">{t('remittance.add_to_start')}</p>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={openAdd}>
                <Plus className="h-4 w-4 mr-1" /> {t('remittance.add_beneficiary')}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingBeneficiary ? t('remittance.edit_beneficiary') : t('remittance.add_new_beneficiary')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{t('remittance.full_name')} *</Label>
                <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder={t('remittance.full_name')} className="mt-1" />
              </div>
              <div>
                <Label>{t('remittance.mobile_number')} *</Label>
                <Input value={formMobile} onChange={e => setFormMobile(e.target.value)} placeholder="+880..." className="mt-1" />
              </div>
            </div>
            <div>
              <Label>{t('remittance.address')}</Label>
              <Input value={formAddress} onChange={e => setFormAddress(e.target.value)} placeholder={t('remittance.address')} className="mt-1" />
            </div>
            <div>
              <Label>{t('remittance.beneficiary_type')} *</Label>
              <Select value={formType} onValueChange={(v) => setFormType(v as BeneficiaryType)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_account">🏦 {t('remittance.bank_account')}</SelectItem>
                  <SelectItem value="mobile_wallet">📱 {t('remittance.mobile_wallet')}</SelectItem>
                  <SelectItem value="cash_pickup">💵 {t('remittance.cash_pickup')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {formType === 'bank_account' && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm">{t('remittance.bank_details')}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>{t('remittance.bank_name')}</Label><Input value={formBankName} onChange={e => setFormBankName(e.target.value)} placeholder={t('remittance.bank_name')} className="mt-1" /></div>
                  <div><Label>{t('remittance.branch')}</Label><Input value={formBranch} onChange={e => setFormBranch(e.target.value)} placeholder={t('remittance.branch')} className="mt-1" /></div>
                </div>
                <div><Label>{t('remittance.account_number')}</Label><Input value={formAccountNumber} onChange={e => setFormAccountNumber(e.target.value)} placeholder={t('remittance.account_number')} className="mt-1" /></div>
                <div><Label>{t('remittance.swift_code')}</Label><Input value={formSwiftCode} onChange={e => setFormSwiftCode(e.target.value)} placeholder={t('remittance.swift_code')} className="mt-1" /></div>
              </div>
            )}

            {formType === 'mobile_wallet' && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm">{t('remittance.wallet_details')}</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t('remittance.wallet_provider')}</Label>
                    <Select value={formWalletProvider} onValueChange={setFormWalletProvider}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {walletProviders.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>{t('remittance.wallet_number')}</Label><Input value={formWalletNumber} onChange={e => setFormWalletNumber(e.target.value)} placeholder="+880..." className="mt-1" /></div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => { setShowAddDialog(false); resetForm(); }}>{t('common.cancel')}</Button>
            <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleSave}
              disabled={!formName || !formMobile}>
              {editingBeneficiary ? t('remittance.save_changes') : t('remittance.add_beneficiary')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('remittance.delete_beneficiary_title')}</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600 text-sm">{t('remittance.delete_beneficiary_desc')}</p>
          <DialogFooter className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>{t('common.cancel')}</Button>
            <Button className="flex-1 bg-red-600 hover:bg-red-700 text-white" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>
              {t('common.delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}