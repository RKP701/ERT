import { Bell, Mail, MessageSquare, Phone, Radio, Check } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useConfig } from '@/context/ConfigContext';
import type { AlertNotificationConfig, AlertChannel } from '@/types/config';

const alertTypeLabels: Record<AlertNotificationConfig['type'], string> = {
  fire: '🔥 Fire Alert',
  evacuation: '🚨 Evacuation Notice',
  critical_rescue: '🆘 Critical Rescue',
  system: '⚙️ System Alert',
};

const priorityColors: Record<AlertNotificationConfig['priority'], string> = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-primary/20 text-primary',
  high: 'bg-warning/20 text-warning',
  critical: 'bg-destructive/20 text-destructive',
};

const channelIcons: Record<AlertChannel, React.ReactNode> = {
  sms: <MessageSquare className="h-4 w-4" />,
  push: <Bell className="h-4 w-4" />,
  email: <Mail className="h-4 w-4" />,
  intercom: <Radio className="h-4 w-4" />,
};

const channelLabels: Record<AlertChannel, string> = {
  sms: 'SMS',
  push: 'Push',
  email: 'Email',
  intercom: 'Intercom',
};

export function AlertConfigTab() {
  const { alertSettings, updateAlertSetting } = useConfig();

  const toggleChannel = (alertId: string, channel: AlertChannel) => {
    const alert = alertSettings.find(a => a.id === alertId);
    if (!alert) return;

    const newChannels = alert.channels.includes(channel)
      ? alert.channels.filter(c => c !== channel)
      : [...alert.channels, channel];

    updateAlertSetting(alertId, { channels: newChannels });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">Alert Notifications</h3>
        <p className="text-sm text-muted-foreground">
          Configure how alerts are delivered during emergencies
        </p>
      </div>

      {/* Info Banner */}
      <div className="p-4 bg-muted/50 rounded-lg border">
        <p className="text-sm text-muted-foreground">
          <strong>Note:</strong> In demo mode, notifications are simulated and logged to the console.
          In production, these would integrate with SMS gateways (Twilio), push notification services, and intercom systems.
        </p>
      </div>

      {/* Alert Settings List */}
      <div className="space-y-4">
        {alertSettings.map((alert) => (
          <div
            key={alert.id}
            className="p-4 border rounded-lg bg-card space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{alertTypeLabels[alert.type].split(' ')[0]}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {alertTypeLabels[alert.type].split(' ').slice(1).join(' ')}
                    </span>
                    <Badge className={priorityColors[alert.priority]}>
                      {alert.priority.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Recipients: {alert.recipients === 'all' ? 'All Users' : 
                      alert.recipients === 'ert_only' ? 'ERT Team Only' : 'Zone-Specific'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Label htmlFor={`enabled-${alert.id}`} className="text-sm">Enabled</Label>
                <Switch
                  id={`enabled-${alert.id}`}
                  checked={alert.enabled}
                  onCheckedChange={(checked) => updateAlertSetting(alert.id, { enabled: checked })}
                />
              </div>
            </div>

            {alert.enabled && (
              <>
                {/* Channels */}
                <div className="space-y-2">
                  <Label className="text-sm">Notification Channels</Label>
                  <div className="flex gap-2 flex-wrap">
                    {(['sms', 'push', 'email', 'intercom'] as AlertChannel[]).map((channel) => {
                      const isActive = alert.channels.includes(channel);
                      return (
                        <button
                          key={channel}
                          onClick={() => toggleChannel(alert.id, channel)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
                            isActive 
                              ? 'bg-primary/10 border-primary text-primary' 
                              : 'bg-background border-border text-muted-foreground hover:border-primary/50'
                          }`}
                        >
                          {channelIcons[channel]}
                          <span className="text-sm">{channelLabels[channel]}</span>
                          {isActive && <Check className="h-3 w-3" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Recipients */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor={`recipients-${alert.id}`}>Recipients</Label>
                    <Select 
                      value={alert.recipients} 
                      onValueChange={(v) => updateAlertSetting(alert.id, { 
                        recipients: v as AlertNotificationConfig['recipients'] 
                      })}
                    >
                      <SelectTrigger id={`recipients-${alert.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="ert_only">ERT Team Only</SelectItem>
                        <SelectItem value="zone_specific">Zone-Specific</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`priority-${alert.id}`}>Priority</Label>
                    <Select 
                      value={alert.priority} 
                      onValueChange={(v) => updateAlertSetting(alert.id, { 
                        priority: v as AlertNotificationConfig['priority'] 
                      })}
                    >
                      <SelectTrigger id={`priority-${alert.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Custom Message */}
                <div className="space-y-2">
                  <Label htmlFor={`message-${alert.id}`}>Alert Message</Label>
                  <Textarea
                    id={`message-${alert.id}`}
                    value={alert.message || ''}
                    onChange={(e) => updateAlertSetting(alert.id, { message: e.target.value })}
                    rows={2}
                    placeholder="Enter alert message..."
                  />
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
