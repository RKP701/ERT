import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ZoneId } from '@/types/ert';
import type {
  CameraConfig,
  ZoneConfig,
  EmergencyExitConfig,
  BlindSpotConfig,
  EmployeeConfig,
  ERTMemberConfig,
  AlertNotificationConfig,
  ConfigurationState,
} from '@/types/config';

// Default configuration data
const defaultCameras: CameraConfig[] = [
  { id: 'cam-entrance', name: 'CAM-01: Main Entrance', zone: 'entrance', zoneName: 'Main Entrance', isActive: true },
  { id: 'cam-exit-1', name: 'CAM-02: Exit Gate A', zone: 'exit', zoneName: 'Exit Gate A', isActive: true, isExit: true },
  { id: 'cam-zone-a', name: 'CAM-03: Zone A', zone: 'zone-a', zoneName: 'Zone A - Main Office', isActive: true },
  { id: 'cam-zone-b', name: 'CAM-04: Zone B', zone: 'zone-b', zoneName: 'Zone B - Conference', isActive: true },
  { id: 'cam-zone-c', name: 'CAM-05: Zone C', zone: 'zone-c', zoneName: 'Zone C - IT Dept', isActive: true },
  { id: 'cam-zone-d', name: 'CAM-06: Zone D', zone: 'zone-d', zoneName: 'Zone D - Executive', isActive: true },
];

const defaultZones: ZoneConfig[] = [
  { id: 'zone-a', name: 'Zone A - Main Office', floor: 1, capacity: 50, description: 'Open office area with workstations' },
  { id: 'zone-b', name: 'Zone B - Conference Area', floor: 1, capacity: 30, description: 'Meeting rooms and conference halls' },
  { id: 'zone-c', name: 'Zone C - IT Department', floor: 2, capacity: 40, description: 'Server room and IT workspace' },
  { id: 'zone-d', name: 'Zone D - Executive Floor', floor: 3, capacity: 20, description: 'Executive offices and boardroom' },
];

const defaultExits: EmergencyExitConfig[] = [
  { id: 'exit-main', name: 'Main Entrance', floor: 1, nearestZone: 'zone-a', isAccessible: true, isPrimary: true },
  { id: 'exit-east', name: 'East Stairwell', floor: 1, nearestZone: 'zone-b', isAccessible: false, isPrimary: false },
  { id: 'exit-west', name: 'West Emergency Exit', floor: 1, nearestZone: 'zone-a', isAccessible: true, isPrimary: false },
  { id: 'exit-roof', name: 'Roof Access', floor: 3, nearestZone: 'zone-d', isAccessible: false, isPrimary: false },
];

const defaultBlindSpots: BlindSpotConfig[] = [
  { id: 'blind-1', name: 'Storage Closet A', zone: 'zone-a', description: 'No camera coverage in back storage', riskLevel: 'medium' },
  { id: 'blind-2', name: 'Server Room Corner', zone: 'zone-c', description: 'Behind server racks', riskLevel: 'high' },
];

const defaultEmployees: EmployeeConfig[] = [
  { id: 'emp-001', name: 'John Smith', department: 'Engineering', email: 'john@company.com', phone: '+1-555-0101', isERTMember: false },
  { id: 'emp-002', name: 'Sarah Johnson', department: 'HR', email: 'sarah@company.com', phone: '+1-555-0102', isERTMember: false },
  { id: 'emp-003', name: 'Michael Chen', department: 'IT', email: 'michael@company.com', phone: '+1-555-0103', isERTMember: true, ertRole: 'search_rescue' },
  { id: 'emp-004', name: 'Emily Davis', department: 'Finance', email: 'emily@company.com', phone: '+1-555-0104', isERTMember: false },
  { id: 'emp-005', name: 'Robert Wilson', department: 'Executive', email: 'robert@company.com', phone: '+1-555-0105', isERTMember: true, ertRole: 'team_leader' },
  { id: 'emp-006', name: 'Lisa Anderson', department: 'Engineering', email: 'lisa@company.com', phone: '+1-555-0106', isERTMember: true, ertRole: 'first_aid' },
  { id: 'emp-007', name: 'David Martinez', department: 'IT', email: 'david@company.com', phone: '+1-555-0107', isERTMember: false },
  { id: 'emp-008', name: 'Jennifer Brown', department: 'HR', email: 'jennifer@company.com', phone: '+1-555-0108', isERTMember: true, ertRole: 'floor_warden' },
];

