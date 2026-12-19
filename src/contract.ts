// The shapes of the common contract as TypeScript (docs/adr/ADR-0001.md).
// src/contract.openapi.json holds the same shapes as OpenAPI.

/** Rule 1. */
export const CONTRACT_VERSION = 4;

/** Rule 2: the body of GET /health. */
export interface Health {
  name: string;
  version: string;
  contract: number;
  /** Rule 13: true when the subsystem answers GET /search. */
  search?: boolean;
  /** Rule 14: true when the subsystem answers GET /timeline. */
  timeline?: boolean;
  /** Rule 15: true when the subsystem answers GET /export. */
  export?: boolean;
  /** Rule 16: true when the subsystem takes files with POST /import. */
  import?: boolean;
}

/** Rule 3: the body of every answer with a status of 400 or more. */
export interface ErrorBody {
  error: string;
}

/** Rule 4: the body of the 202 answer of a route that starts a job. */
export interface JobStarted {
  id: string;
}

/** Rule 4: the states of a job. */
export const JOB_STATES = ["queued", "running", "done", "failed"] as const;
export type JobStatus = (typeof JOB_STATES)[number];

/** Rule 4: the body of GET /jobs/{id}. */
export interface JobState<Result = unknown> {
  id: string;
  state: JobStatus;
  /** 0 to 1, or null when the subsystem cannot measure it. */
  progress: number | null;
  /** Set when state is "done". */
  result: Result | null;
  /** Set when state is "failed". */
  error: string | null;
}

/** Rule 13: the route of the optional search, with the words in the query parameter q. */
export const SEARCH_PATH = "/search";

/** Rule 13: the most hits that GET /search answers. */
export const MAX_SEARCH_HITS = 20;

/** Rule 13: one record that GET /search found. */
export interface SearchHit {
  title: string;
  text: string;
  /** The page of the record, relative to the mount place of the UI package. */
  href: string;
}

/** Rule 13: the body of GET /search. */
export interface SearchHits {
  hits: SearchHit[];
}

/** Rule 14: the route of the optional timeline, with the days in the query parameters from and to. */
export const TIMELINE_PATH = "/timeline";

/** Rule 14: the most items that GET /timeline answers. */
export const MAX_TIMELINE_ITEMS = 200;

/** Rule 14: one record on a day of the timeline. */
export interface TimelineItem {
  /** The day of the record, as YYYY-MM-DD. */
  date: string;
  title: string;
  text: string;
  /** The page of the record, relative to the mount place of the UI package. */
  href: string;
}

/** Rule 14: the body of GET /timeline. */
export interface TimelineItems {
  items: TimelineItem[];
}

/** Rule 15: the route that gives the files of one record, with the record in the query parameter path. */
export const EXPORT_PATH = "/export";

/** Rule 15: the most files of one record. */
export const MAX_EXPORT_FILES = 20;

/** Rule 15: one file of a record. */
export interface ExportFile {
  /** A plain file name: no slash, no backslash, and no dot at the start. */
  name: string;
  /** The API path that answers the bytes of the file, from the root of the API, starting with "/". */
  href: string;
  size: number;
}

/** Rule 15: the body of GET /export. */
export interface ExportRecord {
  title: string;
  files: ExportFile[];
}

/** Rule 16: the route that starts an import. */
export const IMPORT_PATH = "/import";

/** Rule 16: the body of POST /import. */
export interface ImportRequest {
  /** The name of the subsystem that gives the record. */
  source: string;
  title: string;
  files: { name: string; size: number }[];
}

/** Rule 16: the body of the 201 answer of POST /import. */
export interface ImportStarted {
  id: string;
}

/** Rule 16: the body of POST /import/{id}/done. */
export interface ImportDone {
  title: string;
  /** The page of the new record, relative to the mount place of the UI package. */
  href: string;
}

/** Rule 16: how long a subsystem keeps an import that is not done, in seconds. */
export const IMPORT_TTL_SECONDS = 3600;

/** True when name is a plain file name of rules 15 and 16. */
export function isPlainFileName(name: string): boolean {
  return (
    name.length > 0 &&
    name.length <= 255 &&
    !name.startsWith(".") &&
    !name.includes("/") &&
    !name.includes("\\") &&
    !name.includes(String.fromCharCode(0))
  );
}

/** Rule 5: the variable that names the token file. */
export const TOKEN_FILE_VARIABLE = "ORGME_TOKEN_FILE";

/** Rule 12: the variable that names the data folder of a subsystem in the pod. */
export const SUBSYSTEM_DIR_VARIABLE = "ORGME_SUBSYSTEM_DIR";

/** Rule 12: the certificate of a subsystem in the pod, relative to its data folder. */
export const TLS_CERT_FILE = "tls/cert.pem";

/** Rule 12: the private key of that certificate, relative to the data folder. */
export const TLS_KEY_FILE = "tls/key.pem";

/** Rule 6: the name of the token file in the data folder of a subsystem. */
export const TOKEN_FILE_NAME = "token";

/** Rule 8: the fixed port of each subsystem. */
export const SUBSYSTEM_PORTS = {
  odisee26: 8080,
  erechnung: 8082,
  reelbox: 8787,
  dashboard: 4173,
  ernaehrung: 4174,
  emailtodisk: 8447,
} as const;

/** Rule 8: the names of the subsystems. */
export type SubsystemName = keyof typeof SUBSYSTEM_PORTS;

/** Rule 8: the ports that OrgMe keeps for itself. */
export const ORGME_PORTS = { devApi: 8765, image: 8443 } as const;
