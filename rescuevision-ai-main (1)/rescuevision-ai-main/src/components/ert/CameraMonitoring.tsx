import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Camera as CameraIcon, Maximize2, Grid, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useERT } from '@/context/ERTContext';
import { useConfig } from '@/context/ConfigContext';
import { CameraFeed } from './CameraFeed';
import type { Camera } from '@/types/camera';
import type { ZoneId } from '@/types/ert';

type ViewMode = 'single' | 'grid';

export function CameraMonitoring() {
  const { cameras: configCameras } = useConfig();
  const { systemStatus, zones } = useERT();
  
  // Convert config cameras to Camera type
  const cameras: Camera[] = useMemo(() => 
    configCameras.map(c => ({
      id: c.id,
      name: c.name,
      zone: c.zone,
      zoneName: c.zoneName,
      isActive: c.isActive,
      isExit: c.isExit,
    })), [configCameras]);

  const [selectedCameraId, setSelectedCameraId] = useState<string>(cameras[0]?.id || '');
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  
  const isEmergency = systemStatus === 'EMERGENCY';
  const fireZones = zones.filter(z => z.hasFire).map(z => z.id);

  // Get priority cameras during emergency (fire zones + exits)
  const priorityCameras = useMemo(() => {
    if (!isEmergency) return [];
    return cameras.filter(cam => 
      fireZones.includes(cam.zone as ZoneId) || cam.isExit
    );
  }, [isEmergency, fireZones]);

  const selectedCamera = cameras.find(c => c.id === selectedCameraId) || cameras[0];

  return (
    <Card className={cn(
      'border-2 transition-colors duration-300',
      isEmergency ? 'border-destructive' : 'border-border'
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              'p-2 rounded-lg',
              isEmergency ? 'bg-destructive/20' : 'bg-primary/20'
            )}>
              <CameraIcon className={cn(
                'h-5 w-5',
                isEmergency ? 'text-destructive' : 'text-primary'
              )} />
            </div>
            <div>
              <CardTitle className="text-lg font-mono">
                LIVE CAMERA MONITORING
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                AI-powered person detection • {cameras.length} cameras online
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex border rounded-md overflow-hidden">
              <Button
                variant={viewMode === 'single' ? 'secondary' : 'ghost'}
                size="sm"
                className="rounded-none h-8"
                onClick={() => setViewMode('single')}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                className="rounded-none h-8"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
            </div>

            {/* Camera Selector - only in single view */}
            {viewMode === 'single' && (
              <Select value={selectedCameraId} onValueChange={setSelectedCameraId}>
                <SelectTrigger className="w-[220px] font-mono text-xs h-8">
                  <SelectValue placeholder="Select camera" />
                </SelectTrigger>
                <SelectContent>
                  {cameras.map(cam => {
                    const isFire = fireZones.includes(cam.zone as ZoneId);
                    return (
                      <SelectItem 
                        key={cam.id} 
                        value={cam.id}
                        className="font-mono text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            'w-2 h-2 rounded-full',
                            cam.isActive ? 'bg-success' : 'bg-destructive'
                          )} />
                          {cam.name}
                          {isEmergency && isFire && (
                            <AlertTriangle className="h-3 w-3 text-destructive ml-1" />
                          )}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        {/* Emergency Priority Alert */}
        {isEmergency && priorityCameras.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-2 bg-destructive/10 border border-destructive/30 rounded-lg"
          >
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="font-medium text-destructive">
                Priority Cameras Active:
              </span>
              <div className="flex gap-1 flex-wrap">
                {priorityCameras.map(cam => (
                  <Badge 
                    key={cam.id}
                    variant="destructive"
                    className="text-xs cursor-pointer"
                    onClick={() => {
                      setViewMode('single');
                      setSelectedCameraId(cam.id);
                    }}
                  >
                    {cam.name.split(':')[0]}
                    {cam.isExit && ' (EXIT)'}
                  </Badge>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </CardHeader>

      <CardContent>
        {viewMode === 'single' ? (
          /* Single Camera View */
          <CameraFeed 
            camera={selectedCamera}
            isHighlighted={isEmergency && (
              fireZones.includes(selectedCamera.zone as ZoneId) || 
              selectedCamera.isExit
            )}
          />
        ) : (
          /* Grid View */
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {cameras.map(camera => (
              <div 
                key={camera.id}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedCameraId(camera.id);
                  setViewMode('single');
                }}
              >
                <CameraFeed 
                  camera={camera}
                  isHighlighted={isEmergency && (
                    fireZones.includes(camera.zone as ZoneId) || 
                    camera.isExit
                  )}
                />
              </div>
            ))}
          </div>
        )}

        {/* Privacy Notice */}
        <div className="mt-3 p-2 bg-muted/50 rounded text-xs text-muted-foreground text-center font-mono">
          ⓘ AI Detection Only • No Video Storage • No Face Recognition
        </div>
      </CardContent>
    </Card>
  );
}
