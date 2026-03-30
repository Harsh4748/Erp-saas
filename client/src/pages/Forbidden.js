import React from "react";
import { Box, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <Box sx={{ textAlign: "center", mt: 10 }}>
      <Typography variant="h3">403 - Access Denied</Typography>
      <Typography sx={{ mt: 2 }}>You do not have permission to view this page.</Typography>
      <Button component={Link} to="/" sx={{ mt: 2 }}>
        Go Home
      </Button>
    </Box>
  );
}