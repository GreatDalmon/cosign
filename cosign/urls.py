from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView
from shop.dashboard import LimitedLogin
urlpatterns = [path("admin/login/", RedirectView.as_view(pattern_name="login", query_string=True)), path("admin/", admin.site.urls), path("accounts/login/", LimitedLogin.as_view(), name="login"), path("accounts/", include("django.contrib.auth.urls")), path("", include("shop.urls"))]
