import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, UserCheck, UserX, User, HelpCircle } from 'lucide-react';

export function OccupancyCard() {
  const { occupancyMetrics, systemStatus, emergencySnapshot } = useERT();
  const isEmergency = systemStatus === 'EMERGENCY';

  return (
    <Card className={`card-glow ${isEmergency ? 'emergency-border' : ''}`}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Users className="h-5 w-5 text-primary" />
          Occupancy Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Total Inside - Main Metric */}
          <div className="col-span-2 p-4 rounded-lg bg-secondary/50 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Inside Building</p>
                <p className={`text-4xl font-bold font-mono animate-count-up ${
                  isEmergency ? 'text-emergency' : 'text-primary'
                }`}>
                  {occupancyMetrics.totalInside}
                </p>
              </div>
              {isEmergency && emergencySnapshot && (
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">At Fire Start</p>
                  <p className="text-2xl font-mono text-muted-foreground">
                    {emergencySnapshot.totalInside}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Employees Inside */}
          <MetricBox
            icon={<UserCheck className="h-4 w-4" />}
            label="Employees Inside"
            value={occupancyMetrics.employeesInside}
            total={occupancyMetrics.totalEmployees}
            colorClass="text-success"
          />

          {/* Employees Outside */}
          <MetricBox
            icon={<UserX className="h-4 w-4" />}
            label="Employees Outside"
            value={occupancyMetrics.employeesOutside}
            total={occupancyMetrics.totalEmployees}
            colorClass="text-muted-foreground"
          />

          {/* Visitors */}
          <MetricBox
            icon={<User className="h-4 w-4" />}
            label="Visitors Inside"
            value={occupancyMetrics.visitorsInside}
            colorClass="text-warning"
          />

          {/* Unknown */}
          <MetricBox
            icon={<HelpCircle className="h-4 w-4" />}
            label="Unknown Persons"
            value={occupancyMetrics.unknownInside}
            colorClass="text-info"
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface MetricBoxProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  total?: number;
  colorClass: string;
}

function MetricBox({ icon, label, value, total, colorClass }: MetricBoxProps) {
  return (
    <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
      <div className="flex items-center gap-2 mb-1">
        <span className={colorClass}>{icon}</span>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`text-2xl font-bold font-mono ${colorClass}`}>{value}</span>
        {total !== undefined && (
          <span className="text-sm text-muted-foreground font-mono">/ {total}</span>
        )}
      </div>
    </div>
  );
}
