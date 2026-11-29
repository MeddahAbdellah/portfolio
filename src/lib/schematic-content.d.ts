/** Title block, board frame, case files and footer. */
export declare const SCHEMATIC_HTML: string;

/** [group id, name, note] */
export type Enclosure = [id: string, name: string, note: string];
export declare const ENCLOSURES: Enclosure[];

export interface Role {
  id: string;
  /** Enclosure id: "now" or "before". */
  g: string;
  t: string;
  y: string;
  r: string;
  s: string;
  /** Anchor of the role's case file. */
  a: string;
}
export declare const ROLES: Role[];

export declare const NEED_GROUPS: string[];

/** [title, html, evidence class, evidence label, anchor of the case it comes from] */
export type Proof = [title: string, html: string, evidenceClass: string, evidenceLabel: string, caseAnchor: string];

export interface Need {
  id: string;
  /** Index into NEED_GROUPS. */
  g: number;
  n: string;
  /** Proofs keyed by role id. */
  p: Record<string, Proof[]>;
}
export declare const NEEDS: Need[];

/** Words the board script writes itself: the live-region text after a need is picked. */
export declare const BOARD_TEXT: { colon: string; one: string; other: string };
