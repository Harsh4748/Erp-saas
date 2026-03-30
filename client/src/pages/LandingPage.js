import React from "react";
import { Box, Typography, Button, Grid, Card, CardContent } from "@mui/material";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <Box sx={{ p: 4, textAlign: "center" }}>
      <Typography variant="h3" gutterBottom>
        Welcome to ERP SaaS
      </Typography>
      <Typography variant="h6" gutterBottom>
        Build your own ERP modules dynamically with multi-tenant support.
      </Typography>
      <Button variant="contained" component={Link} to="/register" sx={{ mt: 2 }}>
        Get Started
      </Button>

      <Typography variant="h4" sx={{ mt: 6, mb: 2 }}>
        Pricing Plans
      </Typography>
      <Grid container spacing={2} justifyContent="center">
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h5">Free</Typography>
              <Typography>Free trial with limited features.</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h5">Pro</Typography>
              <Typography>Advanced features for small teams.</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h5">Enterprise</Typography>
              <Typography>Full suite for large organizations.</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}