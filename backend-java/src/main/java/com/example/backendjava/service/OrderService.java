package com.example.backendjava.service;

import com.example.backendjava.dto.CheckoutRequest;
import com.example.backendjava.dto.OrderDTO;
import com.example.backendjava.dto.OrderItemDTO;
import com.example.backendjava.entity.*;
import com.example.backendjava.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartService cartService;
    private final com.example.backendjava.repository.UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public OrderDTO checkout(Long userId, CheckoutRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Get Cart from DB (or redis via service)
        com.example.backendjava.dto.CartDTO cartDTO = cartService.getCart(userId);
        if (cartDTO.getItems() == null || cartDTO.getItems().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(request.getShippingAddress());
        order.setPhone(request.getPhone());
        order.setItems(new ArrayList<>());

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (com.example.backendjava.dto.CartItemDTO itemDTO : cartDTO.getItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            
            Product product = new Product();
            product.setId(itemDTO.getProductId()); // Proxy object or fetch from DB
            orderItem.setProduct(product);
            
            orderItem.setQuantity(itemDTO.getQuantity());
            orderItem.setPrice(BigDecimal.valueOf(itemDTO.getPrice()));
            
            order.getItems().add(orderItem);
            
            totalAmount = totalAmount.add(orderItem.getPrice().multiply(BigDecimal.valueOf(orderItem.getQuantity())));
        }

        order.setTotalAmount(totalAmount);
        order = orderRepository.save(order);

        // Clear cart after checkout
        cartService.clearCart(userId);

        OrderDTO orderDTO = convertToDTO(order);
        try {
            emailService.sendOrderEmail(user.getEmail(), orderDTO, "🏥 [NutraWell] Xác Nhận Đơn Hàng Thành Công");
        } catch (Exception e) {
            System.err.println("Không thể kích hoạt luồng gửi mail xác nhận: " + e.getMessage());
        }

        return orderDTO;
    }

    @Transactional(readOnly = true)
    public List<OrderDTO> getUserOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return orders.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private OrderDTO convertToDTO(Order order) {
        List<OrderItemDTO> itemDTOs = order.getItems().stream().map(item -> OrderItemDTO.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImage(item.getProduct().getThumbnailUrl())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .build()
        ).collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .userId(order.getUser().getId())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .shippingAddress(order.getShippingAddress())
                .phone(order.getPhone())
                .customerName(order.getUser().getFullName() != null && !order.getUser().getFullName().isEmpty() 
                        ? order.getUser().getFullName() 
                        : order.getUser().getUsername())
                .createdAt(order.getCreatedAt())
                .items(itemDTOs)
                .build();
    }
}
