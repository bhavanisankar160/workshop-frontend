import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "./ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Calendar, Clock, Users, MoreVertical, Search, Pencil, Trash2 } from "lucide-react";
import { Workshop } from "../App";
import { toast } from "sonner";

interface WorkshopManagementProps {
  workshops: Workshop[];
  onUpdateWorkshop: (id: string, updates: Partial<Workshop>) => void;
  onDeleteWorkshop: (id: string) => void;
}

export function WorkshopManagement({ 
  workshops, 
  onUpdateWorkshop, 
  onDeleteWorkshop 
}: WorkshopManagementProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredWorkshops = workshops.filter(workshop =>
    workshop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workshop.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workshop.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (workshop: Workshop) => {
    if (confirm(`Are you sure you want to delete "${workshop.title}"?`)) {
      onDeleteWorkshop(workshop.id);
      toast.success("Workshop deleted successfully");
    }
  };

  const handleStatusChange = (id: string, status: Workshop["status"]) => {
    onUpdateWorkshop(id, { status });
    toast.success("Workshop status updated");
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
    <Card>
      <CardHeader>
        <CardTitle>Workshop Management</CardTitle>
        <CardDescription>View and manage all workshops</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search workshops..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Table */}
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Workshop</TableHead>
                <TableHead>Instructor</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[70px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWorkshops.map(workshop => (
                <TableRow key={workshop.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{workshop.title}</p>
                      <p className="text-sm text-gray-500">{workshop.category} • {workshop.level}</p>
                    </div>
                  </TableCell>
                  <TableCell>{workshop.instructor}</TableCell>
                  <TableCell>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-gray-400" />
                        <span>{new Date(workshop.schedule.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span>{workshop.schedule.time}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">
                        {workshop.currentParticipants} / {workshop.maxParticipants}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(workshop.status)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleStatusChange(workshop.id, "upcoming")}>
                          Mark as Upcoming
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(workshop.id, "ongoing")}>
                          Mark as Ongoing
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleStatusChange(workshop.id, "completed")}>
                          Mark as Completed
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleDelete(workshop)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {filteredWorkshops.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No workshops found
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
