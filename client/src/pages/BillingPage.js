import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import { Typography, Card, CardContent, Button } from "@mui/material";

export default function BillingPage() {
  const [billing, setBilling] = useState(null);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    fetchBilling();
    fetchPayments();
  }, []);

  const fetchBilling = async () => {
    const res = await API.get("/tenant-info/billing");
    setBilling(res.data);
  };

  const fetchPayments = async () => {
    const res = await API.get("/tenant-info/payments");
    setPayments(res.data);
  };

  if (!billing) return <Layout><Typography>Loading...</Typography></Layout>;

  const handleUpgrade = () => {
    window.location.href = "/plans"; // navigate to plans page
  };

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Billing & Subscription
      </Typography>

      <Card>
        <CardContent>
          <Typography>Company: {billing.companyName}</Typography>
          <Typography>Current Plan: {billing.plan}</Typography>
          <Typography>Status: {billing.subscriptionStatus}</Typography>

          {billing.isTrialActive && (
            <Typography color="error">
              Trial Ends: {new Date(billing.trialEndsAt).toLocaleDateString()}
            </Typography>
          )}

          <Button variant="contained" sx={{ mt: 2 }} onClick={handleUpgrade}>
            Upgrade Plan
          </Button>
        </CardContent>
      </Card>

      {payments.length > 0 && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6">Payment History</Typography>
            {payments.map(pay => (
              <div key={pay._id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
                <Typography>
                  {new Date(pay.createdAt).toLocaleDateString()} - ₹{pay.amount / 100}
                </Typography>
                {pay.invoiceUrl && (
                  <Button size="small" href={pay.invoiceUrl} target="_blank">
                    Download Invoice
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </Layout>
  );
}