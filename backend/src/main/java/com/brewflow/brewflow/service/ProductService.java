
package com.brewflow.brewflow.service;

import com.brewflow.brewflow.entity.InventoryMovement;
import com.brewflow.brewflow.entity.MovementType;
import com.brewflow.brewflow.entity.Product;
import com.brewflow.brewflow.repository.InventoryMovementRepository;
import com.brewflow.brewflow.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final InventoryMovementRepository movementRepository;

    public ProductService(
            ProductRepository productRepository,
            InventoryMovementRepository movementRepository) {

        this.productRepository = productRepository;
        this.movementRepository = movementRepository;
    }

    @Transactional(readOnly = true)
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    @Transactional
    public Product addProduct(Product product) {

        product.setId(null);

        normalizeProductDetails(product);

        if (productRepository.existsByNameIgnoreCaseAndCategoryIgnoreCase(
                product.getName(), product.getCategory())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A product with this name already exists "
                            + "in this category."
            );
        }

        if (product.getQuantity() == null) {
            product.setQuantity(0);
        }

        Product savedProduct = productRepository.save(product);

        // Record the initial quantity as opening stock.
        if (savedProduct.getQuantity() > 0) {

            InventoryMovement openingMovement =
                    new InventoryMovement();

            openingMovement.setProduct(savedProduct);
            openingMovement.setMovementType(MovementType.STOCK_IN);
            openingMovement.setQuantity(savedProduct.getQuantity());
            openingMovement.setStockBefore(0);
            openingMovement.setStockAfter(savedProduct.getQuantity());
            openingMovement.setNote("Opening stock");

            movementRepository.save(openingMovement);
        }

        return savedProduct;
    }

    @Transactional
    public Product updateProduct(Long id, Product updatedProduct) {

        Product existing = productRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));

        normalizeProductDetails(updatedProduct);

        if (productRepository
                .existsByNameIgnoreCaseAndCategoryIgnoreCaseAndIdNot(
                        updatedProduct.getName(),
                        updatedProduct.getCategory(),
                        id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another product with this name already exists "
                            + "in this category."
            );
        }

        existing.setName(updatedProduct.getName());
        existing.setCategory(updatedProduct.getCategory());

        // Quantity is deliberately not updated here.
        // Use the inventory movement API to change stock.

        existing.setReorderLevel(updatedProduct.getReorderLevel());
        existing.setUnitPrice(updatedProduct.getUnitPrice());

        return productRepository.save(existing);
    }

    private void normalizeProductDetails(Product product) {

        if (product.getName() == null
                || product.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product name is required."
            );
        }

        if (product.getCategory() == null
                || product.getCategory().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category is required."
            );
        }

        product.setName(product.getName().trim());
        product.setCategory(product.getCategory().trim());
    }

    @Transactional
    public void deleteProduct(Long id) {

        Product existing = getProductById(id);

        // Preserve products that have an inventory audit history.
        if (movementRepository.existsByProductId(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This product has inventory movement history "
                            + "and cannot be deleted."
            );
        }

        productRepository.delete(existing);
    }

    @Transactional(readOnly = true)
    public List<Product> getLowStockProducts() {
        return productRepository.findLowStockProducts();
    }
}
