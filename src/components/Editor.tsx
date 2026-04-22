
"use client";

import React, { useState, useEffect, useRef } from "react";
import { Document } from "@/lib/types";
import { refineContent, ContentRefinerToolOutput } from "@/ai/flows/content-refiner-tool";
import { Sparkles, Save, RotateCcw, Copy, Check, MessageSquare, ListCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";

interface EditorProps {
  document: Document;
  onUpdate: (updates: Partial<Document>) => void;
}

export function Editor({ document, onUpdate }: EditorProps) {
  const [content, setContent] = useState(document.content);
  const [title, setTitle] = useState(document.title);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [refinementResult, setRefinementResult] = useState<ContentRefinerToolOutput | null>(null);
  const [showRefiner, setShowRefiner] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(document.content);
    setTitle(document.title);
  }, [document.id]);

  const handleSave = () => {
    setIsSaving(true);
    onUpdate({ content, title });
    setTimeout(() => setIsSaving(false), 800);
  };

  const handleRefine = async () => {
    const textarea = editorRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end) || content;

    if (!selectedText.trim()) {
      toast({ title: "Selection Empty", description: "Please select some text to refine." });
      return;
    }

    setIsRefining(true);
    setShowRefiner(true);
    try {
      const result = await refineContent({ selectedText });
      setRefinementResult(result);
    } catch (error) {
      toast({ title: "Refinement Failed", description: "There was an error refining your content." });
    } finally {
      setIsRefining(false);
    }
  };

  const applyRefinedText = () => {
    if (!refinementResult) return;
    setContent(refinementResult.refinedText);
    setShowRefiner(false);
    toast({ title: "Applied", description: "AI suggestions have been applied to your document." });
  };

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden">
      {/* Header */}
      <header className="px-8 py-6 border-b bg-background/80 backdrop-blur-sm sticky top-0 z-10 flex items-center justify-between pr-24">
        <div className="flex-1">
          <input 
            className="text-3xl font-headline font-bold bg-transparent border-none outline-none focus:ring-0 w-full text-foreground/90"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled Document"
          />
          <div className="flex items-center gap-4 mt-2">
            <span className="text-xs text-muted-foreground">
              Last edited {new Date(document.lastEdited).toLocaleTimeString()}
            </span>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-tight bg-primary/10 text-primary hover:bg-primary/20 transition-colors">Markdown</Badge>
              {isSaving && <Badge variant="outline" className="text-[10px] animate-pulse">Saving...</Badge>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefine}
            className="bg-accent/10 text-accent-foreground border-accent/20 hover:bg-accent hover:text-white transition-all duration-300"
          >
            <Sparkles size={16} className="mr-2" />
            Refine with AI
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving}>
            <Save size={16} className="mr-2" />
            {isSaving ? "Saved" : "Save Changes"}
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto flex justify-center">
        <div className="max-w-4xl w-full flex flex-col gap-6">
          <div className="relative flex-1 group">
            <Textarea
              ref={editorRef}
              className="w-full min-h-[600px] text-lg leading-relaxed p-8 border-none focus-visible:ring-0 bg-card shadow-sm rounded-xl resize-none font-body transition-shadow hover:shadow-md"
              placeholder="Start writing your thoughts..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
        </div>

        {/* AI Refinement Sidebar Overlay */}
        {showRefiner && (
          <div className="fixed top-0 right-0 w-[400px] h-full bg-card shadow-2xl z-20 border-l animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-6 border-b flex items-center justify-between bg-accent/5">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="text-accent" />
                <h3 className="font-headline font-bold text-lg">AI Content Refiner</h3>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowRefiner(false)}>
                <RotateCcw size={18} />
              </Button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6">
              {isRefining ? (
                <div className="space-y-4 py-12">
                  <p className="text-center text-sm text-muted-foreground animate-pulse">Our AI is analyzing your text for clarity and flow...</p>
                  <Progress value={45} className="h-2" />
                </div>
              ) : refinementResult ? (
                <Tabs defaultValue="refined" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6">
                    <TabsTrigger value="refined">Refined Text</TabsTrigger>
                    <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
                  </TabsList>

                  <TabsContent value="refined" className="space-y-4">
                    <Card className="border-accent/10 bg-accent/5">
                      <CardHeader className="py-4">
                        <CardTitle className="text-sm">Revised Version</CardTitle>
                        <CardDescription className="text-xs">Improved clarity and better vocabulary</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-relaxed italic text-foreground/80">"{refinementResult.refinedText}"</p>
                      </CardContent>
                      <CardFooter className="flex gap-2">
                        <Button className="w-full bg-accent hover:bg-accent/90 text-white" onClick={applyRefinedText}>
                          <Check size={16} className="mr-2" /> Apply Revision
                        </Button>
                      </CardFooter>
                    </Card>

                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                        <MessageSquare size={12} /> Alternative Phrasing
                      </p>
                      {refinementResult.rephrasingOptions.map((option, idx) => (
                        <div key={idx} className="p-3 text-sm border rounded-lg hover:border-accent/50 cursor-pointer transition-colors group relative bg-card">
                          {option}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 h-6 w-6"
                            onClick={() => {
                              setContent(option);
                              toast({ title: "Applied", description: "Option applied." });
                            }}
                          >
                            <Copy size={12} />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="suggestions" className="space-y-4">
                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-2">
                        <ListCheck size={12} /> Structural Advice
                      </p>
                      {refinementResult.suggestions.map((suggestion, idx) => (
                        <div key={idx} className="p-4 bg-muted/40 rounded-xl border-l-4 border-primary text-sm">
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="text-center py-20">
                  <Sparkles size={40} className="mx-auto mb-4 text-accent/30" />
                  <p className="text-muted-foreground text-sm">Select some text and click "Refine" to get started.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
