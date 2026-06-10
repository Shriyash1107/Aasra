export type SosIncidentStatus = 'Open' | 'Investigating' | 'Escalated' | 'Resolved';

export type SosIncident = {
  id: string;

  // References (kept as strings for MVP / no DB layer)
  rideId: string;
  passengerRef: string;
  driverRef: string;

  // Status
  status: SosIncidentStatus;

  // Location snapshot (MVP: store the request payload)
  location: {
    lat: number;
    lng: number;
    address?: string;
  };

  // Audit timestamps
  createdAt: Date;
  updatedAt: Date;

  // Who triggered the incident
  triggeredByUserRef: string;
};

