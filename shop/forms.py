from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from .models import Product, Profile, Report

class SignUp(UserCreationForm):
    email = forms.EmailField()
    class Meta: model, fields = User, ("email",)
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["password1"].help_text = "At least 8 characters. Avoid common or number-only passwords."
        self.fields["password2"].help_text = ""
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
    photo = forms.ImageField(required=False, label="Upload a photo", widget=forms.FileInput(attrs={"accept": "image/*"}))
    field_order = ["photo", "photo_url"]
    class Meta: model, exclude = Product, ("designer",)
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["photo_url"].label = "No photo file? Paste a link instead"
    def clean_photo(self):
        photo = self.cleaned_data.get("photo")
        if photo and photo.size > 4_000_000:
            raise forms.ValidationError("Choose a photo under 4 MB.")
        return photo
class ReportForm(forms.ModelForm):
    class Meta: model, fields = Report, ("message",)
