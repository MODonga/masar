// A greeting uses the first word of the name a learner registered with. "محمد السيد ابو الحمد السيد"
// is a legal full name, but greeting someone with all of it reads like a form letter. The full name
// stays in the database and is untouched; only the display shortens.
export function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0]
  return first || name
}
