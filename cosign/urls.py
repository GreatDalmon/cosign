from django.contrib import admin
from django.urls import include, path
from shop.dashboard import LimitedLogin
urlpatterns = [path("admin/", admin.site.urls), path("accounts/login/", LimitedLogin.as_view(), name="login"), path("accounts/", include("django.contrib.auth.urls")), path("", include("shop.urls"))]
