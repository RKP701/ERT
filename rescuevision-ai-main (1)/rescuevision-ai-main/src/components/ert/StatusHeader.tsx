import { useERT } from '@/context/ERTContext';
import { Shield, AlertTriangle, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { ConfigurationPanel } from '@/components/config/ConfigurationPanel';
export function StatusHeader() {
  const { systemStatus, emergencySnapshot, zones } = useERT();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const affectedZone = zones.find(z => z.hasFire);
  const isEmergency = systemStatus === 'EMERGENCY';

  return (
    <header className={`sticky top-0 z-50 border-b transition-all duration-300 ${
      isEmergency 
        ? 'bg-emergency/10 border-emergency animate-pulse-emergency' 
        : 'bg-card/80 border-border backdrop-blur-sm'
    }`}>
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-lg ${isEmergency ? 'bg-emergency' : 'bg-primary'}`}>
              <Shield className="h-6 w-6 text-background" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ERT Command Center</h1>
              <p className="text-xs text-muted-foreground font-mono">
                Emergency Rescue Team Dashboard
              </p>
            </div>
          </div>

          {/* Status Indicator */}
          <div className="flex items-center gap-6">
            {/* Configuration Button */}
            <ConfigurationPanel />

            {/* Time */}
            <div className="hidden md:flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="font-mono text-sm">
                {format(currentTime, 'HH:mm:ss')}
              </span>
            </div>
            {/* System Status */}
            <div className={`flex items-center gap-3 px-4 py-2 rounded-lg ${
              isEmergency 
                ? 'bg-emergency text-emergency-foreground shadow-glow-emergency' 
                : 'bg-safe text-safe-foreground shadow-glow-safe'
            }`}>
              <div className={`status-indicator ${isEmergency ? 'status-emergency' : 'status-normal'}`}>
                {isEmergency ? (
                  <AlertTriangle className="h-5 w-5" />
                ) : (
                  <Shield className="h-5 w-5" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm tracking-wide">
                  {systemStatus}
                </span>
                {isEmergency && affectedZone && (
                  <span className="text-xs opacity-90">
                    Fire: {affectedZone.name}
                  </span>
                )}
              </div>
            </div>

            {/* Emergency Timer */}
            {isEmergency && emergencySnapshot && (
              <EmergencyTimer startTime={emergencySnapshot.timestamp} />
            )}
          </div>
        </div>
      </div>
    </header>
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
    <div className="flex flex-col items-center px-4 py-1 bg-secondary rounded-lg">
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Elapsed</span>
      <span className="font-mono text-lg font-bold text-emergency">{elapsed}</span>
    </div>
  );
}
