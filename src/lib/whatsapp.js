import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export const WHATSAPP_OPTIONS = [
  { label: '9168475703', value: '919168475703' },
  { label: '7038170065', value: '917038170065' },
];
export const DEFAULT_WHATSAPP_NUMBER = '917038170065';
let currentNumber = DEFAULT_WHATSAPP_NUMBER;
let request;
const clean = value => String(value || '').replace(/\D/g, '');

export async function getWhatsAppNumber() {
  if (!supabase) return currentNumber;
  if (!request) {
    request = supabase.from('site_settings').select('setting_value').eq('setting_key', 'whatsapp_number').maybeSingle()
      .then(({ data }) => {
        const number = clean(data?.setting_value);
        if (WHATSAPP_OPTIONS.some(option => option.value === number)) currentNumber = number;
        return currentNumber;
      }).catch(() => currentNumber);
  }
  return request;
}

export function publishWhatsAppNumber(value) {
  const number = clean(value);
  if (!WHATSAPP_OPTIONS.some(option => option.value === number)) return;
  currentNumber = number;
  request = Promise.resolve(number);
  if (typeof window !== 'undefined') {
    localStorage.setItem('hausly-whatsapp-number', number);
    window.dispatchEvent(new CustomEvent('hausly-whatsapp-number-updated', { detail: number }));
  }
}

export function useWhatsAppNumber() {
  const [number, setNumber] = useState(() => typeof window === 'undefined' ? currentNumber : clean(localStorage.getItem('hausly-whatsapp-number')) || currentNumber);
  useEffect(() => {
    let active = true;
    getWhatsAppNumber().then(value => { if (active) setNumber(value); });
    const update = event => { const value = clean(event.detail); if (value) setNumber(value); };
    window.addEventListener('hausly-whatsapp-number-updated', update);
    return () => { active = false; window.removeEventListener('hausly-whatsapp-number-updated', update); };
  }, []);
  return number;
}
