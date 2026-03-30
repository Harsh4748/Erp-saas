import React, { useEffect, useState, useCallback } from "react";
import API from "../services/api";
import Layout from "../components/Layout";
import {
  Typography,
  Grid,
  Card,
  CardContent,
  TextField,
  Button
} from "@mui/material";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      const res = await API.get("/analytics", {
        params: {
          startDate,
          endDate
        }
      });
      setStats(res.data);
    } catch (err) {
      console.error("Analytics error:", err);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (!stats) {
    return (
      <Layout>
        <Typography>Loading Analytics...</Typography>
      </Layout>
    );
  }

  const chartData = [
    { name: "Draft", value: stats.draft },
    { name: "Review", value: stats.review },
    { name: "Approved", value: stats.approved },
    { name: "Rejected", value: stats.rejected }
  ];

  const COLORS = ["#8884d8", "#ffc658", "#4caf50", "#f44336"];

  return (
    <Layout>
      <Typography variant="h4" gutterBottom>
        Analytics Overview
      </Typography>

      {/* Date Filter */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item>
          <TextField
            type="date"
            label="Start Date"
            InputLabelProps={{ shrink: true }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </Grid>

        <Grid item>
          <TextField
            type="date"
            label="End Date"
            InputLabelProps={{ shrink: true }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Grid>

        <Grid item>
          <Button variant="contained" onClick={fetchAnalytics}>
            Apply Filter
          </Button>
        </Grid>
      </Grid>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {chartData.map((item) => (
          <Grid item xs={12} md={3} key={item.name}>
            <Card elevation={4}>
              <CardContent>
                <Typography variant="h6">
                  {item.name}
                </Typography>
                <Typography variant="h4">
                  {item.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Status Distribution (Bar)
              </Typography>

              <BarChart width={400} height={300} data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#8884d8" />
              </BarChart>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card elevation={4}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Status Distribution (Pie)
              </Typography>

              <PieChart width={400} height={300}>
                <Pie
                  data={chartData}
                  dataKey="value"
                  outerRadius={100}
                  label
                >
                  {chartData.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Layout>
  );
}