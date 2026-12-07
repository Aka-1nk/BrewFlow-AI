
import { useEffect, useState } from "react";
import {
    ArrowDownToLine,
    ArrowUpFromLine,
    RefreshCw,
    Package,
    Activity,
    TrendingUp,
    TrendingDown,
} from "lucide-react";
import {
    getProducts,
    getMovementAnalytics,
    getAllMovements,
    recordStockMovement,
} from "../services/api";

interface Product {
    id: number;
    name: string;
    quantity: number;
}

interface Movement {
    id: number;
    productId: number;
    productName: string;
    movementType: "STOCK_IN" | "STOCK_OUT";
    quantity: number;
    stockBefore: number;
    stockAfter: number;
    note: string;
    createdAt: string;
}

interface MovementAnalytics {
    totalStockReceived: number;
    totalStockDispatched: number;
    netStockMovement: number;
    totalTransactions: number;
    recentMovements: Movement[];
}

export default function StockMovements() {
    const [products, setProducts] = useState<Product[]>([]);
    const [movements, setMovements] = useState<Movement[]>([]);
    const [analytics, setAnalytics] = useState<MovementAnalytics | null>(null);

    const [productId, setProductId] = useState("");
    const [movementType, setMovementType] = useState<"STOCK_IN" | "STOCK_OUT">("STOCK_IN");
    const [quantity, setQuantity] = useState("");
    const [note, setNote] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = async () => {
        try {
            const [productsResponse, analyticsResponse, movementsResponse] =
                await Promise.all([
                    getProducts(),
                    getMovementAnalytics(),
                    getAllMovements(),
                ]);

            setProducts(productsResponse.data);
            setAnalytics(analyticsResponse.data);
            setMovements(movementsResponse.data);
        } catch (err) {
            console.error("Failed to load stock movements:", err);
            setError("Unable to load stock movement data. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        const parsedQuantity = Number(quantity);
        const selectedProduct = products.find(
            (product) => product.id === Number(productId)
        );

        if (!productId || !selectedProduct) {
            setError("Please select a product.");
            return;
        }

        if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
            setError("Enter a valid positive whole-number quantity.");
            return;
        }

        if (
            movementType === "STOCK_OUT" &&
            parsedQuantity > selectedProduct.quantity
        ) {
            setError(
                `Only ${selectedProduct.quantity} units are currently available.`
            );
            return;
        }

        setSubmitting(true);

        try {
            await recordStockMovement({
                productId: Number(productId),
                movementType,
                quantity: parsedQuantity,
                note: note.trim(),
            });

            setSuccess(
                movementType === "STOCK_IN"
                    ? "Stock received successfully."
                    : "Stock dispatched successfully."
            );

            setQuantity("");
            setNote("");

            await loadData();
        } catch (err: any) {
            console.error("Failed to record movement:", err);
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to record stock movement. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="page-loading">Loading stock movements...</div>;
    }

    return (
        <div className="page-content">
            <div className="page-header">
                <div>
                    <h1>Stock Movements</h1>
                    <p>Track incoming and outgoing inventory transactions.</p>
                </div>

                <button
                    className="secondary-button"
                    onClick={() => {
                        setLoading(true);
                        loadData();
                    }}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="movement-stats-grid">
                <div className="movement-stat-card">
                    <div className="movement-stat-icon received">
                        <TrendingUp size={20} />
                    </div>
                    <div>
                        <span>Total Stock Received</span>
                        <h2>{analytics?.totalStockReceived ?? 0}</h2>
                        <small>Units added</small>
                    </div>
                </div>

                <div className="movement-stat-card">
                    <div className="movement-stat-icon dispatched">
                        <TrendingDown size={20} />
                    </div>
                    <div>
                        <span>Total Stock Dispatched</span>
                        <h2>{analytics?.totalStockDispatched ?? 0}</h2>
                        <small>Units removed</small>
                    </div>
                </div>

                <div className="movement-stat-card">
                    <div className="movement-stat-icon net">
                        <Package size={20} />
                    </div>
                    <div>
                        <span>Net Stock Movement</span>
                        <h2>{analytics?.netStockMovement ?? 0}</h2>
                        <small>Received minus dispatched</small>
                    </div>
                </div>

                <div className="movement-stat-card">
                    <div className="movement-stat-icon transactions">
                        <Activity size={20} />
                    </div>
                    <div>
                        <span>Total Transactions</span>
                        <h2>{analytics?.totalTransactions ?? 0}</h2>
                        <small>Recorded movements</small>
                    </div>
                </div>
            </div>

            <div className="movement-layout">
                <section className="movement-form-card">
                    <div className="section-heading">
                        <h2>Record Stock Movement</h2>
                        <p>Add incoming stock or record outgoing stock.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <label>Movement Type</label>

                        <div className="movement-type-selector">
                            <button
                                type="button"
                                className={movementType === "STOCK_IN" ? "active stock-in" : ""}
                                onClick={() => setMovementType("STOCK_IN")}
                            >
                                <ArrowDownToLine size={17} />
                                Stock In
                            </button>

                            <button
                                type="button"
                                className={movementType === "STOCK_OUT" ? "active stock-out" : ""}
                                onClick={() => setMovementType("STOCK_OUT")}
                            >
                                <ArrowUpFromLine size={17} />
                                Stock Out
                            </button>
                        </div>

                        <label htmlFor="movement-product">Select Product</label>
                        <select
                            id="movement-product"
                            value={productId}
                            onChange={(e) => setProductId(e.target.value)}
                            required
                        >
                            <option value="">Choose a product</option>
                            {products.map((product) => (
                                <option key={product.id} value={product.id}>
                                    {product.name} — {product.quantity} units available
                                </option>
                            ))}
                        </select>

                        <label htmlFor="movement-quantity">Quantity</label>
                        <input
                            id="movement-quantity"
                            type="number"
                            min="1"
                            step="1"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            placeholder="Enter quantity"
                            required
                        />

                        <label htmlFor="movement-note">Note (Optional)</label>
                        <textarea
                            id="movement-note"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="e.g. Supplier delivery, customer order..."
                            rows={3}
                        />

                        {error && <div className="movement-message error">{error}</div>}
                        {success && <div className="movement-message success">{success}</div>}

                        <button
                            type="submit"
                            className="primary-button movement-submit"
                            disabled={submitting || products.length === 0}
                        >
                            {submitting
                                ? "Recording..."
                                : `Record ${movementType === "STOCK_IN" ? "Stock In" : "Stock Out"}`}
                        </button>
                    </form>
                </section>

                <section className="movement-history-card">
                    <div className="section-heading">
                        <h2>Transaction History</h2>
                        <p>{movements.length} recorded movements</p>
                    </div>

                    {movements.length === 0 ? (
                        <div className="empty-movements">
                            <Package size={32} />
                            <h3>No movements yet</h3>
                            <p>Stock transactions will appear here once recorded.</p>
                        </div>
                    ) : (
                        <div className="movement-table-wrapper">
                            <table className="movement-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Type</th>
                                        <th>Quantity</th>
                                        <th>Stock Change</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {movements.map((movement) => (
                                        <tr key={movement.id}>
                                            <td>
                                                <strong>{movement.productName}</strong>
                                                {movement.note && (
                                                    <small className="movement-note">
                                                        {movement.note}
                                                    </small>
                                                )}
                                            </td>

                                            <td>
                                                <span
                                                    className={`movement-badge ${movement.movementType === "STOCK_IN"
                                                            ? "in"
                                                            : "out"
                                                        }`}
                                                >
                                                    {movement.movementType === "STOCK_IN"
                                                        ? "Stock In"
                                                        : "Stock Out"}
                                                </span>
                                            </td>

                                            <td>
                                                <strong
                                                    className={
                                                        movement.movementType === "STOCK_IN"
                                                            ? "quantity-in"
                                                            : "quantity-out"
                                                    }
                                                >
                                                    {movement.movementType === "STOCK_IN" ? "+" : "-"}
                                                    {movement.quantity}
                                                </strong>
                                            </td>

                                            <td>
                                                {movement.stockBefore} → {movement.stockAfter}
                                            </td>

                                            <td>
                                                {new Date(movement.createdAt).toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
