package com.brewflow.brewflow.controller;

import com.brewflow.brewflow.dto.InventoryMovementRequest;
import com.brewflow.brewflow.dto.InventoryMovementResponse;
import com.brewflow.brewflow.service.InventoryMovementService;
import com.brewflow.brewflow.dto.MovementAnalyticsResponse;
import com.brewflow.brewflow.dto.DailyMovementAnalytics;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory/movements")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:8081"
})
public class InventoryMovementController {

    private final InventoryMovementService movementService;

    public InventoryMovementController(
            InventoryMovementService movementService) {
        this.movementService = movementService;
    }

    @PostMapping
    public InventoryMovementResponse recordMovement(
            @Valid @RequestBody InventoryMovementRequest request) {

        return movementService.recordMovement(request);
    }

    @GetMapping
    public List<InventoryMovementResponse> getAllMovements() {

        return movementService.getAllMovements();
    }

    @GetMapping("/product/{productId}")
    public List<InventoryMovementResponse> getMovementsByProduct(
            @PathVariable Long productId) {

        return movementService.getMovementsByProduct(productId);
    }

    @GetMapping("/analytics")
    public MovementAnalyticsResponse getMovementAnalytics() {
        return movementService.getMovementAnalytics();
    }

    @GetMapping("/analytics/daily")
    public List<DailyMovementAnalytics> getDailyMovementAnalytics() {
        return movementService.getDailyMovementAnalytics();
    }
}