package com.brewflow.brewflow.service;

import com.brewflow.brewflow.dto.InventoryMovementRequest;
import com.brewflow.brewflow.dto.InventoryMovementResponse;
import com.brewflow.brewflow.entity.InventoryMovement;
import com.brewflow.brewflow.entity.MovementType;
import com.brewflow.brewflow.entity.Product;
import com.brewflow.brewflow.repository.InventoryMovementRepository;
import com.brewflow.brewflow.repository.ProductRepository;
import com.brewflow.brewflow.dto.MovementAnalyticsResponse;
import com.brewflow.brewflow.dto.DailyMovementAnalytics;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class InventoryMovementService {

    private final InventoryMovementRepository movementRepository;
    private final ProductRepository productRepository; 

    @Transactional(readOnly = true)
public List<DailyMovementAnalytics> getDailyMovementAnalytics() {

    return movementRepository.getDailyMovementAnalytics()
            .stream()
            .map(row -> new DailyMovementAnalytics(
                    ((java.sql.Date) row[0]).toLocalDate(),
                    ((Number) row[1]).longValue(),
                    ((Number) row[2]).longValue()
            ))
            .toList();
}

    public MovementAnalyticsResponse getMovementAnalytics() {

        Long stockReceived =
            movementRepository.getTotalQuantityByType(
                    MovementType.STOCK_IN);

        Long stockDispatched =
            movementRepository.getTotalQuantityByType(
                    MovementType.STOCK_OUT);

        Long netMovement = stockReceived - stockDispatched;

        Long totalTransactions = movementRepository.count();

        List<InventoryMovementResponse> recentMovements =
            movementRepository
                    .findTop10ByOrderByCreatedAtDesc()
                    .stream()
                    .map(this::convertToResponse)
                    .toList();

        return new MovementAnalyticsResponse(
            stockReceived,
            stockDispatched,
            netMovement,
            totalTransactions,
            recentMovements
    );
}

    public InventoryMovementService(
            InventoryMovementRepository movementRepository,
            ProductRepository productRepository) {

        this.movementRepository = movementRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public InventoryMovementResponse recordMovement(
            InventoryMovementRequest request) {

        Product product = productRepository
            .findByIdForUpdate(request.productId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Product not found"
        ));

        int currentStock = product.getQuantity();
        int movementQuantity = request.quantity();

        int newStock;

        if (request.movementType() == MovementType.STOCK_IN) {

            newStock = Math.addExact(
                    currentStock,
                    movementQuantity
            );

        } else {

            if (movementQuantity > currentStock) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Insufficient stock. Available quantity: "
                                + currentStock
                );
            }

            newStock = currentStock - movementQuantity;
        }

        // Update the product's current quantity.
        product.setQuantity(newStock);
        productRepository.save(product);

        // Create the movement history record.
        InventoryMovement movement = new InventoryMovement();

        movement.setProduct(product);
        movement.setMovementType(request.movementType());
        movement.setQuantity(movementQuantity);
        movement.setStockBefore(currentStock);
        movement.setStockAfter(newStock);
        movement.setNote(request.note());

        InventoryMovement savedMovement =
                movementRepository.save(movement);

        return convertToResponse(savedMovement);
    }

    @Transactional(readOnly = true)
    public List<InventoryMovementResponse> getAllMovements() {

        return movementRepository
                .findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryMovementResponse> getMovementsByProduct(
            Long productId) {

        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"
            );
        }

        return movementRepository
                .findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private InventoryMovementResponse convertToResponse(
            InventoryMovement movement) {

        return new InventoryMovementResponse(
                movement.getId(),
                movement.getProduct().getId(),
                movement.getProduct().getName(),
                movement.getMovementType(),
                movement.getQuantity(),
                movement.getStockBefore(),
                movement.getStockAfter(),
                movement.getNote(),
                movement.getCreatedAt()
        );
    }
}