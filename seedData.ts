import { AppState, EmergencyNumber, GateStep, TripType, VettedRider } from '../types';

export const STORAGE_KEY = 'ph_partypass_state_v1';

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
    name: 'Mrs. Chioma Okafor',
    phone: '+234 803 720 4418',
    estateArea: 'Golf Estate, GRA Phase 2, Port Harcourt',
    verificationLabel: 'NIN & Estate Verified',
    verifiedSince: 'Member since Jan 2025',
    avatarUrl: '/src/assets/images/parent_avatar_chioma_1797863864133.jpg',
    secondaryGuardianName: 'Mr. Emeka Okafor',
    secondaryGuardianPhone: '+234 803 720 9901',
    secondaryGuardianRelation: 'Father / Emergency Contact',
  },
  children: [
    {
      id: 'child_amara',
      name: 'Amara Okafor',
      age: 8,
      school: 'Greenoak International School, GRA',
      medicalNotes: 'Peanut allergy — carries EpiPen in side pocket',
      hasCriticalAllergy: true,
    },
    {
      id: 'child_somto',
      name: 'Somto Okafor',
      age: 6,
      school: 'Bereton Montessori School, Old GRA',
      medicalNotes: 'Mild asthma — blue inhaler packed inside backpack',
      hasCriticalAllergy: false,
    },
  ],
  parties: [
    {
      id: 'party_chidera',
      title: 'Chidera’s 8th Birthday Splash',
      childInvited: 'Amara Okafor',
      dateLabel: 'Sat, 26 Dec',
      isoDate: '2026-12-26',
      timeRange: '2:00 PM – 5:30 PM',
      neighborhood: 'GRA Phase 2',
      venue: 'Polo Club Road Poolside Lounge',
      hostName: 'Mrs. Ngozi Eze',
      hostPhone: '+234 803 412 8891',
      notes: 'Lifeguard on duty. Please pack swimwear and a towel.',
      imageUrl: '/src/assets/images/party_pool_splash_1797863865514.jpg',
      imagePosition: 'object-center',
      approved: true,
      pin: '4829',
      gateStep: GateStep.EN_ROUTE,
      timestamps: {
        enRoute: '1:34 PM',
      },
      assignedRideId: 'ride_tamuno',
    },
    {
      id: 'party_zainab',
      title: 'Zainab’s Fun Day',
      childInvited: 'Somto Okafor',
      dateLabel: 'Sun, 27 Dec',
      isoDate: '2026-12-27',
      timeRange: '12:30 PM – 4:00 PM',
      neighborhood: 'Peter Odili Road',
      venue: 'Garden City Play Arena',
      hostName: 'Dr. Amina Bello',
      hostPhone: '+234 809 551 2044',
      notes: 'Indoor soft play & face painting. Grip socks provided at entry.',
      imageUrl: '/src/assets/images/party_fun_day_1797863864767.jpg',
      imagePosition: 'object-center',
      approved: false,
      pin: '7314',
      gateStep: GateStep.EN_ROUTE,
      timestamps: {
        enRoute: 'Pending approval',
      },
      assignedRideId: null,
    },
    {
      id: 'party_david',
      title: 'David’s Gaming Party',
      childInvited: 'Somto Okafor',
      dateLabel: 'Sat, 2 Jan',
      isoDate: '2027-01-02',
      timeRange: '3:00 PM – 6:30 PM',
      neighborhood: 'Ada George',
      venue: 'TechHub Arcade, Ada George Rd',
      hostName: 'Mr. Chukwuemeka Nnadi',
      hostPhone: '+234 812 770 3319',
      notes: 'Nut-free snacks ordered. Pickup gate closes sharply at 7:00 PM.',
      imageUrl: '/src/assets/images/party_gaming_zone_1797863865954.jpg',
      imagePosition: 'object-[18%_55%]',
      approved: true,
      pin: '6052',
      gateStep: GateStep.CHECKED_IN,
      timestamps: {
        enRoute: '2:28 PM',
        checkedIn: '3:06 PM',
      },
      assignedRideId: 'ride_wike_opara',
    },
  ],
  carpools: [
    {
      id: 'ride_tamuno',
      driverName: 'Mrs. Tamuno',
      driverPhone: '+234 803 882 1409',
      vehicle: 'Toyota Camry',
      vehicleColor: 'Silver',
      plateNumber: 'PHC-412-AB',
      neighborhood: 'GRA Phase 2',
      filterKey: 'GRA',
      departureTime: '1:30 PM',
      partyId: 'party_chidera',
      partyTitle: 'Chidera’s 8th Birthday Splash',
      totalSeats: 3,
      seatsLeft: 2,
      requested: true,
      requestedForChild: 'Amara Okafor',
      driverStatus: 'pending_approval',
    },
    {
      id: 'ride_dagogo',
      driverName: 'Mr. Dagogo',
      driverPhone: '+234 809 304 7762',
      vehicle: 'Honda CR-V',
      vehicleColor: 'Emerald',
      plateNumber: 'RVR-809-KD',
      neighborhood: 'Peter Odili Road',
      filterKey: 'Peter Odili',
      departureTime: '12:00 PM',
      partyId: 'party_zainab',
      partyTitle: 'Zainab’s Fun Day',
      totalSeats: 3,
      seatsLeft: 3,
      requested: false,
      driverStatus: 'available',
    },
    {
      id: 'ride_wike_opara',
      driverName: 'Mrs. Wike-Opara',
      driverPhone: '+234 818 221 9055',
      vehicle: 'Toyota Highlander',
      vehicleColor: 'Pearl White',
      plateNumber: 'RVR-231-GJ',
      neighborhood: 'Ada George',
      filterKey: 'Ada George',
      departureTime: '2:30 PM',
      partyId: 'party_david',
      partyTitle: 'David’s Gaming Party',
      totalSeats: 4,
      seatsLeft: 2,
      requested: true,
      requestedForChild: 'Somto Okafor',
      driverStatus: 'pending_approval',
    },
    {
      id: 'ride_ibim',
      driverName: 'Engr. Ibim',
      driverPhone: '+234 806 719 5328',
      vehicle: 'Lexus RX 350',
      vehicleColor: 'Charcoal',
      plateNumber: 'PHC-904-EY',
      neighborhood: 'Rumuola',
      filterKey: 'Rumuola',
      departureTime: '1:15 PM',
      partyId: 'party_chidera',
      partyTitle: 'Chidera’s 8th Birthday Splash',
      totalSeats: 2,
      seatsLeft: 1,
      requested: false,
      driverStatus: 'available',
    },
  ],
  riderDispatches: [],
};

