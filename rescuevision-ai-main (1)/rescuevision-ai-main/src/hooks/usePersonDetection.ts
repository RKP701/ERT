import { useState, useRef, useCallback, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import type { Detection, CameraFeedState } from '@/types/camera';
import type { DetectedPerson } from '@/types/rescue';
import { 
  processDetection, 
  getPostureColor, 
  getPostureLabel,
  isCriticalRescueTarget 
} from '@/services/PostureDetectionService';

interface ExtendedCameraFeedState extends CameraFeedState {
  detectedPersons: DetectedPerson[];
  criticalCount: number;
}

export function usePersonDetection(isEmergency: boolean = false) {
  const [state, setState] = useState<ExtendedCameraFeedState>({
    isLoading: false,
    isModelLoading: true,
    error: null,
    detections: [],
    personCount: 0,
    fps: 0,
    detectedPersons: [],
    criticalCount: 0,
  });
  
  const modelRef = useRef<cocoSsd.ObjectDetection | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const fpsCounterRef = useRef<number[]>([]);
  const isEmergencyRef = useRef(isEmergency);

  // Keep emergency state in sync
  useEffect(() => {
    isEmergencyRef.current = isEmergency;
  }, [isEmergency]);

  // Load the model on mount
  useEffect(() => {
    let isMounted = true;

    const loadModel = async () => {
      try {
        console.log('[PersonDetection] Initializing TensorFlow.js...');
        await tf.ready();
        console.log('[PersonDetection] TensorFlow backend:', tf.getBackend());
        
        console.log('[PersonDetection] Loading COCO-SSD model...');
        const model = await cocoSsd.load({
          base: 'lite_mobilenet_v2', // Lighter model for better performance
        });
        
        if (isMounted) {
          modelRef.current = model;
          setState(prev => ({ ...prev, isModelLoading: false }));
          console.log('[PersonDetection] Model loaded successfully');
        }
      } catch (error) {
        console.error('[PersonDetection] Failed to load model:', error);
        if (isMounted) {
          setState(prev => ({ 
            ...prev, 
            isModelLoading: false,
            error: 'Failed to load detection model. Showing raw feed.',
          }));
        }
      }
    };

    loadModel();

    return () => {
      isMounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // Calculate FPS
  const calculateFps = useCallback(() => {
    const now = performance.now();
    if (lastFrameTimeRef.current) {
      const fps = 1000 / (now - lastFrameTimeRef.current);
      fpsCounterRef.current.push(fps);
      if (fpsCounterRef.current.length > 10) {
        fpsCounterRef.current.shift();
      }
      const avgFps = fpsCounterRef.current.reduce((a, b) => a + b, 0) / fpsCounterRef.current.length;
      return Math.round(avgFps);
    }
    lastFrameTimeRef.current = now;
    return 0;
  }, []);

  // Detect persons in a video frame with posture analysis
  const detectPersons = useCallback(async (
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D
  ) => {
    if (!modelRef.current || video.readyState !== 4) {
      return;
    }

    try {
      // Run detection
      const predictions = await modelRef.current.detect(video);
      
      // Filter for persons only
      const personDetections: Detection[] = predictions
        .filter(pred => pred.class === 'person' && pred.score > 0.5)
        .map(pred => ({
          x: pred.bbox[0],
          y: pred.bbox[1],
          width: pred.bbox[2],
          height: pred.bbox[3],
          confidence: pred.score,
          label: 'person',
        }));

      // Process detections with posture analysis
      const detectedPersons: DetectedPerson[] = personDetections.map((det, index) => 
        processDetection(det, index, isEmergencyRef.current)
      );

      // Count critical targets
      const criticalCount = detectedPersons.filter(p => 
        isCriticalRescueTarget(p, isEmergencyRef.current)
      ).length;

      // Calculate FPS
      const fps = calculateFps();
      lastFrameTimeRef.current = performance.now();

      // Draw on canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Draw bounding boxes with posture-aware colors
      detectedPersons.forEach(person => {
        const scaleX = canvas.width / video.videoWidth;
        const scaleY = canvas.height / video.videoHeight;
        
        const x = person.x * scaleX;
        const y = person.y * scaleY;
        const width = person.width * scaleX;
        const height = person.height * scaleY;

        const color = getPostureColor(person.posture, isEmergencyRef.current);
        const isCritical = isCriticalRescueTarget(person, isEmergencyRef.current);

        // Draw box with thicker border for critical
        ctx.strokeStyle = color;
        ctx.lineWidth = isCritical ? 4 : 2;
        ctx.strokeRect(x, y, width, height);

        // Draw pulsing effect for critical targets
        if (isCritical) {
          ctx.strokeStyle = color;
          ctx.lineWidth = 1;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(x - 4, y - 4, width + 8, height + 8);
          ctx.setLineDash([]);
        }

        // Draw corner accents
        const cornerLength = 15;
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        
        // Top-left
        ctx.beginPath();
        ctx.moveTo(x, y + cornerLength);
        ctx.lineTo(x, y);
        ctx.lineTo(x + cornerLength, y);
        ctx.stroke();
        
        // Top-right
        ctx.beginPath();
        ctx.moveTo(x + width - cornerLength, y);
        ctx.lineTo(x + width, y);
        ctx.lineTo(x + width, y + cornerLength);
        ctx.stroke();
        
        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(x, y + height - cornerLength);
        ctx.lineTo(x, y + height);
        ctx.lineTo(x + cornerLength, y + height);
        ctx.stroke();
        
        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(x + width - cornerLength, y + height);
        ctx.lineTo(x + width, y + height);
        ctx.lineTo(x + width, y + height - cornerLength);
        ctx.stroke();

        // Draw label with posture status
        const confidence = Math.round(person.confidence * 100);
        const postureLabel = isEmergencyRef.current 
          ? getPostureLabel(person.posture) 
          : `PERSON ${confidence}%`;
        
        ctx.font = 'bold 11px monospace';
        const labelWidth = ctx.measureText(postureLabel).width + 8;
        
        // Label background
        ctx.fillStyle = color;
        ctx.fillRect(x, y - 20, labelWidth, 18);
        
        // Label text
        ctx.fillStyle = '#000';
        ctx.fillText(postureLabel, x + 4, y - 6);

        // Draw critical indicator
        if (isCritical) {
          const criticalLabel = '⚠ RESCUE';
          const criticalWidth = ctx.measureText(criticalLabel).width + 8;
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x, y + height + 4, criticalWidth, 18);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px monospace';
          ctx.fillText(criticalLabel, x + 4, y + height + 16);
        }
      });

      setState(prev => ({
        ...prev,
        detections: personDetections,
        personCount: personDetections.length,
        detectedPersons,
        criticalCount,
        fps,
        error: null,
      }));
    } catch (error) {
      console.error('[PersonDetection] Detection error:', error);
    }
  }, [calculateFps]);

  // Start detection loop
  const startDetection = useCallback((
    video: HTMLVideoElement,
    canvas: HTMLCanvasElement
  ) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setState(prev => ({ ...prev, isLoading: true }));

    const detect = async () => {
      await detectPersons(video, canvas, ctx);
      animationFrameRef.current = requestAnimationFrame(detect);
    };

    // Wait for video to be ready
    if (video.readyState >= 2) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      setState(prev => ({ ...prev, isLoading: false }));
      detect();
    } else {
      video.onloadeddata = () => {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        setState(prev => ({ ...prev, isLoading: false }));
        detect();
      };
    }
  }, [detectPersons]);

  // Stop detection loop
  const stopDetection = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setState(prev => ({
      ...prev,
      detections: [],
      personCount: 0,
      fps: 0,
      detectedPersons: [],
      criticalCount: 0,
    }));
  }, []);

  return {
    ...state,
    startDetection,
    stopDetection,
    isModelReady: !state.isModelLoading && modelRef.current !== null,
  };
}
