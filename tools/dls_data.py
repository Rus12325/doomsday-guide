# -*- coding: utf-8 -*-
"""Общие функции чтения данных справочника (JS-литералы → JSON)."""
import json
import re


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def js_literal_to_json(src):
    """Переводит JS-литерал (ключи без кавычек, строки в одинарных кавычках) в JSON."""
    out, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c in "'\"":
            q, j, buf = c, i + 1, []
            while j < n and src[j] != q:
                if src[j] == '\\' and j + 1 < n:
                    nxt = src[j + 1]
                    buf.append({'n': '\n', 't': '\t'}.get(nxt, nxt))
                    j += 2
                    continue
                buf.append(src[j])
                j += 1
            out.append(json.dumps(''.join(buf), ensure_ascii=False))
            i = j + 1
            continue
        m = re.match(r'([A-Za-z_]\w*)\s*:', src[i:])
        if m and (not out or out[-1].rstrip()[-1:] in '{,'):
            out.append('"%s":' % m.group(1))
            i += m.end()
            continue
        out.append(c)
        i += 1
    text = ''.join(out)
    text = re.sub(r',\s*([\]}])', r'\1', text)  # висячие запятые
    return json.loads(text)


def extract_array(src, name):
    m = re.search(r'const\s+%s\s*=\s*\[' % name, src)
    if not m:
        return None
    i, depth, j = m.end() - 1, 0, m.end() - 1
    in_str = None
    while j < len(src):
        ch = src[j]
        if in_str:
            if ch == '\\':
                j += 2
                continue
            if ch == in_str:
                in_str = None
        elif ch in "'\"":
            in_str = ch
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                return js_literal_to_json(src[i:j + 1])
        j += 1
    return None
