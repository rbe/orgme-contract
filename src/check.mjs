// The check of the common contract (docs/adr/ADR-0001.md rule 10).
// Plain JavaScript, so that Node runs it from node_modules without a build
// step (rule 11). tsc checks the JSDoc types.

const METHODS = ["get", "put", "post", "delete", "patch", "head", "options", "trace"];
const JOB_STATES = ["queued", "running", "done", "failed"];
const JOB_STATE_FIELDS = ["id", "state", "progress", "result", "error"];
const SEARCH_HIT_FIELDS = ["title", "text", "href"];
const TIMELINE_ITEM_FIELDS = ["date", "title", "text", "href"];
const EXPORT_FILE_FIELDS = ["name", "href"];
/** Rule 4: the job fields that are one type or null. */
const NULLABLE_JOB_FIELDS = [
  { field: "progress", type: "number" },
  { field: "error", type: "string" },
];
const TOOL_FIELDS = ["name", "description", "method", "path", "kind"];

/**
 * @typedef {Record<string, any>} Json
 * @typedef {{ rule: number, where: string, text: string }} Finding
 * @typedef {{ method: string, path: string, operation: Json }} Operation
 */

/**
 * Returns one finding for each place where an OpenAPI document breaks rules
 * 2, 3, 4, 7, 13, 14, 15, 16, 17, or 19 of the contract. An empty list means the document follows them.
 * @param {Json} doc
 * @returns {Finding[]}
 */
export function checkOpenApi(doc) {
  if (!isObject(doc)) return [finding(7, "document", "is not a JSON object")];
  return [
    ...checkOpenApiVersion(doc),
    ...checkHealthRoute(doc),
    ...checkErrorBodies(doc),
    ...checkJobRoutes(doc),
    ...checkBearerSecurity(doc),
    ...checkOptionalRoute(doc, SEARCH_ROUTE),
    ...checkOptionalRoute(doc, TIMELINE_ROUTE),
    ...checkOptionalRoute(doc, EXPORT_ROUTE),
    ...checkImportRoutes(doc),
    ...checkOptionalRoute(doc, TOOLS_ROUTE),
    ...checkOptionalRoute(doc, PERSONS_ROUTE),
  ];
}

/**
 * Formats a finding as one line of the check output.
 * @param {Finding} f
 * @returns {string}
 */
export function formatFinding(f) {
  return `${f.where}: ${f.text} (ADR-0001 rule ${f.rule})`;
}

/** @param {Json} doc @returns {Finding[]} */
function checkOpenApiVersion(doc) {
  if (typeof doc.openapi === "string" && doc.openapi.startsWith("3.")) return [];
  return [finding(7, "openapi", "is not an OpenAPI 3 version")];
}

/** @param {Json} doc @returns {Finding[]} */
function checkHealthRoute(doc) {
  const operation = doc.paths?.["/health"]?.get;
  if (!isObject(operation)) return [finding(2, "GET /health", "is missing")];
  const schema = jsonSchema(doc, operation.responses?.["200"]);
  if (!schema) return [finding(2, "GET /health 200", "has no JSON body")];
  return [
    ...requireProperty(doc, schema, "name", "string", 2, "GET /health 200"),
    ...requireProperty(doc, schema, "version", "string", 2, "GET /health 200"),
    ...requireProperty(doc, schema, "contract", "integer", 2, "GET /health 200"),
  ];
}

/** @param {Json} doc @returns {Finding[]} */
function checkErrorBodies(doc) {
  return operations(doc).flatMap(({ method, path, operation }) =>
    Object.keys(operation.responses ?? {})
      .filter(isErrorStatus)
      .flatMap((status) => {
        const where = `${method.toUpperCase()} ${path} ${status}`;
        const schema = jsonSchema(doc, operation.responses[status]);
        if (!schema) return [finding(3, where, "has no JSON error body")];
        return requireProperty(doc, schema, "error", "string", 3, where);
      }),
  );
}

/** @param {Json} doc @returns {Finding[]} */
function checkJobRoutes(doc) {
  const starts = operations(doc).filter(({ operation }) => operation.responses?.["202"]);
  if (starts.length === 0) return [];
  const startFindings = starts.flatMap(({ method, path, operation }) => {
    const where = `${method.toUpperCase()} ${path} 202`;
    const schema = jsonSchema(doc, operation.responses["202"]);
    if (!schema) return [finding(4, where, "has no JSON body with the job id")];
    return requireProperty(doc, schema, "id", "string", 4, where);
  });
  return [...startFindings, ...checkJobStateRoute(doc)];
}

