import { useCallback, useEffect, useState } from 'react';
import {
  formatCurrentTime,
  formatShortDate,
  generatePin,
  INITIAL_STATE,
  mapNeighborhoodToFilter,
  STORAGE_KEY,
} from '../data/seedData';
import {
  AppState,
  CarpoolRide,
  ChildProfile,
  GateStep,
  ParentProfile,
  PartyInvite,
  RiderDispatch,
  RiderStatus,
  TripType,
  VettedRider,
} from '../types';

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed || !Array.isArray(parsed.parties) || !Array.isArray(parsed.carpools)) {
      return INITIAL_STATE;
    }
    return {
      parties: parsed.parties,
      carpools: parsed.carpools,
      riderDispatches: Array.isArray(parsed.riderDispatches) ? parsed.riderDispatches : [],
      children: Array.isArray(parsed.children) ? parsed.children : INITIAL_STATE.children,
      parent: parsed.parent ? { ...INITIAL_STATE.parent, ...parsed.parent } : INITIAL_STATE.parent,
    };
  } catch {
    return INITIAL_STATE;
  }
}

export interface NewPartyInput {
  title: string;
  childInvited: string;
  isoDate: string;
  timeRange: string;
  neighborhood: string;
  venue: string;
  hostName: string;
  hostPhone: string;
  notes?: string;
}

export interface NewCarpoolInput {
  driverName: string;
  driverPhone: string;
  vehicle: string;
  vehicleColor: string;
  plateNumber: string;
  neighborhood: string;
  departureTime: string;
  partyId?: string;
  partyTitle: string;
  totalSeats: number;
}

export interface BookRiderInput {
  rider: VettedRider;
  tripType: TripType;
  childName: string;
  partyId?: string;
  partyTitle: string;
  partyVenue: string;
  pickupAddress: string;
  pickupTime: string;
  returnTime?: string;
  notes?: string;
}

