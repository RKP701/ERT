import { useState } from 'react';
import { Settings, Camera, MapPin, DoorOpen, EyeOff, Users, Shield, Bell, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useConfig } from '@/context/ConfigContext';
import { CameraConfigTab } from './tabs/CameraConfigTab';
import { ZoneConfigTab } from './tabs/ZoneConfigTab';
import { ExitConfigTab } from './tabs/ExitConfigTab';
import { BlindSpotConfigTab } from './tabs/BlindSpotConfigTab';
import { EmployeeConfigTab } from './tabs/EmployeeConfigTab';
import { ERTTeamConfigTab } from './tabs/ERTTeamConfigTab';
import { AlertConfigTab } from './tabs/AlertConfigTab';

const tabs = [
  { id: 'cameras', label: 'Cameras', icon: Camera },
  { id: 'zones', label: 'Floor Plan', icon: MapPin },
  { id: 'exits', label: 'Exits', icon: DoorOpen },
  { id: 'blindspots', label: 'Blind Spots', icon: EyeOff },
  { id: 'employees', label: 'Employees', icon: Users },
  { id: 'ert', label: 'ERT Team', icon: Shield },
  { id: 'alerts', label: 'Alerts', icon: Bell },
];

export function ConfigurationPanel() {
  const { isConfigOpen, setConfigOpen } = useConfig();
  const [activeTab, setActiveTab] = useState('cameras');

  return (
    <>
      {/* Config Button */}
      <Button
        variant="outline"
        size="sm"
        className="gap-2"
        onClick={() => setConfigOpen(true)}
      >
        <Settings className="h-4 w-4" />
        <span className="hidden sm:inline">Configuration</span>
      </Button>

      {/* Config Dialog */}
      <Dialog open={isConfigOpen} onOpenChange={setConfigOpen}>
        <DialogContent className="max-w-5xl h-[85vh] flex flex-col p-0">
          <DialogHeader className="px-6 py-4 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Settings className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-semibold">
                    System Configuration
                  </DialogTitle>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Manage cameras, zones, team members, and alert settings
                  </p>
                </div>
              </div>
            </div>
          </DialogHeader>

          <Tabs 
            value={activeTab} 
            onValueChange={setActiveTab} 
            className="flex-1 flex flex-col overflow-hidden"
          >
            {/* Tab Navigation */}
            <div className="border-b px-6">
              <TabsList className="h-12 bg-transparent gap-1 justify-start w-full overflow-x-auto">
                {tabs.map((tab) => (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className="gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary px-4"
                  >
                    <tab.icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <TabsContent value="cameras" className="m-0 h-full">
                <CameraConfigTab />
              </TabsContent>
              <TabsContent value="zones" className="m-0 h-full">
                <ZoneConfigTab />
              </TabsContent>
              <TabsContent value="exits" className="m-0 h-full">
                <ExitConfigTab />
              </TabsContent>
              <TabsContent value="blindspots" className="m-0 h-full">
                <BlindSpotConfigTab />
              </TabsContent>
              <TabsContent value="employees" className="m-0 h-full">
                <EmployeeConfigTab />
              </TabsContent>
              <TabsContent value="ert" className="m-0 h-full">
                <ERTTeamConfigTab />
              </TabsContent>
              <TabsContent value="alerts" className="m-0 h-full">
                <AlertConfigTab />
              </TabsContent>
            </div>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}
