import React, { useEffect, useState } from "react";
import API from "../services/api";
import Layout from "../components/Layout";

export default function Audit() {
  const [data, setData] = useState([]);

  useEffect(() => {
    API.get("/audit").then(res => setData(res.data));
  }, []);

  return (
    <Layout>
      <h2>Audit Logs</h2>

      {data.map(record => (
        <div key={record._id}>
          <strong>{record.status}</strong>
          {record.comments?.map((c, i) => (
            <div key={i}>
              {c.status} → {c.message}
            </div>
          ))}
        </div>
      ))}
    </Layout>
  );
}