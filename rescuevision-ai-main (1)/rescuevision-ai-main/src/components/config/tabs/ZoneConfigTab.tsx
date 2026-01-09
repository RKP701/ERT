import { useState } from 'react';
import { Plus, Pencil, Trash2, MapPin, Building } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useConfig } from '@/context/ConfigContext';
import type { ZoneConfig } from '@/types/config';
import type { ZoneId } from '@/types/ert';

type ZoneFormData = Omit<ZoneConfig, 'id'>;

const initialFormData: ZoneFormData = {
  name: '',
  floor: 1,
  capacity: 50,
  description: '',
};

export function ZoneConfigTab() {
  const { zones, addZone, updateZone, deleteZone } = useConfig();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<ZoneId | null>(null);
  const [formData, setFormData] = useState<ZoneFormData>(initialFormData);

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (zone: ZoneConfig) => {
    setFormData({
      name: zone.name,
      floor: zone.floor,
      capacity: zone.capacity,
      description: zone.description || '',
    });
    setEditingId(zone.id);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;
    
    if (editingId) {
      updateZone(editingId, formData);
    } else {
      addZone(formData);
    }
    setDialogOpen(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  // Group zones by floor
  const zonesByFloor = zones.reduce((acc, zone) => {
    if (!acc[zone.floor]) acc[zone.floor] = [];
    acc[zone.floor].push(zone);
    return acc;
  }, {} as Record<number, ZoneConfig[]>);

  const floors = Object.keys(zonesByFloor).map(Number).sort();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Floor Plan & Zones</h3>
          <p className="text-sm text-muted-foreground">
            Configure building zones and their capacities
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Zone
        </Button>
      </div>

      {/* Floor Map */}
      {floors.map((floor) => (
        <div key={floor} className="space-y-3">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-muted-foreground" />
            <h4 className="font-medium">Floor {floor}</h4>
          </div>
          
          <div className="grid gap-3 sm:grid-cols-2">
            {zonesByFloor[floor].map((zone) => (
              <div
                key={zone.id}
                className="flex items-start justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg mt-0.5">
                    <MapPin className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{zone.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {zone.id.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Capacity: {zone.capacity} people
                    </p>
                    {zone.description && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {zone.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(zone)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-destructive hover:text-destructive"
                    onClick={() => deleteZone(zone.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {zones.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <MapPin className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No zones configured</p>
          <p className="text-sm">Click "Add Zone" to define building areas</p>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Zone' : 'Add New Zone'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Zone Name</Label>
              <Input
                id="name"
                placeholder="e.g., Zone E - Cafeteria"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="floor">Floor Number</Label>
                <Input
                  id="floor"
                  type="number"
                  min={1}
                  value={formData.floor}
                  onChange={(e) => setFormData(prev => ({ ...prev, floor: parseInt(e.target.value) || 1 }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  min={1}
                  value={formData.capacity}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of this zone..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? 'Save Changes' : 'Add Zone'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
