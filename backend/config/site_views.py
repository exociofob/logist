"""Раздача текущего статичного сайта, пока страницы не переведены на шаблоны (этап 2).

Отдаются только файлы из корня проекта с безопасными расширениями;
папки backend/, docs/ и скрытые файлы закрыты.
"""
import mimetypes

from django.conf import settings
from django.http import FileResponse, Http404

ALLOWED_SUFFIXES = {
    '.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp',
    '.gif', '.ico', '.woff', '.woff2', '.txt', '.xml', '.pdf',
}
BLOCKED_TOP_DIRS = {'backend', 'docs'}


def serve_site(request, path):
    path = path or 'index.html'
    if path.endswith('/'):
        path += 'index.html'

    root = settings.SITE_DIR.resolve()
    target = (root / path).resolve()
    try:
        relative = target.relative_to(root)
    except ValueError:
        raise Http404
    parts = relative.parts
    if (
        not parts
        or parts[0] in BLOCKED_TOP_DIRS
        or any(part.startswith('.') for part in parts)
        or target.suffix.lower() not in ALLOWED_SUFFIXES
        or not target.is_file()
    ):
        raise Http404

    content_type, _ = mimetypes.guess_type(target.name)
    if target.suffix.lower() == '.js':
        content_type = 'text/javascript'
    response = FileResponse(open(target, 'rb'), content_type=content_type or 'application/octet-stream')
    if content_type and (content_type.startswith('text/') or content_type.endswith('+xml')):
        response['Content-Type'] = f'{content_type}; charset=utf-8'
    response['Cache-Control'] = 'no-cache'
    return response