/** @param {Json} doc @returns {Finding[]} */
function checkJobStateRoute(doc) {
  const path = Object.keys(doc.paths ?? {}).find((p) => /^\/jobs\/\{[^/]+\}$/.test(p));
  const operation = path ? doc.paths[path].get : undefined;
  if (!path || !isObject(operation)) {
    return [finding(4, "GET /jobs/{id}", "is missing, but a route answers 202")];
  }
  const findings = [];
  if (!operation.responses?.["404"]) {
    findings.push(finding(4, `GET ${path}`, "has no 404 answer for an unknown id"));
  }
  const where = `GET ${path} 200`;
  const schema = jsonSchema(doc, operation.responses?.["200"]);
  if (!schema) return [...findings, finding(4, where, "has no JSON body")];
  const required = requiredOf(doc, schema);
  for (const field of JOB_STATE_FIELDS) {
    if (!required.includes(field)) findings.push(finding(4, where, `does not require "${field}"`));
  }
  const states = resolve(doc, propertiesOf(doc, schema).state)?.enum;
  if (!sameSet(states, JOB_STATES)) {
    findings.push(finding(4, where, `"state" is not one of ${JOB_STATES.join(", ")}`));
  }
  return [...findings, ...checkNullableJobFields(doc, schema, where)];
}

/**
 * Rule 4: progress is a number or null, and error is a text or null. A missing
 * property is a finding of the required list.
 * @param {Json} doc @param {Json} schema @param {string} where @returns {Finding[]}
 */
function checkNullableJobFields(doc, schema, where) {
  const properties = propertiesOf(doc, schema);
  return NULLABLE_JOB_FIELDS.filter(({ field }) => field in properties).flatMap(
    ({ field, type }) => {
      const types = typesOf(doc, properties[field]);
      return types.includes(type) && types.every((t) => t === type || t === "null")
        ? []
        : [finding(4, where, `"${field}" is not of type ${type} or null`)];
    },
  );
}

/**
 * The types that a schema allows, also as nullable of OpenAPI 3.0 and as
 * anyOf or oneOf. An alternative without a type gives "any".
 * @param {Json} doc @param {Json | undefined} node @returns {string[]}
 */
function typesOf(doc, node) {
  const schema = resolve(doc, node);
  if (!isObject(schema)) return ["any"];
  const alternatives = schema.anyOf ?? schema.oneOf;
  if (Array.isArray(alternatives))
    return alternatives.flatMap((/** @type {Json} */ s) => typesOf(doc, s));
  const types = [schema.type ?? "any"].flat();
  return schema.nullable === true ? [...types, "null"] : types;
}

/**
 * @typedef {{ rule: number, path: string, flag: string, query: string[],
 *   badInput: string | null, unknown?: string, list: string, fields: string[],
 *   typedFields?: [string, string][], bodyFields?: [string, string][] }} OptionalRoute
 */

/** Rule 13: GET /search takes q and answers the hits. @type {OptionalRoute} */
const SEARCH_ROUTE = {
  rule: 13,
  path: "/search",
  flag: "search",
  query: ["q"],
  badInput: "an empty q",
  list: "hits",
  fields: SEARCH_HIT_FIELDS,
};

/** Rule 14: GET /timeline takes from and to and answers the items. @type {OptionalRoute} */
const TIMELINE_ROUTE = {
  rule: 14,
  path: "/timeline",
  flag: "timeline",
  query: ["from", "to"],
  badInput: "a wrong date",
  list: "items",
  fields: TIMELINE_ITEM_FIELDS,
};

/** Rule 19: GET /persons takes id and answers the linked persons. @type {OptionalRoute} */
const PERSONS_ROUTE = {
  rule: 19,
  path: "/persons",
  flag: "persons",
  query: ["id"],
  badInput: "a missing id",
  list: "persons",
  fields: SEARCH_HIT_FIELDS,
};

/** Rule 15: GET /export takes path and answers the files of one record. @type {OptionalRoute} */
const EXPORT_ROUTE = {
  rule: 15,
  path: "/export",
  flag: "export",
  query: ["path"],
  badInput: "a missing path",
  unknown: "an unknown record",
  list: "files",
  fields: EXPORT_FILE_FIELDS,
  typedFields: [["size", "integer"]],
  bodyFields: [["title", "string"]],
};

/**
 * Rule 17: GET /tools takes no input and answers the tools; each tool also
 * requires its input schema and its external flag. @type {OptionalRoute}
 */
const TOOLS_ROUTE = {
  rule: 17,
  path: "/tools",
  flag: "tools",
  query: [],
  badInput: null,
  list: "tools",
  fields: TOOL_FIELDS,
  typedFields: [
    ["input", "object"],
    ["external", "boolean"],
  ],
};

