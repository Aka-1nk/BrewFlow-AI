
import { useEffect, useMemo, useState } from "react";
import { Search, Package, Plus, Pencil, X, Trash2 } from "lucide-react";
import { getProducts, addProduct, updateProduct, deleteProduct } from "../services/api";

interface Product {
    id: number;
    name: string;
    category: string;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
}

interface ProductForm {
    name: string;
    category: string;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
}

const emptyForm: ProductForm = {
    name: "",
    category: "",
    quantity: 0,
    reorderLevel: 5,
    unitPrice: 0,
};

function Inventory() {
    const [products, setProducts] = useState<Product[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form, setForm] = useState<ProductForm>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const loadProducts = async () => {
        try {
            const response = await getProducts();
            setProducts(response.data);
            setError("");
        } catch (err) {
            console.error("Could not load products:", err);
            setError("Unable to load inventory. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    const filteredProducts = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return products;

        return products.filter((product) =>
            product.name.toLowerCase().includes(term) ||
            product.category.toLowerCase().includes(term)
        );
    }, [products, search]);

    const lowStockCount = products.filter(
        (product) => product.quantity <= product.reorderLevel
    ).length;
    const duplicateProduct = products.find((product) => {
        const sameName =
            product.name.trim().toLowerCase() ===
            form.name.trim().toLowerCase();

        const sameCategory =
            product.category.trim().toLowerCase() ===
            form.category.trim().toLowerCase();

        const isDifferentProduct =
            product.id !== editingProduct?.id;

        return (
            sameName &&
            sameCategory &&
            isDifferentProduct &&
            form.name.trim() !== "" &&
            form.category.trim() !== ""
        );
    });
    const openAddModal = () => {
        setEditingProduct(null);
        setForm(emptyForm);
        setFormError("");
        setModalOpen(true);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);

        setForm({
            name: product.name,
            category: product.category,
            quantity: product.quantity,
            reorderLevel: product.reorderLevel,
            unitPrice: product.unitPrice,
        });

        setFormError("");
        setModalOpen(true);
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setFormError("");

        if (!form.name.trim() || !form.category.trim()) {
            setFormError("Product name and category are required.");
            return;
        }

        if (
            !Number.isInteger(form.quantity) ||
            form.quantity < 0 ||
            !Number.isInteger(form.reorderLevel) ||
            form.reorderLevel < 0 ||
            !Number.isFinite(form.unitPrice) ||
            form.unitPrice < 0
        ) {
            setFormError("Enter valid non-negative stock levels and price.");
            return;
        }

        setSaving(true);

        try {
            const productData = {
                ...form,
                name: form.name.trim(),
                category: form.category.trim(),
            };

            if (editingProduct) {
                await updateProduct(editingProduct.id, productData);
            } else {
                await addProduct(productData);
            }

            setModalOpen(false);
            setForm(emptyForm);
            setEditingProduct(null);

            await loadProducts();
        } catch (err: any) {
            console.error("Product save failed:", err.response?.data || err);

            const responseData = err.response?.data;

            setFormError(
                responseData?.message ||
                responseData?.detail ||
                responseData?.error ||
                (err.response
                    ? `Request failed with status ${err.response.status}`
                    : "Could not connect to the backend. Check whether Spring Boot is running.")
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (product: Product) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            await deleteProduct(product.id);
            await loadProducts();
        } catch (err: any) {
            window.alert(
                err.response?.data?.message ||
                "Could not delete product. Products with stock movement history cannot be deleted."
            );
        }
    };

    if (loading) {
        return <div className="loading">Loading inventory...</div>;
    }

    if (error) {
        return <div className="error">{error}</div>;
    }

    return (
        <main className="dashboard inventory-page">
            <header className="dashboard-header">
                <div>
                    <p className="eyebrow">WORKSPACE / INVENTORY</p>
                    <h1>Inventory</h1>
                    <p className="subtitle">
                        Monitor and manage your beverage products.
                    </p>
                </div>

                <button className="primary-button" onClick={openAddModal}>
                    <Plus size={17} />
                    Add product
                </button>
            </header>

            <section className="inventory-overview">
                <div className="inventory-overview-card">
                    <Package size={21} />
                    <div>
                        <span>Total products</span>
                        <strong>{products.length}</strong>
                    </div>
                </div>

                <div className="inventory-overview-card">
                    <div>
                        <span>Low-stock products</span>
                        <strong>{lowStockCount}</strong>
                    </div>
                </div>

                <div className="inventory-overview-card">
                    <div>
                        <span>Total units</span>
                        <strong>
                            {products.reduce(
                                (total, product) => total + product.quantity,
                                0
                            ).toLocaleString("en-IN")}
                        </strong>
                    </div>
                </div>
            </section>

            <section className="panel inventory-panel">
                <div className="inventory-toolbar">
                    <div>
                        <h3>All products</h3>
                        <p>Your current inventory records</p>
                    </div>

                    <div className="search-box">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search products or categories..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>
                </div>

                <div className="table-wrapper">
                    <table className="inventory-table">
                        <thead>
                            <tr>
                                <th>PRODUCT</th>
                                <th>CATEGORY</th>
                                <th>AVAILABLE STOCK</th>
                                <th>REORDER LEVEL</th>
                                <th>UNIT PRICE</th>
                                <th>STATUS</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredProducts.map((product) => {
                                const isLowStock =
                                    product.quantity <= product.reorderLevel;

                                return (
                                    <tr key={product.id}>
                                        <td>
                                            <strong>{product.name}</strong>
                                            <span className="product-id">
                                                ID: {product.id}
                                            </span>
                                        </td>

                                        <td>{product.category}</td>
                                        <td><strong>{product.quantity}</strong></td>
                                        <td>{product.reorderLevel}</td>
                                        <td>
                                            ₹{product.unitPrice.toLocaleString("en-IN")}
                                        </td>

                                        <td>
                                            <span className={
                                                isLowStock
                                                    ? "stock-badge low"
                                                    : "stock-badge healthy"
                                            }>
                                                {isLowStock ? "Low stock" : "In stock"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="product-actions">
                                                <button
                                                    className="icon-button"
                                                    title="Edit product"
                                                    onClick={() => openEditModal(product)}
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="icon-button delete-button"
                                                    title="Delete product"
                                                    onClick={() => handleDelete(product)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {filteredProducts.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="no-products">
                                        No matching products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="table-footer">
                    Showing {filteredProducts.length} of {products.length} products
                </div>
            </section>

            {modalOpen && (
                <div className="modal-overlay">
                    <div className="product-modal">
                        <div className="modal-header">
                            <div>
                                <h2>
                                    {editingProduct ? "Edit product" : "Add new product"}
                                </h2>
                                <p>
                                    {editingProduct
                                        ? "Update product information."
                                        : "Enter the details of your new product."}
                                </p>
                            </div>

                            <button
                                className="icon-button"
                                onClick={() => setModalOpen(false)}
                                type="button"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <label>Product name</label>
                            <input
                                required
                                value={form.name}
                                onChange={(e) =>
                                    setForm({ ...form, name: e.target.value })
                                }
                                placeholder="e.g. Premium Lager"
                            />

                            <label>Category</label>
                            <input
                                required
                                value={form.category}
                                onChange={(e) =>
                                    setForm({ ...form, category: e.target.value })
                                }
                                placeholder="e.g. Beer"
                            />

                            {duplicateProduct && (
                                <p className="form-error">
                                    A product named "{form.name.trim()}" already exists
                                    in the "{form.category.trim()}" category.
                                    Please choose a different name or category.
                                </p>
                            )}
                             <label>
                                {editingProduct ? "Current stock (read-only)" : "Opening stock"}
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                required
                                disabled={!!editingProduct}
                                value={form.quantity}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        quantity: Number(e.target.value),
                                    })
                                }
                            />

                            {editingProduct && (
                                <p className="field-hint">
                                    Use Stock Movements to change product quantity.
                                </p>
                            )}

                            <label>Reorder level</label>
                            <input
                                type="number"
                                min="0"
                                step="1"
                                required
                                value={form.reorderLevel}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        reorderLevel: Number(e.target.value),
                                    })
                                }
                            />

                            <label>Unit price (₹)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                required
                                value={form.unitPrice}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        unitPrice: Number(e.target.value),
                                    })
                                }
                            />

                            {formError && (
                                <p className="form-error">{formError}</p>
                            )}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() => setModalOpen(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={saving || !!duplicateProduct}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingProduct
                                            ? "Save changes"
                                            : "Create product"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </main>
    );
}

export default Inventory;
