package com.brewflow.brewflow.dto;

public record InventoryRiskResponse(
        Long productId,
        String productName,
        Integer quantity,
        Integer reorderLevel,
        Double stockRatio,
        String risk
) {
}