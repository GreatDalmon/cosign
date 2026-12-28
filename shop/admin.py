from django.contrib import admin
from .models import Order, Product, Profile, Report
@admin.register(Profile)
class P(admin.ModelAdmin): list_display = ("name", "phone", "is_designer"); list_editable = ("is_designer",)
@admin.register(Order)
class O(admin.ModelAdmin): list_display = ("reference", "product", "buyer", "total", "status"); list_filter = ("status",)
admin.site.register([Product, Report])
