import { SafetyIncidentCategory, SafetyIncidentSeverity } from '../dto/safety-incident-response.dto';

export type SafetyIncident = {
  id: string;
  latitude: number;
  longitude: number;
  category: SafetyIncidentCategory;
  severity: SafetyIncidentSeverity;
  createdAt: Date;
};

