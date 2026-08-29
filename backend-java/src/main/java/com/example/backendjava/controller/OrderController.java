package com.example.backendjava.controller;

import com.example.backendjava.dto.CheckoutRequest;
import com.example.backendjava.dto.OrderDTO;
import com.example.backendjava.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*", maxAge = 3600)
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    private Long getUserId(Authentication authentication) {
        if (authentication == null) {
            throw new RuntimeException("Unauthorized");
        }
        return Long.parseLong(authentication.getName()); // if subject is ID
    }

    @PostMapping("/checkout")
    public ResponseEntity<OrderDTO> checkout(Authentication authentication, @RequestBody CheckoutRequest request) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(orderService.checkout(userId, request));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderDTO>> getMyOrders(Authentication authentication) {
        Long userId = getUserId(authentication);
        return ResponseEntity.ok(orderService.getUserOrders(userId));
    }
}
