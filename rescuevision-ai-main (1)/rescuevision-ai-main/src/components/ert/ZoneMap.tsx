import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Flame, Users } from 'lucide-react';
import type { Zone } from '@/types/ert';

const zoneColors: Record<string, string> = {
  'zone-a': 'bg-zone-a',
  'zone-b': 'bg-zone-b',
  'zone-c': 'bg-zone-c',
  'zone-d': 'bg-zone-d',
};

const zoneBorderColors: Record<string, string> = {
  'zone-a': 'border-zone-a',
  'zone-b': 'border-zone-b',
  'zone-c': 'border-zone-c',
  'zone-d': 'border-zone-d',
};

export function ZoneMap() {
  const { zones, systemStatus } = useERT();
  const isEmergency = systemStatus === 'EMERGENCY';

  return (
    <Card className="card-glow">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MapPin className="h-5 w-5 text-primary" />
          Zone Occupancy
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {zones.map((zone) => (
            <ZoneCard key={zone.id} zone={zone} isEmergency={isEmergency} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function ZoneCard({ zone, isEmergency }: { zone: Zone; isEmergency: boolean }) {
  const occupancyPercent = Math.round((zone.occupancy / zone.capacity) * 100);
  const hasFire = zone.hasFire;

  return (
    <div
      className={`relative p-4 rounded-lg border-2 transition-all duration-300 ${
        hasFire
          ? 'border-emergency bg-emergency/10 animate-glow'
          : `${zoneBorderColors[zone.id]} bg-secondary/30`
      }`}
    >
      {/* Fire indicator */}
      {hasFire && (
        <div className="absolute -top-2 -right-2 p-1.5 bg-emergency rounded-full animate-pulse">
          <Flame className="h-4 w-4 text-emergency-foreground" />
        </div>
      )}

      {/* Zone Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-3 h-3 rounded-full ${zoneColors[zone.id]}`} />
        <span className="font-semibold text-sm">{zone.name}</span>
      </div>

      {/* Occupancy */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Users className="h-4 w-4" />
          <span className="text-xs">Occupancy</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-bold font-mono ${hasFire ? 'text-emergency' : 'text-foreground'}`}>
            {zone.occupancy}
          </span>
          <span className="text-sm text-muted-foreground font-mono">/ {zone.capacity}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            hasFire
              ? 'bg-emergency'
              : occupancyPercent > 80
              ? 'bg-warning'
              : zoneColors[zone.id]
          }`}
          style={{ width: `${occupancyPercent}%` }}
        />
      </div>

      {/* Floor indicator */}
      <div className="mt-2 text-xs text-muted-foreground">
        Floor {zone.floor}
      </div>
    </div>
  );
}
