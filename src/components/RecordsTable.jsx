import { useState, useEffect } from "react";
import { getRecords, reviewRecord, editRecord, bulkAction } from "../api";

export default function RecordsTable() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [selected, setSelected] = useState(new Set());
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [detailRecord, setDetailRecord] = useState(null);
  const [editRecordId, setEditRecordId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const pageSize = 50;

  // NEW: State for toggling non-essential columns
  const [visibleCols, setVisibleCols] = useState({
    date: false,
    description: true,
    original: false,
    normalized: false,
  });

  const toggleCol = (colName) => {
    setVisibleCols((prev) => ({ ...prev, [colName]: !prev[colName] }));
  };

  const fetchRecords = () => {
    setLoading(true);
    const params = { page };
    if (statusFilter) params.status = statusFilter;
    if (sourceFilter) params.source_type = sourceFilter;
    getRecords(params)
      .then((data) => {
        setRecords(data.results || []);
        setTotal(data.count || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchRecords();
  }, [page, statusFilter, sourceFilter]);

  const handleAction = async (id, action) => {
    await reviewRecord(id, action);
    fetchRecords();
  };

  const handleBulkAction = async (action) => {
    if (selected.size === 0) return;
    await bulkAction([...selected], action);
    setSelected(new Set());
    fetchRecords();
  };

  const toggleSelect = (id) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const handleSelectAll = () => {
    if (selected.size === records.length) setSelected(new Set());
    else setSelected(new Set(records.map((r) => r.id)));
  };

  const startEdit = (record) => {
    setEditRecordId(record.id);
    setEditForm({
      description: record.description || "",
      activity_date: record.activity_date || "",
      original_value: record.original_value || "",
      original_unit: record.original_unit || "",
      analyst_notes: record.analyst_notes || "",
    });
  };

  const saveEdit = async () => {
    try {
      // 1. Try to save the record
      await editRecord(editRecordId, editForm);

      // 2. If successful, close the modal and refresh the data
      setEditRecordId(null);
      fetchRecords();
    } catch (error) {
      // 3. If it fails, alert the user so they know something went wrong
      console.error("Failed to save edit:", error);
      alert("Error saving record. Please check the data and try again.");
    }
  };

  return (
    <div className="records-page">
      <div
        className="filters"
        style={{
          marginBottom: "20px",
          display: "flex",
          gap: "15px",
          alignItems: "center",
        }}
      >
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="FLAGGED">Flagged</option>
          <option value="REJECTED">Rejected</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Sources</option>
          <option value="SAP">SAP</option>
          <option value="UTILITY">Utility</option>
          <option value="TRAVEL">Travel</option>
        </select>

        {selected.size > 0 && (
          <div
            className="bulk-actions"
            style={{ marginLeft: "auto", display: "flex", gap: "10px" }}
          >
            <span
              style={{
                alignSelf: "center",
                fontSize: "13px",
                color: "var(--gray-500)",
              }}
            >
              {selected.size} selected
            </span>
            <button
              className="btn btn-success btn-sm"
              onClick={() => handleBulkAction("approve")}
            >
              Approve All
            </button>
            <button
              className="btn btn-warning btn-sm"
              onClick={() => handleBulkAction("flag")}
            >
              Flag All
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => handleBulkAction("reject")}
            >
              Reject All
            </button>
          </div>
        )}
      </div>

      {/* NEW: Column Visibility Toggles */}
      <div
        className="column-toggles"
        style={{
          marginBottom: "15px",
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            fontSize: "13px",
            color: "var(--gray-500)",
            alignSelf: "center",
            fontWeight: "500",
          }}
        >
          View Columns:
        </span>
        {Object.keys(visibleCols).map((col) => (
          <label
            key={col}
            style={{
              fontSize: "13px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <input
              type="checkbox"
              checked={visibleCols[col]}
              onChange={() => toggleCol(col)}
            />
            {col.charAt(0).toUpperCase() + col.slice(1)}
          </label>
        ))}
      </div>

      {loading ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            color: "var(--gray-500)",
          }}
        >
          Loading records...
        </div>
      ) : (
        /* NEW: table-wrapper added for horizontal scrolling */
        <div className="table-wrapper">
          <table
            className="table"
            style={{
              width: "100%",
              minWidth: "1000px",
              borderCollapse: "collapse",
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "2px solid var(--gray-200)",
                  textAlign: "left",
                }}
              >
                <th style={{ padding: "12px" }}>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={
                      selected.size === records.length && records.length > 0
                    }
                  />
                </th>
                <th className="sticky-col" style={{ padding: "12px" }}>
                  ID
                </th>
                <th style={{ padding: "12px" }}>Scope</th>
                <th style={{ padding: "12px" }}>Source</th>
                <th style={{ padding: "12px" }}>Category</th>
                {visibleCols.date && <th style={{ padding: "12px" }}>Date</th>}
                {visibleCols.description && (
                  <th style={{ padding: "12px" }}>Description</th>
                )}
                {visibleCols.original && (
                  <th style={{ padding: "12px" }}>Original</th>
                )}
                {visibleCols.normalized && (
                  <th style={{ padding: "12px" }}>Normalized</th>
                )}
                <th style={{ padding: "12px" }}>CO₂ (kg)</th>
                <th style={{ padding: "12px" }}>Status</th>
                <th
                  className="sticky-action"
                  style={{ padding: "12px", textAlign: "right" }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td
                    colSpan="12"
                    style={{
                      textAlign: "center",
                      padding: "30px",
                      color: "var(--gray-500)",
                    }}
                  >
                    No records found.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr
                    key={r.id}
                    className={selected.has(r.id) ? "selected" : ""}
                    style={{ borderBottom: "1px solid var(--gray-200)" }}
                  >
                    <td style={{ padding: "12px" }}>
                      <input
                        type="checkbox"
                        checked={selected.has(r.id)}
                        onChange={() => toggleSelect(r.id)}
                      />
                    </td>

                    <td className="sticky-col" style={{ padding: "12px" }}>
                      <button
                        className="link-button"
                        onClick={() => setDetailRecord(r)}
                        style={{
                          color: "var(--primary)",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: "500",
                        }}
                      >
                        #{r.id}
                      </button>
                    </td>

                    <td style={{ padding: "12px" }}>
                      <span className={`badge scope-${r.scope.slice(-1)}`}>
                        {r.scope}
                      </span>
                    </td>
                    <td style={{ padding: "12px" }}>{r.source_type}</td>
                    <td style={{ padding: "12px" }}>{r.category}</td>

                    {visibleCols.date && (
                      <td style={{ padding: "12px" }}>
                        {r.activity_date || "-"}
                      </td>
                    )}
                    {visibleCols.description && (
                      <td
                        className="truncate-cell"
                        title={r.description}
                        style={{ padding: "12px" }}
                      >
                        {r.description || "-"}
                      </td>
                    )}
                    {visibleCols.original && (
                      <td style={{ padding: "12px" }}>
                        {r.original_value} {r.original_unit}
                      </td>
                    )}
                    {visibleCols.normalized && (
                      <td style={{ padding: "12px" }}>
                        {r.normalized_value
                          ? `${r.normalized_value.toFixed(1)} ${r.normalized_unit}`
                          : "-"}
                      </td>
                    )}

                    <td style={{ padding: "12px" }}>
                      <strong>
                        {Math.round(r.normalized_co2_kg || 0).toLocaleString()}
                      </strong>
                    </td>
                    <td style={{ padding: "12px" }}>
                      <span className={`badge badge-${r.status.toLowerCase()}`}>
                        {r.status}
                      </span>
                    </td>

                    <td
                      className="sticky-action"
                      style={{
                        padding: "12px",
                        textAlign: "right",
                        display: "flex",
                        gap: "5px",
                        justifyContent: "flex-end",
                      }}
                    >
                      {r.status !== "APPROVED" && (
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleAction(r.id, "approve")}
                          title="Approve"
                        >
                          ✓
                        </button>
                      )}
                      {r.status !== "FLAGGED" && (
                        <button
                          className="btn btn-sm btn-outline"
                          style={{ color: "var(--warning)" }}
                          onClick={() => handleAction(r.id, "flag")}
                          title="Flag"
                        >
                          !
                        </button>
                      )}
                      {r.status !== "REJECTED" && (
                        <button
                          className="btn btn-sm btn-outline"
                          style={{ color: "var(--danger)" }}
                          onClick={() => handleAction(r.id, "reject")}
                          title="Reject"
                        >
                          ✕
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => startEdit(r)}
                        title="Edit"
                      >
                        ✎
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      <div className="pagination" style={{ marginTop: "20px" }}>
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {Math.max(1, Math.ceil(total / pageSize))}
        </span>
        <button
          disabled={page >= Math.ceil(total / pageSize)}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>

      {/* Modals remain the same... */}
      {/* Detail Modal */}
      {detailRecord && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
        >
          <div
            className="modal-content"
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "8px",
              width: "600px",
              maxWidth: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "20px",
              }}
            >
              <h2>Record #{detailRecord.id} Details</h2>
              <button
                onClick={() => setDetailRecord(null)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "140px 1fr",
                gap: "15px",
              }}
            >
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Source Type:
              </div>
              <div>{detailRecord.source_type}</div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Category:
              </div>
              <div>{detailRecord.category}</div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Scope:
              </div>
              <div>{detailRecord.scope}</div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Date:
              </div>
              <div>{detailRecord.activity_date || "N/A"}</div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Description:
              </div>
              <div>{detailRecord.description || "N/A"}</div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Original:
              </div>
              <div>
                {detailRecord.original_value} {detailRecord.original_unit}
              </div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Normalized:
              </div>
              <div>
                {detailRecord.normalized_value} {detailRecord.normalized_unit}
              </div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                CO₂ (kg):
              </div>
              <div>
                <strong>{detailRecord.normalized_co2_kg}</strong>
              </div>
              <div style={{ color: "var(--gray-500)", fontWeight: 500 }}>
                Analyst Notes:
              </div>
              <div>{detailRecord.analyst_notes || "None"}</div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editRecordId && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
        >
          <div
            className="modal-content"
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "8px",
              width: "500px",
              maxWidth: "90%",
            }}
          >
            <h2 style={{ marginBottom: "20px", color: "black" }}>
              Edit Record #{editRecordId}
            </h2>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "15px",
                marginBottom: "20px",
              }}
            >
              <div>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Description
                </label>
                <input
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid var(--gray-300)",
                  }}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Activity Date
                </label>
                <input
                  type="date"
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid var(--gray-300)",
                  }}
                  value={editForm.activity_date}
                  onChange={(e) =>
                    setEditForm({ ...editForm, activity_date: e.target.value })
                  }
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Original Value
                </label>
                <input
                  type="number"
                  step="0.01"
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid var(--gray-300)",
                  }}
                  value={editForm.original_value}
                  onChange={(e) =>
                    setEditForm({ ...editForm, original_value: e.target.value })
                  }
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Original Unit
                </label>
                <select
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid var(--gray-300)",
                    backgroundColor: "#ffffff",
                    color: "var(--gray-900)",
                  }}
                  value={editForm.original_unit}
                  onChange={(e) =>
                    setEditForm({ ...editForm, original_unit: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Select a unit...
                  </option>

                  <optgroup label="Volume">
                    <option value="L">Liters (L)</option>
                    <option value="GALLON">Gallons (GAL)</option>
                    <option value="M3">Cubic Meters (M3/CBM)</option>
                  </optgroup>

                  <optgroup label="Weight">
                    <option value="KG">Kilograms (KG)</option>
                    <option value="TONNE">Metric Tonnes (T)</option>
                    <option value="LB">Pounds (LB)</option>
                  </optgroup>

                  <optgroup label="Energy">
                    <option value="KWH">Kilowatt-hours (kWh)</option>
                    <option value="MWH">Megawatt-hours (MWh)</option>
                    <option value="GJ">Gigajoules (GJ)</option>
                  </optgroup>

                  <optgroup label="Distance">
                    <option value="KM">Kilometers (KM)</option>
                    <option value="MILES">Miles (MI)</option>
                  </optgroup>

                  <optgroup label="Quantity">
                    <option value="PIECES">Pieces (PC/ST)</option>
                  </optgroup>
                </select>
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "5px" }}>
                  Analyst Notes
                </label>
                <textarea
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "8px",
                    borderRadius: "4px",
                    border: "1px solid var(--gray-300)",
                  }}
                  value={editForm.analyst_notes}
                  onChange={(e) =>
                    setEditForm({ ...editForm, analyst_notes: e.target.value })
                  }
                />
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
              }}
            >
              <button
                className="btn btn-outline"
                onClick={() => setEditRecordId(null)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={saveEdit}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
