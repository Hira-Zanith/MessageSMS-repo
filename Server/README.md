# MessageSMS Backend

Laravel REST API backend for **MessageSMS** — an SMS campaign management system.

## 🚀 Project Status

**Backend Status: Ready for Frontend Integration**

Frontend integration flow:

```text
Login
  ↓
Contacts
  ↓
Campaigns
  ↓
Send SMS
  ↓
Messages
  ↓
Reports Dashboard
```

---

## 🛠️ Tech Stack

* PHP 8.2+
* Laravel 12
* Laravel Sanctum
* MySQL
* Mocean SMS API
* Laravel Queue
* REST API

---

## 📁 Project Structure

```text
server/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   └── Requests/
│   ├── Jobs/
│   ├── Models/
│   └── Services/
│
├── database/
│   ├── migrations/
│   └── seeders/
│
├── routes/
│   └── api.php
│
├── .env
├── composer.json
└── artisan
```

---

## ⚙️ Installation

Clone the repository:

```bash
git clone <YOUR_REPOSITORY_URL>
cd MessageSMS-repo/server
```

Install PHP dependencies:

```bash
composer install
```

Copy environment file:

```bash
copy .env.example .env
```

Generate application key:

```bash
php artisan key:generate
```

Configure your database in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=MessageSMS-db
DB_USERNAME=root
DB_PASSWORD=
```

Run migrations:

```bash
php artisan migrate
```

Clear cache:

```bash
php artisan optimize:clear
```

Start Laravel server:

```bash
php artisan serve
```

API will normally run at:

```text
http://127.0.0.1:8000
```

---

# 🔐 Authentication

MessageSMS uses **Laravel Sanctum Bearer Token authentication**.

### Login

```http
POST /api/login
```

Example request:

```json
{
    "email": "user@example.com",
    "password": "password"
}
```

Example response:

```json
{
    "success": true,
    "message": "Login successful.",
    "data": {
        "user": {},
        "token": "YOUR_ACCESS_TOKEN"
    }
}
```

For protected endpoints, send:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

---

# 👤 Contacts API

### Get Contacts

```http
GET /api/contacts
```

### Create Contact

```http
POST /api/contacts
```

Example:

```json
{
    "name": "John Doe",
    "phone": "85512345678"
}
```

### Show Contact

```http
GET /api/contacts/{id}
```

### Update Contact

```http
PUT /api/contacts/{id}
```

### Delete Contact

```http
DELETE /api/contacts/{id}
```

### Import Contacts

```http
POST /api/contacts/import
```

---

# 📢 Campaign API

### Get Campaigns

```http
GET /api/campaigns
```

### Create Campaign

```http
POST /api/campaigns
```

Example:

```json
{
    "name": "Promotion Campaign",
    "message": "Hello! This is our promotion."
}
```

### Show Campaign

```http
GET /api/campaigns/{id}
```

### Send Campaign

```http
POST /api/campaigns/{id}/send
```

The campaign sends SMS messages through the configured SMS provider.

---

# 💬 Messages API

### Get Messages

```http
GET /api/messages
```

### Show Message

```http
GET /api/messages/{id}
```

### Retry Message

```http
POST /api/messages/{id}/retry
```

### Cancel Message

```http
POST /api/messages/{id}/cancel
```

---

# 📊 Reports API

### Dashboard

```http
GET /api/reports/dashboard
```

The dashboard provides SMS statistics such as:

```text
Contacts
Campaigns
Messages
Sent
Pending
Delivered
Failed
Delivery Rate
```

### Campaign Report

```http
GET /api/reports/campaigns/{id}
```

Example response structure:

```json
{
    "success": true,
    "data": {
        "campaign": {},
        "messages": {
            "total": 0,
            "sent": 0,
            "failed": 0,
            "pending": 0
        },
        "delivery": {
            "sent": 0,
            "delivered": 0,
            "failed": 0,
            "expired": 0,
            "pending": 0,
            "cancelled": 0
        },
        "delivery_rate": 0
    }
}
```

---

# 📱 SMS Provider

MessageSMS integrates with **Mocean SMS API**.

Environment configuration:

```env
MOCEAN_API_KEY=
MOCEAN_API_SECRET=
MOCEAN_FROM=MOCEAN
```

SMS sending is handled through Laravel Queue.

Run queue worker:

```bash
php artisan queue:work
```

---

# 🔄 SMS Delivery Report

Mocean delivery reports are handled by the webhook endpoint:

```http
PUT /api/webhooks/mocean/delivery
```

The webhook updates SMS delivery status such as:

```text
delivered
failed
expired
pending
```

---

# 🧪 Testing

Run Laravel tests:

```bash
php artisan test
```

Test API endpoints using **Postman**.

Recommended testing order:

```text
1. Login
2. Copy Bearer Token
3. Get Contacts
4. Create Contact
5. Create Campaign
6. Send Campaign
7. Check Messages
8. Check Delivery Status
9. Check Reports
```

---

# 🌐 Frontend Integration

Frontend developers should configure the API base URL:

```text
http://127.0.0.1:8000/api
```

For production, replace it with the production API URL.

Example frontend request:

```javascript
fetch(`${API_URL}/contacts`, {
    headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
    }
});
```

---

# 🔒 Environment

Do **not** commit `.env` to Git.

The following files should remain private:

```text
.env
API keys
API secrets
Database passwords
Access tokens
```

`.env.example` should be committed instead.

---

# 📌 Git Workflow

Create a feature branch:

```bash
git checkout -b feature/frontend-integration
```

Pull latest backend changes:

```bash
git pull origin backend
```

Check status:

```bash
git status
```

---

# 👨‍💻 Backend

**MessageSMS Backend**

Backend is ready for frontend integration.

```text
Backend
   ↓
REST API
   ↓
Frontend
   ↓
Login → Contacts → Campaign → Send SMS → Messages → Reports
```
