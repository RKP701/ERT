import { useState } from 'react';
import { useERT } from '@/context/ERTContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { 
  Play, 
  LogIn, 
  LogOut, 
  Flame, 
  ShieldOff, 
  User, 
  UserCheck, 
  HelpCircle,
  AlertTriangle 
} from 'lucide-react';
import type { ZoneId, PersonType } from '@/types/ert';

export function SimulationControls() {
  const { 
    zones, 
    systemStatus, 
    simulateEntry, 
    simulateExit, 
    triggerFire, 
    clearFire,
    endEmergency 
  } = useERT();

  const [selectedZone, setSelectedZone] = useState<ZoneId>('zone-a');
  const [selectedPersonType, setSelectedPersonType] = useState<PersonType>('employee');

  const isEmergency = systemStatus === 'EMERGENCY';
  const fireZone = zones.find(z => z.hasFire);

  return (
    <Card className="card-glow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Play className="h-5 w-5 text-primary" />
          Simulation Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Entry/Exit Simulation */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-muted-foreground">Entry & Exit</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <Select value={selectedPersonType} onValueChange={(v) => setSelectedPersonType(v as PersonType)}>
              <SelectTrigger>
                <SelectValue placeholder="Person Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4" />
                    Employee
                  </div>
                </SelectItem>
                <SelectItem value="visitor">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Visitor
                  </div>
                </SelectItem>
                <SelectItem value="unknown">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    Unknown
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedZone} onValueChange={(v) => setSelectedZone(v as ZoneId)}>
              <SelectTrigger>
                <SelectValue placeholder="Zone" />
              </SelectTrigger>
              <SelectContent>
                {zones.map(zone => (
                  <SelectItem key={zone.id} value={zone.id}>
                    {zone.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button 
              onClick={() => simulateEntry(selectedPersonType, selectedZone)}
              disabled={isEmergency}
              className="bg-success hover:bg-success/90 text-success-foreground"
            >
              <LogIn className="h-4 w-4 mr-2" />
              Simulate Entry
            </Button>
            <Button 
              onClick={() => simulateExit()}
              variant="outline"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Simulate Exit
            </Button>
          </div>
        </div>

        <Separator />

        {/* Fire Simulation */}
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
            <Flame className="h-4 w-4 text-emergency" />
            Fire Simulation
          </h4>

          {!isEmergency ? (
            <div className="grid grid-cols-2 gap-2">
              {zones.map(zone => (
                <Button
                  key={zone.id}
                  variant="outline"
                  size="sm"
                  onClick={() => triggerFire(zone.id)}
                  className="border-emergency text-emergency hover:bg-emergency hover:text-emergency-foreground"
                >
                  <Flame className="h-3 w-3 mr-1" />
                  Fire in {zone.name.split(' - ')[0]}
                </Button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Emergency Active Banner */}
              <div className="p-3 rounded-lg bg-emergency/20 border border-emergency">
                <div className="flex items-center gap-2 text-emergency font-semibold">
                  <AlertTriangle className="h-5 w-5 animate-pulse" />
                  EMERGENCY MODE ACTIVE
                </div>
                {fireZone && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Fire detected in: {fireZone.name}
                  </p>
                )}
              </div>

              {/* Clear Fire Button */}
              {fireZone && (
                <Button
                  onClick={() => clearFire(fireZone.id)}
                  variant="outline"
                  className="w-full"
                >
                  <ShieldOff className="h-4 w-4 mr-2" />
                  Clear Fire in {fireZone.name.split(' - ')[0]}
                </Button>
              )}

              {/* End Emergency Button */}
              <Button
                onClick={endEmergency}
                className="w-full bg-safe hover:bg-safe/90 text-safe-foreground"
              >
                <ShieldOff className="h-4 w-4 mr-2" />
                End Emergency Mode
              </Button>
            </div>
          )}
        </div>

        {/* Emergency Mode Warning */}
        {isEmergency && (
          <div className="text-xs text-muted-foreground text-center">
            Entry is blocked during emergency mode
          </div>
        )}
      </CardContent>
    </Card>
  );
}
