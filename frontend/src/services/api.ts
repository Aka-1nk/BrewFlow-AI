
import axios from "axios";

const api = axios.create({
    baseURL: "/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Dashboard analytics
export const getInventorySummary = () =>
    api.get("/analytics/summary");

export const getCategoryInventory = () =>
    api.get("/analytics/categories");

// Products
export const getProducts = () =>
    api.get("/products");

export const getLowStockProducts = () =>
    api.get("/products/low-stock");

export const addProduct = (product: {
    name: string;
    category: string;
    quantity: number;
    reorderLevel: number;
    unitPrice: number;
}) => api.post("/products", product);

export const updateProduct = (
    id: number,
    product: {
        name: string;
        category: string;
        quantity: number;
        reorderLevel: number;
        unitPrice: number;
    }
) => api.put(`/products/${id}`, product);

export const deleteProduct = (id: number) =>
    api.delete(`/products/${id}`);

// Inventory movements
export const getMovementAnalytics = () =>
    api.get("/inventory/movements/analytics");
// Daily Movement Analytics
export const getDailyMovementAnalytics = () =>
    api.get("/inventory/movements/analytics/daily");

export const getAllMovements = () =>
    api.get("/inventory/movements");

export const getProductMovements = (productId: number) =>
    api.get(`/inventory/movements/product/${productId}`);

export const recordStockMovement = (movement: {
    productId: number;
    movementType: "STOCK_IN" | "STOCK_OUT";
    quantity: number;
    note: string;
}) => api.post("/inventory/movements", movement);

// AI Assistant
export const sendChatMessage = (question: string) =>
    api.post("/assistant/chat", { question });

// Inventory Risk Analysis
export const getInventoryRiskReport = () =>
    api.get("/assistant/risk-analysis");

export default api;
