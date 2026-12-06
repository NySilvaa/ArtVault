export const PASSWORD_MIN = 8;
export const PASSWORD_MAX_BYTES = 72;

export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (p: string) => p.length >= PASSWORD_MIN },
  { id: "special", label: "At least one special character (e.g. @#$)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  { id: "upper", label: "At least one capital letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "lower", label: "At least one lowercase letter", test: (p: string) => /[a-z]/.test(p) },
] as const;

export const isPasswordValid = (p: string) =>
  new TextEncoder().encode(p).length <= PASSWORD_MAX_BYTES &&
  PASSWORD_RULES.every((rule) => rule.test(p));