export function usePartyPassStore() {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const togglePartyApproval = useCallback((partyId: string) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((party) => {
        if (party.id !== partyId) return party;
        const nextApproved = !party.approved;
        return {
          ...party,
          approved: nextApproved,
          pin: party.pin || generatePin(),
          gateStep: nextApproved ? party.gateStep : GateStep.EN_ROUTE,
          timestamps: nextApproved
            ? {
                ...party.timestamps,
                enRoute:
                  party.timestamps.enRoute === 'Pending approval'
                    ? formatCurrentTime()
                    : party.timestamps.enRoute,
              }
            : { enRoute: 'Pending approval' },
        };
      }),
    }));
  }, []);

  const addParty = useCallback((input: NewPartyInput) => {
    const newParty: PartyInvite = {
      id: `party_${Date.now()}`,
      title: input.title.trim(),
      childInvited: input.childInvited,
      dateLabel: formatShortDate(input.isoDate),
      isoDate: input.isoDate,
      timeRange: input.timeRange.trim(),
      neighborhood: input.neighborhood,
      venue: input.venue.trim(),
      hostName: input.hostName.trim(),
      hostPhone: input.hostPhone.trim(),
      notes: input.notes?.trim() || undefined,
      approved: false,
      pin: generatePin(),
      gateStep: GateStep.EN_ROUTE,
      timestamps: {
        enRoute: 'Pending approval',
      },
      assignedRideId: null,
      isCustom: true,
    };

    setState((prev) => ({
      ...prev,
      parties: [newParty, ...prev.parties],
    }));
    return newParty;
  }, []);

  const deleteParty = useCallback((partyId: string) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.filter((p) => p.id !== partyId),
      carpools: prev.carpools.map((r) => (r.partyId === partyId ? { ...r, partyId: undefined } : r)),
    }));
  }, []);

  const requestCarpoolSeat = useCallback((rideId: string, childName: string) => {
    setState((prev) => {
      const targetRide = prev.carpools.find((r) => r.id === rideId);
      if (!targetRide || targetRide.requested || targetRide.seatsLeft <= 0) return prev;

      const updatedCarpools = prev.carpools.map((ride) =>
        ride.id === rideId
          ? {
              ...ride,
              seatsLeft: Math.max(0, ride.seatsLeft - 1),
              requested: true,
              requestedForChild: childName,
              driverStatus: 'pending_approval' as const,
            }
          : ride
      );

      const updatedParties = prev.parties.map((party) => {
        if (targetRide.partyId && party.id === targetRide.partyId) {
          return { ...party, assignedRideId: rideId };
        }
        return party;
      });

      return {
        ...prev,
        carpools: updatedCarpools,
        parties: updatedParties,
      };
    });
  }, []);

  const cancelCarpoolSeat = useCallback((rideId: string) => {
    setState((prev) => {
      const targetRide = prev.carpools.find((r) => r.id === rideId);
      if (!targetRide || !targetRide.requested) return prev;

      const updatedCarpools = prev.carpools.map((ride) =>
        ride.id === rideId
          ? {
              ...ride,
              seatsLeft: Math.min(ride.totalSeats, ride.seatsLeft + 1),
              requested: false,
              requestedForChild: undefined,
              driverStatus: 'available' as const,
            }
          : ride
      );

      const updatedParties = prev.parties.map((party) =>
        party.assignedRideId === rideId ? { ...party, assignedRideId: null } : party
      );

      return {
        ...prev,
        carpools: updatedCarpools,
        parties: updatedParties,
      };
    });
  }, []);

  const addCarpoolOffer = useCallback((input: NewCarpoolInput) => {
    const newRide: CarpoolRide = {
      id: `ride_${Date.now()}`,
      driverName: input.driverName.trim(),
      driverPhone: input.driverPhone.trim(),
      vehicle: input.vehicle.trim(),
      vehicleColor: input.vehicleColor.trim(),
      plateNumber: input.plateNumber.trim().toUpperCase(),
      neighborhood: input.neighborhood,
      filterKey: mapNeighborhoodToFilter(input.neighborhood),
      departureTime: input.departureTime.trim(),
      partyId: input.partyId || undefined,
      partyTitle: input.partyTitle.trim(),
      totalSeats: input.totalSeats,
      seatsLeft: input.totalSeats,
      requested: false,
      driverStatus: 'available',
      isCustom: true,
    };

    setState((prev) => ({
      ...prev,
      carpools: [newRide, ...prev.carpools],
    }));
    return newRide;
  }, []);

  const advanceGateStep = useCallback(
    (partyId: string, enteredPin: string): boolean => {
      const target = state.parties.find((p) => p.id === partyId);
      if (!target || target.pin !== enteredPin.trim()) return false;
      if (target.gateStep === GateStep.PICKED_UP) return true;

      const now = formatCurrentTime();
      const nextStep: GateStep =
        target.gateStep === GateStep.EN_ROUTE ? GateStep.CHECKED_IN : GateStep.PICKED_UP;

      setState((prev) => ({
        ...prev,
        parties: prev.parties.map((p) => {
          if (p.id !== partyId || p.gateStep === GateStep.PICKED_UP) return p;
          return {
            ...p,
            gateStep: nextStep,
            timestamps:
              nextStep === GateStep.CHECKED_IN
                ? { ...p.timestamps, checkedIn: now }
                : { ...p.timestamps, pickedUp: now },
          };
        }),
      }));
      return true;
    },
    [state.parties]
  );

  const bookRider = useCallback(
    (input: BookRiderInput): RiderDispatch => {
      const linkedParty = input.partyId
        ? state.parties.find((p) => p.id === input.partyId)
        : undefined;
      const fareMultiplier = input.tripType === TripType.ROUND_TRIP ? 1.8 : 1;
      const estimatedFareNgn = Math.round((input.rider.estimatedFareNgn * fareMultiplier) / 100) * 100;
      const now = formatCurrentTime();
      const dispatch: RiderDispatch = {
        id: `dispatch_${Date.now()}`,
        riderId: input.rider.id,
        riderName: input.rider.name,
        riderPhone: input.rider.phone,
        vehicle: input.rider.vehicle,
        vehicleColor: input.rider.vehicleColor,
        plateNumber: input.rider.plateNumber,
        tripType: input.tripType,
        childName: input.childName,
        partyId: input.partyId || undefined,
        partyTitle: input.partyTitle.trim(),
        partyVenue: input.partyVenue.trim(),
        pickupAddress: input.pickupAddress.trim(),
        pickupTime: input.pickupTime.trim(),
        returnTime: input.returnTime?.trim() || undefined,
        estimatedFareNgn,
        notes: input.notes?.trim() || undefined,
        gatePin: linkedParty?.pin || generatePin(),
        status: RiderStatus.DISPATCHED,
        createdAt: now,
        lastUpdatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        riderDispatches: [dispatch, ...prev.riderDispatches],
        parties: prev.parties.map((p) =>
          input.partyId && p.id === input.partyId
            ? { ...p, assignedDispatchId: dispatch.id }
            : p
        ),
      }));

      return dispatch;
    },
    [state.parties]
  );

  const advanceRiderStatus = useCallback((dispatchId: string) => {
    const now = formatCurrentTime();
    setState((prev) => ({
      ...prev,
      riderDispatches: prev.riderDispatches.map((d) => {
        if (d.id !== dispatchId || d.status >= RiderStatus.COMPLETED) return d;
        return {
          ...d,
          status: (d.status + 1) as RiderStatus,
          lastUpdatedAt: now,
        };
      }),
    }));
  }, []);

  const cancelRiderDispatch = useCallback((dispatchId: string) => {
    setState((prev) => ({
      ...prev,
      riderDispatches: prev.riderDispatches.filter((d) => d.id !== dispatchId),
      parties: prev.parties.map((p) =>
        p.assignedDispatchId === dispatchId ? { ...p, assignedDispatchId: null } : p
      ),
    }));
  }, []);

  const resetGateStatus = useCallback((partyId: string) => {
    setState((prev) => ({
      ...prev,
      parties: prev.parties.map((p) =>
        p.id === partyId
          ? {
              ...p,
              gateStep: GateStep.EN_ROUTE,
              timestamps: { enRoute: formatCurrentTime() },
            }
          : p
      ),
    }));
  }, []);

  const updateParentProfile = useCallback((updates: Partial<ParentProfile>) => {
    setState((prev) => ({
      ...prev,
      parent: { ...prev.parent, ...updates },
    }));
  }, []);

  const addChild = useCallback((child: Omit<ChildProfile, 'id'>) => {
    const newChild: ChildProfile = {
      ...child,
      id: `child_${Date.now()}`,
      name: child.name.trim(),
      school: child.school.trim(),
      medicalNotes: child.medicalNotes.trim() || 'No known allergies',
    };
    setState((prev) => ({
      ...prev,
      children: [...prev.children, newChild],
    }));
  }, []);

  const deleteChild = useCallback((childId: string) => {
    setState((prev) => ({
      ...prev,
      children: prev.children.filter((c) => c.id !== childId),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setState(INITIAL_STATE);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
    } catch {
      // ignore
    }
  }, []);

  return {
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
  };
}