/** Rule 16: the three routes of an import, each with its status and the JSON fields it answers. */
const IMPORT_STEPS = [
  { method: "post", path: "/import", status: "201", fields: ["id"] },
  { method: "put", path: "/import/{id}/files/{name}", status: "204", fields: [] },
  { method: "post", path: "/import/{id}/done", status: "200", fields: ["title", "href"] },
];

/**
 * Rule 16: a health body with "import" needs the three routes of an import,
 * and the routes need the flag.
 * @param {Json} doc @returns {Finding[]}
 */
function checkImportRoutes(doc) {
  const health = jsonSchema(doc, doc.paths?.["/health"]?.get?.responses?.["200"]);
  const announced = health ? "import" in propertiesOf(doc, health) : false;
  const present = IMPORT_STEPS.filter((s) => isObject(doc.paths?.[s.path]?.[s.method]));
  if (present.length === 0) {
    return announced
      ? [finding(16, "POST /import", 'is missing, but GET /health has "import"')]
      : [];
  }
  const findings = [];
  if (health && !announced)
    findings.push(finding(16, "GET /health 200", 'has no property "import"'));
  for (const step of IMPORT_STEPS) {
    const where = `${step.method.toUpperCase()} ${step.path}`;
    const operation = doc.paths?.[step.path]?.[step.method];
    if (!isObject(operation)) {
      findings.push(finding(16, where, "is missing"));
      continue;
    }
    if (!operation.responses?.[step.status]) {
      findings.push(finding(16, where, `has no ${step.status} answer`));
      continue;
    }
    if (step.fields.length === 0) continue;
    const schema = jsonSchema(doc, operation.responses[step.status]);
    if (!schema) findings.push(finding(16, `${where} ${step.status}`, "has no JSON body"));
    else
      findings.push(
        ...step.fields.flatMap((field) =>
          requireProperty(doc, schema, field, "string", 16, `${where} ${step.status}`),
        ),
      );
  }
  return findings;
}

/**
 * Rules 13, 14, 15, 17, and 19: a health body with the flag of an optional route needs the
 * route, and the route takes its query parameters and answers its list.
 * @param {Json} doc @param {OptionalRoute} route @returns {Finding[]}
 */
function checkOptionalRoute(doc, route) {
  const { rule, path, flag } = route;
  const operation = doc.paths?.[path]?.get;
  const health = jsonSchema(doc, doc.paths?.["/health"]?.get?.responses?.["200"]);
  const announced = health ? flag in propertiesOf(doc, health) : false;
  if (!isObject(operation)) {
    return announced
      ? [finding(rule, `GET ${path}`, `is missing, but GET /health has "${flag}"`)]
      : [];
  }
  const findings = [];
  if (health && !announced)
    findings.push(finding(rule, "GET /health 200", `has no property "${flag}"`));
  // A parameter of the path item holds for each of its operations.
  const parameters = [doc.paths[path].parameters ?? [], operation.parameters ?? []]
    .flat()
    .map((/** @type {Json} */ p) => resolve(doc, p));
  for (const name of route.query) {
    if (!parameters.some((/** @type {Json} */ p) => p?.name === name && p?.in === "query")) {
      findings.push(finding(rule, `GET ${path}`, `has no query parameter ${name}`));
    }
  }
  if (route.badInput && !operation.responses?.["400"]) {
    findings.push(finding(rule, `GET ${path}`, `has no 400 answer for ${route.badInput}`));
  }
  if (route.unknown && !operation.responses?.["404"]) {
    findings.push(finding(rule, `GET ${path}`, `has no 404 answer for ${route.unknown}`));
  }
  return [...findings, ...checkListBody(doc, operation, route)];
}

/**
 * Rules 13, 14, 15, 17, and 19: the 200 body of an optional route holds the list, and each
 * item requires the string fields of the rule.
 * @param {Json} doc @param {Json} operation @param {OptionalRoute} route @returns {Finding[]}
 */
function checkListBody(doc, operation, route) {
  const { rule, list } = route;
  const where = `GET ${route.path} 200`;
  const schema = jsonSchema(doc, operation.responses?.["200"]);
  if (!schema) return [finding(rule, where, "has no JSON body")];
  const bodyFindings = (route.bodyFields ?? []).flatMap(([field, type]) =>
    requireProperty(doc, schema, field, type, rule, where),
  );
  const listFindings = requireProperty(doc, schema, list, "array", rule, where);
  if (listFindings.length > 0) return [...bodyFindings, ...listFindings];
  const item = resolve(doc, resolve(doc, propertiesOf(doc, schema)[list])?.items);
  if (!isObject(item))
    return [...bodyFindings, finding(rule, where, `"${list}" has no item schema`)];
  const typed = [
    ...route.fields.map((field) => /** @type {[string, string]} */ ([field, "string"])),
    ...(route.typedFields ?? []),
  ];
  return [
    ...bodyFindings,
    ...typed.flatMap(([field, type]) =>
      requireProperty(doc, item, field, type, rule, `${where} ${list}[]`),
    ),
  ];
}