const defaultERTMembers: ERTMemberConfig[] = defaultEmployees
  .filter((e): e is EmployeeConfig & { isERTMember: true; ertRole: NonNullable<EmployeeConfig['ertRole']> } => 
    e.isERTMember && !!e.ertRole
  )
  .map(e => ({
    ...e,
    isERTMember: true as const,
    ertRole: e.ertRole,
    assignedZones: ['zone-a', 'zone-b'] as ZoneId[],
  }));

const defaultAlertSettings: AlertNotificationConfig[] = [
  { id: 'alert-fire', type: 'fire', enabled: true, channels: ['sms', 'push', 'intercom'], recipients: 'all', priority: 'critical', message: '🔥 FIRE DETECTED - Evacuate immediately via nearest exit' },
  { id: 'alert-evac', type: 'evacuation', enabled: true, channels: ['sms', 'push'], recipients: 'all', priority: 'high', message: '⚠️ Evacuation in progress - Proceed to assembly point' },
  { id: 'alert-rescue', type: 'critical_rescue', enabled: true, channels: ['sms', 'push'], recipients: 'ert_only', priority: 'critical', message: '🆘 Critical rescue required - ERT respond immediately' },
  { id: 'alert-system', type: 'system', enabled: true, channels: ['push'], recipients: 'all', priority: 'low', message: 'System notification' },
];

interface ConfigContextType {
  // State
  cameras: CameraConfig[];
  zones: ZoneConfig[];
  emergencyExits: EmergencyExitConfig[];
  blindSpots: BlindSpotConfig[];
  employees: EmployeeConfig[];
  ertMembers: ERTMemberConfig[];
  alertSettings: AlertNotificationConfig[];
  isConfigOpen: boolean;

  // Actions
  setConfigOpen: (open: boolean) => void;
  
  // Camera CRUD
  addCamera: (camera: Omit<CameraConfig, 'id'>) => void;
  updateCamera: (id: string, updates: Partial<CameraConfig>) => void;
  deleteCamera: (id: string) => void;

  // Zone CRUD
  addZone: (zone: Omit<ZoneConfig, 'id'>) => void;
  updateZone: (id: ZoneId, updates: Partial<ZoneConfig>) => void;
  deleteZone: (id: ZoneId) => void;

  // Emergency Exit CRUD
  addExit: (exit: Omit<EmergencyExitConfig, 'id'>) => void;
  updateExit: (id: string, updates: Partial<EmergencyExitConfig>) => void;
  deleteExit: (id: string) => void;

  // Blind Spot CRUD
  addBlindSpot: (spot: Omit<BlindSpotConfig, 'id'>) => void;
  updateBlindSpot: (id: string, updates: Partial<BlindSpotConfig>) => void;
  deleteBlindSpot: (id: string) => void;

  // Employee CRUD
  addEmployee: (employee: Omit<EmployeeConfig, 'id'>) => void;
  updateEmployee: (id: string, updates: Partial<EmployeeConfig>) => void;
  deleteEmployee: (id: string) => void;

  // ERT Member CRUD
  addERTMember: (member: Omit<ERTMemberConfig, 'id'>) => void;
  updateERTMember: (id: string, updates: Partial<ERTMemberConfig>) => void;
  removeERTMember: (id: string) => void;

  // Alert Settings CRUD
  updateAlertSetting: (id: string, updates: Partial<AlertNotificationConfig>) => void;
}

const ConfigContext = createContext<ConfigContextType | null>(null);

