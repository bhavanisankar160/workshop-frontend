import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Calendar, Clock, Users, Search, Filter, CheckCircle2, Clock3 } from "lucide-react";
import { Workshop, Registration } from "../App";
import { toast } from "sonner";

interface WorkshopCatalogProps {
  workshops: Workshop[];
  userRegistrations: Registration[];
  onRegister: (workshopId: string) => void;
  onCancelRegistration: (workshopId: string) => void;
}

export function WorkshopCatalog({
  workshops,
  userRegistrations,
  onRegister,
  onCancelRegistration
}: WorkshopCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const categories = ["all", ...Array.from(new Set(workshops.map(w => w.category)))];
  const levels = ["all", "Beginner", "Intermediate", "Advanced"];

  const filteredWorkshops = workshops.filter(workshop => {
    const matchesSearch = workshop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         workshop.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         workshop.instructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "all" || workshop.category === categoryFilter;
    const matchesLevel = levelFilter === "all" || workshop.level === levelFilter;
    const matchesStatus = statusFilter === "all" || workshop.status === statusFilter;

    return matchesSearch && matchesCategory && matchesLevel && matchesStatus;
  });

  const isRegistered = (workshopId: string) => {
    return userRegistrations.some(r => r.workshopId === workshopId);
  };

  const handleRegisterClick = (workshop: Workshop) => {
    if (workshop.currentParticipants >= workshop.maxParticipants) {
      onRegister(workshop.id);
      toast.success("Added to waitlist", {
        description: "You'll be notified if a spot becomes available."
      });
    } else {
      onRegister(workshop.id);
      toast.success("Registration confirmed!", {
        description: `You're registered for ${workshop.title}`
      });
    }
  };

  const handleCancelClick = (workshop: Workshop) => {
    onCancelRegistration(workshop.id);
    toast.info("Registration cancelled", {
      description: `You've been removed from ${workshop.title}`
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner": return "bg-green-100 text-green-700 border-green-200";
      case "Intermediate": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "Advanced": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "upcoming":
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Upcoming</Badge>;
      case "ongoing":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Ongoing</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Completed</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Workshop Catalog</h2>
        <p className="text-gray-600 mt-1">Browse and register for upcoming workshops</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filter Workshops
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search workshops..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat === "all" ? "All Categories" : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Level</label>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {levels.map(level => (
                    <SelectItem key={level} value={level}>
                      {level === "all" ? "All Levels" : level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Workshop Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredWorkshops.map(workshop => (
          <Card key={workshop.id} className="flex flex-col overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative h-48 overflow-hidden bg-gray-200">
              <img
                src={workshop.imageUrl}
                alt={workshop.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3">
                {getStatusBadge(workshop.status)}
              </div>
            </div>

            <CardHeader>
              <div className="flex items-start justify-between gap-2 mb-2">
                <Badge variant="outline" className="text-xs">{workshop.category}</Badge>
                <Badge variant="outline" className={`text-xs ${getLevelColor(workshop.level)}`}>
                  {workshop.level}
                </Badge>
              </div>
              <CardTitle className="text-lg line-clamp-2">{workshop.title}</CardTitle>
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

              {workshop.currentParticipants >= workshop.maxParticipants && !isRegistered(workshop.id) && (
                <div className="flex items-center gap-2 text-amber-600 text-sm">
                  <Clock3 className="w-4 h-4" />
                  <span>Waitlist available</span>
                </div>
              )}
            </CardContent>

            <CardFooter>
              {isRegistered(workshop.id) ? (
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-center gap-2 text-green-600 text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    Registered
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleCancelClick(workshop)}
                  >
                    Cancel Registration
                  </Button>
                </div>
              ) : (
                <Button
                  className="w-full"
                  onClick={() => handleRegisterClick(workshop)}
                  disabled={workshop.status === "completed"}
                >
                  {workshop.status === "completed" 
                    ? "Workshop Completed" 
                    : workshop.currentParticipants >= workshop.maxParticipants 
                      ? "Join Waitlist" 
                      : "Register Now"}
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {filteredWorkshops.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No workshops found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
