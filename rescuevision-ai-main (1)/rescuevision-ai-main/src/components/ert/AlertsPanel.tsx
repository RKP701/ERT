import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, X, CheckCircle2, Flame, LogIn, LogOut, AlertTriangle, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Alert } from '@/types/ert';

const alertIcons = {
  fire: Flame,
  evacuation: LogOut,
  entry: LogIn,
  exit: LogOut,
  system: Info,
};

const alertStyles = {
  critical: 'bg-emergency/10 border-emergency text-emergency',
  warning: 'bg-warning/10 border-warning text-warning',
  info: 'bg-primary/10 border-primary text-primary',
};

export function AlertsPanel() {
  const { alerts, acknowledgeAlert, dismissAlert } = useERT();

  const unacknowledgedCount = alerts.filter(a => !a.acknowledged && a.severity === 'critical').length;

  return (
    <Card className="card-glow h-full">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg">
            <Bell className={`h-5 w-5 ${unacknowledgedCount > 0 ? 'text-emergency animate-pulse' : 'text-primary'}`} />
            Alerts
          </div>
          {unacknowledgedCount > 0 && (
            <span className="flex items-center justify-center w-6 h-6 bg-emergency text-emergency-foreground text-xs font-bold rounded-full animate-pulse">
              {unacknowledgedCount}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[350px] px-4 pb-4 scrollbar-dark">
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Bell className="h-12 w-12 mb-2 opacity-50" />
              <p className="text-sm">No alerts</p>
            </div>
          ) : (
            <div className="space-y-2">
              {alerts.slice(0, 20).map(alert => (
                <AlertItem 
                  key={alert.id} 
                  alert={alert}
                  onAcknowledge={() => acknowledgeAlert(alert.id)}
                  onDismiss={() => dismissAlert(alert.id)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface AlertItemProps {
  alert: Alert;
  onAcknowledge: () => void;
  onDismiss: () => void;
}

function AlertItem({ alert, onAcknowledge, onDismiss }: AlertItemProps) {
  const Icon = alertIcons[alert.type];
  const styles = alertStyles[alert.severity];

  return (
    <div className={`p-3 rounded-lg border transition-all animate-slide-in ${styles} ${
      !alert.acknowledged ? 'ring-1 ring-inset ring-current/30' : 'opacity-70'
    }`}>
      <div className="flex items-start gap-3">
        <Icon className="h-5 w-5 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium leading-tight">{alert.message}</p>
          <p className="text-xs opacity-70 mt-1">
            {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {!alert.acknowledged && alert.severity === 'critical' && (
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-7 w-7"
              onClick={onAcknowledge}
            >
              <CheckCircle2 className="h-4 w-4" />
            </Button>
          )}
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-7 w-7"
            onClick={onDismiss}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
