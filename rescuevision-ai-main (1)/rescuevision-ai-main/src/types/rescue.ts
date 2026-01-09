import type { ZoneId } from './ert';

// Camera zone can include entrance/exit
export type CameraZoneId = ZoneId | 'exit' | 'entrance';

// Posture detection types
export type PostureStatus = 'standing' | 'fallen' | 'stationary' | 'unknown';

export interface DetectedPerson {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  posture: PostureStatus;
  lastMovement: number; // timestamp
  centroid: { x: number; y: number };
}

export interface CriticalRescueTarget {
  id: string;
  zoneId: CameraZoneId;
  zoneName: string;
  status: PostureStatus;
  reason: string;
  detectedAt: Date;
  cameraId: string;
  cameraName: string;
  acknowledged: boolean;
}

// Notification types
export type NotificationType = 'general_evacuation' | 'ert_priority' | 'critical_rescue';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  recipients: 'ALL_USERS' | 'ERT_TEAM';
  timestamp: Date;
  metadata?: {
    zoneId?: CameraZoneId;
    zoneName?: string;
    status?: PostureStatus;
    targetId?: string;
  };
}
