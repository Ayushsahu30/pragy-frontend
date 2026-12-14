import { call } from "@/lib/auth";

/** Admin → PDF course: the course title, its modules and their PDF lessons. */

export type AdminLesson = {
  id: string;
  moduleId: string;
  title: string;
  description: string | null;
  fileName: string;
  pageCount: number;
  sizeBytes: number;
  sortOrder: number;
  visible: boolean;
};

export type AdminModule = {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
  visible: boolean;
  lessons: AdminLesson[];
};

export type AdminCourse = { title: string; directUploads: boolean; modules: AdminModule[] };

const json = (method: string, body?: unknown): RequestInit => ({
  method,
  body: body === undefined ? undefined : JSON.stringify(body),
});
const at = (kind: "modules" | "lessons", id: string) => `/admin/course/${kind}/${encodeURIComponent(id)}`;

export const courseAdminApi = {
  get: () => call<AdminCourse>("/admin/course"),
  setTitle: (title: string) => call<{ title: string }>("/admin/course", json("PATCH", { title })),

  addModule: (body: { title: string; description?: string; visible?: boolean }) =>
    call<AdminModule>("/admin/course/modules", json("POST", body)),
  updateModule: (id: string, body: Partial<Pick<AdminModule, "title" | "description" | "visible">>) =>
    call<AdminModule>(at("modules", id), json("PATCH", body)),
  moveModule: (id: string, direction: "up" | "down") => call<{ ok: true }>(`${at("modules", id)}/move`, json("POST", { direction })),
  deleteModule: (id: string) => call<{ id: string }>(at("modules", id), json("DELETE")),

  /** `key`: from uploadFile("course-pdf", …). */
  addLesson: (body: { moduleId: string; key: string; title: string; description?: string }) =>
    call<AdminLesson>("/admin/course/lessons", json("POST", body)),
  updateLesson: (id: string, body: Partial<Pick<AdminLesson, "title" | "visible">> & { description?: string }) =>
    call<AdminLesson>(at("lessons", id), json("PATCH", body)),
  replaceLessonFile: (id: string, key: string) => call<AdminLesson>(`${at("lessons", id)}/file`, json("POST", { key })),
  moveLesson: (id: string, direction: "up" | "down") => call<{ ok: true }>(`${at("lessons", id)}/move`, json("POST", { direction })),
  deleteLesson: (id: string) => call<{ id: string }>(at("lessons", id), json("DELETE")),
};
