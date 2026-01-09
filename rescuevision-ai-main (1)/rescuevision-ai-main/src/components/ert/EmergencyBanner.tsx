import { useERT } from '@/context/ERTContext';
import { AlertTriangle, Flame, Users, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

export function EmergencyBanner() {
  const { systemStatus, zones, emergencySnapshot, occupancyMetrics } = useERT();

  if (systemStatus !== 'EMERGENCY') return null;

  const fireZone = zones.find(z => z.hasFire);

  return (
    <div className="bg-emergency text-emergency-foreground py-4 px-6 animate-pulse-emergency">
      <div className="container mx-auto">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Main Alert */}
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emergency-foreground/20 rounded-full">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                EMERGENCY EVACUATION IN PROGRESS
              </h2>
              {fireZone && (
                <div className="flex items-center gap-2 text-sm opacity-90">
                  <Flame className="h-4 w-4" />
                  <span>Fire detected in: {fireZone.name}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-6">
            <EmergencyStat 
              icon={<Users className="h-5 w-5" />}
              label="Still Inside"
              value={occupancyMetrics.totalInside}
              urgent
            />
            {emergencySnapshot && (
              <EmergencyStat 
                icon={<Users className="h-5 w-5" />}
                label="Evacuated"
                value={emergencySnapshot.totalInside - occupancyMetrics.totalInside}
              />
            )}
            <EmergencyTimer startTime={emergencySnapshot?.timestamp || new Date()} />
          </div>
        </div>
      </div>
    </div>
  );
}

function EmergencyStat({ 
  icon, 
  label, 
  value, 
  urgent 
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: number;
  urgent?: boolean;
}) {
  return (
    <div className={`text-center px-4 py-2 rounded-lg ${urgent ? 'bg-emergency-foreground/20' : 'bg-emergency-foreground/10'}`}>
      <div className="flex items-center justify-center gap-2 mb-1">
        {icon}
        <span className="text-xs uppercase tracking-wider opacity-80">{label}</span>
      </div>
      <p className={`text-3xl font-bold font-mono ${urgent ? 'animate-pulse' : ''}`}>{value}</p>
    </div>
  );
}

function EmergencyTimer({ startTime }: { startTime: Date }) {
  const [elapsed, setElapsed] = useState('00:00');

  useEffect(() => {
    const updateElapsed = () => {
      const diff = Date.now() - startTime.getTime();
      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setElapsed(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div className="text-center px-4 py-2 rounded-lg bg-emergency-foreground/10">
      <div className="flex items-center justify-center gap-2 mb-1">
        <Clock className="h-5 w-5" />
        <span className="text-xs uppercase tracking-wider opacity-80">Elapsed</span>
      </div>
      <p className="text-3xl font-bold font-mono">{elapsed}</p>
    </div>
  );
}
