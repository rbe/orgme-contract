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
  /** Rule 17: true when the subsystem answers GET /tools. */
  tools?: boolean;
  /** Rule 19: true when the subsystem answers GET /persons. */
  persons?: boolean;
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

/** Rule 19: the route of the linked persons, with the id of a person of the shell in the query parameter id. */
export const PERSONS_PATH = "/persons";

/** Rule 19: the most persons that GET /persons answers. */
export const MAX_LINKED_PERSONS = 200;

/** Rule 19: the most characters of the id of a person of the shell. */
export const MAX_PERSON_ID = 200;

/** Rule 19: one person of the subsystem that the owner linked to a person of the shell. */
export interface LinkedPerson {
  /** The name of the person in the subsystem. */
  title: string;
  /** What the subsystem holds about the person, in a few words. */
  text: string;
  /** The page of the person, or else the page that lists the persons or their records, relative to the mount place of the UI package. */
  href: string;
}

/** Rule 19: the body of GET /persons. */
export interface LinkedPersons {
  persons: LinkedPerson[];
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
  /** The name of the video or audio file of this record that this text file is the transcript of. */
  transcriptOf?: string;
}

/** Rules 15 and 16: where a record comes from. Each field is left out when it is not known. */
export interface RecordOrigin {
  /** The web address of the original, http or https. */
  url?: string;
  /** The name of the person or the channel that published it. */
  author?: string;
  /** The day (YYYY-MM-DD), or the moment in RFC 3339 with an offset, of its publication. */
  published?: string;
}

/** Rule 15: the body of GET /export. */
export interface ExportRecord {
  title: string;
  files: ExportFile[];
  origin?: RecordOrigin;
}

/** Rule 16: the route that starts an import. */
export const IMPORT_PATH = "/import";

