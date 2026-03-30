# Multi-Tenant ERP Builder

A dynamic multi-tenant ERP generator allowing organizations to build custom ERP modules, forms, workflows and more.

## Features
- Dynamic form builder
- Custom workflow engine
- Role-based permissions
- Multi-tenant architecture
- Plugin/module marketplace
- Visual process designer
- Audit logs
- Report builder
- Plans & billing pages (view plans, purchase, history)
- Email notifications (trial reminders, payment updates)
- Public landing/marketing page with pricing and signup

> See `client/README.md` for frontend details.

## Getting Started

### Server
```bash
cd server
npm install
npm run dev   # start with nodemon for development
# or
npm start     # production mode
```

Server listens on `http://localhost:5000` by default and exposes APIs under `/api/*`.

### Client
```bash
cd client
npm install
npm start
```

Client runs on `http://localhost:3000` and communicates with the server.

---

## Project Status

> 📧 Email configuration is now supported. Set SMTP vars in `server/.env` (see comments).

Stage | Status
---|---
Core ERP | ✅ Complete
SaaS Architecture | ✅ Complete
Payment System | ⚠️ 70%
Billing System | ❌ Missing
Super Admin | ❌ Missing
Marketing Site | ❌ Missing

### Pending (High Priority)
1. **Billing Page** – display current plan, trial days left, payment history (with downloadable invoices), and upgrade button
2. **Webhook system** – handle Razorpay failures (tenant suspend/downgrade); testing incomplete (dev endpoint at GET /api/webhook/test)
3. **Super Admin Dashboard** – view tenants and status counts (basic panel implemented; revenue/active user charts pending)
4. **Email System** – trial reminders, payment notifications (success/failure), invoices (generated)
5. **Landing / Marketing Site** – external marketing pages with pricing and signup (basic landing page added at `/`)
6. **Subscription system** – migrate from one-time payments to recurring monthly subscriptions (basic stub endpoints added; requires plan IDs and further webhook handling)
7. **Activity Logs UI** – pages for user activity, workflow changes, audit logs
8. **Notifications** – live notifications via bell icon
9. **File Upload UI** – drag‑drop & preview
10. **Error Pages** – 404 and 403 pages implemented; 500 page pending

Feel free to expand this README as the project grows.

### Subscription Configuration
Set the following environment variables in `server/.env` for subscription support:
```
RAZORPAY_PLAN_PRO_ID=plan_XXXX
RAZORPAY_PLAN_ENT_ID=plan_YYYY
```
You can obtain these from your Razorpay dashboard when creating monthly plan objects.