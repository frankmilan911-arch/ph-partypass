import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Car,
  CarFront,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import {
  copyTextSafely,
  FILTER_OPTIONS,
  formatNaira,
  formatTripType,
  NEIGHBORHOOD_OPTIONS,
  VETTED_RIDERS,
} from '../data/seedData';
import { NewCarpoolInput } from '../hooks/usePartyPassStore';
import {
  CarpoolRide,
  ChildProfile,
  NeighborhoodFilter,
  PartyInvite,
  RiderDispatch,
  RiderStatus,
} from '../types';
import { BottomSheet } from './BottomSheet';

interface CarpoolTabProps {
  carpools: CarpoolRide[];
  riderDispatches: RiderDispatch[];
  parties: PartyInvite[];
  childrenList: ChildProfile[];
  parentName: string;
  parentPhone: string;
  onRequestSeat: (rideId: string, childName: string) => void;
  onCancelSeat: (rideId: string) => void;
  onAddCarpool: (input: NewCarpoolInput) => void;
  onOpenBookRider: (opts?: { partyId?: string; riderId?: string }) => void;
  onAdvanceRiderStatus: (dispatchId: string) => void;
  onCancelRiderDispatch: (dispatchId: string) => void;
  onNotify: (msg: string) => void;
}

type RidesSubTab = 'riders' | 'carpools';

const RIDER_STEPS: Array<{ status: RiderStatus; label: string }> = [
  { status: RiderStatus.DISPATCHED, label: 'Dispatched' },
  { status: RiderStatus.EN_ROUTE_PICKUP, label: 'Heading to Pickup' },
  { status: RiderStatus.ON_BOARD, label: 'Child On Board' },
  { status: RiderStatus.COMPLETED, label: 'Completed' },
];

