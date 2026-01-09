import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function EvacuationProgressCard() {
  const { systemStatus, evacuationProgress, emergencySnapshot, occupancyMetrics } = useERT();

  if (systemStatus !== 'EMERGENCY' || !evacuationProgress || !emergencySnapshot) {
    return null;
  }

  const progressPercent = emergencySnapshot.totalInside > 0
    ? Math.round((evacuationProgress.evacuatedCount / emergencySnapshot.totalInside) * 100)
    : 100;

  return (
    <Card className="emergency-border bg-emergency/5">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg text-emergency">
          <AlertTriangle className="h-5 w-5 animate-pulse" />
          Evacuation Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Progress */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Evacuation Complete</span>
            <span className="font-bold font-mono">{progressPercent}%</span>
          </div>
          <Progress 
            value={progressPercent} 
            className="h-4 bg-muted"
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <StatBox
            icon={<AlertTriangle className="h-4 w-4" />}
            label="Still Inside"
            value={evacuationProgress.remainingCount}
            variant="danger"
          />
          <StatBox
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Evacuated"
            value={evacuationProgress.evacuatedCount}
            variant="success"
          />
          <StatBox
            icon={<TrendingUp className="h-4 w-4" />}
            label="Rate/min"
            value={evacuationProgress.evacuationRate}
            variant="info"
          />
        </div>

        {/* Remaining People Warning */}
        {evacuationProgress.remainingCount > 0 && (
          <div className="p-3 rounded-lg bg-emergency/20 border border-emergency/50">
            <div className="flex items-center gap-2 text-emergency">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-semibold">
                {evacuationProgress.remainingCount} PEOPLE STILL INSIDE
              </span>
            </div>
            {evacuationProgress.estimatedTimeRemaining < Infinity && (
              <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>
                  Est. time remaining: {evacuationProgress.estimatedTimeRemaining.toFixed(1)} min
                </span>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface StatBoxProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  variant: 'danger' | 'success' | 'info';
}

function StatBox({ icon, label, value, variant }: StatBoxProps) {
  const colors = {
    danger: 'text-emergency',
    success: 'text-success',
    info: 'text-primary',
  };

  return (
    <div className="p-3 rounded-lg bg-secondary/50 border border-border text-center">
      <div className={`flex justify-center mb-1 ${colors[variant]}`}>
        {icon}
      </div>
      <p className={`text-2xl font-bold font-mono ${colors[variant]}`}>{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
