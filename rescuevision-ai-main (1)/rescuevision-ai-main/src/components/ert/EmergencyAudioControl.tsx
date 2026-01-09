import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useEmergencyAlarm } from '@/hooks/useEmergencyAlarm';
import { useERT } from '@/context/ERTContext';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export function EmergencyAudioControl() {
  const { systemStatus } = useERT();
  const isEmergency = systemStatus === 'EMERGENCY';
  const { isMuted, isPlaying, toggleMute } = useEmergencyAlarm(isEmergency);

  // Only show during emergency
  if (!isEmergency) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          variant={isMuted ? 'outline' : 'destructive'}
          size="lg"
          onClick={toggleMute}
          className={cn(
            'rounded-full w-14 h-14 shadow-lg',
            !isMuted && isPlaying && 'animate-pulse'
          )}
        >
          {isMuted ? (
            <VolumeX className="h-6 w-6" />
          ) : (
            <Volume2 className="h-6 w-6" />
          )}
        </Button>
        
        {/* Label */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded border">
            {isMuted ? 'Alarm Muted' : 'Alarm Active'}
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
