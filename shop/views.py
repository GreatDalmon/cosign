import hashlib, hmac, io, json, logging, time
from PIL import Image, ImageOps
from django.conf import settings
from django.contrib import messages
from django.contrib.auth import login
from django.contrib.auth.decorators import login_required
from django.core.exceptions import PermissionDenied, ValidationError
from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST
from .forms import ProductForm, ProfileForm, ReportForm, SignUp
from .models import LANES, Order, Photo, Product, Profile
from .payments import confirm, paystack

def form_page(request, form, title):
    return render(request, "form.html", {"form": form, "title": title})

def home(request):
    q, lane, size, sort, stock, top = (request.GET.get(k, "") for k in ("q", "lane", "size", "sort", "stock", "max"))
    items = Product.objects.order_by({"low": "price", "high": "-price"}.get(sort, "-id"))
    if q: items = items.filter(Q(title__icontains=q) | Q(brand__icontains=q))
    if lane: items = items.filter(lane=lane)
    if size: items = items.filter(size__iexact=size)
    if stock: items = items.filter(stock__gt=0)
    if top.isdecimal() and len(top) < 10: items = items.filter(price__lte=int(top))
    return render(request, "home.html", {"items": items[:60], "lanes": LANES, "q": q, "lane": lane,
                  "size": size, "sort": sort, "stock": stock, "max": top})

def product(request, pk):
    return render(request, "product.html", {"p": get_object_or_404(Product, pk=pk)})

def signup(request):
    if request.user.is_authenticated:
        return redirect("home")
    form = SignUp(request.POST or None)
    if form.is_valid():
        user = form.save()
        if request.GET.get("sell") == "1":  # seller request: a superuser approves it
            Profile.objects.create(user=user, name="", phone="", address="")
            messages.success(request, "Seller request received. You can list pieces once approved.")
        login(request, user)
        return redirect("profile")
    return form_page(request, form, "Create account")

@login_required
def profile(request):
    obj = Profile.objects.filter(user=request.user).first() or Profile(user=request.user)
    form = ProfileForm(request.POST or None, instance=obj)
    if form.is_valid():
        form.save(); messages.success(request, "Profile saved.")
        return redirect("home")
    return form_page(request, form, "Your details")

@login_required
@require_POST
def buy(request, pk):
    p = get_object_or_404(Product, pk=pk, stock__gt=0)
    me = Profile.objects.filter(user=request.user).first()
    if not (me and me.name and me.phone and me.address): return redirect("profile")
    email = next((e for e in (request.user.email, request.user.username) if "@" in e), None)
    if not email:
        messages.error(request, "This account has no email address. Sign up with an email to buy.")
        return redirect("product", pk)
    o = Order.objects.create(buyer=request.user, product=p, total=p.price + p.delivery_fee, address=f"{me.name}, {me.phone}, {me.address}")
    try:
        data = paystack("transaction/initialize", {"email": email, "amount": o.total * 100,
            "reference": str(o.reference), "callback_url": request.build_absolute_uri("/paid/")})
    except OSError as e:
        code = getattr(e, "code", None)
        detail = e.read()[:300] if hasattr(e, "read") else e
        logging.getLogger(__name__).error("Paystack initialize failed: %s %s", code, detail)
        messages.error(request, f"Payment could not start (Paystack error {code or 'connection'}).")
        return redirect("product", pk)
    return redirect(data["authorization_url"])

@login_required
def paid(request):
    try:
        o = Order.objects.get(reference=request.GET.get("reference"), buyer=request.user)
        confirm(o.reference)
    except (Order.DoesNotExist, ValidationError, OSError):
        messages.error(request, "We could not confirm that payment yet.")
    return redirect("orders")

@csrf_exempt
@require_POST
def webhook(request):
    key = settings.PAYSTACK_SECRET_KEY
    sig = hmac.new(key.encode(), request.body, hashlib.sha512).hexdigest()
    if not key or not hmac.compare_digest(sig.encode(), request.headers.get("x-paystack-signature", "").encode()):
        return HttpResponse(status=401)
    event = json.loads(request.body)
    if event.get("event") == "charge.success":
        try: confirm(event["data"]["reference"])
        except (Order.DoesNotExist, ValidationError): pass
    return HttpResponse()

@login_required
def orders(request):
    return render(request, "orders.html", {"orders": Order.objects.filter(buyer=request.user).order_by("-id"),
        "sales": Order.objects.filter(product__designer=request.user).exclude(status="pending").order_by("-id")})

NEXT = {"paid": "packed", "packed": "sent", "sent": "delivered"}

@login_required
@require_POST
def advance(request, pk):
    o = get_object_or_404(Order, pk=pk)
    who = o.buyer_id if o.status == "sent" else o.product.designer_id
    if who != request.user.id or o.status not in NEXT: raise PermissionDenied
    Order.objects.filter(pk=pk, status=o.status).update(status=NEXT[o.status])
    return redirect("orders")

@login_required
def report(request, pk):
    o = get_object_or_404(Order, pk=pk, buyer=request.user)
    form = ReportForm(request.POST or None)
    if form.is_valid():
        form.instance.order = o; form.save(); messages.success(request, "Report sent.")
        return redirect("orders")
    return form_page(request, form, "Report a problem")

@login_required
def add_product(request, pk=None):
    if not Profile.objects.filter(user=request.user, is_designer=True).exists(): raise PermissionDenied
    item = get_object_or_404(Product, pk=pk, designer=request.user) if pk else Product(designer=request.user)
    form = ProductForm(request.POST or None, request.FILES or None, instance=item)
    if form.is_valid():
        item = form.save()
        if upload := form.cleaned_data["photo"]:
            upload.seek(0)
            img = ImageOps.exif_transpose(Image.open(upload)).convert("RGB")
            img.thumbnail((1200, 1200))
            out = io.BytesIO()
            img.save(out, "JPEG", quality=82)  # re-encoding also drops location metadata
            Photo.objects.update_or_create(product=item, defaults={"data": out.getvalue()})
            item.photo_url = f"/photo/{item.pk}/?v={int(time.time())}"
            item.save(update_fields=["photo_url"])
        return redirect("product", item.pk)
    return form_page(request, form, "Edit product" if pk else "Add a product")

def photo(request, pk):
    data = get_object_or_404(Photo, product_id=pk).data
    response = HttpResponse(bytes(data), content_type="image/jpeg")
    response["Cache-Control"] = "public, max-age=31536000, immutable"
    return response
