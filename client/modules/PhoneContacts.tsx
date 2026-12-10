// client/modules/PhoneContacts.tsx — Settings → Phone contacts. Only saved contacts whose number is also on
// the server's CALL_ALLOWLIST can be called. Shows whether calling is set up (names of missing env vars only).
import React, { useCallback, useEffect, useState } from 'react';
import { tx } from '@zubaan/shared';
import { useDataChanged } from '../voice/dataChanged.js';

interface Contact { id: number; name: string; phone_masked: string; role: string; language: string | null }
interface Setup { provider: string; missing: string[]; public_ok: boolean; public_problem: string | null; warning: string | null; allowlist_count: number; ready: boolean }

export const PhoneContacts: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('supplier');
  const [lang, setLang] = useState('hi');
  const [msg, setMsg] = useState<string | null>(null);

  const refresh = useCallback(() => {
    fetch('/api/contacts').then((r) => r.json()).then((j) => setContacts(j.contacts || [])).catch(() => {});
    fetch('/api/calls/setup').then((r) => r.json()).then(setSetup).catch(() => {});
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  useDataChanged(refresh);

  const add = async () => {
    setMsg(null);
    const r = await fetch('/api/contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone, role, language: lang }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { setMsg(`${j.error}: ${j.message} ${j.next_step || ''}`); return; }
    setName(''); setPhone('');
    refresh();
  };
  const remove = async (id: number) => {
    await fetch(`/api/contacts/${id}/remove`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    refresh();
  };
  const input = 'rounded border border-[#333] bg-transparent px-2 py-1 text-xs text-zinc-100';

  return (
    <div className="space-y-2 py-2" data-testid="phone-contacts">
      <div>
        <span className="block text-sm font-medium text-gray-200">{tx('Phone contacts')}</span>
        <span className="text-[11px] text-gray-400">{tx('Zubaan can call only these numbers, and only if they are also on CALL_ALLOWLIST in the server .env. Calls are made by an AI that says so first.')}</span>
      </div>
      {setup && (
        <div className={`text-[11px] ${setup.ready ? 'text-emerald-300' : 'text-amber-300'}`} data-testid="call-setup">
          {setup.ready
            ? `${tx('Calling is set up')} (${setup.provider}, ${setup.allowlist_count} allowlist)`
            : `${tx('Calling is not set up')}: ${[...setup.missing, ...(setup.public_problem ? [setup.public_problem] : [])].join(', ')}`}
          {setup.warning === 'tunnel' && ` · ${tx('trycloudflare address changes on restart')}`}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={tx('Name')} data-voice="contact-name" className={input} />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" data-voice="contact-phone" className={input} inputMode="tel" />
        <select value={role} onChange={(e) => setRole(e.target.value)} data-voice="contact-role" className={input}>
          <option value="supplier">{tx('Supplier')}</option>
          <option value="karigar">{tx('Karigar')}</option>
          <option value="customer">{tx('Customer')}</option>
          <option value="other">{tx('Other')}</option>
        </select>
        <select value={lang} onChange={(e) => setLang(e.target.value)} data-voice="contact-lang" className={input}>
          <option value="hi">हिन्दी</option>
          <option value="en">English</option>
          <option value="kn">ಕನ್ನಡ</option>
          <option value="mr">मराठी</option>
        </select>
        <button type="button" data-voice="contact-add" onClick={() => void add()} className="rounded border border-[#444] px-3 py-1 text-xs text-zinc-100 hover:border-zinc-300">{tx('Add contact')}</button>
      </div>
      {msg && <div className="text-[11px] text-amber-300">{msg}</div>}
      <ul className="space-y-1 text-xs">
        {contacts.map((c) => (
          <li key={c.id} className="flex items-center justify-between rounded border border-[#262626] px-2 py-1" data-testid="contact-row">
            <span className="text-zinc-200">{c.name} · {c.phone_masked} · {tx(c.role === 'supplier' ? 'Supplier' : c.role === 'karigar' ? 'Karigar' : c.role === 'customer' ? 'Customer' : 'Other')} · {c.language || '—'}</span>
            <button type="button" data-voice="contact-remove" onClick={() => void remove(c.id)} className="text-zinc-500 hover:text-zinc-200">{tx('Remove')}</button>
          </li>
        ))}
      </ul>
    </div>
  );
};
