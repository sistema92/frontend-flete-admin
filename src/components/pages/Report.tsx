import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

import Sidebar from "../layout/Sidebar";
import "../../css/Report.css";
import { useReports } from "../hooks/useReports";

const COLORS = ["#FF9500", "#5856D6", "#34C759", "#FF3B30"];

function Report() {
  const [filter, setFilter] = useState("30days");

  const { data, loading, fetchReports } = useReports(filter);

  const completionRate = data.stats?.total
    ? ((data.stats.delivered / data.stats.total) * 100).toFixed(1)
    : 0;

  return (
    <div className="dashboard-layout">
      <div className="dashboard">
        <Sidebar />

        <div className="dashboard-content">
          <main className="main-content">
            <div className="reports">

              {/* ================= HEADER SAAS ================= */}
              <div className="reports-header">
                <div>
                  <h1>Reportes</h1>
                  <p className="subtitle">Resumen general del rendimiento</p>
                </div>

                <div className="top-actions">
                  <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                    className="input"
                  >
                    <option value="today">Hoy</option>
                    <option value="7days">7 días</option>
                    <option value="30days">30 días</option>
                  </select>

                  <button className="btn-action" onClick={fetchReports}>
                    🔄
                  </button>
                </div>
              </div>

              {/* ================= LOADING ================= */}
              {loading ? (
                <div className="loading-grid">
                  <div className="loading-card" />
                  <div className="loading-card" />
                  <div className="loading-card" />
                </div>
              ) : data.byDate.length === 0 ? (
                <div className="empty-container">
                  <p className="empty-text">Sin datos disponibles</p>
                </div>
              ) : (
                <>
                  {/* ================= KPI SAAS ================= */}
                  <div className="kpi-grid">

                    <div className="card kpi">
                      <span>📦 Total</span>
                      <h2>{data.stats.total}</h2>
                    </div>

                    <div className="card kpi success">
                      <span>✅ Completados</span>
                      <h2>{data.stats.delivered}</h2>
                    </div>

                    <div className="card kpi warning">
                      <span>⏳ Pendientes</span>
                      <h2>{data.stats.pending}</h2>
                    </div>

                    <div className="card kpi">
                      <span>💰 Ingresos</span>
                      <h2>${data.stats.revenue || 0}</h2>
                    </div>

                    <div className="card kpi">
                      <span>📈 Éxito</span>
                      <h2>{completionRate}%</h2>
                    </div>

                  </div>

                  {/* ================= CHARTS ================= */}
                  <div className="charts-grid">

                    <div className="card chart">
                      <h3>Estados</h3>

                      <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                          <Pie
                            data={data.byStatus}
                            dataKey="value"
                            nameKey="name"
                            outerRadius={70}
                          >
                            {data.byStatus.map((_, i) => (
                              <Cell key={i} fill={COLORS[i]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="card chart">
                      <h3>Fletes</h3>

                      <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={data.byDate}>
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="total"
                            stroke="#22c55e"
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="card chart">
                      <h3>Top Conductores</h3>

                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={data.topDrivers}>
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="total" fill="#3b82f6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                  </div>
                </>
              )}

            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default Report;