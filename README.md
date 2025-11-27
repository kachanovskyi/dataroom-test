# DataRoom – Frontend Take‑home

## 1. Overview

This project is a small, self‑contained implementation of a **virtual Data Room** inspired by Google Drive / Box.

The app allows a user to:

- Authenticate (email/password via Supabase)
- Create and manage **Data Rooms**
- Create **nested folders** inside a Data Room
- Upload **PDF files** into folders
- **Rename** and **delete** files and folders
- **Navigate** the structure via breadcrumbs
- **Search** for items within a Data Room
- **Preview PDF files** in a modal viewer
- Keep everything **persistent across page reloads** using IndexedDB

There is **no backend for files**: all documents are stored locally in the browser. Supabase is used only for basic auth and user scoping, not for file storage.

The focus of this implementation is:
- A clean, understandable architecture
- Solid UX for the core flows
- Reasonable tradeoffs given take‑home time constraints


## 2. High‑level Architecture

The application is fully client‑side and built with:

- **React + TypeScript**
- **Vite** as the bundler/dev server
- **TailwindCSS** for styling
- **Supabase Auth** (email/password)
- **IndexedDB** (via the `idb` helper) for persistence

At a high level there are **three layers**:

1. **Auth Layer**
   - Manages the currently logged‑in user via Supabase.
   - Exposes `user` through `AuthContext` so the rest of the app can scope data.

2. **Domain State Layer**
   - A custom React context + reducer (`DataroomStore`) that holds:
     - Data rooms
     - Items (folders & files)
     - Selection state (current room, current folder)
   - This is purely **in‑memory metadata**, no blobs or binary data.

3. **Persistence / Storage Layer**
   - IndexedDB for durable storage.
   - Two concerns:
     - **Structure** (rooms, items, etc.) – persisted as JSON
     - **File contents** – persisted as `Blob` (only PDF files)
   - The reducer writes to IndexedDB on mutations and rehydrates state on load.


### 2.1 Data Model

#### Dataroom

```ts
type Dataroom = {
  id: string;
  name: string;
  rootFolderId: string;
  createdAt: number;
  updatedAt: number;
  userId: string;
};
```

#### Item (folder or file)

```ts
type BaseItem = {
  id: string;
  dataroomId: string;
  parentId: string | null;
  name: string;
  userId: string;
};

export type FolderItem = BaseItem & {
  type: "folder";
};

export type FileItem = BaseItem & {
  type: "file";
  size: number;
  mimeType: string;
};
```

The folder tree is purely represented by `parentId` references.  
The root of each room is represented by `rootFolderId` on the `Dataroom` entity.


### 2.2 State Management

State is centralized in a context store (`useDataroomStore`) that exposes:

- `state` – current rooms and items
- `dispatch` – to trigger actions

Key actions (simplified):

```ts
type Action =
  | { type: "SET_CURRENT_DATAROOM"; payload: { id: string | null } }
  | { type: "SET_CURRENT_FOLDER"; payload: { id: string | null } }
  | { type: "CREATE_DATAROOM"; payload: { name: string; userId: string } }
  | { type: "CREATE_FOLDER"; payload: { dataroomId: string; parentId: string | null; name: string; userId: string } }
  | { type: "UPLOAD_FILE_READY"; payload: UploadFileReadyPayload }
  | { type: "RENAME_ITEM"; payload: { id: string; name: string } }
  | { type: "DELETE_ITEM"; payload: { id: string } };
```

Reducer responsibilities:

- Keep the in‑memory representation consistent.
- Update `updatedAt` for a `Dataroom` when content changes.
- Ensure operations like delete are **recursive** for folder trees.


### 2.3 Persistence (IndexedDB)

There are two levels of persistence:

1. **Structure** – rooms & items  
   - Serialized as JSON and stored in a dedicated store (e.g. `state`).
   - Loaded on app start into the React store.

2. **File contents (PDF blobs)**  
   - Managed by `fileStorage.ts` via `idb`:
     - `saveFileBlob(id: string, blob: Blob)`
     - `loadFileBlob(id: string): Promise<Blob | null>`
     - `deleteFileBlob(id: string)`
   - The `id` matches the `FileItem.id`, acting as a stable key between metadata and binary content.

The core idea:  
> **Metadata lives in React state; binary content lives in IndexedDB.**

This keeps the React tree light, avoids memory leaks, and ensures reload safety.


## 3. Core Flows & UX

### 3.1 Authentication

- Implemented using **Supabase email/password**.
- Auth logic is encapsulated in an `AuthContext`:
  - `user` – current authenticated user
  - `signUp(email, password)`
  - `login(email, password)`
  - `logout()`
- The dataroom store is user‑scoped:
  - When no user → main UI is not rendered.
  - When user logs out → in‑memory state is cleared.

> Files themselves remain in IndexedDB on the device.  
> This matches the “demo environment” expectation: auth is to show how you would structure a real app, not a security boundary for local storage.


### 3.2 Dataroom List View

- Displays all existing datarooms for the user.
- Users can:
  - Create a new dataroom
  - Select one to open

Design choices:

- Minimal UI to focus on the interaction rather than visuals.
- Each row shows name and last updated date.
- Single click loads the detail view.


### 3.3 Dataroom Detail View

This is the main working surface:

- **Breadcrumb navigation** built from the folder hierarchy.
- “New Folder” and “Upload PDF” of the current folder.
- Split into two conceptual zones:
  - Folders grid
  - Files grid
- An empty state when a folder has no items.

Key UI details:

