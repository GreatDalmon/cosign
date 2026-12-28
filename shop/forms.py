from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from .models import Product, Profile, Report

class SignUp(UserCreationForm):
    email = forms.EmailField()
    class Meta: model, fields = User, ("email",)
    def clean_email(self):
        email = self.cleaned_data["email"].lower()
        if User.objects.filter(username=email).exists():
            raise forms.ValidationError("This email already has an account.")
        return email
    def save(self, commit=True):
        self.instance.username = self.cleaned_data["email"]
        return super().save(commit)

class ProfileForm(forms.ModelForm):
    class Meta: model, fields = Profile, ("name", "phone", "address")
class ProductForm(forms.ModelForm):
    class Meta: model, exclude = Product, ("designer",)
class ReportForm(forms.ModelForm):
    class Meta: model, fields = Report, ("message",)
