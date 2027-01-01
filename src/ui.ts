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

/** Rule 9: the languages of a shell and of a page. */
export type SubsystemLanguage = "de" | "en";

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
  /** The id in the shell. It stays when the owner renames the person. A subsystem stores it as the link (rule 19). It has 1 to 200 characters. */
  id: string;
  name: string;
  /** The page of the person in the shell, as a path that starts with "/". */
  href: string;
}

/** The props that the shell gives each page of a UI package. */
export interface SubsystemPageProps {
  /** The start of the URL of the API of the subsystem, without a slash at the end. */
  apiBase: string;
  /**
   * The language that the owner chose in the shell. A page that gets it shows its
   * texts in this language, shows no language switch, and does not store it.
   */
  language?: SubsystemLanguage;
  /** Set by a shell when the subsystem exports (rule 15) and another subsystem imports (rule 16). */
  sendTo?: SubsystemSend;
  /** Set by a shell that keeps persons. A page stores the name, the id, or both only after the owner picks the person. */
  persons?: () => Promise<ShellPerson[]>;
}

/** One page of a UI package. The shell gives it the margins and the styles of plain elements. path is relative to where the shell mounts the package. */
export interface SubsystemRoute {
  path: string;
  Page: ComponentType<SubsystemPageProps>;
}

/** The exports of a UI package. */
export interface SubsystemUiPackage {
  /** The group for a shell without languages. */
  navGroup: SubsystemNavGroup;
  /** The group in each language, with the same ids and hrefs as navGroup. */
  navGroups?: Record<SubsystemLanguage, SubsystemNavGroup>;
  routes: SubsystemRoute[];
}