- Folders and files are rendered as cards with consistent sizing (Google Drive‑like layout).
- Context menus per item:
  - Rename
  - Delete (with confirmation, showing number of nested items when deleting folders)
- File name truncation + tooltip‑friendly layout for long names.


### 3.4 File Upload

Implementation overview:

- `<input type="file" accept="application/pdf" multiple />` in `DataroomDetailView`.
- Handler:
  - Validates MIME type (`application/pdf`).
  - Generates an `id` (`crypto.randomUUID()`).
  - Calls `saveFileBlob(id, file)` to persist binary data.
  - Dispatches `UPLOAD_FILE_READY` with metadata:
    - `id`, `dataroomId`, `parentId`, `name`, `size`, `mimeType`, `userId`

UX decisions:

- Reject non‑PDF upfront with a simple alert.
- Allow multiple files in a single operation.
- Future‑proof name conflict handling is supported by a small helper that can generate unique names in a folder.


### 3.5 Rename & Delete

#### Rename

- Opens a modal with an input prefilled with the current name.
- Validations:
  - Non‑empty after trim.
  - Must be unique among siblings in the same folder (case‑insensitive check).

#### Delete

- Files: immediate delete (with confirmation modal).
- Folders: delete folder and all nested content (items and associated file blobs).

This matches the behaviour users expect from cloud storage tools.


### 3.6 PDF Preview

- Implemented via `FilePreviewModal`:
  - On open, it calls `loadFileBlob(id)`.
  - If blob exists → creates an object URL via `URL.createObjectURL(blob)`.
  - Renders an `<iframe src={url} />` inside a centered modal.
  - On close/unmount → revokes the object URL to avoid memory leaks.

Design choices:

- Use `<iframe>` for simplicity and compatibility (no custom PDF renderer).
- Loading state is handled gracefully while the blob is fetched.


### 3.7 Search

- Text input filters items inside the current dataroom.
- Normalization:
  - `.trim().toLowerCase()` on query.
- Matching:
  - Against item name
  - Against a computed `path` (e.g. `Room / Folder1 / Subfolder / File.pdf`)
- Results are shown with type icon (📁 / 📄) and the full path for context.
- Interaction:
  - Clicking folder result navigates into that folder.
  - Clicking file result opens the preview modal.


## 4. Key Technical Decisions & Tradeoffs

### 4.1 Why IndexedDB instead of JSON in localStorage?

The assignment allowed using JSON or IndexedDB.  
I chose IndexedDB because:

- **Binary support** – PDFs are stored as `Blob` objects as‑is.
- **Scalability** – more data than localStorage’s typical 5MB limit.
- **Better performance** – asynchronous, non‑blocking reads/writes.
- **Realistic** – closer to how a production offline‑first app would store blobs.

LocalStorage is fine for simple demos, but this app deals with real documents, so IndexedDB matches the use case better.


### 4.2 Custom Context Store vs Redux

Reasons to use a custom context + reducer rather than Redux:

- Small, app‑specific state.
- No async side‑effects inside reducer itself; async (like IndexedDB writes) happen in helpers.
- No need for Redux devtools or middleware for this size of app.
- Keeps the number of moving parts minimal and the code more approachable for a reviewer.


### 4.3 Auth Scope

Supabase is only used for:

- Sign up and login
- Exposing `user.id` to scope datarooms

Files are not sent to Supabase Storage.  
That keeps the implementation aligned with the instructions (no need to build a full backend), while still showing how a real app would be structured around users.

If this were extended into production:

- The same API surface (store, fileStorage) could be re‑implemented to talk to a backend or object storage (S3 / GCS).


### 4.4 Simplicity over Extra Features

The assignment mentions “do not try to showcase every ability you have”.  
Following that, I deliberately **did not** implement:

- Role‑based permissions / sharing
- Non‑PDF formats
- Complex drag & drop reordering
- Batch operations
- Versioning / activity log

Instead I focused on:

- **Clarity of the core flows**
- **Persistence and reliability**
- **A UI that feels like a minimal but real product**


## 5. Running the Project

### 5.1 Prerequisites

- Node.js (LTS)
- npm or yarn
- A Supabase project (for auth), with:
  - Anon public key
  - Project URL

### 5.2 Environment variables

Create `.env.local` in the project root:

```bash
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
```

These are used in the `supabaseClient` initialization.

### 5.3 Install & run

```bash
npm install
npm run dev
```

The app will be available at something like:

```text
http://localhost:5173
```

(Port may differ depending on Vite configuration.)


## 6. Limitations & Possible Improvements

Given typical take‑home time constraints, some aspects were intentionally left as future work:

- **Better error surfaces**  
  - Currently, many persistence errors fall back to `console.error` + simple alerts.
  - A dedicated toast system or error boundary would improve UX.

- **Drag & drop** for rearranging / moving items  
  - Currently, move operations are not implemented.

- **File type support beyond PDF**  
  - The UI and storage model are ready for more MIME types.

- **Backend integration**  
  - The local storage and store boundaries are designed so that a real backend could be introduced without rewriting the UI.


## 7. Summary

This implementation focuses on:

- A coherent, consistent **architecture** (auth → state → persistence → UI)
- A **local‑first** data model with real durability via IndexedDB
- A clean **UX** for creating datarooms, navigating folders, uploading and previewing PDFs
- Clear tradeoffs that match the scope and intent of a frontend take‑home assignment

It should be straightforward for another engineer to read the codebase, understand the decisions above, and extend it in any direction (backend integration, more file types, richer collaboration features, etc.).