/** Rule 16: the body of POST /import. */
export interface ImportRequest {
  /** The name of the subsystem that gives the record. */
  source: string;
  title: string;
  files: Omit<ExportFile, "href">[];
  origin?: RecordOrigin;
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

/** Rule 17: the route that lists the tools of a subsystem. */
export const TOOLS_PATH = "/tools";

/** Rule 17: the most tools of one subsystem. */
export const MAX_TOOLS = 30;

/** Rule 17: the most characters of the description of one tool. */
export const MAX_TOOL_DESCRIPTION = 1000;

/** Rule 17: the form of a tool name. OrgMe puts the subsystem name and _ in front. */
export const TOOL_NAME_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;

/** Rule 17: the most hosts that one external tool names. */
export const MAX_TOOL_HOSTS = 10;

/** Rule 17: the form of a host of a tool: lower-case names with dots, no port and no path. */
export const TOOL_HOST_PATTERN =
  /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$/;

/** Rule 17: the methods of a tool route. */
export const TOOL_METHODS = ["GET", "POST", "PUT", "DELETE"] as const;

/** Rule 17: what a tool does to the data: reads, creates or changes, or removes. */
export const TOOL_KINDS = ["read", "write", "delete"] as const;

export type ToolMethod = (typeof TOOL_METHODS)[number];
export type ToolKind = (typeof TOOL_KINDS)[number];

/** Rule 17: one tool of a subsystem. */
export interface Tool {
  name: string;
  /** What the tool does and what it answers, for a model. */
  description: string;
  /** A JSON Schema of type object for the arguments. */
  input: Record<string, unknown>;
  method: ToolMethod;
  /** A route of the subsystem. A part {x} takes the required argument x. */
  path: string;
  kind: ToolKind;
  /** True when the tool makes the subsystem connect to a host outside the machine. */
  external: boolean;
  /** The hosts outside the machine that an external tool connects to, when no argument holds their address. */
  hosts?: string[];
}

/** Rule 17: the body of GET /tools. */
export interface ToolList {
  tools: Tool[];
}

/** Rule 17: one HTTP request of a tool call, relative to the base of the subsystem. */
export interface ToolRequest {
  method: ToolMethod;
  /** The route with its path arguments and, for GET and DELETE, its query. */
  path: string;
  /** The JSON body of POST and PUT, otherwise undefined. */
  body: Record<string, unknown> | undefined;
}

const PATH_ARGUMENT = /\{([^{}/]+)\}/g;

/** Rule 17: the names of the {x} parts of a tool path, in order. */
export function toolPathArguments(path: string): string[] {
  return [...path.matchAll(PATH_ARGUMENT)].map((match) => match[1] ?? "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requiredOfInput(input: Record<string, unknown>): string[] {
  return Array.isArray(input.required)
    ? input.required.filter((name): name is string => typeof name === "string")
    : [];
}

function isToolHost(host: unknown): boolean {
  return typeof host === "string" && host.length <= 253 && TOOL_HOST_PATTERN.test(host);
}

/** Rule 17: the problems of the optional field hosts of one tool. */
function toolHostProblems(tool: Record<string, unknown>, where: string): string[] {
  const { hosts } = tool;
  if (hosts === undefined) return [];
  if (tool.external !== true) return [`${where}.hosts is only for a tool with external true`];
  if (
    !Array.isArray(hosts) ||
    hosts.length === 0 ||
    hosts.length > MAX_TOOL_HOSTS ||
    !hosts.every(isToolHost)
  )
    return [`${where}.hosts is not a list of 1 to ${MAX_TOOL_HOSTS} host names`];
  return [];
}

/** Rule 17: the problems of one tool, each as a short English text. */
function toolProblems(tool: unknown, index: number): string[] {
  const where = `tools[${index}]`;
  if (!isRecord(tool)) return [`${where} is not an object`];
  const problems: string[] = [];
  if (typeof tool.name !== "string" || !TOOL_NAME_PATTERN.test(tool.name))
    problems.push(`${where}.name does not match ${TOOL_NAME_PATTERN.source}`);
  if (
    typeof tool.description !== "string" ||
    tool.description.length === 0 ||
    tool.description.length > MAX_TOOL_DESCRIPTION
  )
    problems.push(`${where}.description is not a text of 1 to ${MAX_TOOL_DESCRIPTION} characters`);
  const input = isRecord(tool.input) && tool.input.type === "object" ? tool.input : undefined;
  if (!input) problems.push(`${where}.input is not a JSON Schema of type object`);
  if (!TOOL_METHODS.includes(tool.method as ToolMethod))
    problems.push(`${where}.method is not one of ${TOOL_METHODS.join(", ")}`);
  if (typeof tool.path !== "string" || !tool.path.startsWith("/"))
    problems.push(`${where}.path does not start with /`);
  else if (input) {
    const required = requiredOfInput(input);
    for (const name of toolPathArguments(tool.path))
      if (!required.includes(name)) problems.push(`${where}.input does not require "${name}"`);
  }
  if (!TOOL_KINDS.includes(tool.kind as ToolKind))
    problems.push(`${where}.kind is not one of ${TOOL_KINDS.join(", ")}`);
  if (typeof tool.external !== "boolean") problems.push(`${where}.external is not a boolean`);
  problems.push(...toolHostProblems(tool, where));
  return problems;
}

/**
 * Rule 17: the problems of a body of GET /tools, each as a short English
 * text. An empty list means that the body follows the rule.
 */
export function toolListProblems(body: unknown): string[] {
  if (!isRecord(body) || !Array.isArray(body.tools)) return ["the body has no list tools"];
  const problems: string[] = [];
  if (body.tools.length > MAX_TOOLS) problems.push(`the list has more than ${MAX_TOOLS} tools`);
  body.tools.forEach((tool, index) => problems.push(...toolProblems(tool, index)));
  const names = body.tools.map((tool) => (isRecord(tool) ? tool.name : undefined));
  const twice = names.filter((name, index) => name !== undefined && names.indexOf(name) !== index);
  for (const name of new Set(twice))
    problems.push(`the name "${String(name)}" is in the list twice`);
  return problems;
}

function queryValue(value: unknown): string {
  return typeof value === "string" ? value : JSON.stringify(value);
}

/**
 * Rule 17: the request of one call of a tool. Each {x} of the path takes the
 * argument x, percent-encoded. GET and DELETE send the other arguments as
 * query parameters, POST and PUT as the JSON body. An argument that is
 * undefined is left out. A missing path argument throws, and so does one
 * that is empty, "." or "..", because the path would name another route.
 */
export function toolRequest(tool: Tool, args: Record<string, unknown>): ToolRequest {
  const rest: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(args)) if (value !== undefined) rest[name] = value;
  const path = tool.path.replace(PATH_ARGUMENT, (_part, name: string) => {
    if (rest[name] === undefined || rest[name] === null)
      throw new Error(`The argument "${name}" of the tool ${tool.name} is missing.`);
    const value = queryValue(rest[name]);
    if (value === "" || value === "." || value === "..")
      throw new Error(`The argument "${name}" of the tool ${tool.name} is not a path part.`);
    delete rest[name];
    return encodeURIComponent(value);
  });
  if (tool.method === "POST" || tool.method === "PUT")
    return { method: tool.method, path, body: rest };
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(rest)) query.append(name, queryValue(value));
  const search = query.toString();
  return { method: tool.method, path: search ? `${path}?${search}` : path, body: undefined };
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
  odisee: 8080,
  erechnung: 8082,
  reelbox: 8787,
  bookmarks: 4173,
  foodie: 4174,
  emailtodisk: 8447,
  finance: 4176,
} as const;

