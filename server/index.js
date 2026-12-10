import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./db.js";

const app = express();

app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));

// Validation function for document_request
function validateDocumentRequest(data, isUpdate = false) {
  const errors = [];

  if (!isUpdate && !data.resident_id) {
    errors.push("Resident is required");
  }
  if (!isUpdate && !data.doctype_id) {
    errors.push("Document type is required");
  }
  if (!isUpdate && !data.official_id) {
    errors.push("Official is required");
  }
  if (!data.purpose || data.purpose.trim() === "") {
    errors.push("Purpose is required");
  }
  if (data.purpose && data.purpose.length > 100) {
    errors.push("Purpose must be 100 characters or less");
  }
  if (!isUpdate && !data.requested_at) {
    errors.push("Request date is required");
  }
  if (data.amount_paid === undefined || data.amount_paid === null) {
    errors.push("Amount paid is required");
  }
  if (data.amount_paid !== undefined && data.amount_paid < 0) {
    errors.push("Amount paid cannot be negative");
  }
  if (data.released_at && data.requested_at && new Date(data.released_at) < new Date(data.requested_at)) {
    errors.push("Release date cannot be before request date");
  }

  return errors;
}

// Helper to check if ID is a positive integer
function isValidId(id) {
  const num = Number(id);
  return Number.isInteger(num) && num > 0;
}

// GET /api/document_requests - List with search and filter
app.get("/api/document_requests", async (req, res) => {
  try {
    const { q, status } = req.query;
    let sql = `
      SELECT dr.*, r.first_name, r.last_name, dt.doctype_name, o.position
      FROM document_request dr
      JOIN resident r ON dr.resident_id = r.resident_id
      JOIN document_type dt ON dr.doctype_id = dt.doctype_id
      JOIN official o ON dr.official_id = o.official_id
    `;
    const params = [];
    const conditions = [];

    if (q) {
      conditions.push(`(r.first_name ILIKE $1 OR r.last_name ILIKE $1 OR dr.purpose ILIKE $1)`);
      params.push(`%${q}%`);
    }

    if (status === "released") {
      conditions.push("dr.released_at IS NOT NULL");
    } else if (status === "pending") {
      conditions.push("dr.released_at IS NULL");
    }

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }

    sql += " ORDER BY dr.requested_at DESC";

    const { rows } = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch document requests" });
  }
});

// GET /api/document_requests/:id - One record
app.get("/api/document_requests/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  try {
    const { rows } = await pool.query(
      `SELECT dr.*, r.first_name, r.last_name, dt.doctype_name, dt.fee, o.position
       FROM document_request dr
       JOIN resident r ON dr.resident_id = r.resident_id
       JOIN document_type dt ON dr.doctype_id = dt.doctype_id
       JOIN official o ON dr.official_id = o.official_id
       WHERE dr.request_id = $1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Document request not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch document request" });
  }
});

// POST /api/document_requests - Create
app.post("/api/document_requests", async (req, res) => {
  const errors = validateDocumentRequest(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Please fix the highlighted fields", errors });
  }

  const { resident_id, doctype_id, official_id, purpose, requested_at, released_at, amount_paid } = req.body;

  try {
    const { rows } = await pool.query(
      `INSERT INTO document_request (resident_id, doctype_id, official_id, purpose, requested_at, released_at, amount_paid)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [resident_id, doctype_id, official_id, purpose, requested_at, released_at || null, amount_paid]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not save the document request" });
  }
});

// PUT /api/document_requests/:id - Update
app.put("/api/document_requests/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  const errors = validateDocumentRequest(req.body, true);
  if (errors.length) {
    return res.status(400).json({ error: "Please fix the highlighted fields", errors });
  }

  const { resident_id, doctype_id, official_id, purpose, requested_at, released_at, amount_paid } = req.body;

  try {
    const result = await pool.query(
      `UPDATE document_request
       SET resident_id = $1, doctype_id = $2, official_id = $3, purpose = $4,
           requested_at = $5, released_at = $6, amount_paid = $7, updated_at = NOW()
       WHERE request_id = $8
       RETURNING *`,
      [resident_id, doctype_id, official_id, purpose, requested_at, released_at || null, amount_paid, req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Document request not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not update the document request" });
  }
});

// DELETE /api/document_requests/:id - Delete
app.delete("/api/document_requests/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM document_request WHERE request_id = $1",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Document request not found" });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not delete the document request" });
  }
});

// GET /api/residents - Dropdown options
app.get("/api/residents", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT resident_id, first_name, last_name
       FROM resident
       ORDER BY last_name, first_name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch residents" });
  }
});

// GET /api/document_types - Dropdown options
app.get("/api/document_types", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT doctype_id, doctype_name, fee
       FROM document_type
       ORDER BY doctype_name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch document types" });
  }
});

// GET /api/officials - Dropdown options
app.get("/api/officials", async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT o.official_id, o.position, r.first_name, r.last_name
       FROM official o
       JOIN resident r ON o.resident_id = r.resident_id
       ORDER BY o.position, r.last_name`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not fetch officials" });
  }
});

// Run a normal server on your laptop; on Vercel, export the app instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;
