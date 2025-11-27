export type ItemType = "folder" | "file";

export interface BaseItem {
  id: string;
  dataroomId: string;
  parentId: string | null;
  name: string;
  type: ItemType;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface FolderItem extends BaseItem {
  type: "folder";
}

export interface FileItem extends BaseItem {
  type: "file";
  mimeType: string;
  size: number;
  thumbnail?: boolean;
  // contentUrl?: string;
}

export type DataroomItem = FolderItem | FileItem;

export interface Dataroom {
  id: string;
  name: string;
  rootFolderId: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
}
