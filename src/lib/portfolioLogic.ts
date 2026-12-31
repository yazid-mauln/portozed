export const BOARD = { w: 2960, h: 1700 } as const;
export const INTRO_PIN: readonly [number, number] = [855, 670];

export interface BoardPlacement {
  id: string;
  x: number;
  y: number;
  w: number;
  rotate: number;
  chapter: number;
}

export const BOARD_PLACEMENTS: BoardPlacement[] = [
  { id: "danadyaksa", x: 1010, y: 120, w: 470, rotate: -2.0, chapter: 1 },
  { id: "dybro", x: 1650, y: 185, w: 470, rotate: 2.1, chapter: 2 },
  { id: "bangundev", x: 2300, y: 130, w: 470, rotate: -1.8, chapter: 3 },
  { id: "jenius", x: 2260, y: 920, w: 470, rotate: 2.0, chapter: 4 },
  { id: "bagidunia", x: 1610, y: 985, w: 470, rotate: -1.9, chapter: 5 },
  { id: "anized", x: 960, y: 925, w: 470, rotate: 2.2, chapter: 6 },
];

export type CardPositions = Record<string, { x: number; y: number }>;

export function createInitialPositions(): CardPositions {
  const map: CardPositions = {};
  for (const p of BOARD_PLACEMENTS) {
    map[p.id] = { x: p.x, y: p.y };
  }
  return map;
}

export function clampBoardPos(x: number, y: number, w: number) {
  return {
    x: Math.max(40, Math.min(BOARD.w - w - 40, x)),
    y: Math.max(40, Math.min(BOARD.h - 430, y)),
  };
}

const REST_DISTANCES: number[] = (() => {
  const pins: Array<readonly [number, number]> = [
    INTRO_PIN,
    ...BOARD_PLACEMENTS.map((p): readonly [number, number] => [
      p.x + p.w / 2,
      p.y + 4,
    ]),
  ];
  const dists: number[] = [];
  for (let i = 1; i < pins.length; i++) {
    const [ax, ay] = pins[i - 1];
    const [bx, by] = pins[i];
    dists.push(Math.hypot(bx - ax, by - ay));
  }
  return dists;
})();

export interface CordSegment {
  d: string;
  shadowD: string;
  strokeWidth: number;
  stretchRatio: number;
}

export function computeCordSegments(positions: CardPositions): {
  pins: Array<readonly [number, number]>;
  segments: CordSegment[];
} {
  const pins: Array<readonly [number, number]> = [
    INTRO_PIN,
    ...BOARD_PLACEMENTS.map((p): readonly [number, number] => {
      const pos = positions[p.id] ?? { x: p.x, y: p.y };
      return [pos.x + p.w / 2, pos.y + 4];
    }),
  ];

  const segments: CordSegment[] = [];
  for (let i = 1; i < pins.length; i++) {
    const [ax, ay] = pins[i - 1];
    const [bx, by] = pins[i];
    const currDist = Math.hypot(bx - ax, by - ay);
    const restDist = REST_DISTANCES[i - 1] || 500;

    // Stretch ratio: < 1 droops deeper (slack), > 1 pulls taut
    const stretchRatio = currDist / Math.max(120, restDist);
    const slack = Math.max(0, 1.35 - stretchRatio);
    const sag = Math.min(240, Math.max(8, 22 + slack * slack * 125));

    const cx = (ax + bx) / 2;
    const cy = Math.max(ay, by) + sag * 0.72 + Math.abs(ay - by) * 0.08;
    const strokeWidth = Math.max(
      2.2,
      Math.min(4.4, 3.8 - (stretchRatio - 1) * 0.9)
    );

    segments.push({
      d: `M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`,
      shadowD: `M ${ax.toFixed(1)} ${(ay + 8).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + 14).toFixed(1)} ${bx.toFixed(1)} ${(by + 8).toFixed(1)}`,
      strokeWidth,
      stretchRatio,
    });
  }

  return { pins, segments };
}

export interface FormFields {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ErrorCode =
  | "name_required"
  | "email_required"
  | "email_invalid"
  | "subject_required"
  | "message_short";

export type FormErrorCodes = Partial<Record<keyof FormFields, ErrorCode>>;

export function validateFields(fields: FormFields): FormErrorCodes {
  const errors: FormErrorCodes = {};
  if (!fields.name.trim()) {
    errors.name = "name_required";
  }
  const emailVal = fields.email.trim();
  if (!emailVal) {
    errors.email = "email_required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
    errors.email = "email_invalid";
  }
  if (!fields.subject.trim()) {
    errors.subject = "subject_required";
  }
  if (fields.message.trim().length < 10) {
    errors.message = "message_short";
  }
  return errors;
}

/** Allow native scrolling inside dialogs and elements marked data-lenis-prevent. */
export function shouldLenisPrevent(node: {
  hasAttribute: (name: string) => boolean;
  getAttribute: (name: string) => string | null;
}): boolean {
  return (
    node.hasAttribute("data-lenis-prevent") ||
    node.getAttribute("role") === "dialog"
  );
}
