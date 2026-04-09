import { useState, useEffect, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Button } from "./components/ui/button";
import { UserCircle, Shield, LogOut, Loader2 } from "lucide-react";
import { WorkshopCatalog } from "./components/workshop-catalog";
import { AdminDashboard } from "./components/admin-dashboard";
import { MyWorkshops } from "./components/my-workshops";
import { SessionRoom } from "./components/session-room";
import { ResourceLibrary } from "./components/resource-library";
import { LoginModal } from "./components/LoginModal";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { workshopService } from "./services/workshopService";
import { registrationService } from "./services/registrationService";
import { materialService } from "./services/materialService";
import { toast } from "sonner";

export type Workshop = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  schedule: { date: string; time: string };
  maxParticipants: number;
  currentParticipants: number;
  status: "upcoming" | "ongoing" | "completed";
  imageUrl: string;
  materials?: Material[];
};

export type Material = {
  id: string;
  name: string;
  type: "pdf" | "video" | "link" | "document";
  url: string;
  uploadedAt: string;
};

export type Registration = {
  id: string;
  workshopId: string;
  userId: string;
  userName: string;
  userEmail: string;
  registeredAt: string;
  status: "confirmed" | "waitlist" | "cancelled";
};

function AppInner() {
  const { user, isAdmin, isLoggedIn, logout } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<"catalog" | "my-workshops" | "session" | "resources">("catalog");
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  const loadWorkshops = useCallback(async () => {
    try {
      const data = await workshopService.getAll();
      setWorkshops(data);
    } catch (err: any) {
      toast.error("Failed to load workshops: " + err.message);
    }
  }, []);

  const loadRegistrations = useCallback(async () => {
    if (!isLoggedIn) { setRegistrations([]); return; }
    try {
      const data = await registrationService.getMyRegistrations();
      setRegistrations(data);
    } catch { /* no registrations yet */ }
  }, [isLoggedIn]);

  useEffect(() => {
    setLoading(true);
    loadWorkshops().finally(() => setLoading(false));
  }, [loadWorkshops]);

  useEffect(() => { loadRegistrations(); }, [loadRegistrations]);

  const handleRegister = async (workshopId: string) => {
    if (!isLoggedIn) { setShowLogin(true); return; }
    try {
      const registration = await registrationService.register(workshopId);
      setRegistrations(prev => [...prev, registration]);
      setWorkshops(prev => prev.map(w =>
        w.id === workshopId && registration.status === "confirmed"
          ? { ...w, currentParticipants: w.currentParticipants + 1 } : w
      ));
      const workshop = workshops.find(w => w.id === workshopId);
      if (registration.status === "waitlist") {
        toast.success("Added to waitlist", { description: "You'll be notified if a spot becomes available." });
      } else {
        toast.success("Registration confirmed!", { description: `You're registered for ${workshop?.title}` });
      }
    } catch (err: any) { toast.error(err.message || "Registration failed"); }
  };

  const handleCancelRegistration = async (workshopId: string) => {
    if (!isLoggedIn) return;
    try {
      await registrationService.cancel(workshopId);
      const cancelled = registrations.find(r => r.workshopId === workshopId);
      setRegistrations(prev => prev.filter(r => r.workshopId !== workshopId));
      if (cancelled?.status === "confirmed") {
        setWorkshops(prev => prev.map(w =>
          w.id === workshopId && w.currentParticipants > 0
            ? { ...w, currentParticipants: w.currentParticipants - 1 } : w
        ));
      }
      toast.info("Registration cancelled");
    } catch (err: any) { toast.error(err.message || "Failed to cancel"); }
  };

  const handleJoinSession = (workshopId: string) => {
    setActiveSessionId(workshopId);
    setActiveView("session");
  };

  const handleAddWorkshop = async (workshop: Omit<Workshop, "id" | "currentParticipants">) => {
    try {
      const created = await workshopService.create(workshop);
      setWorkshops(prev => [created, ...prev]);
      toast.success("Workshop created!");
    } catch (err: any) { toast.error(err.message || "Failed to create workshop"); }
  };

  const handleUpdateWorkshop = async (id: string, updates: Partial<Workshop>) => {
    try {
      const updated = await workshopService.update(id, updates);
      setWorkshops(prev => prev.map(w => w.id === id ? updated : w));
      toast.success("Workshop updated!");
    } catch (err: any) { toast.error(err.message || "Failed to update workshop"); }
  };

  const handleDeleteWorkshop = async (id: string) => {
    try {
      await workshopService.delete(id);
      setWorkshops(prev => prev.filter(w => w.id !== id));
      setRegistrations(prev => prev.filter(r => r.workshopId !== id));
      toast.success("Workshop deleted");
    } catch (err: any) { toast.error(err.message || "Failed to delete workshop"); }
  };

  const handleAddMaterial = async (workshopId: string, material: Omit<Material, "id" | "uploadedAt">) => {
    try {
      const created = await materialService.addMaterial(workshopId, material);
      setWorkshops(prev => prev.map(w =>
        w.id === workshopId ? { ...w, materials: [...(w.materials || []), created] } : w
      ));
      toast.success("Material uploaded!");
    } catch (err: any) { toast.error(err.message || "Failed to add material"); }
  };

  const userRegistrations = registrations;
  const registeredWorkshops = workshops.filter(w => userRegistrations.some(r => r.workshopId === w.id));

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">W</span>
              </div>
              <div>
                <h1 className="font-bold text-xl text-gray-900">WorkshopHub</h1>
                <p className="text-xs text-gray-500">Online Training Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isLoggedIn ? (
                <>
                  <span className="text-sm text-gray-600 hidden sm:block">
                    {isAdmin ? "🛡️" : "👤"} {user?.name}
                  </span>
                  {isAdmin && (
                    <Button variant="outline" size="sm" disabled>
                      <Shield className="w-4 h-4 mr-2 text-indigo-600" />Admin
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={logout}>
                    <LogOut className="w-4 h-4 mr-1" />Sign Out
                  </Button>
                </>
              ) : (
                <Button size="sm" onClick={() => setShowLogin(true)}>
                  <UserCircle className="w-4 h-4 mr-2" />Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">Loading workshops...</span>
          </div>
        ) : isAdmin ? (
          <AdminDashboard
            workshops={workshops}
            registrations={registrations}
            onAddWorkshop={handleAddWorkshop}
            onUpdateWorkshop={handleUpdateWorkshop}
            onDeleteWorkshop={handleDeleteWorkshop}
            onAddMaterial={handleAddMaterial}
          />
        ) : (
          <>
            {activeView === "session" && activeSessionId ? (
              <SessionRoom
                workshop={workshops.find(w => w.id === activeSessionId)!}
                onLeave={() => { setActiveView("my-workshops"); setActiveSessionId(null); }}
              />
            ) : (
              <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)} className="space-y-6">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                  <TabsTrigger value="catalog">Workshop Catalog</TabsTrigger>
                  <TabsTrigger value="my-workshops">My Workshops</TabsTrigger>
                  <TabsTrigger value="resources">Resources</TabsTrigger>
                </TabsList>
                <TabsContent value="catalog" className="space-y-6">
                  <WorkshopCatalog
                    workshops={workshops}
                    userRegistrations={userRegistrations}
                    onRegister={handleRegister}
                    onCancelRegistration={handleCancelRegistration}
                  />
                </TabsContent>
                <TabsContent value="my-workshops" className="space-y-6">
                  {isLoggedIn ? (
                    <MyWorkshops
                      workshops={registeredWorkshops}
                      registrations={userRegistrations}
                      onCancelRegistration={handleCancelRegistration}
                      onJoinSession={handleJoinSession}
                    />
                  ) : (
                    <div className="text-center py-16 text-gray-500">
                      <p className="text-lg mb-3">Sign in to view your workshops</p>
                      <Button onClick={() => setShowLogin(true)}>Sign In</Button>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="resources" className="space-y-6">
                  {isLoggedIn ? (
                    <ResourceLibrary workshops={registeredWorkshops} />
                  ) : (
                    <div className="text-center py-16 text-gray-500">
                      <p className="text-lg mb-3">Sign in to access resources</p>
                      <Button onClick={() => setShowLogin(true)}>Sign In</Button>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </>
        )}
      </main>
      <LoginModal open={showLogin} onClose={() => setShowLogin(false)} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
