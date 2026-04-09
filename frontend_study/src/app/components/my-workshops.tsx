import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Calendar, Clock, Users, Video, FileText, XCircle } from "lucide-react";
import { Workshop, Registration } from "../App";
import { toast } from "sonner";

interface MyWorkshopsProps {
  workshops: Workshop[];
  registrations: Registration[];
  onCancelRegistration: (workshopId: string) => void;
  onJoinSession: (workshopId: string) => void;
}

export function MyWorkshops({
  workshops,
  registrations,
  onCancelRegistration,
  onJoinSession
}: MyWorkshopsProps) {
  const upcomingWorkshops = workshops.filter(w => w.status === "upcoming");
  const ongoingWorkshops = workshops.filter(w => w.status === "ongoing");
  const completedWorkshops = workshops.filter(w => w.status === "completed");

  const getRegistrationStatus = (workshopId: string) => {
    return registrations.find(r => r.workshopId === workshopId)?.status || "confirmed";
  };

  const handleCancel = (workshop: Workshop) => {
    onCancelRegistration(workshop.id);
    toast.info("Registration cancelled", {
      description: `You've been removed from ${workshop.title}`
    });
  };

  const handleJoin = (workshop: Workshop) => {
    onJoinSession(workshop.id);
  };

  const WorkshopCard = ({ workshop }: { workshop: Workshop }) => {
    const registrationStatus = getRegistrationStatus(workshop.id);

    return (
      <Card className="flex flex-col">
        <div className="relative h-40 overflow-hidden bg-gray-200">
          <img
            src={workshop.imageUrl}
            alt={workshop.title}
            className="w-full h-full object-cover"
          />
          {registrationStatus === "waitlist" && (
            <div className="absolute top-3 right-3">
              <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                Waitlist
              </Badge>
            </div>
          )}
        </div>

        <CardHeader>
          <div className="flex items-start justify-between gap-2 mb-2">
            <Badge variant="outline" className="text-xs">{workshop.category}</Badge>
            <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
              {workshop.level}
            </Badge>
          </div>
          <CardTitle className="text-lg">{workshop.title}</CardTitle>
          <CardDescription className="line-clamp-2">{workshop.description}</CardDescription>
        </CardHeader>

        <CardContent className="flex-1 space-y-3">
          <div className="text-sm text-gray-600">
            <p className="font-medium text-gray-900">Instructor: {workshop.instructor}</p>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{new Date(workshop.schedule.date).toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{workshop.schedule.time} • {workshop.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{workshop.currentParticipants} / {workshop.maxParticipants} participants</span>
            </div>
          </div>

          {workshop.materials && workshop.materials.length > 0 && (
            <div className="flex items-center gap-2 text-sm text-blue-600">
              <FileText className="w-4 h-4" />
              <span>{workshop.materials.length} material{workshop.materials.length > 1 ? 's' : ''} available</span>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex gap-2">
          {workshop.status === "ongoing" ? (
            <>
              <Button className="flex-1" onClick={() => handleJoin(workshop)}>
                <Video className="w-4 h-4 mr-2" />
                Join Session
              </Button>
              <Button variant="outline" size="icon" onClick={() => handleCancel(workshop)}>
                <XCircle className="w-4 h-4" />
              </Button>
            </>
          ) : workshop.status === "completed" ? (
            <Button variant="outline" className="flex-1" disabled>
              Completed
            </Button>
          ) : (
            <Button variant="outline" className="w-full" onClick={() => handleCancel(workshop)}>
              Cancel Registration
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">My Workshops</h2>
        <p className="text-gray-600 mt-1">Manage your workshop registrations and access sessions</p>
      </div>

      {workshops.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No workshops yet</h3>
            <p className="text-gray-600 mb-4">You haven't registered for any workshops.</p>
            <p className="text-sm text-gray-500">Browse the catalog to find workshops that interest you!</p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="upcoming" className="space-y-6">
          <TabsList>
            <TabsTrigger value="upcoming">
              Upcoming ({upcomingWorkshops.length})
            </TabsTrigger>
            <TabsTrigger value="ongoing">
              Ongoing ({ongoingWorkshops.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({completedWorkshops.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-6">
            {upcomingWorkshops.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-gray-500">
                  No upcoming workshops
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingWorkshops.map(workshop => (
                  <WorkshopCard key={workshop.id} workshop={workshop} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ongoing" className="space-y-6">
            {ongoingWorkshops.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-gray-500">
                  No ongoing workshops
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ongoingWorkshops.map(workshop => (
                  <WorkshopCard key={workshop.id} workshop={workshop} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-6">
            {completedWorkshops.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-gray-500">
                  No completed workshops
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {completedWorkshops.map(workshop => (
                  <WorkshopCard key={workshop.id} workshop={workshop} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
