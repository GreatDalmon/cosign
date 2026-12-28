# COSIGN

**Made here. Worn loud.**

Cosign is a Django-powered fashion marketplace built to connect shoppers with independent designers and fashion brands. Customers can discover products, create an account, manage delivery details, purchase items through Paystack, and track their orders. Approved designers can list products and manage the fulfilment progress of their sales.

The project is designed around independent fashion, Nigerian creativity, and a simple marketplace experience.

## What Cosign includes

### For shoppers
- Browse the latest products on the home page.
- Search products by title or brand.
- Filter products by fashion lane and size.
- View individual product details.
- Create an account and save delivery details.
- Pay for orders through Paystack in Nigerian naira (NGN).
- View order history and report an order issue.
- Confirm delivery when an order reaches the sent stage.

### For designers
- Designer access is controlled through an approved account profile.
- Add products with brand, title, lane, size, price, delivery fee, stock quantity, and a product photo URL.
- View sales and progress eligible orders through the fulfilment stages.

### For administrators
- Manage users' marketplace profiles and approve designer access.
- Manage products, orders, and customer reports through Django Admin.

## Technology

- **Backend:** Python and Django
- **Database:** SQLite by default; PostgreSQL supported through `dj-database-url`
- **Payments:** Paystack
- **Frontend:** Django templates, CSS, and JavaScript
- **Static assets:** Django static files
- **Progressive web app:** Web app manifest and service worker

