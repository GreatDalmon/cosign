from django.shortcuts import redirect, render
from django.urls import path
from django.views.generic import TemplateView as T
from . import views as v
from .dashboard import dashboard
urlpatterns = [
    path("", lambda r: redirect("home") if r.user.is_authenticated else render(r, "enter.html")),
    path("shop/", v.home, name="home"), path("p/<int:pk>/", v.product, name="product"),
    path("studio/dashboard/", dashboard, name="dashboard"),
    path("signup/", v.signup, name="signup"), path("profile/", v.profile, name="profile"),
    path("buy/<int:pk>/", v.buy, name="buy"), path("paid/", v.paid), path("paystack/webhook/", v.webhook),
    path("orders/", v.orders, name="orders"), path("orders/<int:pk>/next/", v.advance, name="advance"),
    path("orders/<int:pk>/report/", v.report, name="report"), path("studio/add/", v.add_product, name="add"),
    path("studio/edit/<int:pk>/", v.add_product, name="edit"), path("photo/<int:pk>/", v.photo),
    path("artists/", T.as_view(template_name="artists.html"), name="artists"),
    path("community/", T.as_view(template_name="community.html"), name="community"),
    path("about/", T.as_view(template_name="about.html"), name="about"),
    path("terms/", T.as_view(template_name="terms.html"), name="terms"),
    path("offline/", T.as_view(template_name="offline.html")),
    path("sw.js", T.as_view(template_name="sw.js", content_type="application/javascript")),
]
