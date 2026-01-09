import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ZoneId } from '@/types/ert';
import type { CriticalRescueTarget, DetectedPerson, Notification, CameraZoneId, PostureStatus } from '@/types/rescue';
import { notificationService } from '@/services/NotificationService';
import { clearTracking } from '@/services/PostureDetectionService';

interface RescueContextType {
  // State
  criticalTargets: CriticalRescueTarget[];
  notifications: Notification[];
  
  // Actions
  addCriticalTarget: (target: Omit<CriticalRescueTarget, 'id' | 'detectedAt' | 'acknowledged'>) => void;
  acknowledgeCriticalTarget: (targetId: string) => void;
  clearCriticalTargets: () => void;
  sendEvacuationAlert: (zoneId: ZoneId, zoneName: string) => void;
}

const RescueContext = createContext<RescueContextType | null>(null);

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function RescueProvider({ children }: { children: React.ReactNode }) {
  const [criticalTargets, setCriticalTargets] = useState<CriticalRescueTarget[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Subscribe to notification service
  useEffect(() => {
    const unsubscribe = notificationService.subscribe((notification) => {
      setNotifications(prev => [notification, ...prev]);
    });
    return unsubscribe;
  }, []);

  const addCriticalTarget = useCallback((
    target: Omit<CriticalRescueTarget, 'id' | 'detectedAt' | 'acknowledged'>
  ) => {
    // Check if target already exists for this zone and camera
    setCriticalTargets(prev => {
      const exists = prev.some(
        t => t.zoneId === target.zoneId && 
             t.cameraId === target.cameraId && 
             !t.acknowledged
      );
      
      if (exists) return prev;

      const newTarget: CriticalRescueTarget = {
        ...target,
        id: generateId(),
        detectedAt: new Date(),
        acknowledged: false,
      };

      // Send ERT priority notification
      notificationService.sendERTPriorityAlert(
        target.zoneId,
        target.zoneName,
        target.status,
        target.cameraName,
        newTarget.id
      );

      console.log('[RescueContext] Critical target added:', newTarget);
      return [newTarget, ...prev];
    });
  }, []);

  const acknowledgeCriticalTarget = useCallback((targetId: string) => {
    setCriticalTargets(prev => 
      prev.map(t => 
        t.id === targetId ? { ...t, acknowledged: true } : t
      )
    );
  }, []);

  const clearCriticalTargets = useCallback(() => {
    setCriticalTargets([]);
    clearTracking();
    notificationService.clearNotifications();
    setNotifications([]);
    console.log('[RescueContext] All critical targets and notifications cleared');
  }, []);

  const sendEvacuationAlert = useCallback((zoneId: ZoneId, zoneName: string) => {
    notificationService.sendGeneralEvacuationAlert(zoneId, zoneName);
  }, []);

  return (
    <RescueContext.Provider
      value={{
        criticalTargets,
        notifications,
        addCriticalTarget,
        acknowledgeCriticalTarget,
        clearCriticalTargets,
        sendEvacuationAlert,
      }}
    >
      {children}
    </RescueContext.Provider>
  );
}

export function useRescue() {
  const context = useContext(RescueContext);
  if (!context) {
    throw new Error('useRescue must be used within a RescueProvider');
  }
  return context;
}
