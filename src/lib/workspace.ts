import type { Summary } from "./documents";

export function filterDocuments(
  documents: Summary[],
  actor: string,
  query: string,
) {
  const needle = query.trim().toLowerCase();
  const matching = documents.filter((d) =>
    d.title.toLowerCase().includes(needle),
  );
  return {
    owned: matching.filter((d) => d.owner_id === actor),
    shared: matching.filter((d) => d.owner_id !== actor),
  };
}

export function nextTitle(documents: Summary[]) {
  const titles = new Set(documents.map((d) => d.title));
  let title = "Untitled";
  for (let i = 2; titles.has(title); i++) title = "Untitled " + i;
  return title;
}

export function formatTime(timestamp: string) {
  return new Date(timestamp).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
}

export const clean = { edits: 0, saved: 0, saving: false, failure: "" };
export type SaveState = typeof clean;
export type SaveAction =
  | { type: "reset" | "edit" | "saving" | "conflict" }
  | { type: "saved"; snapshot: number }
  | { type: "error"; message: string };

export function saveState(state: SaveState, action: SaveAction): SaveState {
  switch (action.type) {
    case "reset":
      return clean;
    case "edit":
      return {
        ...state,
        edits: state.edits + 1,
        failure: state.failure === "conflict" ? "conflict" : "",
      };
    case "saving":
      return { ...state, saving: true, failure: "" };
    // Edits made during the request belong to the next save.
    case "saved":
      return { ...state, saving: false, saved: action.snapshot };
    case "conflict":
      return { ...state, saving: false, failure: "conflict" };
    case "error":
      return { ...state, saving: false, failure: action.message };
  }
}
