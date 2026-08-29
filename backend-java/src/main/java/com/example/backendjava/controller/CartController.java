package com.example.backendjava.controller;

import com.example.backendjava.dto.AddToCartRequest;
import com.example.backendjava.dto.CartDTO;
import com.example.backendjava.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    // Helper method to get user ID from token
    private Long getUserId(Authentication authentication) {
        if (authentication == null) {
            throw new RuntimeException("Unauthorized");
        }
        // Assuming the principal is the username or UserDetails, but we need ID.
        // Or if you store ID in claims, you get it. For now, let's just get it from DB or Context.
        // As a shortcut, if you have User entity, you might need UserRepository.
        return Long.parseLong(authentication.getName()); // if subject is ID
    }

    @GetMapping
    public ResponseEntity<CartDTO> getCart(Authentication authentication) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(cartService.getCart(userId));
    }

    @PostMapping("/add")
    public ResponseEntity<CartDTO> addToCart(Authentication authentication, @RequestBody AddToCartRequest request) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(cartService.addToCart(userId, request));
    }

    @PutMapping("/update/{productId}")
    public ResponseEntity<CartDTO> updateQuantity(Authentication authentication, @PathVariable Long productId, @RequestParam int quantity) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(cartService.updateItemQuantity(userId, productId, quantity));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Void> clearCart(Authentication authentication) {
        Long userId = getUserId(authentication);
        cartService.clearCart(userId);
        return ResponseEntity.ok().build();
    }
}
