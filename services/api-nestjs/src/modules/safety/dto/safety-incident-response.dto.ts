export type SafetyIncidentCategory =
  | 'Assault'
  | 'Robbery'
  | 'Theft'
  | 'Harassment'
  | 'Accident'
  | 'Other';

export type SafetyIncidentSeverity = 'Low' | 'Moderate' | 'High' | 'Critical';

export class SafetyIncident {
  id!: string;

  latitude!: number;
  longitude!: number;

  category!: SafetyIncidentCategory;
  severity!: SafetyIncidentSeverity;

  createdAt!: Date;
}