export function CarpoolTab({
  carpools,
  riderDispatches,
  parties,
  childrenList,
  parentName,
  parentPhone,
  onRequestSeat,
  onCancelSeat,
  onAddCarpool,
  onOpenBookRider,
  onAdvanceRiderStatus,
  onCancelRiderDispatch,
  onNotify,
}: CarpoolTabProps) {
  const [subTab, setSubTab] = useState<RidesSubTab>('riders');
  const [neighborhoodFilter, setNeighborhoodFilter] = useState<NeighborhoodFilter>('All');
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [pendingRide, setPendingRide] = useState<CarpoolRide | null>(null);
  const [selectedChild, setSelectedChild] = useState(childrenList[0]?.name || 'Amara Okafor');

  // Offer Carpool Form State
  const [driverName, setDriverName] = useState(parentName);
  const [driverPhone, setDriverPhone] = useState(parentPhone);
  const [vehicle, setVehicle] = useState('Toyota Corolla');
  const [vehicleColor, setVehicleColor] = useState('Silver');
  const [plateNumber, setPlateNumber] = useState('PHC-');
  const [departureArea, setDepartureArea] = useState(NEIGHBORHOOD_OPTIONS[0]);
  const [departureTime, setDepartureTime] = useState('13:30');
  const [partyId, setPartyId] = useState(parties[0]?.id || '');
  const [totalSeats, setTotalSeats] = useState(2);
  const [formError, setFormError] = useState('');

  const filteredRides = useMemo(() => {
    if (neighborhoodFilter === 'All') return carpools;
    return carpools.filter((ride) => ride.filterKey === neighborhoodFilter);
  }, [carpools, neighborhoodFilter]);

  const format12Hr = (val: string) => {
    if (!val) return '';
    const [hStr, mStr] = val.split(':');
    const h = Number(hStr);
    if (Number.isNaN(h)) return val;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${mStr} ${suffix}`;
  };

  const handleConfirmRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingRide) return;
    onRequestSeat(pendingRide.id, selectedChild);
    onNotify(`Seat requested with ${pendingRide.driverName} for ${selectedChild}.`);
    setPendingRide(null);
  };

  const handleOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName.trim() || !vehicle.trim() || !plateNumber.trim()) {
      setFormError('Please enter your name, vehicle model, and plate number.');
      return;
    }

    const chosenParty = parties.find((p) => p.id === partyId);
    onAddCarpool({
      driverName,
      driverPhone,
      vehicle,
      vehicleColor,
      plateNumber,
      neighborhood: departureArea,
      departureTime: format12Hr(departureTime),
      partyId: chosenParty?.id,
      partyTitle: chosenParty?.title || 'Local Party Drop-Off',
      totalSeats: Number(totalSeats),
    });

    setIsOfferOpen(false);
    setSubTab('carpools');
    setFormError('');
    setPlateNumber('PHC-');
    onNotify('Your carpool offer is now visible to verified parents.');
  };

  const handleCopyDispatch = async (dispatch: RiderDispatch) => {
    const text = `PH PartyPass Rider Dispatch\nRider: ${dispatch.riderName} (${dispatch.riderPhone})\nVehicle: ${dispatch.vehicleColor} ${dispatch.vehicle} · ${dispatch.plateNumber}\nChild: ${dispatch.childName}\nTrip: ${formatTripType(dispatch.tripType)}\nPickup: ${dispatch.pickupAddress} (${dispatch.pickupTime})\nParty: ${dispatch.partyTitle} — ${dispatch.partyVenue}\nGate PIN: ${dispatch.gatePin}`;
    await copyTextSafely(text);
    onNotify('Rider details & Gate PIN copied.');
  };

  const nextStatusButtonLabel = (status: RiderStatus): string => {
    if (status === RiderStatus.DISPATCHED) return 'Mark Heading to Pickup';
    if (status === RiderStatus.EN_ROUTE_PICKUP) return 'Mark Child On Board';
    return 'Mark Completed';
  };

  return (
    <div className="fade-enter space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 text-balance">
            Rides & Carpools
          </h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Call a vetted rider for pickup & drop-off or share seats with Port Harcourt parents
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenBookRider()}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 active:scale-[0.98] sm:flex-none whitespace-nowrap"
          >
            <CarFront className="h-4 w-4" />
            Call a Rider
          </button>

          <button
            type="button"
            onClick={() => {
              setDriverName(parentName);
              setDriverPhone(parentPhone);
              setPartyId(parties[0]?.id || '');
              setIsOfferOpen(true);
            }}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:flex-none whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            Offer Seat
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div
        className="inline-flex w-full rounded-xl bg-slate-200/70 p-1 sm:w-auto"
        role="tablist"
        aria-label="Choose ride type"
      >
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'riders'}
          onClick={() => setSubTab('riders')}
          className={`min-h-[40px] flex-1 rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap sm:flex-none tabular-nums ${
            subTab === 'riders'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Vetted Riders ({VETTED_RIDERS.length}
          {riderDispatches.length > 0 ? ` · ${riderDispatches.length} Active` : ''})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'carpools'}
          onClick={() => setSubTab('carpools')}
          className={`min-h-[40px] flex-1 rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap sm:flex-none tabular-nums ${
            subTab === 'carpools'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Parent Carpools ({carpools.length})
        </button>
      </div>

      {subTab === 'riders' ? (
        <div className="space-y-6">
          {/* Active Rider Dispatches */}
          {riderDispatches.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-display text-base font-bold text-slate-900">
                Active Rider Pickups & Drop-offs ({riderDispatches.length})
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {riderDispatches.map((dispatch) => {
                  const isCompleted = dispatch.status === RiderStatus.COMPLETED;
                  const currentLabel =
                    RIDER_STEPS.find((s) => s.status === dispatch.status)?.label || 'Dispatched';

                  return (
                    <article
                      key={dispatch.id}
                      className="flex flex-col rounded-2xl border border-emerald-200 bg-white p-4 shadow-[0_2px_8px_rgba(5,150,105,0.06)] sm:p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-emerald-700">
                            {formatTripType(dispatch.tripType)} · {currentLabel}
                          </p>
                          <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                            {dispatch.riderName}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {dispatch.vehicleColor} {dispatch.vehicle} ·{' '}
                            <span className="font-mono font-semibold text-slate-700">
                              {dispatch.plateNumber}
                            </span>
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <span className="block font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {formatNaira(dispatch.estimatedFareNgn)}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-emerald-700 tabular-nums">
                            PIN {dispatch.gatePin}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700">
                        <p className="font-semibold text-slate-900">
                          Passenger: {dispatch.childName}
                        </p>
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>
                            {dispatch.pickupAddress} <ArrowRight className="inline h-3 w-3 text-slate-400" />{' '}
                            {dispatch.partyVenue}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="tabular-nums">
                            Pickup {dispatch.pickupTime}
                            {dispatch.returnTime ? ` · Return ${dispatch.returnTime}` : ''} · Updated{' '}
                            {dispatch.lastUpdatedAt}
                          </span>
                        </div>
                        {dispatch.notes && (
                          <p className="pt-1 text-slate-500">{dispatch.notes}</p>
                        )}
                      </div>

                      {/* 4-Step progress bar */}
                      <div className="mt-4 grid grid-cols-4 gap-1.5" aria-label="Trip progress">
                        {RIDER_STEPS.map((step) => {
                          const filled = dispatch.status >= step.status;
                          return (
                            <div key={step.status} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full transition-colors ${
                                  filled ? 'bg-emerald-600' : 'bg-slate-200'
                                }`}
                              />
                              <p
                                className={`truncate text-[10px] font-medium ${
                                  filled ? 'text-emerald-800' : 'text-slate-400'
                                }`}
                              >
                                {step.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <a
                          href={`tel:${dispatch.riderPhone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call Rider
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyDispatch(dispatch)}
                          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </button>
                      </div>

                      <div className="mt-2 flex gap-2">
                        {isCompleted ? (
                          <div className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 text-xs font-semibold text-emerald-800">
                            <Check className="h-4 w-4 stroke-[2.5]" />
                            Child Delivered Safely
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              onAdvanceRiderStatus(dispatch.id);
                              onNotify(`Rider status updated for ${dispatch.childName}.`);
                            }}
                            className="min-h-[40px] flex-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                          >
                            {nextStatusButtonLabel(dispatch.status)}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onCancelRiderDispatch(dispatch.id);
                            onNotify(`Cancelled ride with ${dispatch.riderName}.`);
                          }}
                          className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50 hover:text-red-600"
                        >
                          {isCompleted ? 'Remove' : 'Cancel'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Vetted Riders Directory */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-slate-900">
                Available Vetted Riders
              </h2>
              <span className="text-xs text-slate-500">Tap Call or Book instantly</span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {VETTED_RIDERS.map((rider) => (
                <article
                  key={rider.id}
                  className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span className="font-medium truncate">{rider.role}</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                        {rider.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {rider.vehicleColor} {rider.vehicle} ·{' '}
                        <span className="font-mono font-semibold text-slate-700">
                          {rider.plateNumber}
                        </span>
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="block font-mono text-base font-bold text-slate-900 tabular-nums">
                        {formatNaira(rider.estimatedFareNgn)}
                      </span>
                      <span className="text-[11px] text-slate-500">one-way est.</span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {rider.rating} ({rider.completedTrips} trips)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Near {rider.baseArea}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-emerald-700">{rider.etaLabel}</span>
                  </div>

                  <div className="mt-auto flex gap-2.5 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenBookRider({ riderId: rider.id })}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
                    >
                      <CarFront className="h-4 w-4" />
                      Book Rider
                    </button>
                    <a
                      href={`tel:${rider.phone.replace(/\s+/g, '')}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
                    >
                      <Phone className="h-4 w-4" />
                      Call
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Neighborhood interactive filter bar */}
          <div
            className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
            role="group"
            aria-label="Filter carpools by neighborhood"
          >
            {FILTER_OPTIONS.map((area) => {
              const active = neighborhoodFilter === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setNeighborhoodFilter(area)}
                  className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {area}
                </button>
              );
            })}
          </div>

          {filteredRides.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <Car className="mx-auto h-9 w-9 text-slate-400" />
              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                No carpools from {neighborhoodFilter} yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Call a vetted rider instead or offer your own open seats.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredRides.map((ride) => (
                <article
                  key={ride.id}
                  className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span className="font-medium">Verified Parent Driver</span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-bold text-slate-900">
                        {ride.driverName}
                      </h2>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {ride.vehicleColor} {ride.vehicle} ·{' '}
                        <span className="font-mono text-xs font-medium text-slate-700">
                          {ride.plateNumber}
                        </span>
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span
                        className={`block font-display text-xl font-bold tabular-nums ${
                          ride.seatsLeft > 0 ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {ride.seatsLeft}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {ride.seatsLeft === 1 ? 'seat left' : 'seats left'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-sm text-slate-700">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                      <span>
                        Leaving <span className="font-medium text-slate-900">{ride.neighborhood}</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="tabular-nums">Departs {ride.departureTime}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 shrink-0 text-slate-400" />
                      <span className="truncate">Heading to {ride.partyTitle}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 shrink-0 text-slate-400" />
                      <a
                        href={`tel:${ride.driverPhone.replace(/\s+/g, '')}`}
                        className="font-mono text-xs font-medium text-emerald-700 hover:underline tabular-nums"
                      >
                        {ride.driverPhone}
                      </a>
                    </div>
                  </div>

                  <div className="mt-auto pt-4">
                    {ride.requested ? (
                      <div className="space-y-2">
                        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                          <div>
                            <p className="font-semibold">
                              Seat Requested (Pending Driver Approval)
                            </p>
                            {ride.requestedForChild && (
                              <p className="mt-0.5 text-amber-800/90">
                                Reserved for {ride.requestedForChild}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <a
                            href={`tel:${ride.driverPhone.replace(/\s+/g, '')}`}
                            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            Call Driver
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              onCancelSeat(ride.id);
                              onNotify(`Cancelled seat request with ${ride.driverName}.`);
                            }}
                            className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                          >
                            Cancel Request
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          disabled={ride.seatsLeft <= 0}
                          onClick={() => {
                            setSelectedChild(childrenList[0]?.name || 'Amara Okafor');
                            setPendingRide(ride);
                          }}
                          className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
                            ride.seatsLeft > 0
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'cursor-not-allowed bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Car className="h-4 w-4" />
                          {ride.seatsLeft > 0 ? 'Request Seat' : 'Vehicle Full'}
                        </button>
                        <a
                          href={`tel:${ride.driverPhone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                        >
                          <Phone className="h-4 w-4" />
                          Call
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Request Seat Child Confirmation Modal */}
      <BottomSheet
        open={Boolean(pendingRide)}
        onClose={() => setPendingRide(null)}
        title="Request Carpool Seat"
        subtitle={
          pendingRide
            ? `${pendingRide.driverName} · ${pendingRide.vehicle} leaving ${pendingRide.neighborhood} at ${pendingRide.departureTime}`
            : ''
        }
      >
        <form onSubmit={handleConfirmRequest} className="space-y-4">
          <div>
            <label htmlFor="carpool-child" className="block text-xs font-semibold text-slate-700">
              Which child needs this ride?
            </label>
            <select
              id="carpool-child"
              value={selectedChild}
              onChange={(e) => setSelectedChild(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {childrenList.map((child) => (
                <option key={child.id} value={child.name}>
                  {child.name} (Age {child.age})
                </option>
              ))}
            </select>
          </div>

          <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-900">
            Once requested, this driver will be listed as the assigned chaperone on your Gate PIN
            pass while pending their confirmation.
          </p>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setPendingRide(null)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Confirm Request
            </button>
          </div>
        </form>
      </BottomSheet>

      {/* Offer Carpool Seat Form */}
      <BottomSheet
        open={isOfferOpen}
        onClose={() => {
          setIsOfferOpen(false);
          setFormError('');
        }}
        title="Offer Carpool Seat"
        subtitle="Share open seats with trusted parents heading to the same party."
      >
        <form onSubmit={handleOfferSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="offer-driver" className="block text-xs font-semibold text-slate-700">
                Driver Name
              </label>
              <input
                id="offer-driver"
                type="text"
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="offer-phone" className="block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                id="offer-phone"
                type="tel"
                required
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="offer-vehicle" className="block text-xs font-semibold text-slate-700">
                Vehicle Model
              </label>
              <input
                id="offer-vehicle"
                type="text"
                required
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                placeholder="Toyota RAV4"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="offer-color" className="block text-xs font-semibold text-slate-700">
                Color
              </label>
              <input
                id="offer-color"
                type="text"
                required
                value={vehicleColor}
                onChange={(e) => setVehicleColor(e.target.value)}
                placeholder="White"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="offer-plate" className="block text-xs font-semibold text-slate-700">
                Plate Number
              </label>
              <input
                id="offer-plate"
                type="text"
                required
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="PHC-315-JK"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label htmlFor="offer-area" className="block text-xs font-semibold text-slate-700">
                Leaving From
              </label>
              <select
                id="offer-area"
                value={departureArea}
                onChange={(e) => setDepartureArea(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {NEIGHBORHOOD_OPTIONS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="offer-time" className="block text-xs font-semibold text-slate-700">
                Departure
              </label>
              <input
                id="offer-time"
                type="time"
                required
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              />
            </div>
            <div>
              <label htmlFor="offer-seats" className="block text-xs font-semibold text-slate-700">
                Open Seats
              </label>
              <select
                id="offer-seats"
                value={totalSeats}
                onChange={(e) => setTotalSeats(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'seat' : 'seats'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="offer-party" className="block text-xs font-semibold text-slate-700">
              Destination Party
            </label>
            <select
              id="offer-party"
              value={partyId}
              onChange={(e) => setPartyId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              {parties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.neighborhood})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsOfferOpen(false)}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Post Ride
            </button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
