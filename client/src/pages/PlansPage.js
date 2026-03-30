import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import { Typography, Card, CardContent, Button, Grid } from "@mui/material";

export default function PlansPage() {
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    const res = await API.get("/plans");
    setPlans(res.data);
  };

  const handlePurchase = async (planName) => {
    // try subscription endpoint first
    let key;
    let checkoutOptions = null;

    try {
      const subRes = await API.post("/razorpay/create-subscription", { planName });
      // if subscription created, configure checkout accordingly
      const subscription = subRes.data;
      key = process.env.REACT_APP_RAZORPAY_KEY || "";
      checkoutOptions = {
        key,
        name: "ERP SaaS",
        description: `Subscribe to ${planName}`,
        subscription_id: subscription.id,
        handler: async function (response) {
          // no verify step required for subscription, backend will handle via webhook
          window.location.href = "/billing";
        },
        prefill: { email: localStorage.getItem("email") || "" }
      };
    } catch (err) {
      // fallback to one-time order
      const res = await API.post("/razorpay/create-order", { planName });
      const { order } = res.data;
      key = res.data.key;
      checkoutOptions = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: "ERP SaaS",
        description: `Subscribe to ${planName}`,
        order_id: order.id,
        handler: async function (response) {
          // verify payment
          await API.post("/razorpay/verify-payment", {
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            planName
          });
          window.location.href = "/billing";
        },
        prefill: {
          email: localStorage.getItem("email") || ""
        }
      };
    }

    const rzp = new window.Razorpay(checkoutOptions);
    rzp.open();
  };

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Choose a Plan
      </Typography>

      <Grid container spacing={2}>
        {plans.map((p) => (
          <Grid item key={p._id} xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6">{p.name}</Typography>
                <Typography>Price: ₹{p.price / 100}</Typography>
                <Typography>{p.description}</Typography>
                <Button
                  variant="contained"
                  sx={{ mt: 2 }}
                  onClick={() => handlePurchase(p.name)}
                >
                  Buy
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Layout>
  );
}
