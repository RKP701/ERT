import { ERTProvider } from '@/context/ERTContext';
import { RescueProvider } from '@/context/RescueContext';
import { ConfigProvider } from '@/context/ConfigContext';
import { StatusHeader } from '@/components/ert/StatusHeader';
import { EmergencyBanner } from '@/components/ert/EmergencyBanner';
import { OccupancyCard } from '@/components/ert/OccupancyCard';
import { ZoneMap } from '@/components/ert/ZoneMap';
import { EvacuationProgressCard } from '@/components/ert/EvacuationProgress';
import { PeopleList } from '@/components/ert/PeopleList';
import { AlertsPanel } from '@/components/ert/AlertsPanel';
import { SimulationControls } from '@/components/ert/SimulationControls';
import { ActivityFeed } from '@/components/ert/ActivityFeed';
import { CameraMonitoring } from '@/components/ert/CameraMonitoring';
import { RescueAlertCard } from '@/components/ert/RescueAlertCard';
import { EmergencyAudioControl } from '@/components/ert/EmergencyAudioControl';

const Index = () => {
  return (
    <ConfigProvider>
      <ERTProvider>
        <RescueProvider>
        <div className="min-h-screen bg-background bg-grid-pattern">
          {/* Header */}
          <StatusHeader />

          {/* Emergency Banner (shows only during emergency) */}
          <EmergencyBanner />

          {/* Main Dashboard */}
          <main className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-12 gap-6">
              {/* Left Column - Main Metrics */}
              <div className="col-span-12 lg:col-span-8 space-y-6">
                {/* Rescue Alert Card (Critical Targets) */}
                <RescueAlertCard />

                {/* Top Row - Occupancy & Zones */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <OccupancyCard />
                  <ZoneMap />
                </div>

                {/* Live Camera Monitoring */}
                <CameraMonitoring />

                {/* Evacuation Progress (shows only during emergency) */}
                <EvacuationProgressCard />

                {/* People List */}
                <PeopleList />
              </div>

              {/* Right Column - Controls & Alerts */}
              <div className="col-span-12 lg:col-span-4 space-y-6">
                {/* Simulation Controls */}
                <SimulationControls />

                {/* Alerts */}
                <AlertsPanel />

                {/* Activity Feed */}
                <ActivityFeed />
              </div>
            </div>
          </main>

          {/* Emergency Audio Control */}
          <EmergencyAudioControl />

          {/* Footer */}
          <footer className="border-t border-border mt-8">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="font-mono">ERT Command Center v1.0</span>
                  <span className="hidden sm:inline">•</span>
                  <span className="hidden sm:inline">Emergency Rescue Team Dashboard</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
                  <span>System Online</span>
                </div>
              </div>
            </div>
          </footer>
        </div>
        </RescueProvider>
      </ERTProvider>
    </ConfigProvider>
  );
};

export default Index;