/** @param {Json} doc @returns {Finding[]} */
function checkBearerSecurity(doc) {
  const schemes = doc.components?.securitySchemes ?? {};
  const bearerNames = Object.keys(schemes).filter((name) =>
    isBearerScheme(resolve(doc, schemes[name])),
  );
  if (bearerNames.length === 0) {
    return [
      finding(7, "components.securitySchemes", "has no scheme of type http and scheme bearer"),
    ];
  }
  return operations(doc).flatMap(({ method, path, operation }) => {
    const security = operation.security ?? doc.security;
    const covered =
      Array.isArray(security) &&
      security.length > 0 &&
      security.every((requirement) =>
        Object.keys(requirement ?? {}).some((n) => bearerNames.includes(n)),
      );
    return covered
      ? []
      : [finding(7, `${method.toUpperCase()} ${path}`, "does not require the bearer token")];
  });
}

/**
 * @param {Json} doc @param {Json} schema @param {string} name @param {string} type
 * @param {number} rule @param {string} where
 * @returns {Finding[]}
 */
function requireProperty(doc, schema, name, type, rule, where) {
  if (!requiredOf(doc, schema).includes(name))
    return [finding(rule, where, `does not require "${name}"`)];
  const property = resolve(doc, propertiesOf(doc, schema)[name]);
  if (!hasType(property, type)) return [finding(rule, where, `"${name}" is not of type ${type}`)];
  return [];
}

/** @param {Json} doc @returns {Operation[]} */
function operations(doc) {
  return Object.entries(doc.paths ?? {}).flatMap(([path, item]) =>
    METHODS.filter((method) => isObject(item?.[method])).map((method) => ({
      method,
      path,
      operation: item[method],
    })),
  );
}

/** @param {Json} doc @param {Json | undefined} response @returns {Json | undefined} */
function jsonSchema(doc, response) {
  const content = resolve(doc, response)?.content;
  if (!isObject(content)) return undefined;
  const type = Object.keys(content).find((t) => t === "application/json" || t.endsWith("+json"));
  return type ? resolve(doc, content[type].schema) : undefined;
}

/** @param {Json} doc @param {Json} schema @returns {string[]} */
function requiredOf(doc, schema) {
  const own = Array.isArray(schema.required) ? schema.required : [];
  const parts = (schema.allOf ?? []).map((/** @type {Json} */ s) =>
    requiredOf(doc, resolve(doc, s) ?? {}),
  );
  return [own, ...parts].flat();
}

/** @param {Json} doc @param {Json} schema @returns {Json} */
function propertiesOf(doc, schema) {
  const parts = (schema.allOf ?? []).map((/** @type {Json} */ s) =>
    propertiesOf(doc, resolve(doc, s) ?? {}),
  );
  return Object.assign({}, ...parts, schema.properties ?? {});
}

/**
 * Follows local references of the form #/a/b/c.
 * @param {Json} doc @param {Json | undefined} node @returns {Json | undefined}
 */
function resolve(doc, node) {
  let current = node;
  for (
    let depth = 0;
    isObject(current) && typeof current.$ref === "string" && depth < 20;
    depth++
  ) {
    const ref = current.$ref;
    if (!ref.startsWith("#/")) return undefined;
    current = ref
      .slice(2)
      .split("/")
      .map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~"))
      .reduce(
        (/** @type {Json | undefined} */ at, part) => (isObject(at) ? at[part] : undefined),
        doc,
      );
  }
  return current;
}

/** @param {Json | undefined} schema @param {string} type @returns {boolean} */
function hasType(schema, type) {
  if (!isObject(schema)) return false;
  const types = Array.isArray(schema.type) ? schema.type : [schema.type];
  return types.includes(type);
}

/** @param {Json | undefined} scheme @returns {boolean} */
function isBearerScheme(scheme) {
  return (
    isObject(scheme) && scheme.type === "http" && String(scheme.scheme).toLowerCase() === "bearer"
  );
}

/** @param {string} status @returns {boolean} */
function isErrorStatus(status) {
  return /^[45]/.test(status);
}

/** @param {unknown} list @param {string[]} expected @returns {boolean} */
function sameSet(list, expected) {
  return (
    Array.isArray(list) &&
    list.length === expected.length &&
    expected.every((v) => list.includes(v))
  );
}

/** @param {unknown} value @returns {value is Json} */
function isObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** @param {number} rule @param {string} where @param {string} text @returns {Finding} */
function finding(rule, where, text) {
  return { rule, where, text };
}
