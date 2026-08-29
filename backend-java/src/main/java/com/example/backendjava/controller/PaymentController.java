package com.example.backendjava.controller;

import com.example.backendjava.config.VNPayConfig;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/api/payment/vnpay")
@CrossOrigin(origins = "*") // Adjust in production
public class PaymentController {

    @Autowired
    private VNPayConfig vnPayConfig;

    @GetMapping("/create-url")
    public ResponseEntity<?> createPaymentUrl(
            @RequestParam(name = "amount") long amount,
            @RequestParam(name = "orderInfo", defaultValue = "Thanh toan don hang") String orderInfo,
            HttpServletRequest request) {

        String vnp_Version = "2.1.0";
        String vnp_Command = "pay";
        String orderType = "other";
        long amountVND = amount * 100; // VNPay require amount * 100
        
        String vnp_TxnRef = vnPayConfig.getRandomNumber(8);
        String vnp_IpAddr = vnPayConfig.getIpAddress(request);
        if (vnp_IpAddr == null || vnp_IpAddr.isEmpty() || vnp_IpAddr.contains("Invalid")) {
            vnp_IpAddr = "127.0.0.1";
        }

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", vnp_Version);
        vnp_Params.put("vnp_Command", vnp_Command);
        vnp_Params.put("vnp_TmnCode", vnPayConfig.getTmnCode());
        vnp_Params.put("vnp_Amount", String.valueOf(amountVND));
        vnp_Params.put("vnp_CurrCode", "VND");
        // vnp_Params.put("vnp_BankCode", "VNPAYQR"); // Uncomment if you want to force QR code directly
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", orderInfo);
        vnp_Params.put("vnp_OrderType", orderType);
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        vnp_Params.put("vnp_IpAddr", vnp_IpAddr);

        TimeZone tz = TimeZone.getTimeZone("Asia/Ho_Chi_Minh");
        Calendar cld = Calendar.getInstance(tz);
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(tz);
        String vnp_CreateDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);
        
        cld.add(Calendar.MINUTE, 15);
        String vnp_ExpireDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);

        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);
        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = (String) itr.next();
            String fieldValue = (String) vnp_Params.get(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                if (hashData.length() > 0) {
                    hashData.append('&');
                    query.append('&');
                }
                // Build hash data using standard Java URLEncoder.encode (with '+' for spaces!)
                String hashKey = URLEncoder.encode(fieldName, StandardCharsets.UTF_8);
                String hashValue = URLEncoder.encode(fieldValue, StandardCharsets.UTF_8);
                hashData.append(hashKey);
                hashData.append('=');
                hashData.append(hashValue);
                
                // Build query using URL-encoded key and value (replacing '+' with '%20' for browser redirection)
                String encodedKey = hashKey.replace("+", "%20");
                String encodedValue = hashValue.replace("+", "%20");
                query.append(encodedKey);
                query.append('=');
                query.append(encodedValue);
            }
        }
        
        System.out.println("VNPay HashData: " + hashData.toString());
        String queryUrl = query.toString();
        String vnp_SecureHash = vnPayConfig.hmacSHA512(vnPayConfig.getHashSecret(), hashData.toString());
        queryUrl += "&vnp_SecureHash=" + vnp_SecureHash;
        String paymentUrl = vnPayConfig.getPayUrl() + "?" + queryUrl;
        System.out.println("VNPay Payment URL: " + paymentUrl);

        Map<String, String> result = new HashMap<>();
        result.put("status", "ok");
        result.put("message", "Successfully created payment url");
        result.put("url", paymentUrl);

        return ResponseEntity.ok(result);
    }
    
    @GetMapping("/ipn")
    public ResponseEntity<?> handleIpn(HttpServletRequest request) {
        Map<String, String> fields = new HashMap<>();
        for (Enumeration<String> params = request.getParameterNames(); params.hasMoreElements();) {
            String fieldName = params.nextElement();
            String fieldValue = request.getParameter(fieldName);
            if ((fieldValue != null) && (fieldValue.length() > 0)) {
                fields.put(fieldName, fieldValue);
            }
        }
        
        String vnp_SecureHash = request.getParameter("vnp_SecureHash");
        if (fields.containsKey("vnp_SecureHashType")) {
            fields.remove("vnp_SecureHashType");
        }
        if (fields.containsKey("vnp_SecureHash")) {
            fields.remove("vnp_SecureHash");
        }
        String signValue = vnPayConfig.hashAllFields(fields);
        System.out.println("VNPay IPN calculated sign: " + signValue);
        System.out.println("VNPay IPN received hash: " + vnp_SecureHash);

        if (signValue.equalsIgnoreCase(vnp_SecureHash)) {
            // Verify checksum ok
            boolean checkOrderId = true; // TODO: Check if vnp_TxnRef exists in database
            boolean checkAmount = true; // TODO: Check if vnp_Amount matches order amount * 100
            boolean checkOrderStatus = true; // TODO: Check if order status is PENDING
            
            if(checkOrderId) {
                if(checkAmount) {
                    if(checkOrderStatus) {
                        if ("00".equals(request.getParameter("vnp_ResponseCode"))) {
                            // TODO: Update order status to PAID
                            System.out.println("Thanh toan thanh cong cho don hang: " + request.getParameter("vnp_TxnRef"));
                        } else {
                            // TODO: Update order status to FAILED
                            System.out.println("Thanh toan that bai cho don hang: " + request.getParameter("vnp_TxnRef"));
                        }
                        return ResponseEntity.ok("{\"RspCode\":\"00\",\"Message\":\"Confirm Success\"}");
                    } else {
                        return ResponseEntity.ok("{\"RspCode\":\"02\",\"Message\":\"Order already confirmed\"}");
                    }
                } else {
                    return ResponseEntity.ok("{\"RspCode\":\"04\",\"Message\":\"Invalid Amount\"}");
                }
            } else {
                return ResponseEntity.ok("{\"RspCode\":\"01\",\"Message\":\"Order not found\"}");
            }
        } else {
            System.err.println("VNPay Checksum verification failed!");
            return ResponseEntity.ok("{\"RspCode\":\"97\",\"Message\":\"Invalid Checksum\"}");
        }
    }
}
