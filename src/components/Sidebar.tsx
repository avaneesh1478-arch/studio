
"use client";

import React, { useState } from "react";
import { useWorkspaceStore } from "@/hooks/use-workspace-store";
import { 
  Plus, 
  Folder, 
  FileText, 
  Search, 
  MoreVertical, 
  Trash2, 
  Edit2,
  ChevronRight,
  ChevronDown,
  Layout
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SidebarProps {
  currentWorkspaceId?: string;
  currentDocId?: string;
  onSelectDoc: (workspaceId: string, docId: string) => void;
  onSelectWorkspace: (id: string) => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export function Sidebar({ 
  currentWorkspaceId, 
  currentDocId, 
  onSelectDoc, 
  onSelectWorkspace,
  searchQuery,
  onSearchChange
}: SidebarProps) {
  const { 
    workspaces, 
    documents, 
    addWorkspace, 
    addDocument, 
    removeWorkspace, 
    removeDocument,
    renameWorkspace 
  } = useWorkspaceStore();
  
  const [expandedWorkspaces, setExpandedWorkspaces] = useState<Record<string, boolean>>({
    [currentWorkspaceId || '']: true
  });

  const toggleExpand = (id: string) => {
    setExpandedWorkspaces(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddWorkspace = () => {
    const name = prompt("Workspace Name:");
    if (name) addWorkspace(name);
  };

  const handleAddDoc = (e: React.MouseEvent, workspaceId: string) => {
    e.stopPropagation();
    const title = prompt("Document Title:");
    const id = addDocument(workspaceId, title || "New Document");
    onSelectDoc(workspaceId, id);
    setExpandedWorkspaces(prev => ({ ...prev, [workspaceId]: true }));
  };

  const handleRenameWorkspace = (e: React.MouseEvent, id: string, oldName: string) => {
    e.stopPropagation();
    const name = prompt("New Workspace Name:", oldName);
    if (name) renameWorkspace(id, name);
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <aside className="w-72 bg-sidebar h-screen flex flex-col border-r border-sidebar-border overflow-hidden">
      <div className="p-4 flex items-center gap-2 border-b border-sidebar-border bg-sidebar-accent/20">
        <div className="bg-sidebar-primary p-1.5 rounded-lg text-sidebar-primary-foreground">
          <Layout size={20} />
        </div>
        <h1 className="font-headline font-bold text-lg text-sidebar-foreground">Writer</h1>
      </div>

      <div className="p-4 border-b border-sidebar-border">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-sidebar-foreground/50 h-4 w-4 transition-colors group-focus-within:text-sidebar-primary" />
          <Input 
            className="pl-9 bg-sidebar-accent/30 border-none text-sidebar-foreground placeholder:text-sidebar-foreground/40 focus-visible:ring-sidebar-ring h-9" 
            placeholder="Search across files..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <div className="flex items-center justify-between px-4 mb-2">
          <span className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider">Workspaces</span>
          <Button variant="ghost" size="icon" onClick={handleAddWorkspace} className="h-6 w-6 text-sidebar-foreground/50 hover:text-sidebar-foreground">
            <Plus size={16} />
          </Button>
        </div>

        <div className="space-y-1">
          {workspaces.map(workspace => (
            <div key={workspace.id} className="px-2">
              <div 
                onClick={() => {
                  toggleExpand(workspace.id);
                  onSelectWorkspace(workspace.id);
                }}
                className={cn(
                  "flex items-center group px-2 py-1.5 rounded-md cursor-pointer transition-colors",
                  currentWorkspaceId === workspace.id && !currentDocId ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                )}
              >
                <div className="mr-2 text-sidebar-foreground/40">
                  {expandedWorkspaces[workspace.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </div>
                <Folder className="mr-2 h-4 w-4" />
                <span className="flex-1 truncate text-sm font-medium">{workspace.name}</span>
                
                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6 text-sidebar-foreground/40 hover:text-sidebar-foreground"
                    onClick={(e) => handleAddDoc(e, workspace.id)}
                  >
                    <Plus size={14} />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-sidebar-foreground/40">
                        <MoreVertical size={14} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem onClick={(e) => handleRenameWorkspace(e as any, workspace.id, workspace.name)}>
                        <Edit2 className="mr-2 h-3 w-3" /> Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => removeWorkspace(workspace.id)}>
                        <Trash2 className="mr-2 h-3 w-3" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {expandedWorkspaces[workspace.id] && (
                <div className="mt-1 space-y-0.5 ml-4 border-l border-sidebar-border/30">
                  {filteredDocs
                    .filter(doc => doc.workspaceId === workspace.id)
                    .map(doc => (
                      <div 
                        key={doc.id}
                        onClick={() => onSelectDoc(workspace.id, doc.id)}
                        className={cn(
                          "flex items-center group px-3 py-1.5 rounded-md ml-2 cursor-pointer text-sm transition-all",
                          currentDocId === doc.id ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium" : "hover:bg-sidebar-accent/40 text-sidebar-foreground/70 hover:text-sidebar-foreground"
                        )}
                      >
                        <FileText size={14} className="mr-2 shrink-0 opacity-60" />
                        <span className="flex-1 truncate">{doc.title}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-5 w-5 opacity-0 group-hover:opacity-100 text-inherit hover:bg-black/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            if(confirm("Permanently delete this document?")) removeDocument(doc.id);
                          }}
                        >
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    ))}
                  {filteredDocs.filter(d => d.workspaceId === workspace.id).length === 0 && (
                    <div className="px-3 py-2 text-xs text-sidebar-foreground/30 italic ml-2">No documents</div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-sidebar-border bg-sidebar-accent/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-xs">
            JW
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-sidebar-foreground truncate">Workspace Writer</p>
            <p className="text-[10px] text-sidebar-foreground/50 truncate">Personal Workspace</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
