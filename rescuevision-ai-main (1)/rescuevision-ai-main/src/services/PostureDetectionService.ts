import type { Detection } from '@/types/camera';
import type { PostureStatus, DetectedPerson } from '@/types/rescue';

/**
 * PostureDetectionService - Analyzes bounding boxes to detect posture
 * 
 * Algorithm:
 * - Standing: Height > Width (normal upright position)
 * - Fallen/Lying Down: Width > Height (person horizontal)
 * - Stationary: Centroid hasn't moved for > 5 seconds during emergency
 */

// Track person positions over time for stationary detection
const personTracker: Map<string, {
  centroid: { x: number; y: number };
  lastMovement: number;
  stationarySince: number | null;
}> = new Map();

// Threshold for movement detection (in pixels)
const MOVEMENT_THRESHOLD = 20;

// Time threshold for stationary detection (5 seconds in ms)
const STATIONARY_THRESHOLD = 5000;

/**
 * Detect posture from bounding box dimensions
 * Python-equivalent: detect_posture(box)
 */
export function detectPosture(detection: Detection): PostureStatus {
  const { width, height } = detection;
  const aspectRatio = height / width;

  // Fallen: Width > Height (aspect ratio < 1)
  // This indicates a horizontal/lying down position
  if (aspectRatio < 0.8) {
    return 'fallen';
  }

  // Standing: Height > Width (normal upright)
  if (aspectRatio > 1.2) {
    return 'standing';
  }

  // In between - could be sitting or transitioning
  return 'unknown';
}

/**
 * Calculate centroid of bounding box
 */
export function calculateCentroid(detection: Detection): { x: number; y: number } {
  return {
    x: detection.x + detection.width / 2,
    y: detection.y + detection.height / 2,
  };
}

/**
 * Check if person has been stationary
 */
export function checkStationary(
  personId: string,
  centroid: { x: number; y: number },
  isEmergency: boolean
): { isStationary: boolean; stationaryDuration: number } {
  const now = Date.now();
  const tracked = personTracker.get(personId);

  if (!tracked) {
    // First detection of this person
    personTracker.set(personId, {
      centroid,
      lastMovement: now,
      stationarySince: isEmergency ? now : null,
    });
    return { isStationary: false, stationaryDuration: 0 };
  }

  // Calculate movement distance
  const distance = Math.sqrt(
    Math.pow(centroid.x - tracked.centroid.x, 2) +
    Math.pow(centroid.y - tracked.centroid.y, 2)
  );

  // Update tracking
  if (distance > MOVEMENT_THRESHOLD) {
    // Person has moved
    personTracker.set(personId, {
      centroid,
      lastMovement: now,
      stationarySince: isEmergency ? now : null,
    });
    return { isStationary: false, stationaryDuration: 0 };
  }

  // Person hasn't moved significantly
  const stationarySince = tracked.stationarySince ?? now;
  const stationaryDuration = now - stationarySince;

  personTracker.set(personId, {
    ...tracked,
    centroid,
    stationarySince: isEmergency ? stationarySince : null,
  });

  // Only flag as stationary during emergency and after threshold
  if (isEmergency && stationaryDuration >= STATIONARY_THRESHOLD) {
    return { isStationary: true, stationaryDuration };
  }

  return { isStationary: false, stationaryDuration };
}

/**
 * Process detection and determine final posture status
 */
export function processDetection(
  detection: Detection,
  index: number,
  isEmergency: boolean
): DetectedPerson {
  const personId = `person-${index}`;
  const centroid = calculateCentroid(detection);
  const posture = detectPosture(detection);
  const { isStationary, stationaryDuration } = checkStationary(personId, centroid, isEmergency);

  // Override posture to stationary if person hasn't moved during emergency
  const finalPosture: PostureStatus = isStationary ? 'stationary' : posture;

  return {
    id: personId,
    x: detection.x,
    y: detection.y,
    width: detection.width,
    height: detection.height,
    confidence: detection.confidence,
    posture: finalPosture,
    lastMovement: personTracker.get(personId)?.lastMovement || Date.now(),
    centroid,
  };
}

/**
 * Determine if a person is a critical rescue target
 */
export function isCriticalRescueTarget(person: DetectedPerson, isEmergency: boolean): boolean {
  if (!isEmergency) return false;
  return person.posture === 'fallen' || person.posture === 'stationary';
}

/**
 * Clear tracking data (e.g., when emergency ends)
 */
export function clearTracking(): void {
  personTracker.clear();
}

/**
 * Get color for posture visualization
 */
export function getPostureColor(posture: PostureStatus, isEmergency: boolean): string {
  if (!isEmergency) return '#22c55e'; // Green for normal mode
  
  switch (posture) {
    case 'fallen':
      return '#ef4444'; // Red - critical
    case 'stationary':
      return '#f97316'; // Orange - warning
    case 'standing':
      return '#22c55e'; // Green - normal
    default:
      return '#eab308'; // Yellow - unknown
  }
}

/**
 * Get label for posture
 */
export function getPostureLabel(posture: PostureStatus): string {
  switch (posture) {
    case 'fallen':
      return 'FALLEN - CRITICAL';
    case 'stationary':
      return 'STATIONARY - ALERT';
    case 'standing':
      return 'STANDING';
    default:
      return 'UNKNOWN';
  }
}
