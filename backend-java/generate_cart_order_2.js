const fs = require('fs');
const path = require('path');

const baseDir = 'd:/PTHTTTDT/backend-java/src/main/java/com/example/backendjava';

const files = {
  'config/RedisConfig.java': `package com.example.backendjava.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

@Configuration
public class RedisConfig {

    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());
        
        return template;
    }
}
`,
  'service/CartService.java': `package com.example.backendjava.service;

import com.example.backendjava.dto.AddToCartRequest;
import com.example.backendjava.dto.CartDTO;
import com.example.backendjava.dto.CartItemDTO;
import com.example.backendjava.entity.Cart;
import com.example.backendjava.entity.CartItem;
import com.example.backendjava.entity.Product;
import com.example.backendjava.entity.User;
import com.example.backendjava.repository.CartRepository;
import com.example.backendjava.repository.ProductRepository;
import com.example.backendjava.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String CART_CACHE_KEY_PREFIX = "cart:user:";

    @Transactional
    public CartDTO addToCart(Long userId, AddToCartRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart == null) {
            cart = new Cart();
            cart.setUser(user);
            cart.setItems(new ArrayList<>());
            cart = cartRepository.save(cart);
        }

        Optional<CartItem> existingItemOpt = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst();

        if (existingItemOpt.isPresent()) {
            CartItem existingItem = existingItemOpt.get();
            existingItem.setQuantity(existingItem.getQuantity() + request.getQuantity());
        } else {
            CartItem newItem = new CartItem();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(request.getQuantity());
            cart.getItems().add(newItem);
        }

        cart = cartRepository.save(cart);

        CartDTO cartDTO = convertToDTO(cart);
        
        // Save to Redis
        redisTemplate.opsForValue().set(CART_CACHE_KEY_PREFIX + userId, cartDTO, 7, TimeUnit.DAYS);

        return cartDTO;
    }

    @Transactional(readOnly = true)
    public CartDTO getCart(Long userId) {
        // Try get from Redis first
        Object cachedCart = redisTemplate.opsForValue().get(CART_CACHE_KEY_PREFIX + userId);
        if (cachedCart != null && cachedCart instanceof CartDTO) {
            return (CartDTO) cachedCart;
        }

        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart == null) {
            CartDTO emptyCart = CartDTO.builder().userId(userId).items(new ArrayList<>()).build();
            redisTemplate.opsForValue().set(CART_CACHE_KEY_PREFIX + userId, emptyCart, 7, TimeUnit.DAYS);
            return emptyCart;
        }

        CartDTO cartDTO = convertToDTO(cart);
        redisTemplate.opsForValue().set(CART_CACHE_KEY_PREFIX + userId, cartDTO, 7, TimeUnit.DAYS);
        return cartDTO;
    }

    @Transactional
    public CartDTO updateItemQuantity(Long userId, Long productId, int quantity) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        Optional<CartItem> itemOpt = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(productId))
                .findFirst();

        if (itemOpt.isPresent()) {
            if (quantity <= 0) {
                cart.getItems().remove(itemOpt.get());
            } else {
                itemOpt.get().setQuantity(quantity);
            }
            cart = cartRepository.save(cart);
        }

        CartDTO cartDTO = convertToDTO(cart);
        redisTemplate.opsForValue().set(CART_CACHE_KEY_PREFIX + userId, cartDTO, 7, TimeUnit.DAYS);
        return cartDTO;
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = cartRepository.findByUserId(userId).orElse(null);
        if (cart != null) {
            cart.getItems().clear();
            cartRepository.save(cart);
        }
        redisTemplate.delete(CART_CACHE_KEY_PREFIX + userId);
    }

    private CartDTO convertToDTO(Cart cart) {
        List<CartItemDTO> itemDTOs = cart.getItems().stream().map(item -> CartItemDTO.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productImage(item.getProduct().getThumbnailUrl())
                .price(item.getProduct().getPrice().doubleValue())
                .quantity(item.getQuantity())
                .build()
        ).collect(Collectors.toList());

        return CartDTO.builder()
                .id(cart.getId())
                .userId(cart.getUser().getId())
                .items(itemDTOs)
                .build();
    }
}
`,
  'controller/CartController.java': `package com.example.backendjava.controller;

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
`,
  'service/OrderService.java': `package com.example.backendjava.service;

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

        return convertToDTO(order);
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
                .createdAt(order.getCreatedAt())
                .items(itemDTOs)
                .build();
    }
}
`,
  'controller/OrderController.java': `package com.example.backendjava.controller;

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
`
};

for (const [relPath, content] of Object.entries(files)) {
  const fullPath = path.join(baseDir, relPath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content);
  console.log('Created:', fullPath);
}
