
import { useEffect, useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";
import {
    getInventorySummary,
    getCategoryInventory,
    getMovementAnalytics,
    getInventoryRiskReport,
    getDailyMovementAnalytics,
} from "../services/api";

interface MovementAnalytics {
    recentMovements: Movement[];
}
interface DailyMovement {
    date: string;
    stockIn: number;
    stockOut: number;
}
interface InventoryRisk {
    productId: number;
    productName: string;
    quantity: number;
    reorderLevel: number;
    stockRatio: number | null;
    risk: "CRITICAL" | "HIGH" | "MODERATE" | "HEALTHY";
}
interface InventorySummary {
    totalProductTypes: number;
    totalUnits: number;
    lowStockCount: number;
    totalInventoryValue: number;
}

interface CategoryInventory {
    category: string;
    totalUnits: number;
    productCount: number;
    inventoryValue: number;
}

interface Movement {
    id: number;
    productName: string;
    movementType: "STOCK_IN" | "STOCK_OUT";
    quantity: number;
    createdAt: string;
}

interface MovementAnalytics {
    recentMovements: Movement[];
}

function Dashboard() {
    const [summary, setSummary] = useState<InventorySummary | null>(null);
    const [categories, setCategories] = useState<CategoryInventory[]>([]);
    const [movements, setMovements] = useState<Movement[]>([]);
    const [dailyMovements, setDailyMovements] = useState<DailyMovement[]>([]);
    const [dateRange, setDateRange] = useState<"7" | "30" | "all">("7");
    const [inventoryRisks, setInventoryRisks] = useState<InventoryRisk[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const filteredDailyMovements = dailyMovements.filter((movement) => {
        if (dateRange === "all") return true;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const cutoff = new Date(today);
        cutoff.setDate(today.getDate() - Number(dateRange) + 1);

        const movementDate = new Date(movement.date + "T00:00:00");

        return movementDate >= cutoff && movementDate <= today;
    });
    const riskSummary = {
        critical: inventoryRisks.filter((item) => item.risk === "CRITICAL").length,
        high: inventoryRisks.filter((item) => item.risk === "HIGH").length,
        moderate: inventoryRisks.filter((item) => item.risk === "MODERATE").length,
        healthy: inventoryRisks.filter((item) => item.risk === "HEALTHY").length,
    };

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const [
                    summaryRes,
                    categoryRes,
                    movementRes,
                    riskRes,
                    dailyMovementRes,
                ] = await Promise.all([
                    getInventorySummary(),
                    getCategoryInventory(),
                    getMovementAnalytics(),
                    getInventoryRiskReport(),
                    getDailyMovementAnalytics(),
                ]);

                setSummary(summaryRes.data);
                setCategories(categoryRes.data);
                setMovements(
                    (movementRes.data as MovementAnalytics).recentMovements
                );
                setInventoryRisks(riskRes.data);
                setDailyMovements(dailyMovementRes.data);
            } catch (err) {
                console.error("Dashboard loading failed:", err);
                setError("Unable to load dashboard data. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    if (loading) {
        return <div className="loading">Loading BrewFlow dashboard...</div>;
    }

    if (error || !summary) {
        return <div className="error">{error || "Dashboard data unavailable."}</div>;
    }

    return (
        <main className="dashboard">
            <header className="dashboard-header">
                <div>
                    <p className="eyebrow">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p className="subtitle">
                        Welcome to your inventory operations overview.
                    </p>
                </div>

                <div className="live-status">
                    <span className="status-dot"></span>
                    Live database data
                </div>
            </header>

            <section className="stats-grid">
                <div className="stat-card">
                    <p>Total product types</p>
                    <h2>{summary.totalProductTypes}</h2>
                    <span>Products tracked</span>
                </div>

                <div className="stat-card">
                    <p>Total inventory units</p>
                    <h2>{summary.totalUnits.toLocaleString()}</h2>
                    <span>Units currently available</span>
                </div>

                <div className="stat-card">
                    <p>Low-stock products</p>
                    <h2>{summary.lowStockCount}</h2>
                    <span>Products requiring attention</span>
                </div>

                <div className="stat-card">
                    <p>Inventory value</p>
                    <h2>
                        {summary.totalInventoryValue.toLocaleString("en-IN", {
                            style: "currency",
                            currency: "INR",
                            maximumFractionDigits: 0,
                        })}
                    </h2>
                    <span>Current stock valuation</span>
                </div>
            </section>
            <section className="risk-overview">
                <div className="panel-heading">
                    <div>
                        <h3>Inventory Risk Overview</h3>
                        <p>Product stock health based on reorder thresholds</p>
                    </div>
                </div>

                <div className="risk-summary-grid">
                    <div className="risk-card critical">
                        <span>Critical</span>
                        <h2>{riskSummary.critical}</h2>
                        <p>At or below reorder level</p>
                    </div>

                    <div className="risk-card high">
                        <span>High Risk</span>
                        <h2>{riskSummary.high}</h2>
                        <p>Within 2× reorder level</p>
                    </div>

                    <div className="risk-card moderate">
                        <span>Moderate Risk</span>
                        <h2>{riskSummary.moderate}</h2>
                        <p>Within 4× reorder level</p>
                    </div>

                    <div className="risk-card healthy">
                        <span>Healthy</span>
                        <h2>{riskSummary.healthy}</h2>
                        <p>Comfortable stock buffer</p>
                    </div>
                </div>

                <div className="risk-product-list">
                    <h4>Product Risk Details</h4>

                    {inventoryRisks.map((item) => (
                        <div className="risk-product-row" key={item.productId}>
                            <div>
                                <strong>{item.productName}</strong>
                                <span>
                                    {item.quantity} units available · Reorder level: {item.reorderLevel}
                                </span>
                            </div>

                            <div className={`risk-status ${item.risk.toLowerCase()}`}>
                                {item.risk}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
            <section className="panel movement-chart-panel">
                <div className="panel-heading">
                    <div>
                        <h3>Stock-In vs Stock-Out</h3>
                        <p>Daily inventory movement activity</p>
                    </div>

                    <select
                        className="chart-filter"
                        value={dateRange}
                        onChange={(e) =>
                            setDateRange(e.target.value as "7" | "30" | "all")
                        }
                    >
                        <option value="7">Last 7 days</option>
                        <option value="30">Last 30 days</option>
                        <option value="all">All time</option>
                    </select>
                </div>

                {filteredDailyMovements.length === 0 ? (
                    <p className="empty-state">
                        No movement data available for this period.
                    </p>
                ) : (
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={filteredDailyMovements}
                                margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
                                barGap={6}
                            >
                                <CartesianGrid
                                    stroke="#edf0f3"
                                    strokeDasharray="4 4"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="date"
                                    tickFormatter={(date) =>
                                        new Date(date + "T00:00:00").toLocaleDateString(
                                            "en-IN",
                                            { day: "numeric", month: "short" }
                                        )
                                    }
                                    tick={{ fill: "#8793a1", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    tick={{ fill: "#8793a1", fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                    allowDecimals={false}
                                />

                                <Tooltip
                                    labelFormatter={(date) =>
                                        new Date(String(date) + "T00:00:00").toLocaleDateString(
                                            "en-IN",
                                            {
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            }
                                        )
                                    }
                                    contentStyle={{
                                        border: "1px solid #e9edf1",
                                        borderRadius: "9px",
                                        fontSize: "12px",
                                    }}
                                />

                                <Legend
                                    wrapperStyle={{
                                        fontSize: "11px",
                                        paddingTop: "12px",
                                    }}
                                />

                                <Bar
                                    dataKey="stockIn"
                                    name="Stock In"
                                    fill="#239b69"
                                    radius={[5, 5, 0, 0]}
                                    maxBarSize={42}
                                />

                                <Bar
                                    dataKey="stockOut"
                                    name="Stock Out"
                                    fill="#d66b61"
                                    radius={[5, 5, 0, 0]}
                                    maxBarSize={42}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </section>
            <section className="content-grid">
                <div className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Inventory by category</h3>
                            <p>Current stock distribution</p>
                        </div>
                    </div>

                    {categories.length === 0 ? (
                        <p className="empty-state">No category data available.</p>
                    ) : (
                        <div className="category-list">
                            {categories.map((category) => (
                                <div className="category-row" key={category.category}>
                                    <div className="category-info">
                                        <strong>{category.category}</strong>
                                        <span>
                                            {category.productCount} product types
                                        </span>
                                    </div>

                                    <div className="category-quantity">
                                        {category.totalUnits} units
                                    </div>

                                    <div className="category-value">
                                        ₹{category.inventoryValue.toLocaleString("en-IN")}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Recent stock movements</h3>
                            <p>Latest inventory transactions</p>
                        </div>
                    </div>

                    {movements.length === 0 ? (
                        <p className="empty-state">No movements recorded yet.</p>
                    ) : (
                        <div className="movement-list">
                            {movements.map((movement) => (
                                <div className="movement-row" key={movement.id}>
                                    <div>
                                        <strong>{movement.productName}</strong>
                                        <span>
                                            {new Date(movement.createdAt).toLocaleString("en-IN")}
                                        </span>
                                    </div>

                                    <div
                                        className={
                                            movement.movementType === "STOCK_IN"
                                                ? "movement-in"
                                                : "movement-out"
                                        }
                                    >
                                        {movement.movementType === "STOCK_IN" ? "+" : "-"}
                                        {movement.quantity}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}

export default Dashboard;
