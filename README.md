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

## Getting started

### 1. Requirements

Install:
- Python 3.10 or later (use a version supported by the installed Django release)
- pip
- Git

### 2. Clone the repository

```bash
git clone https://github.com/GreatDalmon/cosign.git
cd cosign
```

### 3. Create and activate a virtual environment

**Windows PowerShell**

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 4. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 5. Configure environment variables

For local development, set the following values as needed:

| Variable | Purpose |
|---|---|
| `DEBUG` | Set to `1` to enable Django development mode. |
| `SECRET_KEY` | Django secret key. Set a private, randomly generated value. |
| `DATABASE_URL` | Optional database connection URL. If omitted, the project uses a local SQLite database. |
| `ALLOWED_HOSTS` | Comma-separated list of allowed hostnames. |
| `PAYSTACK_SECRET_KEY` | Paystack secret key used for payment initialisation and server-side verification. |
| `EMAIL_HOST` | SMTP server used for outgoing email when configured. |
| `EMAIL_HOST_USER` | SMTP username. |
| `EMAIL_HOST_PASSWORD` | SMTP password or provider-issued app password. |

**Windows PowerShell example**

```powershell
$env:DEBUG = "1"
$env:SECRET_KEY = "replace-with-a-local-secret"
$env:PAYSTACK_SECRET_KEY = "sk_test_your_paystack_test_key"
```

**macOS / Linux example**

```bash
export DEBUG=1
export SECRET_KEY="replace-with-a-local-secret"
export PAYSTACK_SECRET_KEY="sk_test_your_paystack_test_key"
```

Use Paystack test credentials during development. Never commit real secret keys, passwords, or production environment values to GitHub.

When `DEBUG=1`, Django uses the console email backend. The SMTP settings are intended for a configured non-debug environment.

### 6. Set up the database

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 7. Run the development server

```bash
python manage.py runserver
```

Open:

- Storefront: http://127.0.0.1:8000/
- Django administration: http://127.0.0.1:8000/admin/

## Designer onboarding

1. A user creates an account through the storefront.
2. The user completes their profile, including name, phone number, and delivery address.
3. An administrator opens **Django Admin → Profiles** and enables the user's **Is designer** setting.
4. The approved designer can access the product-creation page at `/studio/add/`.

Designer approval is managed by an administrator; creating an account alone does not grant permission to list products.

## Payments and order flow

Cosign uses Paystack to initialise transactions and verify payment status on the server. Payment amounts are sent in kobo, while product and delivery prices are stored in naira.

The application verifies the transaction reference, successful payment status, currency, and amount before marking an order as paid and reducing product stock.

The intended order progression is:

```text
Pending → Paid → Packed → Sent → Delivered
```

- Designers progress paid orders through packed and sent.
- The buyer confirms delivery after the order has been sent.
- Buyers can submit a report for an order from their orders page.

### Paystack webhook

For a deployed environment, configure the Paystack webhook URL as:

```text
https://YOUR-DOMAIN/paystack/webhook/
```

Replace `YOUR-DOMAIN` with the actual deployed hostname. Keep the Paystack secret key private and configure the webhook over HTTPS.

## Project structure

```text
cosign/
├── cosign/                 # Django project settings and URL configuration
├── shop/                   # Marketplace app: models, views, forms, payments and admin
│   └── migrations/         # Database migrations
├── static/                 # CSS, JavaScript, product images and PWA assets
│   └── products/           # Product photography
├── templates/              # Storefront and account-related templates
├── manage.py
├── requirements.txt
└── README.md
```

## Deployment notes

The project can be prepared for deployment on a Django-compatible hosting platform. The repository's original deployment notes reference Vercel; the exact deployment setup should be checked against the current hosting platform and its Django runtime requirements.

Before deploying:

1. Set `DEBUG=0`.
2. Set a strong, unique `SECRET_KEY`.
3. Configure a production PostgreSQL database using `DATABASE_URL`.
4. Set `ALLOWED_HOSTS` to the deployed hostname(s).
5. Configure the production Paystack secret key and webhook URL.
6. Configure SMTP credentials if outgoing email is required.
7. Run database migrations against the production database.
8. Confirm static-file collection and serving for the chosen host.
9. Test registration, designer permissions, product listing, payment verification, order updates, and the webhook using test credentials before going live.

Do not use the development server as a production server.

## Current scope

Cosign's current implementation provides the core marketplace, designer approval, product listing, order handling, and Paystack payment flow. Features such as a full shopping cart, multi-item checkout, advanced inventory management, designer analytics, and automated shipping integrations are not described as implemented here.

## Contributing

Contributions and suggestions that improve the marketplace experience, accessibility, security, performance, and support for independent designers are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Submit a pull request with a clear description of the changes.

## License

No license has been specified yet. Contact the repository owner before reusing or redistributing this project's code or assets.
