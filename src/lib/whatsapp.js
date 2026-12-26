import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export const WHATSAPP_OPTIONS = ['9168475703', '7038170065'];
export const DEFAULT_WHATSAPP_NUMBER = '7038170065';
const toWhatsAppId = value => '91' + String(value || '').replace(/\D/g, '').replace(/^91/, '');

let cachedNumber = DEFAULT_WHATSAPP_NUMBER;
let loadPromise;

export function publishWhatsAppNumber(value) {
  const digits = String(value || '').replace(/\D/g, '').replace(/^91/, '');
  if (!WHATSAPP_OPTIONS.includes(digits) || typeof window === 'undefined') return;
  cachedNumber = digits;
  localStorage.setItem('hausly-whatsapp-number', digits);
  window.dispatchEvent(new CustomEvent('hausly-whatsapp-number-updated', { detail: digits }));
}

async function loadWhatsAppNumber() {
  if (!supabase) return cachedNumber;
  if (!loadPromise) {
    loadPromise = supabase.from('site_settings').select('setting_value').eq('setting_key', 'whatsapp_number').maybeSingle()
      .then(({ data }) => {
        const digits = String(data?.setting_value || '').replace(/\D/g, '').replace(/^91/, '');
        if (WHATSAPP_OPTIONS.includes(digits)) cachedNumber = digits;
        return cachedNumber;
      }).catch(() => cachedNumber);
  }
  return loadPromise;
}

export function useWhatsAppNumber() {
  const [number, setNumber] = useState(() => typeof window === 'undefined' ? cachedNumber : localStorage.getItem('hausly-whatsapp-number') || cachedNumber);
  useEffect(() => {
    let active = true;
    loadWhatsAppNumber().then(next => {
      if (active) {
        setNumber(next);
        localStorage.setItem('hausly-whatsapp-number', next);
      }
    });
    const onUpdate = event => {
      const digits = String(event.detail || '').replace(/\D/g, '').replace(/^91/, '');
      if (WHATSAPP_OPTIONS.includes(digits)) { cachedNumber = digits; setNumber(digits); localStorage.setItem('hausly-whatsapp-number', digits); }
    };
    window.addEventListener('hausly-whatsapp-number-updated', onUpdate);
    return () => { active = false; window.removeEventListener('hausly-whatsapp-number-updated', onUpdate); };
  }, []);
  return toWhatsAppId(number);
}
