package com.example.backendjava.service;

import com.example.backendjava.dto.AddToCartRequest;
import com.example.backendjava.dto.CartDTO;
import com.example.backendjava.dto.CartItemDTO;
import com.example.backendjava.entity.Cart;
import com.example.backendjava.entity.CartItem;
import com.example.backendjava.entity.Product;
import com.example.backendjava.entity.User;
import com.example.backendjava.repository.CartItemRepository;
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
    private final CartItemRepository cartItemRepository;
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
            CartItem item = itemOpt.get();
            if (quantity <= 0) {
                cart.getItems().remove(item);
                item.setCart(null);
                cartItemRepository.delete(item);
            } else {
                item.setQuantity(quantity);
            }
            cart = cartRepository.save(cart);
        }

        CartDTO cartDTO = convertToDTO(cart);
        // Force update the cache in Redis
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
        // Evict key from Redis to sync with database instantly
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
