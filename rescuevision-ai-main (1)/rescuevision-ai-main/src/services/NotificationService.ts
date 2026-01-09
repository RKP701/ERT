import type { ZoneId } from '@/types/ert';
import type { Notification, NotificationType, PostureStatus, CameraZoneId } from '@/types/rescue';

/**
 * NotificationService - Simulates sending SMS/Push notifications
 * In production, this would integrate with Twilio, Firebase, or similar
 */
class NotificationService {
  private notifications: Notification[] = [];
  private listeners: Set<(notification: Notification) => void> = new Set();

  private generateId(): string {
    return Math.random().toString(36).substring(2, 11);
  }

  /**
   * Subscribe to notifications
   */
  subscribe(callback: (notification: Notification) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Emit notification to all subscribers
   */
  private emit(notification: Notification): void {
    this.listeners.forEach(callback => callback(notification));
  }

  /**
   * General evacuation alert - sent to ALL users when fire starts
   */
  sendGeneralEvacuationAlert(zoneId: ZoneId, zoneName: string): Notification {
    const notification: Notification = {
      id: this.generateId(),
      type: 'general_evacuation',
      message: `🚨 EMERGENCY: Fire detected in ${zoneName}. Evacuate immediately via nearest exit. Do not use elevators.`,
      recipients: 'ALL_USERS',
      timestamp: new Date(),
      metadata: { zoneId, zoneName },
    };

    this.notifications.push(notification);
    this.emit(notification);
    
    console.log(`[NotificationService] GENERAL ALERT sent to ALL_USERS:`, notification.message);
    return notification;
  }

  /**
   * ERT Priority Alert - sent when critical rescue target identified
   */
  sendERTPriorityAlert(
    zoneId: CameraZoneId,
    zoneName: string,
    status: PostureStatus,
    cameraName: string,
    targetId: string
  ): Notification {
    const statusText = status === 'fallen' 
      ? 'Person Detected Lying Down' 
      : 'Person Stationary - Unable to Move';

    const notification: Notification = {
      id: this.generateId(),
      type: 'ert_priority',
      message: `⚠️ CRITICAL RESCUE REQUIRED\nZone: ${zoneName}\nStatus: ${statusText}\nCamera: ${cameraName}\nTime: ${new Date().toLocaleTimeString()}\nImmediate response required.`,
      recipients: 'ERT_TEAM',
      timestamp: new Date(),
      metadata: { zoneId, zoneName, status, targetId },
    };

    this.notifications.push(notification);
    this.emit(notification);
    
    console.log(`[NotificationService] ERT PRIORITY ALERT:`, notification.message);
    return notification;
  }

  /**
   * Get all notifications
   */
  getNotifications(): Notification[] {
    return [...this.notifications];
  }

  /**
   * Clear all notifications (e.g., when emergency ends)
   */
  clearNotifications(): void {
    this.notifications = [];
    console.log('[NotificationService] All notifications cleared');
  }
}

// Singleton instance
export const notificationService = new NotificationService();
