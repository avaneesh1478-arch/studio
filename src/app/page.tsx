
"use client";

import React, { useState } from "react";
import { useWorkspaceStore } from "@/hooks/use-workspace-store";
import { Sidebar } from "@/components/Sidebar";
import { Editor } from "@/components/Editor";
import { 
  FileText, 
  Layout, 
  Plus, 
  Search, 
  Settings, 
  HelpCircle,
  FileQuestion
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ModeToggle } from "@/components/mode-toggle";

export default function WorkspaceWriter() {
  const { 
    isLoaded, 
    workspaces, 
    documents, 
    updateDocument, 
    addDocument 
  } = useWorkspaceStore();
  
  const [currentWorkspaceId, setCurrentWorkspaceId] = useState<string | undefined>();
  const [currentDocId, setCurrentDocId] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState("");

  const selectedWorkspace = workspaces.find(w => w.id === currentWorkspaceId);
  const selectedDoc = documents.find(d => d.id === currentDocId);

  // Auto-select first workspace on load
  React.useEffect(() => {
    if (isLoaded && workspaces.length > 0 && !currentWorkspaceId) {
      setCurrentWorkspaceId(workspaces[0].id);
    }
  }, [isLoaded, workspaces, currentWorkspaceId]);

  const handleSelectDoc = (workspaceId: string, docId: string) => {
    setCurrentWorkspaceId(workspaceId);
    setCurrentDocId(docId);
  };

  const handleSelectWorkspace = (id: string) => {
    setCurrentWorkspaceId(id);
    setCurrentDocId(undefined);
  };

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-full bg-background overflow-hidden">
        <div className="w-72 border-r bg-sidebar p-4 space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-8 w-full" />
          <div className="space-y-2 pt-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
        <div className="flex-1 flex flex-col p-8 space-y-6">
          <div className="flex justify-between">
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-10 w-32" />
          </div>
          <Skeleton className="flex-1 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar 
        currentWorkspaceId={currentWorkspaceId}
        currentDocId={currentDocId}
        onSelectDoc={handleSelectDoc}
        onSelectWorkspace={handleSelectWorkspace}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 h-full overflow-hidden relative">
        <div className="absolute top-6 right-8 z-50">
          <ModeToggle />
        </div>

        {selectedDoc ? (
          <Editor 
            document={selectedDoc} 
            onUpdate={(updates) => updateDocument(selectedDoc.id, updates)} 
          />
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-500">
            <div className="max-w-md space-y-6">
              <div className="bg-primary/5 dark:bg-primary/10 w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 transition-transform hover:scale-105 duration-300">
                {selectedWorkspace ? (
                  <Layout size={48} className="text-primary" />
                ) : (
                  <FileQuestion size={48} className="text-muted-foreground" />
                )}
              </div>
              
              <div>
                <h2 className="text-3xl font-headline font-bold text-foreground">
                  {selectedWorkspace ? selectedWorkspace.name : "Select a Workspace"}
                </h2>
                <p className="text-muted-foreground mt-4 text-lg">
                  {selectedWorkspace 
                    ? `Welcome to your workspace. Start a new document to begin writing and refining your ideas.` 
                    : "Workspaces help you organize your documents by project or theme. Pick one from the sidebar to begin."}
                </p>
              </div>

              {selectedWorkspace && (
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-8">
                  <Button 
                    size="lg" 
                    className="rounded-full px-8 bg-accent text-white hover:bg-accent/90"
                    onClick={() => {
                      const id = addDocument(selectedWorkspace.id, "New Document");
                      setCurrentDocId(id);
                    }}
                  >
                    <Plus className="mr-2" size={18} />
                    New Document
                  </Button>
                  <Button size="lg" variant="outline" className="rounded-full px-8">
                    <HelpCircle className="mr-2" size={18} />
                    Tutorial
                  </Button>
                </div>
              )}

              <div className="pt-12 grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-card shadow-sm border border-transparent hover:border-primary/20 transition-all text-center">
                  <div className="bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <FileText size={20} className="text-primary" />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Editor</p>
                  <p className="text-xs mt-1 font-medium">Distraction-free writing</p>
                </div>
                <div className="p-4 rounded-2xl bg-card shadow-sm border border-transparent hover:border-accent/20 transition-all text-center">
                  <div className="bg-accent/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 text-accent">
                    <Search size={20} />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Search</p>
                  <p className="text-xs mt-1 font-medium">Find anything instantly</p>
                </div>
                <div className="p-4 rounded-2xl bg-card shadow-sm border border-transparent hover:border-primary/20 transition-all text-center">
                  <div className="bg-primary/10 w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 text-primary">
                    <Settings size={20} />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Config</p>
                  <p className="text-xs mt-1 font-medium">Customizable workflows</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
