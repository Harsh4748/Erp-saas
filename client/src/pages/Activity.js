import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";

export default function Activity() {
  const [data, setData] = useState([]);

  useEffect(() => {
    API.get("/activity").then(res => setData(res.data));
  }, []);

  return (
    <Layout>
      <h2>Activity Timeline</h2>

      {data.map(item => (
        <div key={item._id}>
          {item.action} by {item.user}
        </div>
      ))}
    </Layout>
  );
}