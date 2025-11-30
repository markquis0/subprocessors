const express = require("express");
const path = require("path");
const fs = require("fs");
const csv = require("csv-parser");

const app = express();
const PORT = process.env.PORT || 3000;

// In-memory index of vendors -> subprocessors
// {
//   "notion": {
//      vendor: "Notion",
//      subprocessors: [{ subprocessor, service_category, data_processed, data_location, notes }]
//   },
//   ...
// }
const vendors = {};

function loadCsv() {
  return new Promise((resolve, reject) => {
    fs.createReadStream(path.join(__dirname, "subprocessors.csv"))
      .pipe(csv())
      .on("data", (row) => {
        const vendorRaw = row.vendor || row.Vendor || row.company || row.Company || "";

        if (!vendorRaw) return;

        const vendorKey = vendorRaw.trim().toLowerCase();
        if (!vendors[vendorKey]) {
          vendors[vendorKey] = {
            vendor: vendorRaw.trim(),
            subprocessors: [],
          };
        }

        vendors[vendorKey].subprocessors.push({
          subprocessor:
            row.subprocessor || row.Subprocessor || row.subprocessor_name || "",
          service_category:
            row.service_category || row.ServiceCategory || row.service || "",
          data_processed:
            row.data_processed ||
            row.DataProcessed ||
            row.data_categories ||
            "",
          data_location:
            row.data_location || row.DataLocation || row.region || "",
          notes: row.notes || row.Notes || "",
        });
      })
      .on("end", () => {
        console.log("CSV loaded. Vendors:", Object.keys(vendors).length);
        resolve();
      })
      .on("error", (err) => {
        reject(err);
      });
  });
}

// Serve static frontend
app.use(express.static(path.join(__dirname, "public")));

// API: search vendors by name (case-insensitive, partial)
app.get("/api/vendors", (req, res) => {
  const q = (req.query.q || "").trim().toLowerCase();
  if (!q) {
    return res.status(400).json({ error: "Missing query parameter 'q'" });
  }

  // Find vendors whose name includes the query
  const matches = Object.values(vendors).filter((v) =>
    v.vendor.toLowerCase().includes(q)
  );

  if (matches.length === 0) {
    return res.json({ matches: [] });
  }

  res.json({ matches });
});

// Start server after CSV is loaded
loadCsv()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to load CSV:", err);
    process.exit(1);
  });

