import json, urllib.request
from django.conf import settings
from django.db import transaction
from django.db.models import F
from .models import Order, Product

def paystack(path, data=None):
    req = urllib.request.Request("https://api.paystack.co/" + path,
        data=json.dumps(data).encode() if data else None,
        headers={"Authorization": f"Bearer {settings.PAYSTACK_SECRET_KEY}",
                 "Content-Type": "application/json", "User-Agent": "Cosign/1.0"})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.load(r)["data"]

def confirm(reference):
    """Ask Paystack directly; never trust the browser. Safe to call twice."""
    data = paystack(f"transaction/verify/{reference}")
    with transaction.atomic():
        order = Order.objects.select_for_update().get(reference=reference)
        if (order.status == "pending" and data["status"] == "success"
                and data["currency"] == "NGN" and data["amount"] == order.total * 100):
            order.status = "paid"
            order.save(update_fields=["status"])
            Product.objects.filter(pk=order.product_id, stock__gt=0).update(stock=F("stock") - 1)
