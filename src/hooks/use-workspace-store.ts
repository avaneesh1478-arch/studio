
"use client";

import { useState, useEffect } from "react";
import { Workspace, Document } from "@/lib/types";

const STORAGE_KEY = "workspace_writer_data";

interface AppData {
  workspaces: Workspace[];
  documents: Document[];
}

export function useWorkspaceStore() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [data, setData] = useState<AppData>({ workspaces: [], documents: [] });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse stored data", e);
      }
    } else {
      // Default initial state
      const initialWorkspace = { id: "default", name: "My First Workspace" };
      const initialDoc = { 
        id: "welcome", 
        workspaceId: "default", 
        title: "Welcome Document", 
        content: "Start writing your content here. Use the AI tool to refine your text!",
        lastEdited: Date.now()
      };
      setData({ workspaces: [initialWorkspace], documents: [initialDoc] });
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data, isLoaded]);

  const addWorkspace = (name: string) => {
    const newWorkspace: Workspace = { id: crypto.randomUUID(), name };
    setData(prev => ({ ...prev, workspaces: [...prev.workspaces, newWorkspace] }));
    return newWorkspace.id;
  };

  const removeWorkspace = (id: string) => {
    setData(prev => ({
      ...prev,
      workspaces: prev.workspaces.filter(w => w.id !== id),
      documents: prev.documents.filter(d => d.workspaceId !== id)
    }));
  };

  const renameWorkspace = (id: string, name: string) => {
    setData(prev => ({
      ...prev,
      workspaces: prev.workspaces.map(w => w.id === id ? { ...w, name } : w)
    }));
  };

  const addDocument = (workspaceId: string, title: string = "New Document") => {
    const newDoc: Document = {
      id: crypto.randomUUID(),
      workspaceId,
      title,
      content: "",
      lastEdited: Date.now()
    };
    setData(prev => ({ ...prev, documents: [...prev.documents, newDoc] }));
    return newDoc.id;
  };

  const updateDocument = (id: string, updates: Partial<Omit<Document, 'id' | 'workspaceId'>>) => {
    setData(prev => ({
      ...prev,
      documents: prev.documents.map(d => d.id === id ? { ...d, ...updates, lastEdited: Date.now() } : d)
    }));
  };

  const removeDocument = (id: string) => {
    setData(prev => ({
      ...prev,
      documents: prev.documents.filter(d => d.id !== id)
    }));
  };

  const moveDocument = (id: string, workspaceId: string) => {
    setData(prev => ({
      ...prev,
      documents: prev.documents.map(d => d.id === id ? { ...d, workspaceId } : d)
    }));
  };

  return {
    isLoaded,
    workspaces: data.workspaces,
    documents: data.documents,
    addWorkspace,
    removeWorkspace,
    renameWorkspace,
    addDocument,
    updateDocument,
    removeDocument,
    moveDocument
  };
}
