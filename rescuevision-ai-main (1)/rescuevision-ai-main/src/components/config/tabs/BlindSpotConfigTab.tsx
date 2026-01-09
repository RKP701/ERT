import { useState } from 'react';
import { Plus, Pencil, Trash2, EyeOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useConfig } from '@/context/ConfigContext';
import type { BlindSpotConfig } from '@/types/config';
import type { ZoneId } from '@/types/ert';
import { RISK_LEVEL_LABELS } from '@/types/config';

type BlindSpotFormData = Omit<BlindSpotConfig, 'id'>;

const initialFormData: BlindSpotFormData = {
  name: '',
  zone: 'zone-a',
  description: '',
  riskLevel: 'medium',
};

const riskColors: Record<BlindSpotConfig['riskLevel'], string> = {
  low: 'bg-success/20 text-success',
  medium: 'bg-warning/20 text-warning',
  high: 'bg-destructive/20 text-destructive',
};

export function BlindSpotConfigTab() {
  const { blindSpots, zones, addBlindSpot, updateBlindSpot, deleteBlindSpot } = useConfig();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<BlindSpotFormData>(initialFormData);

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (spot: BlindSpotConfig) => {
    setFormData({
      name: spot.name,
      zone: spot.zone,
      description: spot.description,
      riskLevel: spot.riskLevel,
    });
    setEditingId(spot.id);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;
    
    if (editingId) {
      updateBlindSpot(editingId, formData);
    } else {
      addBlindSpot(formData);
    }
    setDialogOpen(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  // Group by zone
  const spotsByZone = blindSpots.reduce((acc, spot) => {
    if (!acc[spot.zone]) acc[spot.zone] = [];
    acc[spot.zone].push(spot);
    return acc;
  }, {} as Record<ZoneId, BlindSpotConfig[]>);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Blind Spots</h3>
          <p className="text-sm text-muted-foreground">
            Document areas without camera coverage for ERT awareness
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Blind Spot
        </Button>
      </div>

      {/* Summary */}
      {blindSpots.length > 0 && (
        <div className="flex gap-3 flex-wrap">
          {(['high', 'medium', 'low'] as const).map((level) => {
            const count = blindSpots.filter(s => s.riskLevel === level).length;
            if (count === 0) return null;
            return (
              <Badge key={level} className={riskColors[level]}>
                {count} {RISK_LEVEL_LABELS[level]}
              </Badge>
            );
          })}
        </div>
      )}

      {/* Blind Spot List by Zone */}
      <div className="space-y-4">
        {zones.map((zone) => {
          const spots = spotsByZone[zone.id] || [];
          if (spots.length === 0) return null;

          return (
            <div key={zone.id} className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">{zone.name}</h4>
              <div className="grid gap-2">
                {spots.map((spot) => (
                  <div
                    key={spot.id}
                    className="flex items-start justify-between p-3 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-1.5 rounded ${riskColors[spot.riskLevel]}`}>
                        <EyeOff className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{spot.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {RISK_LEVEL_LABELS[spot.riskLevel]}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {spot.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEdit(spot)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => deleteBlindSpot(spot.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {blindSpots.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <EyeOff className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No blind spots documented</p>
            <p className="text-sm">Document areas without camera coverage</p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Blind Spot' : 'Add Blind Spot'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Location Name</Label>
              <Input
                id="name"
                placeholder="e.g., Storage Room B"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="zone">Zone</Label>
                <Select 
                  value={formData.zone} 
                  onValueChange={(v) => setFormData(prev => ({ ...prev, zone: v as ZoneId }))}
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

              <div className="space-y-2">
                <Label htmlFor="riskLevel">Risk Level</Label>
                <Select 
                  value={formData.riskLevel} 
                  onValueChange={(v) => setFormData(prev => ({ ...prev, riskLevel: v as BlindSpotConfig['riskLevel'] }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low Risk</SelectItem>
                    <SelectItem value="medium">Medium Risk</SelectItem>
                    <SelectItem value="high">High Risk</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe why this area lacks coverage..."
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
              {editingId ? 'Save Changes' : 'Add Blind Spot'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
