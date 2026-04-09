import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";
import { 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  MonitorUp, 
  MessageSquare, 
  Users, 
  Hand, 
  Settings,
  PhoneOff,
  FileText,
  Send,
  Download
} from "lucide-react";
import { Workshop } from "../App";
import { toast } from "sonner";

interface SessionRoomProps {
  workshop: Workshop;
  onLeave: () => void;
}

interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  timestamp: string;
  isInstructor: boolean;
}

interface Participant {
  id: string;
  name: string;
  isInstructor: boolean;
  handRaised: boolean;
  videoOn: boolean;
  audioOn: boolean;
}

export function SessionRoom({ workshop, onLeave }: SessionRoomProps) {
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [activeTab, setActiveTab] = useState("chat");

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      sender: workshop.instructor,
      message: "Welcome everyone! Let's get started in a few minutes.",
      timestamp: new Date(Date.now() - 300000).toISOString(),
      isInstructor: true
    },
    {
      id: "2",
      sender: "John Doe",
      message: "Thanks! Looking forward to this session.",
      timestamp: new Date(Date.now() - 240000).toISOString(),
      isInstructor: false
    },
    {
      id: "3",
      sender: workshop.instructor,
      message: "Feel free to ask questions in the chat or raise your hand.",
      timestamp: new Date(Date.now() - 180000).toISOString(),
      isInstructor: true
    }
  ]);

  const [participants] = useState<Participant[]>([
    {
      id: "1",
      name: workshop.instructor,
      isInstructor: true,
      handRaised: false,
      videoOn: true,
      audioOn: true
    },
    {
      id: "2",
      name: "John Doe",
      isInstructor: false,
      handRaised: false,
      videoOn: true,
      audioOn: true
    },
    {
      id: "3",
      name: "Jane Smith",
      isInstructor: false,
      handRaised: false,
      videoOn: true,
      audioOn: false
    },
    {
      id: "4",
      name: "Mike Johnson",
      isInstructor: false,
      handRaised: true,
      videoOn: false,
      audioOn: true
    }
  ]);

  const handleSendMessage = () => {
    if (!chatMessage.trim()) return;

    const newMessage: ChatMessage = {
      id: `${Date.now()}`,
      sender: "John Doe",
      message: chatMessage,
      timestamp: new Date().toISOString(),
      isInstructor: false
    };

    setChatMessages([...chatMessages, newMessage]);
    setChatMessage("");
  };

  const handleToggleMic = () => {
    setIsMicOn(!isMicOn);
    toast.info(isMicOn ? "Microphone muted" : "Microphone unmuted");
  };

  const handleToggleVideo = () => {
    setIsVideoOn(!isVideoOn);
    toast.info(isVideoOn ? "Camera turned off" : "Camera turned on");
  };

  const handleToggleScreenShare = () => {
    setIsScreenSharing(!isScreenSharing);
    toast.info(isScreenSharing ? "Screen sharing stopped" : "Screen sharing started");
  };

  const handleRaiseHand = () => {
    setHandRaised(!handRaised);
    toast.info(handRaised ? "Hand lowered" : "Hand raised");
  };

  const handleLeave = () => {
    if (confirm("Are you sure you want to leave the session?")) {
      onLeave();
      toast.info("Left the session");
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>{workshop.title}</CardTitle>
              <p className="text-sm text-gray-600 mt-1">Instructor: {workshop.instructor}</p>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              Live Session
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Video Area */}
        <div className="lg:col-span-2 space-y-4">
          {/* Main Screen */}
          <Card>
            <CardContent className="p-0">
              <div className="relative bg-gray-900 aspect-video rounded-t-lg overflow-hidden">
                {/* Main video feed */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Video className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Main Video Feed</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {isScreenSharing ? "Screen sharing active" : "Instructor's camera"}
                    </p>
                  </div>
                </div>

                {/* Self view */}
                <div className="absolute bottom-4 right-4 w-40 h-28 bg-gray-800 rounded-lg border-2 border-white shadow-lg overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <div className="text-center">
                      {isVideoOn ? (
                        <>
                          <Video className="w-8 h-8 mx-auto mb-1" />
                          <p className="text-xs">You</p>
                        </>
                      ) : (
                        <>
                          <VideoOff className="w-8 h-8 mx-auto mb-1" />
                          <p className="text-xs">Camera Off</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="bg-gray-50 border-t border-gray-200 p-4">
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant={isMicOn ? "default" : "destructive"}
                    size="lg"
                    onClick={handleToggleMic}
                  >
                    {isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
                  </Button>

                  <Button
                    variant={isVideoOn ? "default" : "destructive"}
                    size="lg"
                    onClick={handleToggleVideo}
                  >
                    {isVideoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
                  </Button>

                  <Button
                    variant={isScreenSharing ? "secondary" : "outline"}
                    size="lg"
                    onClick={handleToggleScreenShare}
                  >
                    <MonitorUp className="w-5 h-5" />
                  </Button>

                  <Button
                    variant={handRaised ? "secondary" : "outline"}
                    size="lg"
                    onClick={handleRaiseHand}
                  >
                    <Hand className="w-5 h-5" />
                  </Button>

                  <Button variant="outline" size="lg">
                    <Settings className="w-5 h-5" />
                  </Button>

                  <div className="flex-1" />

                  <Button
                    variant="destructive"
                    size="lg"
                    onClick={handleLeave}
                  >
                    <PhoneOff className="w-5 h-5 mr-2" />
                    Leave
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Materials */}
          {workshop.materials && workshop.materials.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Session Materials
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {workshop.materials.map(material => (
                    <div
                      key={material.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{material.name}</p>
                          <p className="text-xs text-gray-500 capitalize">{material.type}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <CardHeader className="pb-3">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="chat">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Chat
                  </TabsTrigger>
                  <TabsTrigger value="participants">
                    <Users className="w-4 h-4 mr-2" />
                    People ({participants.length})
                  </TabsTrigger>
                </TabsList>
              </CardHeader>

              <TabsContent value="chat" className="flex-1 flex flex-col mt-0">
                <CardContent className="flex-1 flex flex-col p-0">
                  <ScrollArea className="flex-1 px-4">
                    <div className="space-y-4 py-4">
                      {chatMessages.map(msg => (
                        <div key={msg.id} className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-medium ${msg.isInstructor ? 'text-blue-600' : 'text-gray-900'}`}>
                              {msg.sender}
                              {msg.isInstructor && (
                                <Badge variant="outline" className="ml-2 text-xs">Instructor</Badge>
                              )}
                            </span>
                            <span className="text-xs text-gray-500">{formatTime(msg.timestamp)}</span>
                          </div>
                          <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-2">
                            {msg.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  <div className="border-t border-gray-200 p-4">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <Button onClick={handleSendMessage} size="icon">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </TabsContent>

              <TabsContent value="participants" className="flex-1 mt-0">
                <CardContent className="p-0">
                  <ScrollArea className="h-[600px]">
                    <div className="p-4 space-y-2">
                      {participants.map(participant => (
                        <div
                          key={participant.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                              {participant.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-medium">
                                {participant.name}
                                {participant.isInstructor && (
                                  <Badge variant="outline" className="ml-2 text-xs bg-blue-50 text-blue-700">
                                    Instructor
                                  </Badge>
                                )}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                {participant.videoOn ? (
                                  <Video className="w-3 h-3 text-green-600" />
                                ) : (
                                  <VideoOff className="w-3 h-3 text-gray-400" />
                                )}
                                {participant.audioOn ? (
                                  <Mic className="w-3 h-3 text-green-600" />
                                ) : (
                                  <MicOff className="w-3 h-3 text-gray-400" />
                                )}
                              </div>
                            </div>
                          </div>
                          {participant.handRaised && (
                            <Hand className="w-5 h-5 text-amber-500" />
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}
