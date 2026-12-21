export enum TabId {
  PARTIES = 'parties',
  CARPOOL = 'carpool',
  GATE_PIN = 'gate_pin',
  PROFILE = 'profile',
}

export enum GateStep {
  EN_ROUTE = 1,
  CHECKED_IN = 2,
  PICKED_UP = 3,
}

export type NeighborhoodFilter = 'All' | 'GRA' | 'Peter Odili' | 'Ada George' | 'Rumuola';

export interface GateTimestamps {
  enRoute: string;
  checkedIn?: string;
  pickedUp?: string;
}

export interface PartyInvite {
  id: string;
  title: string;
  childInvited: string;
  dateLabel: string;
  isoDate: string;
  timeRange: string;
  neighborhood: string;
  venue: string;
  hostName: string;
  hostPhone: string;
  notes?: string;
  imageUrl?: string;
  imagePosition?: string;
  approved: boolean;
  pin: string;
  gateStep: GateStep;
  timestamps: GateTimestamps;
  assignedRideId?: string | null;
  assignedDispatchId?: string | null;
  isCustom?: boolean;
}

export enum TripType {
  DROP_OFF = 'drop_off',
  PICK_UP = 'pick_up',
  ROUND_TRIP = 'round_trip',
}

export enum RiderStatus {
  DISPATCHED = 1,
  EN_ROUTE_PICKUP = 2,
  ON_BOARD = 3,
  COMPLETED = 4,
}

export interface VettedRider {
  id: string;
  name: string;
  role: string;
  phone: string;
  vehicle: string;
  vehicleColor: string;
  plateNumber: string;
  baseArea: string;
  etaLabel: string;
  estimatedFareNgn: number;
  rating: string;
  completedTrips: number;
}

export interface RiderDispatch {
  id: string;
  riderId: string;
  riderName: string;
  riderPhone: string;
  vehicle: string;
  vehicleColor: string;
  plateNumber: string;
  tripType: TripType;
  childName: string;
  partyId?: string;
  partyTitle: string;
  partyVenue: string;
  pickupAddress: string;
  pickupTime: string;
  returnTime?: string;
  estimatedFareNgn: number;
  notes?: string;
  gatePin: string;
  status: RiderStatus;
  createdAt: string;
  lastUpdatedAt: string;
}

export interface CarpoolRide {
  id: string;
  driverName: string;
  driverPhone: string;
  vehicle: string;
  vehicleColor: string;
  plateNumber: string;
  neighborhood: string;
  filterKey: Exclude<NeighborhoodFilter, 'All'>;
  departureTime: string;
  partyId?: string;
  partyTitle: string;
  totalSeats: number;
  seatsLeft: number;
  requested: boolean;
  requestedForChild?: string;
  driverStatus: 'available' | 'pending_approval';
  isCustom?: boolean;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  school: string;
  medicalNotes: string;
  hasCriticalAllergy: boolean;
}

export interface ParentProfile {
  name: string;
  phone: string;
  estateArea: string;
  verificationLabel: string;
  verifiedSince: string;
  avatarUrl: string;
  secondaryGuardianName: string;
  secondaryGuardianPhone: string;
  secondaryGuardianRelation: string;
}

export interface EmergencyNumber {
  id: string;
  label: string;
  detail: string;
  phone: string;
}

export interface AppState {
  parties: PartyInvite[];
  carpools: CarpoolRide[];
  riderDispatches: RiderDispatch[];
  children: ChildProfile[];
  parent: ParentProfile;
}