export const VETTED_RIDERS: VettedRider[] = [
  {
    id: 'rider_ibiye',
    name: 'Mrs. Ibiye Warmate',
    role: 'Vetted Female Chauffeur',
    phone: '+234 803 611 4208',
    vehicle: 'Toyota Sienna',
    vehicleColor: 'Gold',
    plateNumber: 'PHC-509-TR',
    baseArea: 'GRA Phase 2',
    etaLabel: 'Available now',
    estimatedFareNgn: 4500,
    rating: '4.9',
    completedTrips: 142,
  },
  {
    id: 'rider_briggs',
    name: 'Mr. Tamunotonye Briggs',
    role: 'School-Run Partner',
    phone: '+234 809 442 8830',
    vehicle: 'Honda Pilot',
    vehicleColor: 'Navy Blue',
    plateNumber: 'RVR-672-PL',
    baseArea: 'Old GRA',
    etaLabel: '6 mins away',
    estimatedFareNgn: 5000,
    rating: '4.9',
    completedTrips: 198,
  },
  {
    id: 'rider_osaze',
    name: 'Mr. Osaze Okorodudu',
    role: 'Verified Family Rider',
    phone: '+234 812 908 1154',
    vehicle: 'Kia Sorento',
    vehicleColor: 'Pearl White',
    plateNumber: 'PHC-218-KM',
    baseArea: 'Peter Odili Road',
    etaLabel: '9 mins away',
    estimatedFareNgn: 4200,
    rating: '4.8',
    completedTrips: 116,
  },
  {
    id: 'rider_adaeze',
    name: 'Ms. Adaeze Nwosu',
    role: 'Estate Shuttle Driver',
    phone: '+234 806 554 7129',
    vehicle: 'Toyota Corolla',
    vehicleColor: 'Silver',
    plateNumber: 'RVR-334-AB',
    baseArea: 'Ada George',
    etaLabel: 'Available now',
    estimatedFareNgn: 3800,
    rating: '4.9',
    completedTrips: 94,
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
    id: 'em_estate',
    label: 'Golf Estate Security Gate',
    detail: '24/7 Estate Rapid Response (GRA Phase 2)',
    phone: '+234 803 990 1122',
  },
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