function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function ConfigProvider({ children }: { children: React.ReactNode }) {
  const [cameras, setCameras] = useState<CameraConfig[]>(defaultCameras);
  const [zones, setZones] = useState<ZoneConfig[]>(defaultZones);
  const [emergencyExits, setEmergencyExits] = useState<EmergencyExitConfig[]>(defaultExits);
  const [blindSpots, setBlindSpots] = useState<BlindSpotConfig[]>(defaultBlindSpots);
  const [employees, setEmployees] = useState<EmployeeConfig[]>(defaultEmployees);
  const [ertMembers, setERTMembers] = useState<ERTMemberConfig[]>(defaultERTMembers);
  const [alertSettings, setAlertSettings] = useState<AlertNotificationConfig[]>(defaultAlertSettings);
  const [isConfigOpen, setConfigOpen] = useState(false);

  // Camera CRUD
  const addCamera = useCallback((camera: Omit<CameraConfig, 'id'>) => {
    setCameras(prev => [...prev, { ...camera, id: `cam-${generateId()}` }]);
  }, []);

  const updateCamera = useCallback((id: string, updates: Partial<CameraConfig>) => {
    setCameras(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  }, []);

  const deleteCamera = useCallback((id: string) => {
    setCameras(prev => prev.filter(c => c.id !== id));
  }, []);

  // Zone CRUD
  const addZone = useCallback((zone: Omit<ZoneConfig, 'id'>) => {
    const newId = `zone-${String.fromCharCode(97 + zones.length)}` as ZoneId;
    setZones(prev => [...prev, { ...zone, id: newId }]);
  }, [zones.length]);

  const updateZone = useCallback((id: ZoneId, updates: Partial<ZoneConfig>) => {
    setZones(prev => prev.map(z => z.id === id ? { ...z, ...updates } : z));
  }, []);

  const deleteZone = useCallback((id: ZoneId) => {
    setZones(prev => prev.filter(z => z.id !== id));
  }, []);

  // Emergency Exit CRUD
  const addExit = useCallback((exit: Omit<EmergencyExitConfig, 'id'>) => {
    setEmergencyExits(prev => [...prev, { ...exit, id: `exit-${generateId()}` }]);
  }, []);

  const updateExit = useCallback((id: string, updates: Partial<EmergencyExitConfig>) => {
    setEmergencyExits(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  }, []);

  const deleteExit = useCallback((id: string) => {
    setEmergencyExits(prev => prev.filter(e => e.id !== id));
  }, []);

  // Blind Spot CRUD
  const addBlindSpot = useCallback((spot: Omit<BlindSpotConfig, 'id'>) => {
    setBlindSpots(prev => [...prev, { ...spot, id: `blind-${generateId()}` }]);
  }, []);

  const updateBlindSpot = useCallback((id: string, updates: Partial<BlindSpotConfig>) => {
    setBlindSpots(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  }, []);

  const deleteBlindSpot = useCallback((id: string) => {
    setBlindSpots(prev => prev.filter(s => s.id !== id));
  }, []);

  // Employee CRUD
  const addEmployee = useCallback((employee: Omit<EmployeeConfig, 'id'>) => {
    setEmployees(prev => [...prev, { ...employee, id: `emp-${generateId()}` }]);
  }, []);

  const updateEmployee = useCallback((id: string, updates: Partial<EmployeeConfig>) => {
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
    // If updating ERT status, sync with ertMembers
    if (updates.isERTMember !== undefined) {
      if (updates.isERTMember) {
        const emp = employees.find(e => e.id === id);
        if (emp && updates.ertRole) {
          setERTMembers(prev => [...prev, {
            ...emp,
            ...updates,
            isERTMember: true,
            ertRole: updates.ertRole!,
            assignedZones: [],
          } as ERTMemberConfig]);
        }
      } else {
        setERTMembers(prev => prev.filter(m => m.id !== id));
      }
    }
  }, [employees]);

  const deleteEmployee = useCallback((id: string) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
    setERTMembers(prev => prev.filter(m => m.id !== id));
  }, []);

  // ERT Member CRUD
  const addERTMember = useCallback((member: Omit<ERTMemberConfig, 'id'>) => {
    const newId = `emp-${generateId()}`;
    const newMember = { ...member, id: newId };
    setERTMembers(prev => [...prev, newMember]);
    setEmployees(prev => [...prev, newMember]);
  }, []);

  const updateERTMember = useCallback((id: string, updates: Partial<ERTMemberConfig>) => {
    setERTMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  }, []);

  const removeERTMember = useCallback((id: string) => {
    setERTMembers(prev => prev.filter(m => m.id !== id));
    setEmployees(prev => prev.map(e => 
      e.id === id ? { ...e, isERTMember: false, ertRole: undefined } : e
    ));
  }, []);

  // Alert Settings CRUD
  const updateAlertSetting = useCallback((id: string, updates: Partial<AlertNotificationConfig>) => {
    setAlertSettings(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  }, []);

  return (
    <ConfigContext.Provider
      value={{
        cameras,
        zones,
        emergencyExits,
        blindSpots,
        employees,
        ertMembers,
        alertSettings,
        isConfigOpen,
        setConfigOpen,
        addCamera,
        updateCamera,
        deleteCamera,
        addZone,
        updateZone,
        deleteZone,
        addExit,
        updateExit,
        deleteExit,
        addBlindSpot,
        updateBlindSpot,
        deleteBlindSpot,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addERTMember,
        updateERTMember,
        removeERTMember,
        updateAlertSetting,
      }}
    >
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
}
