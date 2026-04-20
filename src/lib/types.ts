
export interface Workspace {
  id: string;
  name: string;
  description?: string;
}

export interface Document {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  lastEdited: number;
}
