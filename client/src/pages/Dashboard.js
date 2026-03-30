import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Divider
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend
} from "recharts";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tenantInfo, setTenantInfo] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchTenantInfo();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get("/analytics");
      setStats(res.data);
    } catch (err) {
      console.error("Analytics error:", err);
    }
  };

  const fetchTenantInfo = async () => {
    try {
      const res = await API.get("/tenant-info");
      setTenantInfo(res.data);
    } catch (err) {
      console.error("Tenant info error:", err);
    }
  };

  // 🔥 Razorpay Upgrade
  const upgradePlan = async (planName) => {
    try {
      const { data } = await API.post("/razorpay/create-order", { planName });

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: "INR",
        name: "ERP SaaS",
        description: `${planName} Plan`,
        order_id: data.order.id,
        handler: async function (response) {
          await API.post("/razorpay/verify-payment", {
            ...response,
            planName
          });

          alert("Plan upgraded successfully!");
          window.location.reload();
        },
        theme: {
          color: "#1976d2"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error("Payment error:", err);
      alert("Payment failed");
    }
  };

  const COLORS = ["#8884d8", "#ffc658", "#4caf50", "#f44336"];

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Dashboard Overview
      </Typography>

      {/* 🔥 PLAN + TRIAL INFO */}
      {tenantInfo && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6">
            Current Plan:{" "}
            <Chip
              label={tenantInfo.plan?.name || "Free"}
              color="primary"
            />
          </Typography>

          {tenantInfo.isTrialActive && (
            <Typography color="error" sx={{ mt: 1 }}>
              Free Trial ends on:{" "}
              {new Date(tenantInfo.trialEndsAt).toLocaleDateString()}
            </Typography>
          )}

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>
            Upgrade Your Plan
          </Typography>

          <Button
            variant="contained"
            sx={{ mr: 2 }}
            onClick={() => upgradePlan("Pro")}
          >
            Upgrade to Pro
          </Button>

          <Button
            variant="contained"
            color="secondary"
            onClick={() => upgradePlan("Enterprise")}
          >
            Upgrade to Enterprise
          </Button>
        </Box>
      )}

      {/* 🔥 STATS */}
      {stats && (
        <>
          <Grid container spacing={3}>
            {["draft", "review", "approved", "rejected"].map((key) => (
              <Grid item xs={12} md={3} key={key}>
                <Card elevation={4}>
                  <CardContent>
                    <Typography variant="h6" textTransform="capitalize">
                      {key}
                    </Typography>
                    <Typography variant="h4">
                      {stats[key]}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pie Chart */}
          <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
            <PieChart width={400} height={300}>
              <Pie
                data={[
                  { name: "Draft", value: stats.draft },
                  { name: "Review", value: stats.review },
                  { name: "Approved", value: stats.approved },
                  { name: "Rejected", value: stats.rejected }
                ]}
                dataKey="value"
                outerRadius={100}
                label
              >
                {COLORS.map((color, index) => (
                  <Cell key={index} fill={color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </Box>
        </>
      )}
    </Layout>
  );
}