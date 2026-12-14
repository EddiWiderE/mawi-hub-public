// Dateien, die nicht auf die Website sollen (sync.config.json → "ausblenden").
// Muster sind Pfade relativ zu public/files, "*" steht für beliebige Zeichen außer "/".
export function ausblender(muster = []) {
  const res = muster.map((m) => new RegExp('^' + m.split('*').map((t) => t.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[^/]*') + '$'));
  return (rel) => res.some((r) => r.test(rel.split('\\').join('/')));
}
