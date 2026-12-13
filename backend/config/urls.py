from django.conf import settings
from django.contrib import admin
from django.urls import path, re_path

from leads import api

from . import site_views

admin.site.site_header = 'VECTRA LOGISTICS'
admin.site.site_title = 'VECTRA LOGISTICS'
admin.site.index_title = 'Керування'

urlpatterns = [
    path('admin/', admin.site.urls),
    re_path(r'^api/leads/?$', api.create_lead, name='api-leads'),
]

if settings.SERVE_SITE:
    urlpatterns += [re_path(r'^(?P<path>.*)$', site_views.serve_site)]
