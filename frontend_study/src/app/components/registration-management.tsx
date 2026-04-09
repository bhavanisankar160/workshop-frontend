import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "./ui/table";
import { Search, UserCheck, Clock } from "lucide-react";
import { Workshop, Registration } from "../App";

interface RegistrationManagementProps {
  workshops: Workshop[];
  registrations: Registration[];
}

export function RegistrationManagement({ 
  workshops, 
  registrations 
}: RegistrationManagementProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [workshopFilter, setWorkshopFilter] = useState("all");

  const getWorkshopTitle = (workshopId: string) => {
    return workshops.find(w => w.id === workshopId)?.title || "Unknown Workshop";
  };

  const filteredRegistrations = registrations.filter(registration => {
    const matchesSearch = 
      registration.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      registration.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getWorkshopTitle(registration.workshopId).toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesWorkshop = workshopFilter === "all" || registration.workshopId === workshopFilter;

    return matchesSearch && matchesWorkshop;
  });

  const stats = {
    total: registrations.length,
    confirmed: registrations.filter(r => r.status === "confirmed").length,
    waitlist: registrations.filter(r => r.status === "waitlist").length,
    cancelled: registrations.filter(r => r.status === "cancelled").length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "confirmed":
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Confirmed</Badge>;
      case "waitlist":
        return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Waitlist</Badge>;
      case "cancelled":
        return <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">Cancelled</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
            <p className="text-sm text-gray-600 mt-1">Total Registrations</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-green-600">{stats.confirmed}</div>
            <p className="text-sm text-gray-600 mt-1">Confirmed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-amber-600">{stats.waitlist}</div>
            <p className="text-sm text-gray-600 mt-1">Waitlist</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-gray-600">{stats.cancelled}</div>
            <p className="text-sm text-gray-600 mt-1">Cancelled</p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Registrations</CardTitle>
          <CardDescription>View and manage participant registrations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by name, email, or workshop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={workshopFilter} onValueChange={setWorkshopFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by workshop" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Workshops</SelectItem>
                {workshops.map(workshop => (
                  <SelectItem key={workshop.id} value={workshop.id}>
                    {workshop.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participant</TableHead>
                  <TableHead>Workshop</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRegistrations.map(registration => (
                  <TableRow key={registration.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{registration.userName}</p>
                        <p className="text-sm text-gray-500">{registration.userEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{getWorkshopTitle(registration.workshopId)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-gray-600">
                        {new Date(registration.registeredAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </TableCell>
                    <TableCell>{getStatusBadge(registration.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {filteredRegistrations.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No registrations found
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
