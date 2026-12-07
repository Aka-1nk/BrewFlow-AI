package com.brewflow.brewflow.dto;

import java.math.BigDecimal;

public record CategoryInventory(
        String category,
        Long totalUnits,
        Long productCount,
        BigDecimal inventoryValue
) {
}