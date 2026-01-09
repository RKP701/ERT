import { useState } from 'react';
import { Plus, Pencil, Trash2, DoorOpen, Accessibility } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useConfig } from '@/context/ConfigContext';
import type { EmergencyExitConfig } from '@/types/config';
import type { ZoneId } from '@/types/ert';

type ExitFormData = Omit<EmergencyExitConfig, 'id'>;

const initialFormData: ExitFormData = {
  name: '',
  floor: 1,
  nearestZone: 'zone-a',
  isAccessible: false,
  isPrimary: false,
};

export function ExitConfigTab() {
  const { emergencyExits, zones, addExit, updateExit, deleteExit } = useConfig();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ExitFormData>(initialFormData);

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (exit: EmergencyExitConfig) => {
    setFormData({
      name: exit.name,
      floor: exit.floor,
      nearestZone: exit.nearestZone,
      isAccessible: exit.isAccessible,
      isPrimary: exit.isPrimary,
    });
    setEditingId(exit.id);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;
    
    if (editingId) {
      updateExit(editingId, formData);
    } else {
      addExit(formData);
    }
    setDialogOpen(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Emergency Exits</h3>
          <p className="text-sm text-muted-foreground">
            Configure emergency exit points and accessibility
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Exit
        </Button>
      </div>

      {/* Exit List */}
      <div className="grid gap-3 sm:grid-cols-2">
        {emergencyExits.map((exit) => {
          const zone = zones.find(z => z.id === exit.nearestZone);
          
          return (
            <div
              key={exit.id}
              className="flex items-start justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${exit.isPrimary ? 'bg-success/20' : 'bg-primary/10'}`}>
                  <DoorOpen className={`h-4 w-4 ${exit.isPrimary ? 'text-success' : 'text-primary'}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{exit.name}</span>
                    {exit.isPrimary && (
                      <Badge variant="default" className="text-xs bg-success">Primary</Badge>
                    )}
                    {exit.isAccessible && (
                      <Badge variant="outline" className="text-xs gap-1">
                        <Accessibility className="h-3 w-3" />
                        Accessible
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Floor {exit.floor} • Near {zone?.name || exit.nearestZone}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(exit)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-destructive hover:text-destructive"
                  onClick={() => deleteExit(exit.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}

        {emergencyExits.length === 0 && (
          <div className="col-span-2 text-center py-12 text-muted-foreground">
            <DoorOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No emergency exits configured</p>
            <p className="text-sm">Click "Add Exit" to define exit points</p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Emergency Exit' : 'Add Emergency Exit'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Exit Name</Label>
              <Input
                id="name"
                placeholder="e.g., North Stairwell"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="floor">Floor</Label>
                <Input
                  id="floor"
                  type="number"
                  min={1}
                  value={formData.floor}
                  onChange={(e) => setFormData(prev => ({ ...prev, floor: parseInt(e.target.value) || 1 }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nearestZone">Nearest Zone</Label>
                <Select 
                  value={formData.nearestZone} 
                  onValueChange={(v) => setFormData(prev => ({ ...prev, nearestZone: v as ZoneId }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        {zone.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="isPrimary">Primary Exit</Label>
                <p className="text-xs text-muted-foreground">Mark as main evacuation route</p>
              </div>
              <Switch
                id="isPrimary"
                checked={formData.isPrimary}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPrimary: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="isAccessible">Wheelchair Accessible</Label>
                <p className="text-xs text-muted-foreground">Suitable for mobility aids</p>
              </div>
              <Switch
                id="isAccessible"
                checked={formData.isAccessible}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isAccessible: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? 'Save Changes' : 'Add Exit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
