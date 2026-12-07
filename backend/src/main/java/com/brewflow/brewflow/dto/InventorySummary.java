package com.brewflow.brewflow.dto;

import java.math.BigDecimal;

public record InventorySummary(
        Long totalProductTypes,
        Long totalUnits,
        Long lowStockCount,
        BigDecimal totalInventoryValue
) {
}