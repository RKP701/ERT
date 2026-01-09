export interface Camera {
  id: string;
  name: string;
  zone: import('./ert').ZoneId | 'exit' | 'entrance';
  zoneName: string;
  isActive: boolean;
  isExit?: boolean;
}

export interface Detection {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  label: string;
}

export interface CameraFeedState {
  isLoading: boolean;
  isModelLoading: boolean;
  error: string | null;
  detections: Detection[];
  personCount: number;
  fps: number;
}
