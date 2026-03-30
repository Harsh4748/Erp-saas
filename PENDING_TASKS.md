# Pending Tasks for ERP SaaS

These items reflect the remaining work to make the platform production ready.

## 🚨 Critical (SaaS readiness)
- [x] Webhook system for payment failures (tenant suspend/downgrade)  
  *dev test endpoint created `/api/webhook/test`*
- [x] Billing page UI (current plan, trial days, history, invoices)  
  *invoice download links hooked to `/api/tenant-info/payments/:id/invoice`*
- [ ] Subscription support (monthly recurring payments)  
  *stub endpoints created; need Razorpay plan IDs and webhook handling*
- [x] Email notifications (trial expiry, payment success/fail, invoices)  
  *basic SMTP support implemented via utils/email* 
- [x] Super admin panel basics (tenant list, status counts)
- [ ] Super admin subscriptions/advanced metrics (revenue chart, active user tracking)  
  *basic chart and user count added; further analytics possible*
- [x] Landing/marketing site with pricing and signup (basic landing page at "/")

## 🙂 Important enhancements
- [x] Activity logs page (user activity timeline exists; UX can be enhanced)
- [x] Live notifications system (bell icon already shows existing activity; socket.io live updates implemented)
- [x] Improved file upload UX (drag\u2013drop, preview)
- [x] Custom error pages (404, 403, 500)

## 📌 Already completed
Refer to README or project documentation for list of implemented features, which include:
- Authentication (login/register, JWT, tenant creation)
- Multi‑tenant data separation
- Role‑based access (admin/employee/viewer)
- Dynamic modules and workflows
- Dashboard UI components
- User management with pagination/search
- Analytics with charts and filters
- Billing system (one-time payments via Razorpay)
- Free trial & plan limits


---

Tackle the items sequentially based on priority and infrastructure dependencies.