import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { FileText, Video, Link as LinkIcon, Upload, Plus, Download } from "lucide-react";
import { Workshop, Material } from "../App";
import { toast } from "sonner";

interface MaterialsManagementProps {
  workshops: Workshop[];
  onAddMaterial: (workshopId: string, material: Omit<Material, "id" | "uploadedAt">) => void;
}

export function MaterialsManagement({ workshops, onAddMaterial }: MaterialsManagementProps) {
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedWorkshop, setSelectedWorkshop] = useState<string>("");
  const [materialForm, setMaterialForm] = useState({
    name: "",
    type: "pdf" as Material["type"],
    url: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedWorkshop || !materialForm.name || !materialForm.url) {
      toast.error("Please fill in all fields");
      return;
    }

    onAddMaterial(selectedWorkshop, materialForm);
    toast.success("Material uploaded successfully!");
    
    setMaterialForm({ name: "", type: "pdf", url: "" });
    setShowUploadDialog(false);
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case "pdf":
        return <FileText className="w-5 h-5 text-red-600" />;
      case "video":
        return <Video className="w-5 h-5 text-purple-600" />;
      case "link":
        return <LinkIcon className="w-5 h-5 text-blue-600" />;
      case "document":
        return <FileText className="w-5 h-5 text-green-600" />;
      default:
        return <FileText className="w-5 h-5 text-gray-600" />;
    }
  };

  const getColorForType = (type: string) => {
    switch (type) {
      case "pdf":
        return "bg-red-50 border-red-200";
      case "video":
        return "bg-purple-50 border-purple-200";
      case "link":
        return "bg-blue-50 border-blue-200";
      case "document":
        return "bg-green-50 border-green-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Training Materials</CardTitle>
              <CardDescription>Upload and manage workshop materials</CardDescription>
            </div>
            <Button onClick={() => setShowUploadDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Upload Material
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Materials by Workshop */}
      <div className="space-y-6">
        {workshops.map(workshop => {
          const materials = workshop.materials || [];
          
          if (materials.length === 0) return null;

          return (
            <Card key={workshop.id}>
              <CardHeader>
                <CardTitle className="text-lg">{workshop.title}</CardTitle>
                <CardDescription>
                  {materials.length} material{materials.length > 1 ? 's' : ''} • {workshop.instructor}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {materials.map(material => (
                    <div
                      key={material.id}
                      className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorForType(material.type)}`}>
                        {getIconForType(material.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{material.name}</p>
                            <Badge variant="outline" className="text-xs mt-1 capitalize">
                              {material.type}
                            </Badge>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          Uploaded {new Date(material.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}

        {workshops.every(w => !w.materials || w.materials.length === 0) && (
          <Card>
            <CardContent className="py-12 text-center">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No materials uploaded yet</h3>
              <p className="text-gray-600 mb-4">
                Start by uploading training materials for your workshops.
              </p>
              <Button onClick={() => setShowUploadDialog(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Upload First Material
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Upload Dialog */}
      {showUploadDialog && (
        <Dialog open onOpenChange={setShowUploadDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Training Material</DialogTitle>
              <DialogDescription>
                Add a new material to a workshop
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="workshop">Select Workshop *</Label>
                <Select value={selectedWorkshop} onValueChange={setSelectedWorkshop}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a workshop" />
                  </SelectTrigger>
                  <SelectContent>
                    {workshops.map(workshop => (
                      <SelectItem key={workshop.id} value={workshop.id}>
                        {workshop.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="materialName">Material Name *</Label>
                <Input
                  id="materialName"
                  value={materialForm.name}
                  onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })}
                  placeholder="e.g., Lecture Slides - Week 1"
                  required
                />
              </div>

              <div>
                <Label htmlFor="materialType">Material Type *</Label>
                <Select 
                  value={materialForm.type} 
                  onValueChange={(value) => setMaterialForm({ ...materialForm, type: value as Material["type"] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF Document</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="link">External Link</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="materialUrl">File URL *</Label>
                <Input
                  id="materialUrl"
                  value={materialForm.url}
                  onChange={(e) => setMaterialForm({ ...materialForm, url: e.target.value })}
                  placeholder="https://example.com/file.pdf"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Provide a URL to the hosted file or resource
                </p>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setShowUploadDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Material
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
