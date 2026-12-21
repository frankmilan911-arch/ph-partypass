import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, CarFront, Check, Phone, ShieldCheck, Star } from 'lucide-react';
import { formatNaira, VETTED_RIDERS } from '../data/seedData';
import { BookRiderInput } from '../hooks/usePartyPassStore';
import { ChildProfile, PartyInvite, TripType, VettedRider } from '../types';
import { BottomSheet } from './BottomSheet';

interface BookRiderSheetProps {
  open: boolean;
  onClose: () => void;
  parties: PartyInvite[];
  childrenList: ChildProfile[];
  defaultAddress: string;
  initialPartyId?: string;
  initialRiderId?: string;
  onBookRider: (input: BookRiderInput) => void;
  onNotify: (msg: string) => void;
}

const TRIP_OPTIONS: Array<{ id: TripType; label: string }> = [
  { id: TripType.DROP_OFF, label: 'Drop-off' },
  { id: TripType.PICK_UP, label: 'Pickup' },
  { id: TripType.ROUND_TRIP, label: 'Round Trip' },
];

export function BookRiderSheet({
  open,
  onClose,
  parties,
  childrenList,
  defaultAddress,
  initialPartyId,
  initialRiderId,
  onBookRider,
  onNotify,
}: BookRiderSheetProps) {
  const [tripType, setTripType] = useState<TripType>(TripType.ROUND_TRIP);
  const [partyId, setPartyId] = useState<string>('');
  const [childName, setChildName] = useState<string>('');
  const [pickupAddress, setPickupAddress] = useState<string>(defaultAddress);
  const [pickupTime, setPickupTime] = useState<string>('13:30');
  const [returnTime, setReturnTime] = useState<string>('17:30');
  const [selectedRiderId, setSelectedRiderId] = useState<string>(VETTED_RIDERS[0]?.id || '');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const chosenParty =
      (initialPartyId && parties.find((p) => p.id === initialPartyId)) ||
      parties.find((p) => p.approved) ||
      parties[0];
    setPartyId(chosenParty?.id || '');
    setChildName(chosenParty?.childInvited || childrenList[0]?.name || 'Child');
    setPickupAddress(defaultAddress);
    setSelectedRiderId(initialRiderId || VETTED_RIDERS[0]?.id || '');
    setError('');
  }, [open, initialPartyId, initialRiderId, parties, childrenList, defaultAddress]);

  const selectedChild = useMemo(
    () => childrenList.find((c) => c.name === childName),
    [childrenList, childName]
  );

  const selectedRider: VettedRider | undefined = useMemo(
    () => VETTED_RIDERS.find((r) => r.id === selectedRiderId) || VETTED_RIDERS[0],
    [selectedRiderId]
  );

  const estimatedFare = useMemo(() => {
    if (!selectedRider) return 0;
    const mult = tripType === TripType.ROUND_TRIP ? 1.8 : 1;
    return Math.round((selectedRider.estimatedFareNgn * mult) / 100) * 100;
  }, [selectedRider, tripType]);

  const format12Hr = (val: string) => {
    if (!val) return '';
    const [hStr, mStr] = val.split(':');
    const h = Number(hStr);
    if (Number.isNaN(h)) return val;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${mStr} ${suffix}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRider) {
      setError('No vetted riders available yet.');
      return;
    }
    if (!pickupAddress.trim()) {
      setError('Please enter the pickup address or estate gate.');
      return;
    }

    const party = parties.find((p) => p.id === partyId);
    const mergedNotes = [
      notes.trim(),
      selectedChild?.hasCriticalAllergy ? `Medical alert: ${selectedChild.medicalNotes}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    onBookRider({
      rider: selectedRider,
      tripType,
      childName: childName || childrenList[0]?.name || 'Child',
      partyId: party?.id,
      partyTitle: party?.title || 'Party Trip',
      partyVenue: party ? `${party.venue}, ${party.neighborhood}` : 'Port Harcourt',
      pickupAddress,
      pickupTime: format12Hr(pickupTime),
      returnTime: tripType === TripType.ROUND_TRIP ? format12Hr(returnTime) : undefined,
      notes: mergedNotes || undefined,
    });

    setNotes('');
    setError('');
    onClose();
    onNotify(`${selectedRider.name} dispatched for ${childName}.`);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Call a Rider"
      subtitle="Dispatch a vetted Port Harcourt driver for safe child pickup or drop-off."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <div>
          <span className="block text-xs font-semibold text-slate-700">Trip Type</span>
          <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
            {TRIP_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTripType(opt.id)}
                className={`min-h-[40px] rounded-lg px-2.5 py-2 text-xs font-semibold transition-all whitespace-nowrap ${
                  tripType === opt.id
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="rider-child" className="block text-xs font-semibold text-slate-700">
              Child
            </label>
            <select
              id="rider-child"
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {childrenList.length === 0 ? (
                <option value="Child">Add child in Profile first</option>
              ) : (
                childrenList.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} (Age {c.age})
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label htmlFor="rider-party" className="block text-xs font-semibold text-slate-700">
              Destination Party
            </label>
            <select
              id="rider-party"
              value={partyId}
              onChange={(e) => {
                setPartyId(e.target.value);
                const p = parties.find((item) => item.id === e.target.value);
                if (p?.childInvited) setChildName(p.childInvited);
              }}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {parties.length === 0 ? (
                <option value="">No parties added yet</option>
              ) : (
                parties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {selectedChild?.hasCriticalAllergy && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Allergy alert will be shared with the rider: <strong>{selectedChild.medicalNotes}</strong>
            </span>
          </div>
        )}

        <div>
          <label htmlFor="rider-address" className="block text-xs font-semibold text-slate-700">
            Home Pickup Gate / Address
          </label>
          <input
            id="rider-address"
            type="text"
            required
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            placeholder="e.g. Golf Estate Gate B, GRA Phase 2"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
          />
        </div>

        <div className={`grid gap-3 ${tripType === TripType.ROUND_TRIP ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div>
            <label htmlFor="rider-pickup-time" className="block text-xs font-semibold text-slate-700">
              {tripType === TripType.PICK_UP ? 'Party Pickup Time' : 'Home Departure Time'}
            </label>
            <input
              id="rider-pickup-time"
              type="time"
              required
              value={pickupTime}
              onChange={(e) => setPickupTime(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>
          {tripType === TripType.ROUND_TRIP && (
            <div>
              <label htmlFor="rider-return-time" className="block text-xs font-semibold text-slate-700">
                Return Pickup Time
              </label>
              <input
                id="rider-return-time"
                type="time"
                required
                value={returnTime}
                onChange={(e) => setReturnTime(e.target.value)}
