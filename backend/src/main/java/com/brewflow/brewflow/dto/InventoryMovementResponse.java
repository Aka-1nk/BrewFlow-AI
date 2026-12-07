package com.brewflow.brewflow.dto;

import com.brewflow.brewflow.entity.MovementType;
import java.time.LocalDateTime;

public record InventoryMovementResponse(
        Long id,
        Long productId,
        String productName,
        MovementType movementType,
        Integer quantity,
        Integer stockBefore,
        Integer stockAfter,
        String note,
        LocalDateTime createdAt
) {}