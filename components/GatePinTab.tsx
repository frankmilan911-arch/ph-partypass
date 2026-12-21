import React, { useState } from 'react';
import {
  AlertTriangle,
  Car,
  CarFront,
  Check,
  Copy,
  KeyRound,
  MapPin,
  Phone,
  RotateCcw,
  ScanLine,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { buildWhatsAppSummary, copyTextSafely, formatTripType } from '../data/seedData';
import { AppState, GateStep, PartyInvite } from '../types';
import { BottomSheet } from './BottomSheet';

interface GatePinTabProps {
  state: AppState;
  onVerifyPin: (partyId: string, enteredPin: string) => boolean;
  onResetGateStatus: (partyId: string) => void;
  onGoToParties: () => void;
  onOpenBookRider: (partyId: string) => void;
  onNotify: (msg: string) => void;
}

const STEPS = [
  { step: GateStep.EN_ROUTE, title: 'En Route' },
  { step: GateStep.CHECKED_IN, title: 'Checked In at Party' },
  { step: GateStep.PICKED_UP, title: 'Safely Picked Up' },
] as const;

export function GatePinTab({
  state,
  onVerifyPin,
  onResetGateStatus,
  onGoToParties,
  onOpenBookRider,
  onNotify,
}: GatePinTabProps) {
  const approvedParties = state.parties.filter((p) => p.approved);
  const [activeParty, setActiveParty] = useState<PartyInvite | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [shake, setShake] = useState(false);

  const openVerifyModal = (party: PartyInvite) => {
    setActiveParty(party);
    setPinInput('');
    setErrorMsg('');
    setShake(false);
  };

  const handleConfirmPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeParty) return;

    const cleaned = pinInput.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length !== 4) {
      setErrorMsg('Enter all 4 digits shown on the child’s Gate Pass.');
      setShake(true);
      setTimeout(() => setShake(false), 350);
      return;
    }

    const ok = onVerifyPin(activeParty.id, cleaned);
    if (!ok) {
      setErrorMsg('PIN mismatch. Please confirm the 4-digit code with the parent or host.');
      setShake(true);
      setTimeout(() => setShake(false), 350);
      return;
    }

    const label =
      activeParty.gateStep === GateStep.EN_ROUTE
        ? `${activeParty.childInvited} checked in at ${activeParty.title}.`
        : `${activeParty.childInvited} marked Safely Picked Up.`;
    onNotify(label);
    setActiveParty(null);
    setPinInput('');
    setErrorMsg('');
  };

  const handleCopyPin = async (pin: string, childName: string) => {
    await copyTextSafely(pin);
    onNotify(`Copied Gate PIN ${pin} for ${childName}.`);
  };

  const handleSharePass = async (party: PartyInvite) => {
    const summary = buildWhatsAppSummary(state, party.id);
    await copyTextSafely(summary);
    onNotify(`Pass summary copied — ready to paste into WhatsApp.`);
  };

  const stepTimestamp = (party: PartyInvite, step: GateStep): string => {
    if (step === GateStep.EN_ROUTE) return party.timestamps.enRoute || 'Pending';
    if (step === GateStep.CHECKED_IN) return party.timestamps.checkedIn || 'Awaiting scan';
    return party.timestamps.pickedUp || 'Awaiting pickup';
  };

  return (
    <div className="fade-enter space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
          Gate PIN Passes
        </h1>
        <p className="mt-1 text-sm text-slate-600 tabular-nums">
          {approvedParties.length}{' '}
          {approvedParties.length === 1 ? 'active digital pass' : 'active digital passes'} · Share
          the 4-digit code only with trusted hosts & chaperones
        </p>
      </div>

      {approvedParties.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <KeyRound className="mx-auto h-9 w-9 text-slate-400" />
          <h3 className="mt-3 font-display text-base font-bold text-slate-900">
            No active Gate Passes
          </h3>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500">
            Approve a party invitation in the Parties tab to generate a 4-digit security PIN.
          </p>
          <button
            type="button"
            onClick={onGoToParties}
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Go to Parties
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {approvedParties.map((party) => {
            const dispatch = state.riderDispatches.find((d) => d.id === party.assignedDispatchId);
            const ride = state.carpools.find((r) => r.id === party.assignedRideId);
            const child = state.children.find((c) => c.name === party.childInvited);
            const completed = party.gateStep === GateStep.PICKED_UP;

            return (
              <article
                key={party.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
              >
                {/* Emerald pass header */}
                <div className="bg-emerald-600 px-5 py-4 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-emerald-100">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span className="truncate">Official Gate Pass · {party.neighborhood}</span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-emerald-100 tabular-nums shrink-0">
                      {party.dateLabel}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-xl font-bold tracking-tight">
                    {party.childInvited}
                  </h2>
                  <p className="mt-0.5 text-sm text-emerald-50">{party.title}</p>
                </div>

                {/* Large 4-digit PIN display */}
                <div className="flex items-center justify-between gap-4 border-b border-dashed border-slate-200 bg-emerald-50/50 px-5 py-4">
                  <div>
                    <p className="text-xs font-medium text-slate-600">4-Digit Security PIN</p>
                    <p className="mt-0.5 font-mono text-4xl font-bold tracking-[0.2em] text-slate-900 tabular-nums">
                      {party.pin}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyPin(party.pin, party.childInvited)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 whitespace-nowrap"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Copy PIN
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSharePass(party)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      Share
                    </button>
                  </div>
                </div>

                {/* Pass Details */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="space-y-2 text-sm text-slate-700">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                      <span>
                        {party.venue} · <span className="text-slate-500">{party.timeRange}</span>
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <Car className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        <span>
                          {dispatch ? (
                            <>
                              <span className="font-semibold text-slate-900">
                                {dispatch.riderName}
                              </span>{' '}
                              <span className="text-slate-500">
                                · {formatTripType(dispatch.tripType)} ({dispatch.vehicleColor}{' '}
                                {dispatch.vehicle} · {dispatch.plateNumber})
                              </span>
                            </>
                          ) : ride ? (
                            <>
                              <span className="font-semibold text-slate-900">{ride.driverName}</span>{' '}
                              <span className="text-slate-500">
                                ({ride.vehicleColor} {ride.vehicle} · {ride.plateNumber})
                              </span>
                            </>
                          ) : (
                            <span className="text-slate-600">Self Drop-Off / Parent Pickup</span>
                          )}
                        </span>
                      </div>

                      {dispatch ? (
                        <a
                          href={`tel:${dispatch.riderPhone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap"
                        >
                          <Phone className="h-3 w-3" />
                          Call
                        </a>
                      ) : ride ? (
                        <a
                          href={`tel:${ride.driverPhone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 border border-emerald-200 hover:bg-emerald-100 whitespace-nowrap"
                        >
                          <Phone className="h-3 w-3" />
                          Call
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenBookRider(party.id)}
                          className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 whitespace-nowrap"
                        >
                          <CarFront className="h-3 w-3" />
                          Call Rider
                        </button>
                      )}
                    </div>
                    {child?.hasCriticalAllergy && (
                      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <span>{child.medicalNotes}</span>
                      </div>
                    )}
                  </div>

                  {/* 3-Step Live Status Tracker */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-xs font-semibold text-slate-500">Live Safety Tracker</p>
                    <ol className="mt-3 space-y-3">
                      {STEPS.map((item, idx) => {
                        const isDone = party.gateStep > item.step || (completed && item.step === GateStep.PICKED_UP);
                        const isCurrent = party.gateStep === item.step && !completed;
                        const reached = party.gateStep >= item.step;

                        return (
                          <li key={item.step} className="flex items-start gap-3">
                            <div className="flex flex-col items-center">
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-colors ${
                                  isDone
                                    ? 'bg-emerald-600 text-white'
                                    : isCurrent
                                    ? 'bg-emerald-100 text-emerald-800 ring-2 ring-emerald-600/30'
                                    : 'bg-slate-100 text-slate-400'
                                }`}
                              >
                                {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : item.step}
                              </span>
                              {idx < STEPS.length - 1 && (
                                <span
                                  className={`mt-1 h-4 w-px ${
                                    party.gateStep > item.step ? 'bg-emerald-500' : 'bg-slate-200'
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <div className="flex flex-1 items-baseline justify-between gap-2 pt-0.5">
                              <span
                                className={`text-sm font-medium ${
                                  reached ? 'text-slate-900' : 'text-slate-400'
                                }`}
                              >
                                {item.step}. {item.title}
                              </span>
                              <span
                                className={`font-mono text-[11px] tabular-nums ${
                                  reached ? 'text-emerald-700 font-medium' : 'text-slate-400'
                                }`}
                              >
                                {stepTimestamp(party, item.step)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Interactive verification CTA */}
                  <div className="mt-auto pt-5">
                    {completed ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
                          <Check className="h-4 w-4 stroke-[2.5]" />
                          Safely Picked Up · Pass Closed
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onResetGateStatus(party.id);
                            onNotify(`Pass reset to En Route for ${party.childInvited}.`);
                          }}
                          className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Reset Demo Status
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openVerifyModal(party)}
                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-emerald-700 active:scale-[0.98]"
                      >
                        <ScanLine className="h-4 w-4" />
                        Simulate Host Scan / Verify PIN
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Host Scan / Verify PIN Sheet */}
      <BottomSheet
        open={Boolean(activeParty)}
        onClose={() => {
          setActiveParty(null);
          setPinInput('');
          setErrorMsg('');
        }}
        title="Verify Gate PIN"
        subtitle={
          activeParty
            ? activeParty.gateStep === GateStep.EN_ROUTE
              ? `Confirm arrival check-in for ${activeParty.childInvited}`
              : `Confirm safe pickup handoff for ${activeParty.childInvited}`
            : ''
        }
      >
        {activeParty && (
          <form onSubmit={handleConfirmPin} className="space-y-4">
            <div className="rounded-2xl bg-slate-50 p-4 text-center">
              <p className="text-xs font-medium text-slate-500">
                Action:{' '}
                <span className="font-semibold text-slate-900">
                  {activeParty.gateStep === GateStep.EN_ROUTE
                    ? 'Mark Checked In at Party'
                    : 'Mark Safely Picked Up'}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setPinInput(activeParty.pin);
                  setErrorMsg('');
                }}
                className="mt-2 inline-flex min-h-[36px] items-center justify-center rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Autofill Demo PIN ({activeParty.pin})
              </button>
            </div>

            <div className={shake ? 'shake-once' : ''}>
              <label
                htmlFor="verify-pin-input"
                className="block text-center text-xs font-semibold text-slate-700"
              >
                Enter 4-digit Gate PIN
              </label>
              <input
                id="verify-pin-input"
                type="text"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setErrorMsg('');
                }}
                placeholder="0000"
                className="mt-2 w-full rounded-2xl border border-slate-300 bg-white py-3.5 text-center font-mono text-3xl font-bold tracking-[0.4em] text-slate-900 placeholder:text-slate-300 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 tabular-nums"
              />
              {errorMsg && (
                <p className="mt-2 text-center text-xs font-medium text-red-600" role="alert">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActiveParty(null)}
                className="min-h-[46px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[46px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Verify & Log Time
              </button>
            </div>
          </form>
        )}
      </BottomSheet>
    </div>
  );
}
