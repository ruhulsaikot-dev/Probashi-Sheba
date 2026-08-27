'use client';

import { useI18n } from '@/lib/i18n';
import { Button } from '@/components/ui/button';
import { Languages } from 'lucide-react';

export default function LanguageToggle() {
  const { lang, setLang, t } = useI18n();

  return (
    <Button
      variant='ghost'
      size='sm'
      className='gap-1.5 text-xs font-medium'
      onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
    >
      <Languages className='h-4 w-4' />
      {lang === 'bn' ? 'English' : 'বাংলা'}
    </Button>
  );
}