"""Точка входа Django на Vercel. Сюда vercel.json направляет /api/leads, /admin и /static."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'backend'))

from config.wsgi import application  # noqa: E402

app = application
