// Minimaler Client für die Moodle-Webservice-API (dieselbe Schnittstelle wie die Moodle-App).

// Moodle erwartet verschachtelte Parameter als courseids[0]=1&options[0][name]=x
export function flatten(params, prefix = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(params)) {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v !== null && typeof v === 'object') flatten(v, key, out);
    else if (v !== undefined) out.append(key, String(v));
  }
  return out;
}

// Akzeptiert den Token in jeder Form, wie man ihn beim Kopieren erwischt:
// "abc…" (32 Zeichen), "moodlemobile://token=BASE64", nur "BASE64" oder entschlüsselt "sig:::token:::privat".
export function normalizeToken(raw = '') {
  let t = raw.trim().replace(/^moodlemobile:\/\/token=/, '').replace(/^token=/, '');
  if (!t.includes(':::') && !/^[a-f0-9]{32}$/i.test(t)) {
    try {
      const decoded = Buffer.from(t, 'base64').toString('utf8');
      if (decoded.includes(':::')) t = decoded;
    } catch {}
  }
  if (t.includes(':::')) t = t.split(':::')[1];
  return t.trim();
}

export function createMoodle({ url, token: rawToken, fetch = globalThis.fetch }) {
  const token = normalizeToken(rawToken);
  const base = url.replace(/\/$/, '');

  async function call(wsfunction, params = {}) {
    const body = flatten(params);
    body.set('wstoken', token);
    body.set('wsfunction', wsfunction);
    body.set('moodlewsrestformat', 'json');
    const res = await fetch(`${base}/webservice/rest/server.php`, { method: 'POST', body });
    if (!res.ok) throw new Error(`${wsfunction}: HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.exception) throw new Error(`${wsfunction}: ${data.errorcode} – ${data.message}`);
    return data;
  }

  // Datei-URLs von Moodle brauchen den Token als Parameter
  function fileUrl(raw) {
    const u = new URL(raw.replace('/pluginfile.php', '/webservice/pluginfile.php').replace('/webservice/webservice/', '/webservice/'));
    u.searchParams.set('token', token);
    return u.toString();
  }

  async function download(raw) {
    const res = await fetch(fileUrl(raw));
    if (!res.ok) throw new Error(`Download fehlgeschlagen: HTTP ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }

  return {
    call,
    download,
    siteInfo: () => call('core_webservice_get_site_info'),
    courses: (userid) => call('core_enrol_get_users_courses', { userid }),
    contents: (courseid) => call('core_course_get_contents', { courseid }),
    assignments: (courseids) => call('mod_assign_get_assignments', { courseids }),
    forums: (courseids) => call('mod_forum_get_forums_by_courses', { courseids }),
    discussions: (forumid) => call('mod_forum_get_forum_discussions', { forumid, page: 0, perpage: 10 }),
  };
}

export function htmlToText(html = '') {
  return html
    .replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n+/g, '\n\n')
    .trim();
}

export function safeName(name = '') {
  return name.replace(/[/\\:*?"<>|\u0000-\u001f]/g, '_').replace(/^\.+/, '').trim().slice(0, 120) || 'datei';
}
