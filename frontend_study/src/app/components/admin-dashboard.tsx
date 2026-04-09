import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  FileText, 
  Plus,
  TrendingUp,
  Video,
  CheckCircle2
} from "lucide-react";
import { Workshop, Registration, Material } from "../App";
import { WorkshopForm } from "./workshop-form";
import { WorkshopManagement } from "./workshop-management";
import { RegistrationManagement } from "./registration-management";
import { MaterialsManagement } from "./materials-management";

interface AdminDashboardProps {
  workshops: Workshop[];
  registrations: Registration[];
  onAddWorkshop: (workshop: Omit<Workshop, "id" | "currentParticipants">) => void;
  onUpdateWorkshop: (id: string, updates: Partial<Workshop>) => void;
  onDeleteWorkshop: (id: string) => void;
  onAddMaterial: (workshopId: string, material: Omit<Material, "id" | "uploadedAt">) => void;
}

export function AdminDashboard({
  workshops,
  registrations,
  onAddWorkshop,
  onUpdateWorkshop,
  onDeleteWorkshop,
  onAddMaterial
}: AdminDashboardProps) {
  const [showWorkshopForm, setShowWorkshopForm] = useState(false);

  const stats = {
    totalWorkshops: workshops.length,
    upcomingWorkshops: workshops.filter(w => w.status === "upcoming").length,
    totalParticipants: registrations.length,
    completedWorkshops: workshops.filter(w => w.status === "completed").length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
          <p className="text-gray-600 mt-1">Manage workshops, registrations, and training materials</p>
        </div>
        <Button onClick={() => setShowWorkshopForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Workshop
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Workshops</CardTitle>
            <Calendar className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{stats.totalWorkshops}</div>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Upcoming</CardTitle>
            <Video className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.upcomingWorkshops}</div>
            <p className="text-xs text-gray-500 mt-1">Scheduled sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Participants</CardTitle>
            <Users className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalParticipants}</div>
            <p className="text-xs text-gray-500 mt-1">Registered users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Completed</CardTitle>
            <CheckCircle2 className="w-4 h-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{stats.completedWorkshops}</div>
            <p className="text-xs text-gray-500 mt-1">Finished workshops</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="workshops" className="space-y-6">
        <TabsList>
          <TabsTrigger value="workshops">
            <LayoutDashboard className="w-4 h-4 mr-2" />
            Workshops
          </TabsTrigger>
          <TabsTrigger value="registrations">
            <Users className="w-4 h-4 mr-2" />
            Registrations
          </TabsTrigger>
          <TabsTrigger value="materials">
            <FileText className="w-4 h-4 mr-2" />
            Materials
          </TabsTrigger>
        </TabsList>

        <TabsContent value="workshops" className="space-y-6">
          <WorkshopManagement
            workshops={workshops}
            onUpdateWorkshop={onUpdateWorkshop}
            onDeleteWorkshop={onDeleteWorkshop}
          />
        </TabsContent>

        <TabsContent value="registrations" className="space-y-6">
          <RegistrationManagement
            workshops={workshops}
            registrations={registrations}
          />
        </TabsContent>

        <TabsContent value="materials" className="space-y-6">
          <MaterialsManagement
            workshops={workshops}
            onAddMaterial={onAddMaterial}
          />
        </TabsContent>
      </Tabs>

      {/* Workshop Form Dialog */}
      {showWorkshopForm && (
        <WorkshopForm
          onClose={() => setShowWorkshopForm(false)}
          onSubmit={(workshop) => {
            onAddWorkshop(workshop);
            setShowWorkshopForm(false);
          }}
        />
      )}
    </div>
  );
}
