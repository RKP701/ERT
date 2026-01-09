export type SystemStatus = 'NORMAL' | 'EMERGENCY';

export type PersonType = 'employee' | 'visitor' | 'unknown';

export type ZoneId = 'zone-a' | 'zone-b' | 'zone-c' | 'zone-d';

export interface Person {
  id: string;
  name: string;
  type: PersonType;
  department?: string;
  currentZone: ZoneId | null;
  isInside: boolean;
  entryTime?: Date;
  exitTime?: Date;
  photoUrl?: string;
}

export interface Zone {
  id: ZoneId;
  name: string;
  floor: number;
  occupancy: number;
  capacity: number;
  hasFire: boolean;
  isEvacuated: boolean;
}

export interface EmergencySnapshot {
  timestamp: Date;
  totalInside: number;
  employeesInside: number;
  visitorsInside: number;
  affectedZone: ZoneId;
  zoneOccupancy: Record<ZoneId, number>;
}

export interface OccupancyMetrics {
  totalEmployees: number;
  employeesInside: number;
  employeesOutside: number;
  visitorsInside: number;
  unknownInside: number;
  totalInside: number;
  totalOutside: number;
}

export interface EvacuationProgress {
  startTime: Date;
  initialCount: number;
  evacuatedCount: number;
  remainingCount: number;
  evacuationRate: number; // people per minute
  estimatedTimeRemaining: number; // minutes
}

export interface Alert {
  id: string;
  type: 'fire' | 'evacuation' | 'entry' | 'exit' | 'system';
  severity: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: Date;
  zone?: ZoneId;
  acknowledged: boolean;
}

export interface ActivityLog {
  id: string;
  action: 'entry' | 'exit' | 'zone_change' | 'fire_detected' | 'fire_cleared' | 'emergency_start' | 'emergency_end';
  personId?: string;
  personName?: string;
  personType?: PersonType;
  fromZone?: ZoneId;
  toZone?: ZoneId;
  timestamp: Date;
  details?: string;
}
