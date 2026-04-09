import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { FileText, Video, Link as LinkIcon, Download, Search, FolderOpen } from "lucide-react";
import { Workshop, Material } from "../App";

interface ResourceLibraryProps {
  workshops: Workshop[];
}

export function ResourceLibrary({ workshops }: ResourceLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Collect all materials from workshops
  const allMaterials = workshops.flatMap(workshop => 
    (workshop.materials || []).map(material => ({
      ...material,
      workshopTitle: workshop.title,
      workshopId: workshop.id
    }))
  );

  const filteredMaterials = allMaterials.filter(material =>
    material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    material.workshopTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pdfMaterials = filteredMaterials.filter(m => m.type === "pdf");
  const videoMaterials = filteredMaterials.filter(m => m.type === "video");
  const linkMaterials = filteredMaterials.filter(m => m.type === "link");
  const documentMaterials = filteredMaterials.filter(m => m.type === "document");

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

  const MaterialCard = ({ material }: { material: Material & { workshopTitle: string } }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorForType(material.type)}`}>
            {getIconForType(material.type)}
          </div>
          <Badge variant="outline" className="text-xs capitalize">{material.type}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h3 className="font-medium text-gray-900 mb-1">{material.name}</h3>
          <p className="text-sm text-gray-600">{material.workshopTitle}</p>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Uploaded: {new Date(material.uploadedAt).toLocaleDateString()}</span>
        </div>
        <Button variant="outline" className="w-full" size="sm">
          <Download className="w-4 h-4 mr-2" />
          Download
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Resource Library</h2>
        <p className="text-gray-600 mt-1">Access training materials from your workshops</p>
      </div>

      {allMaterials.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resources yet</h3>
            <p className="text-gray-600">
              Resources will appear here once instructors upload materials for your workshops.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Search */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search resources..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Materials */}
          <Tabs defaultValue="all" className="space-y-6">
            <TabsList>
              <TabsTrigger value="all">
                All ({filteredMaterials.length})
              </TabsTrigger>
              <TabsTrigger value="pdf">
                PDFs ({pdfMaterials.length})
              </TabsTrigger>
              <TabsTrigger value="videos">
                Videos ({videoMaterials.length})
              </TabsTrigger>
              <TabsTrigger value="links">
                Links ({linkMaterials.length})
              </TabsTrigger>
              <TabsTrigger value="documents">
                Documents ({documentMaterials.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-6">
              {filteredMaterials.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-gray-500">
                    No materials found
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMaterials.map(material => (
                    <MaterialCard key={material.id} material={material} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="pdf" className="space-y-6">
              {pdfMaterials.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-gray-500">
                    No PDF materials found
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {pdfMaterials.map(material => (
                    <MaterialCard key={material.id} material={material} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="videos" className="space-y-6">
              {videoMaterials.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-gray-500">
                    No video materials found
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {videoMaterials.map(material => (
                    <MaterialCard key={material.id} material={material} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="links" className="space-y-6">
              {linkMaterials.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-gray-500">
                    No link materials found
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {linkMaterials.map(material => (
                    <MaterialCard key={material.id} material={material} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="documents" className="space-y-6">
              {documentMaterials.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-gray-500">
                    No document materials found
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {documentMaterials.map(material => (
                    <MaterialCard key={material.id} material={material} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </div>
  );
}
