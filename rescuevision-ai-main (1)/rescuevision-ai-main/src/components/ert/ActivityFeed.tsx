import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Activity, LogIn, LogOut, MapPin, Flame, AlertTriangle, Shield } from 'lucide-react';
import { format } from 'date-fns';
import type { ActivityLog } from '@/types/ert';

const actionIcons: Record<ActivityLog['action'], React.ReactNode> = {
  entry: <LogIn className="h-4 w-4 text-success" />,
  exit: <LogOut className="h-4 w-4 text-muted-foreground" />,
  zone_change: <MapPin className="h-4 w-4 text-primary" />,
  fire_detected: <Flame className="h-4 w-4 text-emergency" />,
  fire_cleared: <Shield className="h-4 w-4 text-success" />,
  emergency_start: <AlertTriangle className="h-4 w-4 text-emergency" />,
  emergency_end: <Shield className="h-4 w-4 text-safe" />,
};

const actionLabels: Record<ActivityLog['action'], string> = {
  entry: 'ENTRY',
  exit: 'EXIT',
  zone_change: 'MOVE',
  fire_detected: 'FIRE',
  fire_cleared: 'CLEARED',
  emergency_start: 'EMERGENCY',
  emergency_end: 'ALL CLEAR',
};

const actionColors: Record<ActivityLog['action'], string> = {
  entry: 'bg-success/20 text-success',
  exit: 'bg-muted text-muted-foreground',
  zone_change: 'bg-primary/20 text-primary',
  fire_detected: 'bg-emergency/20 text-emergency',
  fire_cleared: 'bg-success/20 text-success',
  emergency_start: 'bg-emergency/20 text-emergency',
  emergency_end: 'bg-safe/20 text-safe',
};

export function ActivityFeed() {
  const { activityLog } = useERT();

  return (
    <Card className="card-glow h-full">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="h-5 w-5 text-primary" />
          Activity Log
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[350px] px-4 pb-4 scrollbar-dark">
          {activityLog.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Activity className="h-12 w-12 mb-2 opacity-50" />
              <p className="text-sm">No activity recorded</p>
            </div>
          ) : (
            <div className="space-y-1">
              {activityLog.map((log, index) => (
                <LogEntry key={log.id} log={log} isLatest={index === 0} />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function LogEntry({ log, isLatest }: { log: ActivityLog; isLatest: boolean }) {
  return (
    <div className={`flex items-start gap-3 p-2 rounded-md transition-colors ${
      isLatest ? 'bg-secondary/50' : 'hover:bg-secondary/30'
    }`}>
      {/* Timestamp */}
      <div className="shrink-0 text-xs font-mono text-muted-foreground w-14">
        {format(log.timestamp, 'HH:mm:ss')}
      </div>

      {/* Icon */}
      <div className="shrink-0 mt-0.5">
        {actionIcons[log.action]}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={`text-[10px] px-1.5 ${actionColors[log.action]}`}>
            {actionLabels[log.action]}
          </Badge>
          {log.personName && (
            <span className="text-sm font-medium truncate">{log.personName}</span>
          )}
        </div>
        {log.details && (
          <p className="text-xs text-muted-foreground mt-0.5 truncate">
            {log.details}
          </p>
        )}
      </div>
    </div>
  );
}
