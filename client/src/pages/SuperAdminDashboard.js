import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import {
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Select,
  MenuItem,
  Button,
  Chip
} from "@mui/material";
import { PieChart, Pie, Cell, Legend, Tooltip } from "recharts";

export default function SuperAdminDashboard() {
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [planDist, setPlanDist] = useState([]);
  const [metrics, setMetrics] = useState({
    activeTenants: 0,
    suspendedTenants: 0,
    totalPaidTenants: 0,
    mrr: 0
  });

  useEffect(() => {
    fetchTenants();
    fetchPlans();
    fetchMetrics();
    fetchPlanDistribution();
  }, []);

  const fetchTenants = async () => {
    const res = await API.get("/superadmin/tenants");
    setTenants(res.data);
  };

  const fetchPlans = async () => {
    const res = await API.get("/plans"); // create route if not exists
    setPlans(res.data);
  };

  const fetchPlanDistribution = async () => {
    const res = await API.get("/superadmin/plan-distribution");
    const data = Object.entries(res.data).map(([name, count]) => ({ name, value: count }));
    setPlanDist(data);
  };

  const fetchMetrics = async () => {
    const res = await API.get("/superadmin/revenue");
    setMetrics(res.data);
  };

  const handlePlanChange = async (tenantId, planId) => {
    await API.patch(`/superadmin/tenants/${tenantId}/plan`, {
      planId
    });
    fetchTenants();
  };

  const handleSuspend = async (tenantId) => {
    await API.patch(`/superadmin/tenants/${tenantId}/suspend`);
    fetchTenants();
    fetchMetrics();
  };

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Super Admin Panel
      </Typography>

      <Typography variant="subtitle1">
        Active tenants: {metrics.activeTenants} | Suspended tenants: {metrics.suspendedTenants} | Users: {metrics.totalUsers}
      </Typography>

      <Typography variant="h6">
        Paid Tenants: {metrics.totalPaidTenants} | MRR: ₹{metrics.mrr}
      </Typography>

      {planDist.length > 0 && (
        <Paper sx={{ mt: 2, p: 2 }}>
          <Typography variant="subtitle1">Tenant Plan Distribution</Typography>
          <PieChart width={300} height={300}>
            <Pie
              data={planDist}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label
            >
              {planDist.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={["#8884d8", "#82ca9d", "#ffc658"][index % 3]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </Paper>
      )}

      <Paper elevation={4}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Company</TableCell>
              <TableCell>Plan</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Upgrade Plan</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {tenants.map(tenant => (
              <TableRow key={tenant._id}>
                <TableCell>{tenant.companyName}</TableCell>

                <TableCell>
                  <Chip label={tenant.plan?.name || "N/A"} />
                </TableCell>

                <TableCell>
                  <Chip
                    label={tenant.subscriptionStatus}
                    color={
                      tenant.subscriptionStatus === "active"
                        ? "success"
                        : "error"
                    }
                  />
                </TableCell>

                <TableCell>
                  <Select
                    size="small"
                    value={tenant.plan?._id}
                    onChange={(e) =>
                      handlePlanChange(tenant._id, e.target.value)
                    }
                  >
                    {plans.map(plan => (
                      <MenuItem key={plan._id} value={plan._id}>
                        {plan.name}
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>

                <TableCell>
                  <Button
                    variant="contained"
                    color="error"
                    onClick={() => handleSuspend(tenant._id)}
                  >
                    Suspend
                  </Button>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Layout>
  );
}