import React from 'react';
import { Copy, Phone, ShieldAlert, ShieldCheck } from 'lucide-react';
import { copyTextSafely, EMERGENCY_CONTACTS } from '../data/seedData';
import { AppState } from '../types';
import { BottomSheet } from './BottomSheet';

interface SosModalProps {
  open: boolean;
  onClose: () => void;
  state: AppState;
  onNotify: (msg: string) => void;
}

export function SosModal({ open, onClose, state, onNotify }: SosModalProps) {
  const handleCopyAlert = async () => {
    const activeParties = state.parties.filter((p) => p.approved);
    const partyList =
      activeParties.length > 0
        ? activeParties.map((p) => `${p.childInvited} at ${p.venue} (${p.neighborhood})`).join('; ')
        : 'No active party check-ins';
    const message = `SOS HELP — PH PartyPass Emergency Alert from ${state.parent.name} (${state.parent.phone}). Home Area: ${state.parent.estateArea}. Current child locations: ${partyList}. Please contact immediately.`;
    await copyTextSafely(message);
    onNotify('Emergency SOS message copied — ready to send.');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Emergency SOS & Help"
      subtitle="Quick-dial Port Harcourt safety lines and share your family’s live status."
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-bold text-red-900">Need immediate assistance?</p>
              <p className="mt-0.5 text-xs leading-relaxed text-red-800">
                Copy an instant SOS alert containing your home area, phone number, and active party
                venues to send via WhatsApp or SMS.
              </p>
              <button
                type="button"
                onClick={handleCopyAlert}
                className="mt-3 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Emergency Alert Text
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-500">
            Family Emergency Contact
          </h3>
          <a
            href={`tel:${state.parent.secondaryGuardianPhone.replace(/\s+/g, '')}`}
            className="flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 transition-colors hover:bg-emerald-50"
          >
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-slate-900">
                {state.parent.secondaryGuardianName}
              </p>
              <p className="text-xs text-slate-600">{state.parent.secondaryGuardianRelation}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 font-mono text-xs font-semibold text-white tabular-nums">
              <Phone className="h-3.5 w-3.5" />
              Call
            </span>
          </a>
        </div>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-500">
            Port Harcourt Emergency Numbers
          </h3>
          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {EMERGENCY_CONTACTS.map((contact) => (
              <a
                key={contact.id}
                href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                className="flex min-h-[58px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{contact.label}</p>
                  <p className="text-xs text-slate-500">{contact.detail}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0 tabular-nums">
                  {contact.phone}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-3.5 py-3 text-xs text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <p className="leading-relaxed">
            Safety reminder: Never authorize a child pickup without matching the 4-digit Gate PIN
            and confirming the driver’s license plate number.
          </p>
        </div>
      </div>
    </BottomSheet>
  );
}
