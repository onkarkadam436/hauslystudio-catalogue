import { useEffect, useState } from 'react';
import { supabase } from './supabase';
export const DEFAULT_WHATSAPP_NUMBER = '917038170065';
export const normaliseWhatsAppNumber = value => String(value || '').replace(/\D/g, '');
export function publishWhatsAppNumber(value) {
  const number = normaliseWhatsAppNumber(value);
  if (!number || typeof window === 'undefined') return;
  localStorage.setItem('hausly-whatsapp-number', number);
  window.dispatchEvent(new CustomEvent('hausly-whatsapp-number-updated', { detail: number }));
}
export function useWhatsAppNumber() {
  const [number, setNumber] = useState(() => typeof window === 'undefined' ? DEFAULT_WHATSAPP_NUMBER : localStorage.getItem('hausly-whatsapp-number') || DEFAULT_WHATSAPP_NUMBER);
  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) return;
      const { data } = await supabase.from('site_settings').select('setting_value').eq('setting_key', 'whatsapp_number').maybeSingle();
      if (active && data?.setting_value) {
        const next = normaliseWhatsAppNumber(data.setting_value);
        if (next) { setNumber(next); localStorage.setItem('hausly-whatsapp-number', next); }
      }
    }
    load();
    const update = event => { const next = normaliseWhatsAppNumber(event.detail); if (next) { setNumber(next); localStorage.setItem('hausly-whatsapp-number', next); } };
    window.addEventListener('hausly-whatsapp-number-updated', update);
    return () => { active = false; window.removeEventListener('hausly-whatsapp-number-updated', update); };
  }, []);
  return number;
}
