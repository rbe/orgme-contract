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

/** The props that the shell gives each page of a UI package. */
export interface SubsystemPageProps {
  /** The start of the URL of the API of the subsystem, without a slash at the end. */
  apiBase: string;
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
