import { useState } from 'react';
import { Plus, Pencil, Trash2, Users, Shield, Search, ScanFace } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useConfig } from '@/context/ConfigContext';
import type { EmployeeConfig, ERTRole } from '@/types/config';
import { ERT_ROLE_LABELS } from '@/types/config';

type EmployeeFormData = Omit<EmployeeConfig, 'id'>;

const initialFormData: EmployeeFormData = {
  name: '',
  department: '',
  email: '',
  phone: '',
  isERTMember: false,
  ertRole: undefined,
  emergencyContact: '',
};

export function EmployeeConfigTab() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useConfig();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<EmployeeFormData>(initialFormData);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFaceDetection, setShowFaceDetection] = useState(false);

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (employee: EmployeeConfig) => {
    setFormData({
      name: employee.name,
      department: employee.department,
      email: employee.email || '',
      phone: employee.phone || '',
      isERTMember: employee.isERTMember,
      ertRole: employee.ertRole,
      emergencyContact: employee.emergencyContact || '',
    });
    setEditingId(employee.id);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.department.trim()) return;
    
    if (editingId) {
      updateEmployee(editingId, formData);
    } else {
      addEmployee(formData);
    }
    setDialogOpen(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Group by department
  const employeesByDept = filteredEmployees.reduce((acc, emp) => {
    if (!acc[emp.department]) acc[emp.department] = [];
    acc[emp.department].push(emp);
    return acc;
  }, {} as Record<string, EmployeeConfig[]>);

  const departments = Object.keys(employeesByDept).sort();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">Employee Management</h3>
          <p className="text-sm text-muted-foreground">
            Manage employee records with live face detection support
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      </div>

      {/* Search & Stats */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or department..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Badge variant="outline">
          {employees.length} Total
        </Badge>
        <Badge variant="secondary">
          <Shield className="h-3 w-3 mr-1" />
          {employees.filter(e => e.isERTMember).length} ERT
        </Badge>
      </div>

      {/* Employee List by Department */}
      <div className="space-y-4 max-h-[500px] overflow-y-auto">
        {departments.map((dept) => (
          <div key={dept} className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground sticky top-0 bg-background py-1">
              {dept} ({employeesByDept[dept].length})
            </h4>
            <div className="grid gap-2">
              {employeesByDept[dept].map((emp) => (
                <div
                  key={emp.id}
                  className="flex items-center justify-between p-3 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{emp.name}</span>
                        {emp.isERTMember && (
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Shield className="h-3 w-3" />
                            {emp.ertRole ? ERT_ROLE_LABELS[emp.ertRole] : 'ERT'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {emp.email || 'No email'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEdit(emp)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => deleteEmployee(emp.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>{searchQuery ? 'No employees found' : 'No employees added'}</p>
            <p className="text-sm">
              {searchQuery ? 'Try a different search term' : 'Click "Add Employee" to get started'}
            </p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Employee' : 'Add New Employee'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Face Detection Toggle */}
            <div className="p-3 border rounded-lg bg-muted/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScanFace className="h-4 w-4 text-primary" />
                  <Label htmlFor="faceDetection">Live Face Detection</Label>
                </div>
                <Switch
                  id="faceDetection"
                  checked={showFaceDetection}
                  onCheckedChange={setShowFaceDetection}
                />
              </div>
              {showFaceDetection && (
                <div className="mt-3 p-4 border-2 border-dashed rounded-lg text-center text-sm text-muted-foreground">
                  <ScanFace className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Camera will detect faces in real-time</p>
                  <p className="text-xs mt-1">No face data is stored (privacy compliant)</p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                placeholder="e.g., John Smith"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department *</Label>
              <Input
                id="department"
                placeholder="e.g., Engineering"
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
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

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  placeholder="+1-555-0100"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContact">Emergency Contact</Label>
              <Input
                id="emergencyContact"
                placeholder="Name and phone number"
                value={formData.emergencyContact}
                onChange={(e) => setFormData(prev => ({ ...prev, emergencyContact: e.target.value }))}
              />
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                <Label htmlFor="isERT">ERT Team Member</Label>
              </div>
              <Switch
                id="isERT"
                checked={formData.isERTMember}
                onCheckedChange={(checked) => setFormData(prev => ({ 
                  ...prev, 
                  isERTMember: checked,
                  ertRole: checked ? 'search_rescue' : undefined 
                }))}
              />
            </div>

            {formData.isERTMember && (
              <div className="space-y-2">
                <Label htmlFor="ertRole">ERT Role</Label>
                <Select 
                  value={formData.ertRole} 
                  onValueChange={(v) => setFormData(prev => ({ ...prev, ertRole: v as ERTRole }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.entries(ERT_ROLE_LABELS) as [ERTRole, string][]).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? 'Save Changes' : 'Add Employee'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
