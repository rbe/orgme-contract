// Rule 9: what the UI package of a subsystem exports (docs/adr/ADR-0001.md).
import type { ComponentType } from "react";

/**
 * One group of the sidebar. The shape is the same as NavGroup of
 * @rbe/orgme-ui, so a value of one type is a value of the other. This package
 * does not depend on @rbe/orgme-ui, so that a protocol release does not wait
 * for a design release.
 */
export interface SubsystemNavGroup {
  id: string;
  title: string;
  items: { id: string; label: string; href: string; disabled?: boolean }[];
}

/** A subsystem that takes records (rule 16), as the shell offers it to a page. */
export interface SendTarget {
  name: string;
  title: string;
}

/** What the shell answers after it sent records to another subsystem. */
export interface SendResult {
  sent: { path: string; title: string; href: string }[];
  problems: { path: string; detail: string }[];
}

/** Rule 9: how a page sends its records to another subsystem through the shell. */
export interface SubsystemSend {
  targets: SendTarget[];
  /** Sends the records of paths (the path of GET /export of rule 15) to the subsystem target. */
  send: (target: string, paths: string[]) => Promise<SendResult>;
}

/** Rule 9: a person that the owner keeps in the shell, as a page may offer it. */
export interface ShellPerson {
  name: string;
}

/** Rule 9: one question to the AI that the owner chose in the shell. */
export interface AiQuestion {
  prompt: string;
  /** Stops the question. The promise then rejects. */
  signal?: AbortSignal;
}

/** The props that the shell gives each page of a UI package. */
export interface SubsystemPageProps {
  /** The start of the URL of the API of the subsystem, without a slash at the end. */
  apiBase: string;
  /** Set by a shell when the subsystem exports (rule 15) and another subsystem imports (rule 16). */
  sendTo?: SubsystemSend;
  /** Set by a shell that keeps persons. A page stores a name only after the owner picks it. */
  persons?: () => Promise<ShellPerson[]>;
  /**
   * Set by a shell that has an AI. Answers the text of the model. A page calls it only when the owner
   * presses a control. It rejects with an Error whose message the page can show.
   */
  askAi?: (question: AiQuestion) => Promise<string>;
}

/** One page of a UI package. path is relative to where the shell mounts the package. */
export interface SubsystemRoute {
  path: string;
  Page: ComponentType<SubsystemPageProps>;
}

/** The exports of a UI package. */
export interface SubsystemUiPackage {
  navGroup: SubsystemNavGroup;
  routes: SubsystemRoute[];
}
