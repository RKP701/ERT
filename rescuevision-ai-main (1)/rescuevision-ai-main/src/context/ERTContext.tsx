import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type {
  SystemStatus,
  Person,
  Zone,
  ZoneId,
  OccupancyMetrics,
  EmergencySnapshot,
  EvacuationProgress,
  Alert,
  ActivityLog,
  PersonType,
} from '@/types/ert';

interface ERTContextType {
  // State
  systemStatus: SystemStatus;
  zones: Zone[];
  people: Person[];
  alerts: Alert[];
  activityLog: ActivityLog[];
  emergencySnapshot: EmergencySnapshot | null;
  evacuationProgress: EvacuationProgress | null;
  
  // Computed
  occupancyMetrics: OccupancyMetrics;
  
  // Actions
  simulateEntry: (type: PersonType, zone: ZoneId) => void;
  simulateExit: (personId?: string) => void;
  simulateZoneChange: (personId: string, toZone: ZoneId) => void;
  triggerFire: (zone: ZoneId) => void;
  clearFire: (zone: ZoneId) => void;
  endEmergency: () => void;
  acknowledgeAlert: (alertId: string) => void;
  dismissAlert: (alertId: string) => void;
}

const ERTContext = createContext<ERTContextType | null>(null);

// Initial mock data
const initialZones: Zone[] = [
  { id: 'zone-a', name: 'Zone A - Main Office', floor: 1, occupancy: 0, capacity: 50, hasFire: false, isEvacuated: false },
  { id: 'zone-b', name: 'Zone B - Conference Area', floor: 1, occupancy: 0, capacity: 30, hasFire: false, isEvacuated: false },
  { id: 'zone-c', name: 'Zone C - IT Department', floor: 2, occupancy: 0, capacity: 40, hasFire: false, isEvacuated: false },
  { id: 'zone-d', name: 'Zone D - Executive Floor', floor: 3, occupancy: 0, capacity: 20, hasFire: false, isEvacuated: false },
];

const mockEmployees: Person[] = [
  { id: 'emp-001', name: 'John Smith', type: 'employee', department: 'Engineering', currentZone: 'zone-a', isInside: true, entryTime: new Date() },
  { id: 'emp-002', name: 'Sarah Johnson', type: 'employee', department: 'HR', currentZone: 'zone-b', isInside: true, entryTime: new Date() },
  { id: 'emp-003', name: 'Michael Chen', type: 'employee', department: 'IT', currentZone: 'zone-c', isInside: true, entryTime: new Date() },
  { id: 'emp-004', name: 'Emily Davis', type: 'employee', department: 'Finance', currentZone: 'zone-a', isInside: true, entryTime: new Date() },
  { id: 'emp-005', name: 'Robert Wilson', type: 'employee', department: 'Executive', currentZone: 'zone-d', isInside: true, entryTime: new Date() },
  { id: 'emp-006', name: 'Lisa Anderson', type: 'employee', department: 'Engineering', currentZone: 'zone-c', isInside: true, entryTime: new Date() },
  { id: 'emp-007', name: 'David Martinez', type: 'employee', department: 'IT', currentZone: null, isInside: false },
  { id: 'emp-008', name: 'Jennifer Brown', type: 'employee', department: 'HR', currentZone: null, isInside: false },
  { id: 'vis-001', name: 'Guest: Alex Turner', type: 'visitor', currentZone: 'zone-b', isInside: true, entryTime: new Date() },
  { id: 'vis-002', name: 'Guest: Maria Garcia', type: 'visitor', currentZone: 'zone-a', isInside: true, entryTime: new Date() },
];

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

const visitorNames = [
  'Alex Thompson', 'Jordan Lee', 'Casey Morgan', 'Riley Parker', 
  'Quinn Davis', 'Avery Wilson', 'Morgan Taylor', 'Jamie Smith'
];

