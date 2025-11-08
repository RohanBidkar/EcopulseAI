import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, Mic, MicOff, X, Send, Volume2, Home, FileText, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const Design = () => {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Welcome dialog disabled
    setShowWelcome(false);
  }, []);

  const handleCloseWelcome = () => {
    localStorage.setItem('design_welcome_seen', 'true');
    setShowWelcome(false);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          
          const { data, error } = await supabase.functions.invoke('voice_to_text', {
            body: { audio: base64Audio }
          });

          if (error) throw error;
          
          const transcribedText = data.text;
          setPrompt(transcribedText);
          handleSendMessage(transcribedText);
          
          toast({
            title: "Voice recorded",
            description: "Your voice has been transcribed and sent",
          });
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Could not access microphone: " + error.message,
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || prompt.trim();
    
    if (!textToSend) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive",
      });
      return;
    }

    const userMessage: Message = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setPrompt("");
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('design_advisor', {
        body: { prompt: textToSend }
      });

      if (error) throw error;

      const assistantMessage: Message = { 
        role: 'assistant', 
        content: data.advice || "No advice generated" 
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleClick = (sample: string) => {
    setPrompt(sample);
  };

  const handleClose = () => {
    if (mediaRecorder && isRecording) {
      stopRecording();
    }
    navigate('/');
  };

  const handleGenerateBlueprint = () => {
    navigate('/house-planning');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const samplePrompts = [
    "How can I maximize natural light in my living room?",
    "What are the best indoor plants for air purification?",
    "Use voice to describe your energy-saving goals",
    "How can I design a more energy-efficient office space?"
  ];

  return (
    <Layout>
      {/* Welcome Dialog */}
      <Dialog open={showWelcome} onOpenChange={setShowWelcome}>
        <DialogContent className="sm:max-w-md rounded-3xl border border-white/20 shadow-2xl glass-card animate-in fade-in zoom-in duration-500">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="relative p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
                <Sparkles className="h-6 w-6 text-white" />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 opacity-50 blur" />
              </div>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                Welcome to Eco Design Advisor!
              </DialogTitle>
            </div>
            <DialogDescription className="text-left space-y-4 pt-4">
              <div className="space-y-4">
                <div className="flex gap-3 p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 transition-all duration-300 hover:scale-105">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">Ask Anything</p>
                    <p className="text-xs text-muted-foreground">Get AI-powered advice on sustainable design and energy efficiency.</p>
                  </div>
                </div>
                
                <div className="flex gap-3 p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 transition-all duration-300 hover:scale-105">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">Use Voice Input</p>
                    <p className="text-xs text-muted-foreground">Click the microphone icon to speak your questions.</p>
                  </div>
                </div>
                
                <div className="flex gap-3 p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/50 dark:to-teal-950/50 transition-all duration-300 hover:scale-105">
                  <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg">
                    3
                  </div>
                  <div>
                    <p className="font-semibold text-sm text-foreground">Generate Blueprints</p>
                    <p className="text-xs text-muted-foreground">Create sustainable home designs after chatting.</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-primary" />
                  Try the sample questions below to get started!
                </p>
              </div>
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              onClick={handleCloseWelcome} 
              className="w-full h-12 text-base font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-105"
            >
              Got it, let's start! 🚀
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="container mx-auto px-4 py-4 max-w-5xl h-[calc(100vh-6rem)] overflow-hidden">
        <Card className="h-full flex flex-col rounded-3xl shadow-2xl overflow-hidden glass-card border border-white/20 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {/* Top Right Actions */}
          <div className="absolute right-4 top-4 z-10 flex items-center gap-2">
            <Button
              onClick={() => navigate('/bills')}
              variant="ghost"
              size="icon"
              className="rounded-2xl glass hover:bg-emerald-500/20 transition-all duration-300 hover:scale-110 border border-white/20"
              aria-label="Go to Bills"
            >
              <FileText className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleClose}
              variant="ghost"
              size="icon"
              className="rounded-2xl glass hover:bg-red-500/20 hover:text-red-600 transition-all duration-300 hover:scale-110 border border-white/20"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Header */}
          <div className="flex items-center gap-4 px-6 pt-6 border-b border-white/20">
            <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg transition-all duration-300 hover:scale-110">
              <Lightbulb className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
                Eco Design Advisor
              </h1>
              <p className="text-sm text-muted-foreground">AI-powered sustainable design chat</p>
            </div>
          </div>

          {/* Chat Messages */}
          <ScrollArea className="flex-1 p-6 relative">
            <div className="space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-12 animate-in fade-in duration-700">
                  <div className="p-5 rounded-3xl mx-auto w-fit bg-gradient-to-br from-emerald-500 to-teal-600 shadow-2xl animate-in zoom-in duration-700">
                    <Lightbulb className="h-14 w-14 text-white" />
                  </div>
                  <h2 className="text-xl md:text-2xl mt-6 font-semibold text-gray-900 dark:text-white animate-in slide-in-from-bottom-3 duration-700 delay-150">
                    Start a conversation about sustainable design
                  </h2>
                  <p className="text-sm md:text-base mt-3 text-gray-700 dark:text-gray-300 animate-in slide-in-from-bottom-2 duration-700 delay-300">
                    Use text or voice input below ✨
                  </p>
                </div>
              )}
              
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-3 fade-in duration-500`}
                >
                  <div
                    className={`max-w-[80%] rounded-3xl px-5 py-4 transition-all duration-300 hover:scale-[1.02] ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg'
                        : 'glass border border-white/20 shadow-lg'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                      {message.content}
                    </p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start animate-in slide-in-from-bottom-3 fade-in duration-500">
                  <div className="glass rounded-3xl px-5 py-4 shadow-lg border border-white/20">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full animate-bounce" />
                        <div className="w-2.5 h-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2.5 h-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span className="text-sm font-medium bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">AI is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Generate Blueprint Button */}
          {messages.length > 0 && (
            <div className="px-6 border-t border-white/20 animate-in slide-in-from-bottom-2 fade-in duration-500">
              <Button 
                onClick={handleGenerateBlueprint}
                className="w-full h-12 text-base font-semibold rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg transition-all duration-300 hover:scale-105 group"
                variant="default"
              >
                <Home className="mr-2 h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                Generate House Blueprint
              </Button>
            </div>
          )}

          {/* Sample Prompts */}
          {messages.length === 0 && (
            <div className="px-6 pb-4 border-t border-white/20">
              <p className="text-sm font-bold mb-3 mt-4 bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">💚 Sample Questions:</p>
              <div className="flex flex-wrap gap-2">
                {samplePrompts.map((sample, index) => (
                  <button
                    key={index}
                    onClick={() => handleSampleClick(sample)}
                    className="text-xs px-4 py-2.5 rounded-2xl glass hover:glass-button border border-white/20 transition-all duration-300 hover:scale-105 font-medium"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-6 border-t border-white/20">
            <div className="flex gap-3 items-end">
              <div className="flex-1">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="E.g., 'How can I design a more energy-efficient office space?'"
                  className="w-full min-h-[52px] max-h-[120px] px-5 py-4 rounded-2xl glass-input border border-white/20 text-sm resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all duration-300"
                  rows={1}
                />
              </div>
              
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                variant="outline"
                size="icon"
                className={`h-[52px] w-[52px] rounded-2xl border border-white/20 transition-all duration-300 hover:scale-110 ${
                  isRecording 
                    ? 'bg-gradient-to-br from-red-500 to-red-600 text-white animate-pulse' 
                    : 'glass hover:glass-button'
                }`}
                aria-label={isRecording ? "Stop recording" : "Start voice input"}
              >
                {isRecording ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </Button>

              <Button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !prompt.trim()}
                size="icon"
                className="h-[52px] w-[52px] rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg transition-all duration-300 hover:scale-110 disabled:hover:scale-100 disabled:opacity-50"
                aria-label="Send message"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Design;
