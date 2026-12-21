import { AppState, EmergencyNumber, GateStep, TripType, VettedRider } from '../types';

export const STORAGE_KEY = 'ph_partypass_state_v4';

export const NEIGHBORHOOD_OPTIONS = [
  'GRA Phase 2',
  'Peter Odili Road',
  'Ada George',
  'Rumuola',
  'Old GRA',
  'Trans Amadi',
];

export const FILTER_OPTIONS = ['All', 'GRA', 'Peter Odili', 'Ada George', 'Rumuola'] as const;

export const INITIAL_STATE: AppState = {
  parent: {
    name: 'Parent Account',
    phone: '+234 800 000 0000',
    estateArea: 'Port Harcourt',
    verificationLabel: 'Verified Parent',
    verifiedSince: 'Member',
    avatarUrl: 'https://ui-avatars.com',
    secondaryGuardianName: 'Emergency Contact',
    secondaryGuardianPhone: '+234 800 000 0000',
    secondaryGuardianRelation: 'Guardian',
  },
  children: [
    {
      id: 'child_1',
      name: 'My Child (Edit in Profile)',
      age: 8,
      school: 'Port Harcourt',
      medicalNotes: 'None',
      hasCriticalAllergy: false,
    },
  ],
  parties: [],
  carpools: [],
  riderDispatches: [],
};

export const VETTED_RIDERS: VettedRider[] = [
  {
    id: 'rider_default',
    name: 'Verified Partner Driver',
    role: 'Vetted Chauffeur',
    phone: '+234 800 000 0000',
    vehicle: 'Sedan',
    vehicleColor: 'Silver',
    plateNumber: 'PHC-000-AA',
    baseArea: 'GRA Phase 2',
    etaLabel: 'On Request',
    estimatedFareNgn: 4000,
    rating: '5.0',
    completedTrips: 0,
  },
];

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function formatTripType(type: TripType): string {
  if (type === TripType.DROP_OFF) return 'Drop-off Only';
  if (type === TripType.PICK_UP) return 'Pickup Only';
  return 'Round Trip (Drop-off & Pickup)';
}

export const EMERGENCY_CONTACTS: EmergencyNumber[] = [
  {
    id: 'em_police',
    label: 'Rivers State Police Control',
    detail: 'Emergency dispatch — Port Harcourt Metro',
    phone: '112',
  },
  {
    id: 'em_hospital',
    label: 'Braithwaite / RSUTH Emergency',
    detail: 'Old GRA Trauma & Pediatric Care',
    phone: '+234 842 301 0000',
  },
  {
    id: 'em_frsc',
    label: 'FRSC Road Safety PH',
    detail: 'Toll-free highway & carpool roadside aid',
    phone: '122',
  },
];

export function generatePin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('en-NG', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return 'Upcoming';
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function mapNeighborhoodToFilter(
  neighborhood: string
): 'GRA' | 'Peter Odili' | 'Ada George' | 'Rumuola' {
  const lower = neighborhood.toLowerCase();
  if (lower.includes('odili')) return 'Peter Odili';
  if (lower.includes('ada')) return 'Ada George';
  if (lower.includes('rumuola')) return 'Rumuola';
  return 'GRA';
}

export function buildWhatsAppSummary(state: AppState, singlePartyId?: string): string {
  const approved = state.parties.filter(
    (p) => p.approved && (!singlePartyId || p.id === singlePartyId)
  );

  if (approved.length === 0) {
    return `PH PartyPass — ${state.parent.name} (${state.parent.phone}). No approved Gate Passes active right now.`;
  }

  const lines: string[] = [
    `*PH PartyPass — Live Pickup Summary*`,
    `Parent: ${state.parent.name} (${state.parent.phone})`,
    `Area: ${state.parent.estateArea}`,
    ``,
  ];

  approved.forEach((party) => {
    const dispatch = state.riderDispatches.find((d) => d.id === party.assignedDispatchId);
    const ride = state.carpools.find((r) => r.id === party.assignedRideId);
    const child = state.children.find((c) => c.name === party.childInvited);
    const stepText =
      party.gateStep === GateStep.PICKED_UP
        ? 'Safely Picked Up'
        : party.gateStep === GateStep.CHECKED_IN
        ? 'Checked In at Party'
        : 'En Route';

    lines.push(`• *${party.title}*`);
    lines.push(`  Child: ${party.childInvited}`);
    if (child?.medicalNotes) {
      lines.push(`  Medical Note: ${child.medicalNotes}`);
    }
    lines.push(`  When: ${party.dateLabel}, ${party.timeRange}`);
    lines.push(`  Venue: ${party.venue}, ${party.neighborhood}`);
    lines.push(
      `  Ride: ${
        dispatch
          ? `${dispatch.riderName} — ${formatTripType(dispatch.tripType)} (${dispatch.vehicleColor} ${dispatch.vehicle}, ${dispatch.plateNumber}, ${dispatch.riderPhone})`
          : ride
          ? `${ride.driverName} (${ride.vehicleColor} ${ride.vehicle}, ${ride.plateNumber})`
          : 'Parent Drop-Off / Pickup'
      }`
    );
    lines.push(`  Gate PIN: *${party.pin}*`);
    lines.push(`  Status: ${stepText}`);
    lines.push(``);
  });

  lines.push(`Emergency Contact: ${state.parent.secondaryGuardianName} (${state.parent.secondaryGuardianPhone})`);
  return lines.join('\n');
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
