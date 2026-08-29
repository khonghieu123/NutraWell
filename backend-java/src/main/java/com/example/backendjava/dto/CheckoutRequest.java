package com.example.backendjava.dto;

import lombok.Data;

@Data
public class CheckoutRequest {
    private String shippingAddress;
    private String phone;
}
