import uuid
from django.conf import settings
from django.core.validators import RegexValidator
from django.db import models
User = settings.AUTH_USER_MODEL
LANES = [("raw", "Raw"), ("heritage", "Heritage"), ("earthy", "Earthy")]

class Profile(models.Model):
    user = models.OneToOneField(User, models.CASCADE)
    name = models.CharField(max_length=80)
    phone = models.CharField(max_length=20)
    address = models.TextField("delivery address")
    is_designer = models.BooleanField(default=False)
    def __str__(self): return self.name

class Product(models.Model):
    designer = models.ForeignKey(User, models.CASCADE)
    title = models.CharField(max_length=100)
    brand = models.CharField(max_length=60)
    lane = models.CharField(max_length=10, choices=LANES)
    size = models.CharField(max_length=20)
    price = models.PositiveIntegerField("price (₦)")
    delivery_fee = models.PositiveIntegerField("delivery fee (₦)")
    stock = models.PositiveIntegerField()
    photo_url = models.CharField("photo link", max_length=300, blank=True,
        validators=[RegexValidator(r"^(https?://|/photo/)", "Use a link that starts with https://")])
    def __str__(self): return self.title

class Photo(models.Model):  # kept apart so product lists never load image bytes
    product = models.OneToOneField(Product, models.CASCADE)
    data = models.BinaryField()

class Order(models.Model):
    STATUS = [(s, s.title()) for s in ("pending", "paid", "packed", "sent", "delivered")]
    reference = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    buyer = models.ForeignKey(User, models.PROTECT)
    product = models.ForeignKey(Product, models.PROTECT)
    total = models.PositiveIntegerField()
    address = models.TextField()
    status = models.CharField(max_length=10, choices=STATUS, default="pending")
    created = models.DateTimeField(auto_now_add=True)

class Report(models.Model):
    order = models.ForeignKey(Order, models.CASCADE)
    message = models.TextField(max_length=1000)
    resolved = models.BooleanField(default=False)
