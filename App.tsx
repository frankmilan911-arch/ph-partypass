/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Car,
  CheckCircle2,
  KeyRound,
  PartyPopper,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BookRiderSheet } from './components/BookRiderSheet';
import { CarpoolTab } from './components/CarpoolTab';
import { GatePinTab } from './components/GatePinTab';
import { PartiesTab } from './components/PartiesTab';
import { ProfileTab } from './components/ProfileTab';
import { SosModal } from './components/SosModal';
import { usePartyPassStore } from './hooks/usePartyPassStore';
import { TabId } from './types';

function PartyPassLogo() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="9" fill="#059669" />
      <path
        d="M16 6.5L23.5 9.8V15.6C23.5 20.1 20.3 24.1 16 25.5C11.7 24.1 8.5 20.1 8.5 15.6V9.8L16 6.5Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12.8 16.1L15 18.3L19.4 13.7"
        stroke="white"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: TabId.PARTIES, label: 'Parties', Icon: PartyPopper },
  { id: TabId.CARPOOL, label: 'Carpool', Icon: Car },
  { id: TabId.GATE_PIN, label: 'Gate PIN', Icon: KeyRound },
  { id: TabId.PROFILE, label: 'Profile', Icon: User },
];

export default function App() {
  const {
    state,
    togglePartyApproval,
    addParty,
    deleteParty,
    requestCarpoolSeat,
    cancelCarpoolSeat,
    addCarpoolOffer,
    advanceGateStep,
    bookRider,
    advanceRiderStatus,
    cancelRiderDispatch,
    resetGateStatus,
    updateParentProfile,
    addChild,
    deleteChild,
    resetDemoData,
  } = usePartyPassStore();

  const [activeTab, setActiveTab] = useState<TabId>(TabId.PARTIES);
  const [sosOpen, setSosOpen] = useState(false);
  const [bookRiderOpen, setBookRiderOpen] = useState(false);
  const [bookRiderPartyId, setBookRiderPartyId] = useState<string | undefined>(undefined);
  const [bookRiderDriverId, setBookRiderDriverId] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const openBookRider = useCallback((opts?: { partyId?: string; riderId?: string }) => {
    setBookRiderPartyId(opts?.partyId);
    setBookRiderDriverId(opts?.riderId);
    setBookRiderOpen(true);
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const approvedPassCount = state.parties.filter((p) => p.approved).length;

  return (
    <div className="min-h-screen w-full bg-[#eef2ef] flex flex-col items-center">
      {/* Sleek responsive app shell */}
      <div className="relative flex min-h-screen w-full max-w-[920px] flex-col bg-[#f8faf9] sm:border-x sm:border-slate-200/80 sm:shadow-[0_0_40px_rgba(15,23,42,0.05)]">
        {/* Sticky Top Header (compact height) */}
        <header className="sticky top-0 z-30 flex h-[56px] items-center justify-between gap-3 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab(TabId.PARTIES)}
            className="flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 rounded-lg"
          >
            <PartyPassLogo />
            <span className="font-display text-base font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-lg">
              PH PartyPass
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className="hidden items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 border border-emerald-200/80 sm:inline-flex whitespace-nowrap shrink-0"
              title="Verified Parent Account"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Verified Parent
            </span>

            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 sm:hidden"
              aria-label="Verified Parent"
              title="Verified Parent"
            >
              <ShieldCheck className="h-4 w-4" />
            </span>

            <button
              type="button"
              onClick={() => setSosOpen(true)}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-red-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              SOS Help
            </button>
          </div>
        </header>

        {/* Scrollable Main Content */}
        <main className="flex-1 px-4 pt-5 pb-24 sm:px-6 sm:pt-6">
          {activeTab === TabId.PARTIES && (
            <PartiesTab
              parties={state.parties}
              childrenList={state.children}
              onToggleApproval={togglePartyApproval}
              onAddParty={addParty}
              onDeleteParty={deleteParty}
              onOpenGatePin={() => setActiveTab(TabId.GATE_PIN)}
              onOpenBookRider={(partyId) => openBookRider({ partyId })}
              onNotify={notify}
            />
          )}

          {activeTab === TabId.CARPOOL && (
            <CarpoolTab
              carpools={state.carpools}
              riderDispatches={state.riderDispatches}
              parties={state.parties}
              childrenList={state.children}
              parentName={state.parent.name}
              parentPhone={state.parent.phone}
              onRequestSeat={requestCarpoolSeat}
              onCancelSeat={cancelCarpoolSeat}
              onAddCarpool={addCarpoolOffer}
              onOpenBookRider={openBookRider}
              onAdvanceRiderStatus={advanceRiderStatus}
              onCancelRiderDispatch={cancelRiderDispatch}
              onNotify={notify}
            />
          )}

          {activeTab === TabId.GATE_PIN && (
            <GatePinTab
              state={state}
              onVerifyPin={advanceGateStep}
              onResetGateStatus={resetGateStatus}
              onGoToParties={() => setActiveTab(TabId.PARTIES)}
              onOpenBookRider={(partyId) => openBookRider({ partyId })}
              onNotify={notify}
            />
          )}

          {activeTab === TabId.PROFILE && (
            <ProfileTab
              state={state}
              onUpdateParent={updateParentProfile}
              onAddChild={addChild}
              onDeleteChild={deleteChild}
              onResetDemoData={resetDemoData}
              onNotify={notify}
            />
          )}
        </main>

        {/* Live Action Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fade-enter fixed bottom-[76px] left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-lg"
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="truncate">{toast}</span>
            </div>
          </div>
        )}

        {/* Fixed 4-Tab Bottom Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-[920px] -translate-x-1/2 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe"
        >
          <div className="grid h-[62px] grid-cols-4 items-center px-1 sm:px-4">
            {NAV_ITEMS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-600 ${
                    active ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <div className="relative">
                    <Icon className={`h-[21px] w-[21px] ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                    {id === TabId.GATE_PIN && approvedPassCount > 0 && (
                      <span
                        className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 font-mono text-[10px] font-bold text-white tabular-nums"
                        aria-label={`${approvedPassCount} active passes`}
                      >
                        {approvedPassCount}
                      </span>
                    )}
                  </div>
                  <span
                    className={`mt-1 text-[11px] leading-none tracking-tight whitespace-nowrap ${
                      active ? 'font-bold text-emerald-700' : 'font-medium text-slate-500'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Book / Call a Rider Sheet */}
      <BookRiderSheet
        open={bookRiderOpen}
        onClose={() => setBookRiderOpen(false)}
        parties={state.parties}
        childrenList={state.children}
        defaultAddress={state.parent.estateArea}
        initialPartyId={bookRiderPartyId}
        initialRiderId={bookRiderDriverId}
        onBookRider={(input) => {
          bookRider(input);
          setActiveTab(TabId.CARPOOL);
        }}
        onNotify={notify}
      />

      {/* Emergency SOS Modal */}
      <SosModal open={sosOpen} onClose={() => setSosOpen(false)} state={state} onNotify={notify} />
    </div>
  );
}
