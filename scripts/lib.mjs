// Pure helpers shared by the build and the tests (no side effects).
export const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Only https links and mailto are allowed in content (FR-08 / NFR-05).
export const safeUrl = (u) => {
  if (/^https:\/\/[^\s"'<>]+$/.test(u) || /^mailto:[^\s"'<>]+$/.test(u)) return u;
  throw new Error(`Unsafe or non-HTTPS URL in content: ${u}`);
};