export function ERTProvider({ children }: { children: React.ReactNode }) {
  const [systemStatus, setSystemStatus] = useState<SystemStatus>('NORMAL');
  const [zones, setZones] = useState<Zone[]>(initialZones);
  const [people, setPeople] = useState<Person[]>(mockEmployees);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [activityLog, setActivityLog] = useState<ActivityLog[]>([]);
  const [emergencySnapshot, setEmergencySnapshot] = useState<EmergencySnapshot | null>(null);
  const [evacuationProgress, setEvacuationProgress] = useState<EvacuationProgress | null>(null);

  // Calculate zone occupancy
  useEffect(() => {
    const occupancyCounts = people.reduce((acc, person) => {
      if (person.isInside && person.currentZone) {
        acc[person.currentZone] = (acc[person.currentZone] || 0) + 1;
      }
      return acc;
    }, {} as Record<ZoneId, number>);

    setZones(prev => prev.map(zone => ({
      ...zone,
      occupancy: occupancyCounts[zone.id] || 0,
    })));
  }, [people]);

  // Calculate occupancy metrics
  const occupancyMetrics: OccupancyMetrics = React.useMemo(() => {
    const employees = people.filter(p => p.type === 'employee');
    const visitors = people.filter(p => p.type === 'visitor');
    const unknown = people.filter(p => p.type === 'unknown');
    
    return {
      totalEmployees: employees.length,
      employeesInside: employees.filter(p => p.isInside).length,
      employeesOutside: employees.filter(p => !p.isInside).length,
      visitorsInside: visitors.filter(p => p.isInside).length,
      unknownInside: unknown.filter(p => p.isInside).length,
      totalInside: people.filter(p => p.isInside).length,
      totalOutside: people.filter(p => !p.isInside).length,
    };
  }, [people]);

  // Update evacuation progress during emergency
  useEffect(() => {
    if (systemStatus === 'EMERGENCY' && emergencySnapshot) {
      const evacuated = emergencySnapshot.totalInside - occupancyMetrics.totalInside;
      const remaining = occupancyMetrics.totalInside;
      const elapsedMinutes = (Date.now() - emergencySnapshot.timestamp.getTime()) / 60000;
      const rate = elapsedMinutes > 0 ? evacuated / elapsedMinutes : 0;
      const estimatedTime = rate > 0 ? remaining / rate : Infinity;

      setEvacuationProgress({
        startTime: emergencySnapshot.timestamp,
        initialCount: emergencySnapshot.totalInside,
        evacuatedCount: evacuated,
        remainingCount: remaining,
        evacuationRate: Math.round(rate * 10) / 10,
        estimatedTimeRemaining: Math.round(estimatedTime * 10) / 10,
      });
    }
  }, [systemStatus, emergencySnapshot, occupancyMetrics.totalInside]);

  const addAlert = useCallback((alert: Omit<Alert, 'id' | 'timestamp' | 'acknowledged'>) => {
    const newAlert: Alert = {
      ...alert,
      id: generateId(),
      timestamp: new Date(),
      acknowledged: false,
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  const addActivityLog = useCallback((log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const newLog: ActivityLog = {
      ...log,
      id: generateId(),
      timestamp: new Date(),
    };
    setActivityLog(prev => [newLog, ...prev].slice(0, 100)); // Keep last 100
  }, []);

  const simulateEntry = useCallback((type: PersonType, zone: ZoneId) => {
    if (systemStatus === 'EMERGENCY') {
      addAlert({
        type: 'system',
        severity: 'warning',
        message: 'Entry blocked: Emergency mode active',
      });
      return;
    }

    const id = `${type === 'employee' ? 'emp' : type === 'visitor' ? 'vis' : 'unk'}-${generateId()}`;
    const name = type === 'visitor' 
      ? `Guest: ${visitorNames[Math.floor(Math.random() * visitorNames.length)]}`
      : type === 'unknown'
      ? `Unknown Person`
      : `Employee ${id.slice(-4)}`;

    const newPerson: Person = {
      id,
      name,
      type,
      currentZone: zone,
      isInside: true,
      entryTime: new Date(),
    };

    setPeople(prev => [...prev, newPerson]);
    addActivityLog({
      action: 'entry',
      personId: id,
      personName: name,
      personType: type,
      toZone: zone,
      details: `Entered through main entrance to ${zone}`,
    });
    addAlert({
      type: 'entry',
      severity: 'info',
      message: `${name} entered ${zone.toUpperCase()}`,
      zone,
    });
  }, [systemStatus, addAlert, addActivityLog]);

  const simulateExit = useCallback((personId?: string) => {
    setPeople(prev => {
      const insidePeople = prev.filter(p => p.isInside);
      if (insidePeople.length === 0) return prev;

      const person = personId 
        ? prev.find(p => p.id === personId)
        : insidePeople[Math.floor(Math.random() * insidePeople.length)];

      if (!person) return prev;

      addActivityLog({
        action: 'exit',
        personId: person.id,
        personName: person.name,
        personType: person.type,
        fromZone: person.currentZone || undefined,
        details: `Exited through main entrance`,
      });

      if (systemStatus === 'EMERGENCY') {
        addAlert({
          type: 'evacuation',
          severity: 'info',
          message: `✓ ${person.name} evacuated safely`,
          zone: person.currentZone || undefined,
        });
      }

      return prev.map(p => 
        p.id === person.id 
          ? { ...p, isInside: false, currentZone: null, exitTime: new Date() }
          : p
      );
    });
  }, [systemStatus, addAlert, addActivityLog]);

  const simulateZoneChange = useCallback((personId: string, toZone: ZoneId) => {
    setPeople(prev => {
      const person = prev.find(p => p.id === personId);
      if (!person || !person.isInside) return prev;

      const fromZone = person.currentZone;
      
      addActivityLog({
        action: 'zone_change',
        personId: person.id,
        personName: person.name,
        personType: person.type,
        fromZone: fromZone || undefined,
        toZone,
        details: `Moved from ${fromZone || 'entrance'} to ${toZone}`,
      });

      return prev.map(p =>
        p.id === personId ? { ...p, currentZone: toZone } : p
      );
    });
  }, [addActivityLog]);

  const triggerFire = useCallback((zone: ZoneId) => {
    setZones(prev => prev.map(z => 
      z.id === zone ? { ...z, hasFire: true } : z
    ));

    // Create emergency snapshot
    const zoneOccupancy = zones.reduce((acc, z) => {
      acc[z.id] = people.filter(p => p.isInside && p.currentZone === z.id).length;
      return acc;
    }, {} as Record<ZoneId, number>);

    const snapshot: EmergencySnapshot = {
      timestamp: new Date(),
      totalInside: occupancyMetrics.totalInside,
      employeesInside: occupancyMetrics.employeesInside,
      visitorsInside: occupancyMetrics.visitorsInside,
      affectedZone: zone,
      zoneOccupancy,
    };

    setEmergencySnapshot(snapshot);
    setSystemStatus('EMERGENCY');

    addActivityLog({
      action: 'fire_detected',
      toZone: zone,
      details: `Fire detected in ${zone}. Emergency protocol activated.`,
    });

    addActivityLog({
      action: 'emergency_start',
      details: `EMERGENCY MODE ACTIVATED. ${snapshot.totalInside} people inside building.`,
    });

    addAlert({
      type: 'fire',
      severity: 'critical',
      message: `🔥 FIRE DETECTED IN ${zone.toUpperCase()} - EVACUATE IMMEDIATELY`,
      zone,
    });
  }, [zones, people, occupancyMetrics, addAlert, addActivityLog]);

  const clearFire = useCallback((zone: ZoneId) => {
    setZones(prev => prev.map(z =>
      z.id === zone ? { ...z, hasFire: false } : z
    ));

    addActivityLog({
      action: 'fire_cleared',
      toZone: zone,
      details: `Fire in ${zone} has been cleared.`,
    });

    addAlert({
      type: 'fire',
      severity: 'info',
      message: `Fire cleared in ${zone.toUpperCase()}`,
      zone,
    });
  }, [addAlert, addActivityLog]);

  const endEmergency = useCallback(() => {
    setSystemStatus('NORMAL');
    setZones(prev => prev.map(z => ({ ...z, hasFire: false, isEvacuated: false })));
    setEmergencySnapshot(null);
    setEvacuationProgress(null);

    addActivityLog({
      action: 'emergency_end',
      details: 'Emergency mode ended. Building returned to normal operations.',
    });

    addAlert({
      type: 'system',
      severity: 'info',
      message: '✓ Emergency ended - Normal operations resumed',
    });
  }, [addAlert, addActivityLog]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.map(a =>
      a.id === alertId ? { ...a, acknowledged: true } : a
    ));
  }, []);

  const dismissAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  }, []);

  return (
    <ERTContext.Provider
      value={{
        systemStatus,
        zones,
        people,
        alerts,
        activityLog,
        emergencySnapshot,
        evacuationProgress,
        occupancyMetrics,
        simulateEntry,
        simulateExit,
        simulateZoneChange,
        triggerFire,
        clearFire,
        endEmergency,
        acknowledgeAlert,
        dismissAlert,
      }}
    >
      {children}
    </ERTContext.Provider>
  );
}

export function useERT() {
  const context = useContext(ERTContext);
  if (!context) {
    throw new Error('useERT must be used within an ERTProvider');
  }
  return context;
}
