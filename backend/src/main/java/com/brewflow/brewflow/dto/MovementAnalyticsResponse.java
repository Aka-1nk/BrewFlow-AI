package com.brewflow.brewflow.dto;

import java.util.List;

public record MovementAnalyticsResponse(
        Long totalStockReceived,
        Long totalStockDispatched,
        Long netStockMovement,
        Long totalTransactions,
        List<InventoryMovementResponse> recentMovements
) {}