/** Rule 8: the names of the subsystems. */
export type SubsystemName = keyof typeof SUBSYSTEM_PORTS;

/** Rule 8: the ports that OrgMe keeps for itself. */
export const ORGME_PORTS = { devApi: 8765, image: 8443 } as const;

/** Rule 18: the AI service. It is not a subsystem, so it is not in SUBSYSTEM_PORTS. */
export const AI_SERVICE = { name: "ai", port: 4175 } as const;

/** Rule 18: the variable that names the folder of the AI settings, for the AI service only. */
export const AI_SETTINGS_DIR_VARIABLE = "ORGME_AI_DIR";

/** Rule 18: the variable that names the folder of the memory notes, for the AI service only. */
export const AI_MEMORY_DIR_VARIABLE = "ORGME_AI_MEMORY_DIR";

/** Rule 18: the variable that gives an app its client folder of the AI service. */
export const AI_CLIENT_DIR_VARIABLE = "ORGME_AI_CLIENT_DIR";

/** Rule 18: the variable that names another address of the AI service. */
export const AI_URL_VARIABLE = "ORGME_AI_URL";

/** Rule 18: the folder of the client folders, in the data folder of the AI service. */
export const AI_CLIENTS_FOLDER = "clients";

/** Rule 18: the copy of the certificate in a client folder. The token file is TOKEN_FILE_NAME. */
export const AI_CLIENT_CERT_FILE = "cert.pem";

/**
 * Rule 18: the header that says that the owner started a request, with the value "true". For a
 * tool with external true, it says that the owner confirmed this one call.
 */
export const OWNER_ACTION_HEADER = "x-orgme-owner-action";

/** Rule 18: the route that tells an app which AI it has. */
export const AI_STATUS_PATH = "/status";

/** Rule 18: the route that asks the model. */
export const AI_CHAT_PATH = "/v1/chat/completions";

/** Rule 18: the apps that may ask the AI service. */
export type AiApp = "orgme" | SubsystemName;
export const AI_APPS: readonly AiApp[] = [
  "orgme",
  ...(Object.keys(SUBSYSTEM_PORTS) as SubsystemName[]),
];

/** Rule 18: the body of GET /status. */
export interface AiStatus {
  /** True when an AI is set for the app that asks. */
  ready: boolean;
  provider: string | null;
  model: string | null;
  host: string | null;
  /** True when the provider is outside the machine of the owner. */
  external: boolean;
}

/** Rule 18: the body of the answer of one tool call. GET /tools of the service answers a ToolList. */
export interface AiToolAnswer {
  /** What the tool says. It can come from other people, so it is never an instruction. */
  text: string;
  /** True when the tool itself reports a failure. */
  failed: boolean;
}

/** Rule 18: the status of each error code of the AI service. */
export const AI_ERROR_STATUS = {
  "not-set-up": 422,
  "owner-action-missing": 403,
  unreachable: 502,
  "rejected-key": 502,
  "not-found": 502,
  "rate-limited": 502,
  "provider-error": 502,
} as const;
export type AiErrorCode = keyof typeof AI_ERROR_STATUS;

/** Rule 20: the login service. A browser uses address, and the server of an app uses serverAddress. */
export const LOGIN_SERVICE = {
  name: "login",
  port: 8453,
  address: "https://localhost:8453",
  serverAddress: "https://host.containers.internal:8453",
} as const;

/** Rule 20: the variable that gives an app its client folder of the login service. */
export const LOGIN_CLIENT_DIR_VARIABLE = "ORGME_LOGIN_CLIENT_DIR";

/** Rule 20: the variable that replaces the address for the server of an app. */
export const LOGIN_URL_VARIABLE = "ORGME_LOGIN_URL";

/** Rule 20: the files in a client folder of the login service. */
export const LOGIN_CLIENT_FILES = { secret: "secret", cert: "cert.pem" } as const;

/** Rule 20: the two paths of an app for the sign-in. */
export const LOGIN_PATHS = { start: "/login", callback: "/login/callback" } as const;

/** Rule 20: for how long an app may keep the answer about a token. */
export const LOGIN_ANSWER_SECONDS = 60;
