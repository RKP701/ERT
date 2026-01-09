import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, User, MapPin, Clock, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useRescue } from '@/context/RescueContext';
import { useERT } from '@/context/ERTContext';
import { formatDistanceToNow } from 'date-fns';

export function RescueAlertCard() {
  const { systemStatus } = useERT();
  const { criticalTargets, acknowledgeCriticalTarget } = useRescue();
  
  const isEmergency = systemStatus === 'EMERGENCY';
  const unacknowledgedTargets = criticalTargets.filter(t => !t.acknowledged);
  const hasTargets = unacknowledgedTargets.length > 0;

  // Only show during emergency with active targets
  if (!isEmergency || !hasTargets) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: -20 }}
        transition={{ type: 'spring', damping: 20 }}
      >
        <Card className="border-2 border-destructive bg-destructive/10 shadow-lg shadow-destructive/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                >
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </motion.div>
                <span className="text-destructive font-bold">RESCUE REQUIRED</span>
              </div>
              <Badge variant="destructive" className="animate-pulse">
                {unacknowledgedTargets.length} CRITICAL
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="max-h-[300px]">
              <div className="space-y-3">
                {unacknowledgedTargets.map((target) => (
                  <motion.div
                    key={target.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-4 rounded-lg bg-destructive/20 border border-destructive/50"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        {/* Status Badge */}
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant="destructive" 
                            className="uppercase font-bold"
                          >
                            {target.status === 'fallen' ? '🚨 FALLEN PERSON' : '⚠️ STATIONARY PERSON'}
                          </Badge>
                        </div>

                        {/* Location Info */}
                        <div className="space-y-1.5 text-sm">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-destructive" />
                            <span className="font-semibold">{target.zoneName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <User className="h-4 w-4" />
                            <span>Camera: {target.cameraName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>
                              Detected {formatDistanceToNow(target.detectedAt, { addSuffix: true })}
                            </span>
                          </div>
                        </div>

                        {/* Reason */}
                        <p className="text-xs text-destructive font-medium">
                          {target.reason}
                        </p>
                      </div>

                      {/* Acknowledge Button */}
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-destructive text-destructive hover:bg-destructive hover:text-white"
                        onClick={() => acknowledgeCriticalTarget(target.id)}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        ACK
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>

            {/* Instruction */}
            <div className="mt-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
              <p className="text-xs text-yellow-500 font-medium">
                🚨 ERT Team dispatched. Acknowledge when rescue team is en route.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
