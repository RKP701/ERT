import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Users, LogOut, MapPin } from 'lucide-react';
import type { Person, ZoneId } from '@/types/ert';

const zoneLabels: Record<ZoneId, string> = {
  'zone-a': 'A',
  'zone-b': 'B',
  'zone-c': 'C',
  'zone-d': 'D',
};

const zoneBadgeColors: Record<ZoneId, string> = {
  'zone-a': 'bg-zone-a text-primary-foreground',
  'zone-b': 'bg-zone-b text-primary-foreground',
  'zone-c': 'bg-zone-c text-primary-foreground',
  'zone-d': 'bg-zone-d text-primary-foreground',
};

export function PeopleList() {
  const { people, systemStatus, zones, simulateExit } = useERT();
  
  const insidePeople = people.filter(p => p.isInside);
  const fireZone = zones.find(z => z.hasFire)?.id;
  const isEmergency = systemStatus === 'EMERGENCY';

  // Sort by priority in emergency: fire zone first, then by type
  const sortedPeople = [...insidePeople].sort((a, b) => {
    if (isEmergency && fireZone) {
      const aInFire = a.currentZone === fireZone;
      const bInFire = b.currentZone === fireZone;
      if (aInFire && !bInFire) return -1;
      if (!aInFire && bInFire) return 1;
    }
    return a.name.localeCompare(b.name);
  });

  return (
    <Card className={`card-glow h-full ${isEmergency ? 'emergency-border' : ''}`}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-lg">
            <Users className={`h-5 w-5 ${isEmergency ? 'text-emergency' : 'text-primary'}`} />
            {isEmergency ? 'People Still Inside' : 'People Inside'}
          </div>
          <Badge variant="secondary" className="font-mono">
            {insidePeople.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px] px-4 pb-4 scrollbar-dark">
          {sortedPeople.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Users className="h-12 w-12 mb-2 opacity-50" />
              <p className="text-sm">No people inside</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedPeople.map(person => (
                <PersonRow 
                  key={person.id} 
                  person={person} 
                  isEmergency={isEmergency}
                  isInFireZone={person.currentZone === fireZone}
                  onEvacuate={() => simulateExit(person.id)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface PersonRowProps {
  person: Person;
  isEmergency: boolean;
  isInFireZone: boolean;
  onEvacuate: () => void;
}

function PersonRow({ person, isEmergency, isInFireZone, onEvacuate }: PersonRowProps) {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
      isInFireZone 
        ? 'bg-emergency/10 border-emergency' 
        : 'bg-secondary/30 border-border hover:bg-secondary/50'
    }`}>
      <div className="flex items-center gap-3">
        {/* Avatar */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
          person.type === 'employee' 
            ? 'bg-primary text-primary-foreground' 
            : person.type === 'visitor'
            ? 'bg-warning text-warning-foreground'
            : 'bg-muted text-muted-foreground'
        }`}>
          {person.name.charAt(0)}
        </div>

        {/* Info */}
        <div>
          <p className="font-medium text-sm">{person.name}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {person.type}
            </Badge>
            {person.department && (
              <span>{person.department}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Zone Badge */}
        {person.currentZone && (
          <Badge className={`${zoneBadgeColors[person.currentZone]} flex items-center gap-1`}>
            <MapPin className="h-3 w-3" />
            {zoneLabels[person.currentZone]}
          </Badge>
        )}

        {/* Evacuate Button (Emergency Mode) */}
        {isEmergency && (
          <Button 
            size="sm" 
            variant={isInFireZone ? "destructive" : "outline"}
            onClick={onEvacuate}
            className="h-8"
          >
            <LogOut className="h-3 w-3 mr-1" />
            Evacuate
          </Button>
        )}
      </div>
    </div>
  );
}
