import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CarFront,
  Check,
  MapPin,
  PartyPopper,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { NEIGHBORHOOD_OPTIONS } from '../data/seedData';
import { NewPartyInput } from '../hooks/usePartyPassStore';
import { ChildProfile, PartyInvite } from '../types';
import { BottomSheet } from './BottomSheet';

interface PartiesTabProps {
  parties: PartyInvite[];
  childrenList: ChildProfile[];
  onToggleApproval: (partyId: string) => void;
  onAddParty: (input: NewPartyInput) => void;
  onDeleteParty: (partyId: string) => void;
  onOpenGatePin: () => void;
  onOpenBookRider: (partyId: string) => void;
  onNotify: (msg: string) => void;
}

type PartyFilter = 'all' | 'approved' | 'pending';

function PartyImage({ party }: { party: PartyInvite }) {
  const [failed, setFailed] = useState(false);

  if (!party.imageUrl || failed) {
    return (
      <div className="flex h-40 w-full items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100">
        <div className="flex flex-col items-center gap-2 text-emerald-700/80">
          <PartyPopper className="h-8 w-8 stroke-[1.75]" />
          <span className="text-xs font-medium text-emerald-800">{party.neighborhood}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={party.imageUrl}
      alt={`${party.title} at ${party.venue}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-40 w-full object-cover ${party.imagePosition || 'object-center'}`}
    />
  );
}

export function PartiesTab({
  parties,
  childrenList,
  onToggleApproval,
  onAddParty,
  onDeleteParty,
  onOpenGatePin,
  onOpenBookRider,
  onNotify,
}: PartiesTabProps) {
  const [filter, setFilter] = useState<PartyFilter>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [childInvited, setChildInvited] = useState(childrenList[0]?.name || '');
  const [isoDate, setIsoDate] = useState('2027-01-09');
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('17:30');
  const [neighborhood, setNeighborhood] = useState(NEIGHBORHOOD_OPTIONS[0]);
  const [venue, setVenue] = useState('');
  const [hostName, setHostName] = useState('');
  const [hostPhone, setHostPhone] = useState('+234 ');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const filteredParties = useMemo(() => {
    if (filter === 'approved') return parties.filter((p) => p.approved);
    if (filter === 'pending') return parties.filter((p) => !p.approved);
    return parties;
  }, [parties, filter]);

  const approvedCount = parties.filter((p) => p.approved).length;
  const pendingCount = parties.length - approvedCount;

  const format12Hr = (val: string) => {
    if (!val) return '';
    const [hStr, mStr] = val.split(':');
    const h = Number(hStr);
    if (Number.isNaN(h)) return val;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${mStr} ${suffix}`;
  };

  const resetForm = () => {
    setTitle('');
    setChildInvited(childrenList[0]?.name || '');
    setIsoDate('2027-01-09');
    setStartTime('14:00');
    setEndTime('17:30');
    setNeighborhood(NEIGHBORHOOD_OPTIONS[0]);
    setVenue('');
    setHostName('');
    setHostPhone('+234 ');
    setNotes('');
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !venue.trim() || !hostName.trim() || !hostPhone.trim()) {
      setFormError('Please fill in the party title, venue, host name, and phone number.');
      return;
    }

    onAddParty({
      title,
      childInvited: childInvited || childrenList[0]?.name || 'Child',
      isoDate,
      timeRange: `${format12Hr(startTime)} – ${format12Hr(endTime)}`,
      neighborhood,
      venue,
      hostName,
      hostPhone,
      notes,
    });

    setIsAddOpen(false);
    resetForm();
    onNotify('Party invite added to your feed.');
  };

  return (
    <div className="fade-enter space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
            Upcoming Parties
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {approvedCount} approved · {pendingCount} awaiting your review in Port Harcourt
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setChildInvited(childrenList[0]?.name || '');
            setIsAddOpen(true);
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Party Invite
        </button>
      </div>

      {/* Segmented interactive filter */}
      <div
        className="inline-flex w-full rounded-xl bg-slate-200/70 p-1 sm:w-auto"
        role="tablist"
        aria-label="Filter party invites"
      >
        {(
          [
            { id: 'all', label: `All (${parties.length})` },
            { id: 'approved', label: `Approved (${approvedCount})` },
            { id: 'pending', label: `Needs Approval (${pendingCount})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={`min-h-[40px] flex-1 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap sm:flex-none tabular-nums ${
              filter === item.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filteredParties.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <PartyPopper className="mx-auto h-9 w-9 text-slate-400" />
          <h3 className="mt-3 font-display text-base font-bold text-slate-900">
            No parties in this view
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Add a new invite or switch filters to see all upcoming invitations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredParties.map((party) => (
            <article
              key={party.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)]"
            >
              <div className="relative overflow-hidden bg-slate-100">
                <PartyImage party={party} />
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                {/* Quiet unboxed kicker metadata */}
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex min-w-0 items-center gap-1.5 truncate">
                    <span className="font-medium text-emerald-700">{party.neighborhood}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">For {party.childInvited}</span>
                  </div>
                  {party.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteParty(party.id);
                        onNotify(`Removed "${party.title}".`);
                      }}
                      aria-label={`Delete ${party.title}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <h2 className="mt-1 font-display text-lg font-bold leading-snug text-slate-900">
                  {party.title}
                </h2>

                <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span className="tabular-nums">
                      {party.dateLabel} · {party.timeRange}
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <span>{party.venue}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-medium text-slate-900">{party.hostName}</span>
                      <a
                        href={`tel:${party.hostPhone.replace(/\s+/g, '')}`}
                        className="inline-flex items-center gap-1 font-mono text-xs text-emerald-700 hover:underline tabular-nums"
                      >
                        <Phone className="h-3 w-3" />
                        {party.hostPhone}
                      </a>
                    </div>
                  </div>
                </div>

                {party.notes && (
                  <p className="mt-3 text-xs leading-relaxed text-slate-500">{party.notes}</p>
                )}

                <div className="mt-auto flex items-center gap-2.5 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !party.approved;
                      onToggleApproval(party.id);
                      onNotify(
                        next
                          ? `Approved! Gate PIN ${party.pin} is ready for ${party.childInvited}.`
                          : `Approval withdrawn for ${party.title}.`
                      );
                    }}
                    className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap ${
                      party.approved
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700'
                    }`}
                  >
                    {party.approved ? (
                      <>
                        <Check className="h-4 w-4 stroke-[2.5]" />
                        Approved
                      </>
                    ) : (
                      'Approve Attendance'
                    )}
                  </button>

                  {party.approved && (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenBookRider(party.id)}
                        aria-label={`Call a rider for ${party.title}`}
                        title="Call a rider"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-emerald-200 bg-white px-3 py-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 whitespace-nowrap shrink-0"
                      >
                        <CarFront className="h-4 w-4" />
                        Rider
                      </button>
                      <button
                        type="button"
                        onClick={onOpenGatePin}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-mono text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 tabular-nums"
                      >
                        PIN {party.pin}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <BottomSheet
        open={isAddOpen}
        onClose={() => {
          setIsAddOpen(false);
          setFormError('');
        }}
        title="Add Party Invite"
        subtitle="Add a new Port Harcourt invitation to approve and track."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </p>
          )}

          <div>
            <label htmlFor="party-title" className="block text-xs font-semibold text-slate-700">
              Party Title
            </label>
            <input
              id="party-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Tobi’s 7th Superhero Bash"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="party-child" className="block text-xs font-semibold text-slate-700">
                Child Invited
              </label>
              <select
                id="party-child"
                value={childInvited}
                onChange={(e) => setChildInvited(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {childrenList.map((child) => (
                  <option key={child.id} value={child.name}>
                    {child.name} (Age {child.age})
                  </option>
                ))}
                {childrenList.length === 0 && <option value="Child">My Child</option>}
              </select>
            </div>

            <div>
              <label
                htmlFor="party-neighborhood"
                className="block text-xs font-semibold text-slate-700"
              >
                Neighborhood
              </label>
              <select
                id="party-neighborhood"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {NEIGHBORHOOD_OPTIONS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="party-date" className="block text-xs font-semibold text-slate-700">
                Date
              </label>
              <input
                id="party-date"
                type="date"
                required
                value={isoDate}
                onChange={(e) => setIsoDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="party-start" className="block text-xs font-semibold text-slate-700">
                Start Time
              </label>
              <input
                id="party-start"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="party-end" className="block text-xs font-semibold text-slate-700">
                Pickup Time
              </label>
              <input
                id="party-end"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="party-venue" className="block text-xs font-semibold text-slate-700">
              Venue / Estate Address
            </label>
            <input
              id="party-venue"
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Plot 14 Tombia Street, GRA Phase 2"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="party-host" className="block text-xs font-semibold text-slate-700">
                Host Name
              </label>
              <input
                id="party-host"
                type="text"
                required
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                placeholder="e.g. Mrs. Boma Briggs"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="party-phone" className="block text-xs font-semibold text-slate-700">
                Verified Host Phone
              </label>
              <input
                id="party-phone"
                type="tel"
                required
                value={hostPhone}
                onChange={(e) => setHostPhone(e.target.value)}
                placeholder="+234 803 000 0000"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="party-notes" className="block text-xs font-semibold text-slate-700">
              Safety / Dress Notes (optional)
            </label>
            <input
              id="party-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Bring jacket, nut-free menu confirmed"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Save Invite
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
