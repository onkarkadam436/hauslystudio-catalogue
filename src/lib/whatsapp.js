import { useEffect, useState } from 'react';
import { supabase } from './supabase';
export const DEFAULT_WHATSAPP_NUMBER = '917038170065';
export const normaliseWhatsAppNumber = value => String(value || '').replace(/\D/g, '');
let cachedNumber = DEFAULT_WHATSAPP_NUMBER;
let loadPromise;
export function publishWhatsAppNumber(value) {
  const number = normaliseWhatsAppNumber(value);
  if (!number || typeof window === 'undefined') return;
  cachedNumber = number;
  localStorage.setItem('hausly-whatsapp-number', number);
  window.dispatchEvent(new CustomEvent('hausly-whatsapp-number-updated', { detail: number }));
}
async function loadWhatsAppNumber() {
  if (!supabase) return cachedNumber;
  if (!loadPromise) {
    loadPromise = supabase.from('site_settings').select('setting_value').eq('setting_key', 'whatsapp_number').maybeSingle()
      .then(({ data }) => {
        if (data?.setting_value) {
          const next = normaliseWhatsAppNumber(data.setting_value);
          if (next) cachedNumber = next;
        }
        return cachedNumber;
      })
      .catch(() => cachedNumber);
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
        if (typeof window !== 'undefined') localStorage.setItem('hausly-whatsapp-number', next);
      }
    });
    const update = event => {
      const next = normaliseWhatsAppNumber(event.detail);
      if (next) { cachedNumber = next; setNumber(next); localStorage.setItem('hausly-whatsapp-number', next); }
    };
    window.addEventListener('hausly-whatsapp-number-updated', update);
    return () => { active = false; window.removeEventListener('hausly-whatsapp-number-updated', update); };
  }, []);
  return number;
}
