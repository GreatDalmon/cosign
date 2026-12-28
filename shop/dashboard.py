from django.contrib.auth.decorators import user_passes_test
from django.contrib.auth.views import LoginView
from django.core.cache import cache
from django.db.models import ProtectedError
from django.contrib import messages
from django.shortcuts import get_object_or_404, redirect, render
from .models import Order, Product, Profile, Report

class LimitedLogin(LoginView):
    """Locks an email + IP pair for 15 minutes after 5 failures (per server instance)."""
    def _key(self):
        ip = self.request.META.get("HTTP_X_FORWARDED_FOR", self.request.META.get("REMOTE_ADDR", "")).split(",")[0]
        return f"login:{ip}:{self.request.POST.get('username', '').lower()}"[:200].replace(" ", "")

    def post(self, request, *args, **kwargs):
        if cache.get(self._key(), 0) >= 5:
            messages.error(request, "Too many attempts. Try again in 15 minutes.")
            return redirect("login")
        return super().post(request, *args, **kwargs)

    def form_invalid(self, form):
        cache.set(self._key(), cache.get(self._key(), 0) + 1, 900)
        return super().form_invalid(form)

    def form_valid(self, form):
        cache.delete(self._key())
        return super().form_valid(form)

@user_passes_test(lambda u: u.is_active and u.is_superuser)
def dashboard(request):
    if request.method == "POST":
        action, pk = request.POST.get("action"), request.POST.get("pk")
        if action == "designer":
            p = get_object_or_404(Profile, pk=pk)
            p.is_designer = not p.is_designer
            p.save(update_fields=["is_designer"])
        elif action == "resolve":
            Report.objects.filter(pk=pk).update(resolved=True)
        elif action == "status" and request.POST.get("status") in dict(Order.STATUS):
            Order.objects.filter(pk=pk).update(status=request.POST["status"])
        elif action == "delete":
            try:
                get_object_or_404(Product, pk=pk).delete()
            except ProtectedError:
                messages.error(request, "This product has orders, so it cannot be deleted.")
        return redirect("dashboard")
    return render(request, "dashboard.html", {
        "profiles": Profile.objects.select_related("user").order_by("is_designer", "-id"),
        "orders": Order.objects.select_related("product", "buyer").order_by("-id")[:50],
        "reports": Report.objects.filter(resolved=False).select_related("order__product"),
        "products": Product.objects.order_by("-id"), "statuses": Order.STATUS})
