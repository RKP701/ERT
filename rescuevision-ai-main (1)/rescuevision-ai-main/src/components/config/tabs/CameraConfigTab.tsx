import { useState } from 'react';
import { Plus, Pencil, Trash2, Camera, Video, Wifi, Info, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useConfig } from '@/context/ConfigContext';
import type { CameraConfig } from '@/types/config';
import type { ZoneId } from '@/types/ert';

type CameraFormData = Omit<CameraConfig, 'id'>;

const initialFormData: CameraFormData = {
  name: '',
  zone: 'entrance',
  zoneName: '',
  isActive: true,
  isExit: false,
  streamUrl: '',
};

export function CameraConfigTab() {
  const { cameras, zones, addCamera, updateCamera, deleteCamera } = useConfig();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<CameraFormData>(initialFormData);

  const handleOpenAdd = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setDialogOpen(true);
  };

  const handleOpenEdit = (camera: CameraConfig) => {
    setFormData({
      name: camera.name,
      zone: camera.zone,
      zoneName: camera.zoneName,
      isActive: camera.isActive,
      isExit: camera.isExit || false,
      streamUrl: camera.streamUrl || '',
    });
    setEditingId(camera.id);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) return;
    
    if (editingId) {
      updateCamera(editingId, formData);
    } else {
      addCamera(formData);
    }
    setDialogOpen(false);
    setFormData(initialFormData);
    setEditingId(null);
  };

  const handleZoneChange = (value: string) => {
    const zone = value as CameraConfig['zone'];
    let zoneName = '';
    
    if (zone === 'entrance') {
      zoneName = 'Main Entrance';
    } else if (zone === 'exit') {
      zoneName = 'Exit Area';
    } else {
      const zoneConfig = zones.find(z => z.id === zone);
      zoneName = zoneConfig?.name || zone;
    }
    
    setFormData(prev => ({ ...prev, zone, zoneName, isExit: zone === 'exit' }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Camera Configuration</h3>
          <p className="text-sm text-muted-foreground">
            Add and manage surveillance cameras for each zone
          </p>
        </div>
        <Button onClick={handleOpenAdd} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Camera
        </Button>
      </div>

      {/* Network Camera Setup Guide */}
      <Collapsible className="border rounded-lg p-4 bg-muted/30">
        <CollapsibleTrigger className="flex items-center gap-2 w-full text-left">
          <Info className="h-4 w-4 text-primary" />
          <span className="font-medium text-sm">How to connect network cameras</span>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 space-y-3 text-sm text-muted-foreground">
          <p>To stream from another laptop/device on your network:</p>
          
          <div className="space-y-2">
            <p className="font-medium text-foreground">Option 1: Python MJPEG Server (Recommended)</p>
            <p>Run this on the remote laptop:</p>
            <pre className="bg-black/50 p-3 rounded text-xs overflow-x-auto text-green-400">
{`# Install: pip install flask opencv-python
# Save as stream.py and run: python stream.py

from flask import Flask, Response
import cv2

app = Flask(__name__)
camera = cv2.VideoCapture(0)

def generate_frames():
    while True:
        success, frame = camera.read()
        if not success:
            break
        _, buffer = cv2.imencode('.jpg', frame)
        yield (b'--frame\\r\\n'
               b'Content-Type: image/jpeg\\r\\n\\r\\n' + 
               buffer.tobytes() + b'\\r\\n')

@app.route('/video')
def video():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)`}
            </pre>
            <p>Then enter: <code className="bg-black/30 px-1 rounded">http://LAPTOP_IP:5000/video</code></p>
          </div>

          <div className="space-y-2">
            <p className="font-medium text-foreground">Option 2: IP Webcam App (Android)</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Install "IP Webcam" from Play Store</li>
              <li>Start server in the app</li>
              <li>Use the MJPEG URL shown (e.g., http://192.168.1.x:8080/video)</li>
            </ol>
          </div>

          <div className="p-2 bg-warning/10 border border-warning/30 rounded text-warning text-xs">
            <strong>Note:</strong> Both devices must be on the same network. Use HTTP (not HTTPS) for local streams.
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Camera List */}
      <div className="grid gap-3">
        {cameras.map((camera) => (
          <div
            key={camera.id}
            className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg ${camera.streamUrl ? 'bg-primary/20' : 'bg-muted'}`}>
                {camera.streamUrl ? (
                  <Wifi className="h-5 w-5 text-primary" />
                ) : (
                  <Video className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{camera.name}</span>
                  {camera.isActive ? (
                    <Badge variant="default" className="text-xs">Active</Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs">Inactive</Badge>
                  )}
                  {camera.isExit && (
                    <Badge variant="outline" className="text-xs">Exit Camera</Badge>
                  )}
                  {camera.streamUrl && (
                    <Badge variant="outline" className="text-xs gap-1">
                      <Wifi className="h-3 w-3" />
                      Network
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{camera.zoneName}</p>
                {camera.streamUrl && (
                  <p className="text-xs text-muted-foreground font-mono truncate max-w-xs">
                    {camera.streamUrl}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(camera)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-destructive hover:text-destructive"
                onClick={() => deleteCamera(camera.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}

        {cameras.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Camera className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No cameras configured</p>
            <p className="text-sm">Click "Add Camera" to get started</p>
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit Camera' : 'Add New Camera'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Camera Name</Label>
              <Input
                id="name"
                placeholder="e.g., CAM-07: Lobby"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="zone">Assigned Zone</Label>
              <Select value={formData.zone} onValueChange={handleZoneChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select zone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entrance">Main Entrance</SelectItem>
                  <SelectItem value="exit">Exit Area</SelectItem>
                  {zones.map((zone) => (
                    <SelectItem key={zone.id} value={zone.id}>
                      {zone.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="streamUrl">Network Stream URL</Label>
              <Input
                id="streamUrl"
                placeholder="http://192.168.1.x:5000/video"
                value={formData.streamUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, streamUrl: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                Enter MJPEG stream URL for network cameras. Leave empty for local webcam.
              </p>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">Camera Active</Label>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="isExit">Exit Camera</Label>
              <Switch
                id="isExit"
                checked={formData.isExit}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isExit: checked }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? 'Save Changes' : 'Add Camera'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
