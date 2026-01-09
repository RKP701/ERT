import type { ZoneId } from './ert';

// Camera configuration
export interface CameraConfig {
  id: string;
  name: string;
  zone: ZoneId | 'exit' | 'entrance';
  zoneName: string;
  isActive: boolean;
  isExit?: boolean;
  streamUrl?: string; // For future RTSP integration
}

// Zone/Floor Plan configuration  
export interface ZoneConfig {
  id: ZoneId;
  name: string;
  floor: number;
  capacity: number;
  description?: string;
  color?: string;
}

// Emergency Exit configuration
export interface EmergencyExitConfig {
  id: string;
  name: string;
  floor: number;
  nearestZone: ZoneId;
  isAccessible: boolean; // Wheelchair accessible
  isPrimary: boolean; // Primary vs secondary exit
}

// Blind Spot configuration
export interface BlindSpotConfig {
  id: string;
  name: string;
  zone: ZoneId;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
}

// Employee configuration (live detection only - no stored face data)
export interface EmployeeConfig {
  id: string;
  name: string;
  department: string;
  email?: string;
  phone?: string;
  isERTMember: boolean;
  ertRole?: ERTRole;
  emergencyContact?: string;
}

// ERT Team roles
export type ERTRole = 
  | 'team_leader' 
  | 'floor_warden' 
  | 'search_rescue' 
  | 'first_aid' 
  | 'communication';

// ERT Team Member (extends employee with ERT-specific data)
export interface ERTMemberConfig extends EmployeeConfig {
  isERTMember: true;
  ertRole: ERTRole;
  assignedZones: ZoneId[];
  certifications?: string[];
  trainingDate?: Date;
}

// Alert Notification Settings
export interface AlertNotificationConfig {
  id: string;
  type: 'fire' | 'evacuation' | 'critical_rescue' | 'system';
  enabled: boolean;
  channels: AlertChannel[];
  recipients: 'all' | 'ert_only' | 'zone_specific';
  priority: 'low' | 'medium' | 'high' | 'critical';
  message?: string;
}

export type AlertChannel = 'sms' | 'push' | 'email' | 'intercom';

// Complete Configuration State
export interface ConfigurationState {
  cameras: CameraConfig[];
  zones: ZoneConfig[];
  emergencyExits: EmergencyExitConfig[];
  blindSpots: BlindSpotConfig[];
  employees: EmployeeConfig[];
  ertMembers: ERTMemberConfig[];
  alertSettings: AlertNotificationConfig[];
  lastUpdated: Date;
}

// ERT Role labels for display
export const ERT_ROLE_LABELS: Record<ERTRole, string> = {
  team_leader: 'Team Leader',
  floor_warden: 'Floor Warden',
  search_rescue: 'Search & Rescue',
  first_aid: 'First Aid',
  communication: 'Communications',
};

// Risk level labels for display
export const RISK_LEVEL_LABELS: Record<BlindSpotConfig['riskLevel'], string> = {
  low: 'Low Risk',
  medium: 'Medium Risk',
  high: 'High Risk',
};
