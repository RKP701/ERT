import { useState } from 'react';
import { Plus, Pencil, Trash2, Shield, UserPlus, Phone, Mail, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useConfig } from '@/context/ConfigContext';
import type { ERTMemberConfig, ERTRole } from '@/types/config';
import type { ZoneId } from '@/types/ert';
import { ERT_ROLE_LABELS } from '@/types/config';

type ERTMemberFormData = Omit<ERTMemberConfig, 'id' | 'isERTMember'>;

const initialFormData: ERTMemberFormData = {
  name: '',
  department: '',
  email: '',
  phone: '',
  ertRole: 'search_rescue',
  assignedZones: [],
  certifications: [],
};

const roleIcons: Record<ERTRole, string> = {
  team_leader: '👑',
  floor_warden: '🚨',
  search_rescue: '🔍',
  first_aid: '🩺',
  communication: '📡',
};

export function ERTTeamConfigTab() {
  const { ertMembers, zones, employees, addERTMember, updateERTMember, removeERTMember } = useConfig();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ERTMemberFormData>(initialFormData);
  const [showAddFromEmployees, setShowAddFromEmployees] = useState(false);

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (member: ERTMemberConfig) => {
    setFormData({
      name: member.name,
      department: member.department,
      email: member.email || '',
      phone: member.phone || '',
      ertRole: member.ertRole,
      assignedZones: member.assignedZones,
      certifications: member.certifications || [],
    });
    setEditingId(member.id);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;
    
    if (editingId) {
      updateERTMember(editingId, formData);
    } else {
      addERTMember({ ...formData, isERTMember: true });
    }
    setDialogOpen(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  const toggleZone = (zoneId: ZoneId) => {
    setFormData(prev => ({
      ...prev,
      assignedZones: prev.assignedZones.includes(zoneId)
        ? prev.assignedZones.filter(z => z !== zoneId)
        : [...prev.assignedZones, zoneId],
    }));
  };

  // Group by role
  const membersByRole = ertMembers.reduce((acc, member) => {
    if (!acc[member.ertRole]) acc[member.ertRole] = [];
    acc[member.ertRole].push(member);
    return acc;
  }, {} as Record<ERTRole, ERTMemberConfig[]>);

  // Non-ERT employees that could be added
  const nonERTEmployees = employees.filter(e => !e.isERTMember);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">ERT Team Management</h3>
          <p className="text-sm text-muted-foreground">
            Configure Emergency Response Team members and assignments
          </p>
        </div>
        <div className="flex gap-2">
          {nonERTEmployees.length > 0 && (
            <Button variant="outline" onClick={() => setShowAddFromEmployees(true)} className="gap-2">
              <UserPlus className="h-4 w-4" />
              Promote Employee
            </Button>
          )}
          <Button onClick={handleOpenAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        </div>
      </div>

      {/* Team Stats */}
      <div className="flex gap-3 flex-wrap">
        <Badge variant="secondary" className="gap-1">
          <Shield className="h-3 w-3" />
          {ertMembers.length} Team Members
        </Badge>
        {(Object.entries(ERT_ROLE_LABELS) as [ERTRole, string][]).map(([role, label]) => {
          const count = membersByRole[role]?.length || 0;
          if (count === 0) return null;
          return (
            <Badge key={role} variant="outline" className="gap-1">
              {roleIcons[role]} {count} {label}
            </Badge>
          );
        })}
      </div>

      {/* Team List by Role */}
      <div className="space-y-4">
        {(Object.entries(ERT_ROLE_LABELS) as [ERTRole, string][]).map(([role, label]) => {
          const members = membersByRole[role] || [];
          if (members.length === 0) return null;

          return (
            <div key={role} className="space-y-2">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <span>{roleIcons[role]}</span>
                {label}
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-start justify-between p-3 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                        <span className="text-lg">{roleIcons[member.ertRole]}</span>
                      </div>
                      <div className="space-y-1">
                        <span className="font-medium text-sm block">{member.name}</span>
                        <p className="text-xs text-muted-foreground">{member.department}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {member.assignedZones.map((zoneId) => (
                            <Badge key={zoneId} variant="outline" className="text-xs px-1.5 py-0">
                              {zones.find(z => z.id === zoneId)?.name.split(' - ')[0] || zoneId}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEdit(member)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => removeERTMember(member.id)}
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

        {ertMembers.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Shield className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No ERT team members</p>
            <p className="text-sm">Add team members or promote existing employees</p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit ERT Member' : 'Add ERT Member'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder="e.g., John Smith"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  placeholder="e.g., Safety"
                  value={formData.department}
                  onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ertRole">ERT Role *</Label>
                <Select 
                  value={formData.ertRole} 
                  onValueChange={(v) => setFormData(prev => ({ ...prev, ertRole: v as ERTRole }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(ERT_ROLE_LABELS) as [ERTRole, string][]).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {roleIcons[value]} {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1-555-0100"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Assigned Zones</Label>
              <div className="grid grid-cols-2 gap-2">
                {zones.map((zone) => (
                  <div 
                    key={zone.id}
                    className="flex items-center gap-2 p-2 border rounded hover:bg-accent/50 cursor-pointer"
                    onClick={() => toggleZone(zone.id)}
                  >
                    <Checkbox 
                      checked={formData.assignedZones.includes(zone.id)}
                      onCheckedChange={() => toggleZone(zone.id)}
                    />
                    <span className="text-sm">{zone.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? 'Save Changes' : 'Add Member'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Promote Employee Dialog */}
      <Dialog open={showAddFromEmployees} onOpenChange={setShowAddFromEmployees}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Promote Employee to ERT</DialogTitle>
          </DialogHeader>
          <div className="py-4 max-h-[400px] overflow-y-auto">
            {nonERTEmployees.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                All employees are already ERT members
              </p>
            ) : (
              <div className="space-y-2">
                {nonERTEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 cursor-pointer"
                    onClick={() => {
                      setFormData({
                        name: emp.name,
                        department: emp.department,
                        email: emp.email || '',
                        phone: emp.phone || '',
                        ertRole: 'search_rescue',
                        assignedZones: [],
                        certifications: [],
                      });
                      setShowAddFromEmployees(false);
                      setEditingId(null);
                      setDialogOpen(true);
                    }}
                  >
                    <div>
                      <span className="font-medium">{emp.name}</span>
                      <p className="text-sm text-muted-foreground">{emp.department}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <UserPlus className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
