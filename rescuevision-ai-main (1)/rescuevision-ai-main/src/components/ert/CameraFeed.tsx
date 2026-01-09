import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Video, VideoOff, AlertTriangle, Loader2, Users, UserX, Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePersonDetection } from '@/hooks/usePersonDetection';
import { useERT } from '@/context/ERTContext';
import { useRescue } from '@/context/RescueContext';
import { useConfig } from '@/context/ConfigContext';
import type { Camera } from '@/types/camera';
import { isCriticalRescueTarget } from '@/services/PostureDetectionService';

interface CameraFeedProps {
  camera: Camera;
  isHighlighted?: boolean;
}

export function CameraFeed({ camera, isHighlighted }: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isNetworkStream, setIsNetworkStream] = useState(false);
  const lastCriticalCheckRef = useRef<number>(0);
  
  const { systemStatus, zones } = useERT();
  const { addCriticalTarget } = useRescue();
  const { cameras: configCameras } = useConfig();
  const isEmergency = systemStatus === 'EMERGENCY';
  
  // Get stream URL from config
  const cameraConfig = configCameras.find(c => c.id === camera.id);
  const streamUrl = cameraConfig?.streamUrl;
  
  const { 
    isLoading, 
    isModelLoading, 
    error, 
    personCount, 
    fps,
    detectedPersons,
    criticalCount,
    startDetection, 
    stopDetection,
    isModelReady 
  } = usePersonDetection(isEmergency);

  // Check if this camera's zone has fire
  const zoneHasFire = zones.find(z => z.id === camera.zone)?.hasFire || false;
  const shouldHighlight = isHighlighted || (isEmergency && (zoneHasFire || camera.isExit));

  // Report critical targets to rescue context
  const checkAndReportCriticalTargets = useCallback(() => {
    if (!isEmergency) return;
    
    const now = Date.now();
    if (now - lastCriticalCheckRef.current < 3000) return;
    
    const criticalPersons = detectedPersons.filter(p => 
      isCriticalRescueTarget(p, true)
    );

    if (criticalPersons.length > 0) {
      const zoneName = zones.find(z => z.id === camera.zone)?.name || camera.zoneName;
      
      criticalPersons.forEach(person => {
        const reason = person.posture === 'fallen'
          ? 'Person detected lying down - possible injury or collapse'
          : 'Person stationary for >5 seconds - unable to evacuate';

        addCriticalTarget({
          zoneId: camera.zone,
          zoneName,
          status: person.posture,
          reason,
          cameraId: camera.id,
          cameraName: camera.name,
        });
      });
      
      lastCriticalCheckRef.current = now;
    }
  }, [isEmergency, detectedPersons, camera, zones, addCriticalTarget]);

  useEffect(() => {
    checkAndReportCriticalTargets();
  }, [detectedPersons, checkAndReportCriticalTargets]);

  // Start stream (network or webcam)
  useEffect(() => {
    let stream: MediaStream | null = null;
    let isMounted = true;

    const startStream = async () => {
      if (!camera.isActive) return;

      // Check if it's a network stream URL
      if (streamUrl && (streamUrl.startsWith('http://') || streamUrl.startsWith('https://'))) {
        console.log(`[CameraFeed] Using network stream for ${camera.name}: ${streamUrl}`);
        setIsNetworkStream(true);
        setIsStreaming(true);
        setStreamError(null);
        return;
      }

      // Fall back to webcam
      if (!videoRef.current) return;
      setIsNetworkStream(false);

      try {
        setStreamError(null);
        console.log(`[CameraFeed] Starting webcam stream for ${camera.name}`);
        
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user',
          },
          audio: false,
        });

        if (isMounted && videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsStreaming(true);
          console.log(`[CameraFeed] Webcam stream started for ${camera.name}`);
        }
      } catch (err) {
        console.error(`[CameraFeed] Failed to start stream:`, err);
        if (isMounted) {
          setStreamError('Camera access denied or unavailable');
          setIsStreaming(false);
        }
      }
    };

    startStream();

    return () => {
      isMounted = false;
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setIsStreaming(false);
    };
  }, [camera.id, camera.isActive, camera.name, streamUrl]);

  // Handle network stream image loading
  const handleNetworkStreamLoad = useCallback(() => {
    setStreamError(null);
    setIsStreaming(true);
  }, []);

  const handleNetworkStreamError = useCallback(() => {
    setStreamError('Network camera unreachable');
    setIsStreaming(false);
  }, []);

  // Start detection when stream and model are ready (webcam only for now)
  useEffect(() => {
    if (isStreaming && isModelReady && !isNetworkStream && videoRef.current && canvasRef.current) {
      console.log(`[CameraFeed] Starting detection for ${camera.name}`);
      startDetection(videoRef.current, canvasRef.current);
    }

    return () => {
      stopDetection();
    };
  }, [isStreaming, isModelReady, isNetworkStream, camera.name, startDetection, stopDetection]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'relative rounded-lg overflow-hidden border-2 transition-all duration-300',
        shouldHighlight 
          ? 'border-destructive shadow-lg shadow-destructive/20' 
          : criticalCount > 0 && isEmergency
          ? 'border-orange-500 shadow-lg shadow-orange-500/20'
          : 'border-border',
        isEmergency && zoneHasFire && 'animate-pulse'
      )}
    >
      {/* Camera Header */}
      <div className={cn(
        'absolute top-0 left-0 right-0 z-20 p-2 flex items-center justify-between',
        'bg-gradient-to-b from-black/80 to-transparent'
      )}>
        <div className="flex items-center gap-2">
          <div className={cn(
            'w-2 h-2 rounded-full',
            isStreaming ? 'bg-success animate-pulse' : 'bg-destructive'
          )} />
          <span className="text-xs font-mono text-white font-medium">
            {camera.name}
          </span>
          {isNetworkStream && (
            <Wifi className="h-3 w-3 text-primary" />
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {isEmergency && criticalCount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="flex items-center gap-1 px-2 py-0.5 bg-orange-500 rounded text-xs font-bold text-white"
            >
              <UserX className="h-3 w-3" />
              {criticalCount} CRITICAL
            </motion.div>
          )}
          {isEmergency && zoneHasFire && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1 px-2 py-0.5 bg-destructive rounded text-xs font-bold text-white"
            >
              <AlertTriangle className="h-3 w-3" />
              FIRE
            </motion.div>
          )}
          {camera.isExit && isEmergency && (
            <div className="px-2 py-0.5 bg-success rounded text-xs font-bold text-white">
              EXIT CAM
            </div>
          )}
        </div>
      </div>

      {/* Zone Label */}
      <div className="absolute top-10 left-2 z-20">
        <div className="px-2 py-1 bg-primary/80 rounded text-xs font-mono text-primary-foreground">
          {camera.zoneName}
        </div>
      </div>

      {/* Video/Canvas Container */}
      <div className="relative aspect-video bg-black">
        {/* Network Stream (MJPEG/Image) */}
        {isNetworkStream && streamUrl && (
          <img
            ref={imgRef}
            src={streamUrl}
            alt={`${camera.name} feed`}
            className="w-full h-full object-cover"
            onLoad={handleNetworkStreamLoad}
            onError={handleNetworkStreamError}
          />
        )}

        {/* Webcam video element */}
        {!isNetworkStream && (
          <>
            <video
              ref={videoRef}
              className="hidden"
              playsInline
              muted
            />
            <canvas
              ref={canvasRef}
              className="w-full h-full object-cover"
            />
          </>
        )}

        {/* Loading States */}
        <AnimatePresence>
          {(isModelLoading || isLoading) && !isNetworkStream && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-black/60"
            >
              <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
              <span className="text-xs text-muted-foreground font-mono">
                {isModelLoading ? 'Loading AI Model...' : 'Starting Stream...'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error State */}
        {(streamError || error) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
            {isNetworkStream ? (
              <WifiOff className="h-12 w-12 text-destructive mb-2" />
            ) : (
              <VideoOff className="h-12 w-12 text-destructive mb-2" />
            )}
            <span className="text-xs text-destructive font-mono text-center px-4">
              {streamError || error}
            </span>
          </div>
        )}

        {/* Offline State */}
        {!camera.isActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black">
            <VideoOff className="h-12 w-12 text-muted-foreground mb-2" />
            <span className="text-xs text-muted-foreground font-mono">
              Camera Offline
            </span>
          </div>
        )}
      </div>

      {/* Stats Footer */}
      <div className={cn(
        'absolute bottom-0 left-0 right-0 z-20 p-2 flex items-center justify-between',
        'bg-gradient-to-t from-black/80 to-transparent'
      )}>
        <div className="flex items-center gap-3">
          {/* Person Count */}
          <div className="flex items-center gap-1.5 px-2 py-1 bg-black/50 rounded">
            <Users className="h-3.5 w-3.5 text-success" />
            <span className="text-sm font-mono font-bold text-white">
              {isNetworkStream ? '—' : personCount}
            </span>
            <span className="text-xs text-muted-foreground">
              {isNetworkStream ? 'network' : 'detected'}
            </span>
          </div>

          {/* Critical Count (Emergency Mode) */}
          {isEmergency && criticalCount > 0 && !isNetworkStream && (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-500/20 border border-orange-500/50 rounded">
              <UserX className="h-3.5 w-3.5 text-orange-500" />
              <span className="text-sm font-mono font-bold text-orange-500">
                {criticalCount}
              </span>
              <span className="text-xs text-orange-400">critical</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* FPS Counter */}
          {!isNetworkStream && (
            <div className="px-2 py-1 bg-black/50 rounded">
              <span className="text-xs font-mono text-muted-foreground">
                {fps} FPS
              </span>
            </div>
          )}
          
          {/* Stream Type Indicator */}
          <div className="flex items-center gap-1 px-2 py-1 bg-black/50 rounded">
            <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
            <span className="text-xs font-mono text-white">
              {isNetworkStream ? 'NET' : 'LIVE'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
