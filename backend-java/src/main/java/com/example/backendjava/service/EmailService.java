package com.example.backendjava.service;

import com.example.backendjava.dto.OrderDTO;
import com.example.backendjava.dto.OrderItemDTO;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    private String formatVND(double amount) {
        NumberFormat currencyFormat = NumberFormat.getCurrencyInstance(new Locale("vi", "VN"));
        return currencyFormat.format(amount).replace("₫", "VND");
    }

    private String getStatusLabel(String status) {
        if (status == null) return "Chờ Xác Nhận";
        switch (status.toUpperCase()) {
            case "PENDING":
                return "<span style='background-color: #fef3c7; color: #d97706; padding: 4px 10px; rounded-radius: 9999px; border-radius: 20px; font-weight: bold; font-size: 13px;'>🟡 Đang chờ xác nhận</span>";
            case "PROCESSING":
                return "<span style='background-color: #dbeafe; color: #2563eb; padding: 4px 10px; rounded-radius: 9999px; border-radius: 20px; font-weight: bold; font-size: 13px;'>🔵 Đang đóng gói sản phẩm</span>";
            case "SHIPPED":
                return "<span style='background-color: #e0e7ff; color: #4f46e5; padding: 4px 10px; rounded-radius: 9999px; border-radius: 20px; font-weight: bold; font-size: 13px;'>🚚 Đang vận chuyển</span>";
            case "DELIVERED":
                return "<span style='background-color: #dcfce7; color: #16a34a; padding: 4px 10px; rounded-radius: 9999px; border-radius: 20px; font-weight: bold; font-size: 13px;'>🟢 Giao hàng thành công</span>";
            case "CANCELLED":
                return "<span style='background-color: #fee2e2; color: #dc2626; padding: 4px 10px; rounded-radius: 9999px; border-radius: 20px; font-weight: bold; font-size: 13px;'>🔴 Đã hủy đơn hàng</span>";
            default:
                return "<span style='background-color: #f3f4f6; color: #4b5563; padding: 4px 10px; rounded-radius: 9999px; border-radius: 20px; font-weight: bold; font-size: 13px;'>" + status + "</span>";
        }
    }

    @Async
    public void sendOrderEmail(String toEmail, OrderDTO order, String subjectPrefix) {
        if (toEmail == null || toEmail.trim().isEmpty() || !toEmail.contains("@")) {
            System.out.println("Địa chỉ email người nhận không hợp lệ: " + toEmail);
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject(subjectPrefix + " #" + order.getId());

            // Build beautiful responsive medical-themed billing table
            StringBuilder itemsTable = new StringBuilder();
            itemsTable.append("<table style='width:100%; border-collapse:collapse; margin-top:20px; font-family:sans-serif;'>");
            itemsTable.append("<thead><tr style='background-color:#10b981; color:white;'>");
            itemsTable.append("<th style='padding:12px; text-align:left; border-radius: 6px 0 0 0;'>Sản phẩm</th>");
            itemsTable.append("<th style='padding:12px; text-align:center;'>Số lượng</th>");
            itemsTable.append("<th style='padding:12px; text-align:right;'>Đơn giá</th>");
            itemsTable.append("<th style='padding:12px; text-align:right; border-radius: 0 6px 0 0;'>Thành tiền</th>");
            itemsTable.append("</tr></thead><tbody>");

            for (OrderItemDTO item : order.getItems()) {
                double price = item.getPrice().doubleValue();
                double lineTotal = price * item.getQuantity();
                itemsTable.append("<tr style='border-bottom: 1px solid #e5e7eb;'>");
                itemsTable.append("<td style='padding:12px; text-align:left; font-weight:bold; color:#1f2937;'>").append(item.getProductName()).append("</td>");
                itemsTable.append("<td style='padding:12px; text-align:center; color:#4b5563;'>").append(item.getQuantity()).append("</td>");
                itemsTable.append("<td style='padding:12px; text-align:right; color:#4b5563;'>").append(formatVND(price)).append("</td>");
                itemsTable.append("<td style='padding:12px; text-align:right; font-weight:bold; color:#10b981;'>").append(formatVND(lineTotal)).append("</td>");
                itemsTable.append("</tr>");
            }
            itemsTable.append("</tbody></table>");

            String htmlTemplate = "<!DOCTYPE html>"
                    + "<html>"
                    + "<head>"
                    + "  <meta charset='utf-8'>"
                    + "  <meta name='viewport' content='width=device-width, initial-scale=1.0'>"
                    + "</head>"
                    + "<body style='margin:0; padding:0; background-color:#f0fdf4; font-family:sans-serif; color:#1f2937;'>"
                    + "  <div style='max-width:600px; margin:30px auto; background-color:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05); border: 1px solid #d1fae5;'>"
                    + "    <!-- Banner Header -->"
                    + "    <div style='background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding:40px 30px; text-align:center; color:#ffffff;'>"
                    + "      <h1 style='margin:0; font-size:28px; font-weight:bold; letter-spacing:0.5px;'>🏥 NutraWell</h1>"
                    + "      <p style='margin:10px 0 0 0; font-size:16px; opacity:0.9;'>Hệ Thống Phân Phối Dược Phẩm & Thực Phẩm Chức Năng</p>"
                    + "    </div>"
                    + "    "
                    + "    <!-- Body Content -->"
                    + "    <div style='padding:35px 30px;'>"
                    + "      <h2 style='margin-top:0; color:#065f46; font-size:22px;'>Kính chào quý khách, " + order.getCustomerName() + "!</h2>"
                    + "      <p style='font-size:15px; color:#4b5563; line-height:1.6;'>"
                    + "        Cảm ơn bạn đã lựa chọn chăm sóc sức khỏe cùng **NutraWell**. Dưới đây là thông tin cập nhật trạng thái đơn hàng của quý khách:"
                    + "      </p>"
                    + "      "
                    + "      <!-- Info Box -->"
                    + "      <div style='background-color:#f9fafb; border-left:4px solid #10b981; padding:20px; border-radius:0 8px 8px 0; margin:25px 0; font-size:14px;'>"
                    + "        <div style='margin-bottom:8px;'><b>Mã đơn hàng:</b> <span style='font-family:monospace; color:#065f46; font-size:15px; font-weight:bold;'>#" + order.getId() + "</span></div>"
                    + "        <div style='margin-bottom:8px;'><b>Trạng thái:</b> " + getStatusLabel(order.getStatus()) + "</div>"
                    + "        <div style='margin-bottom:8px;'><b>Người nhận:</b> " + order.getCustomerName() + "</div>"
                    + "        <div style='margin-bottom:8px;'><b>Số điện thoại:</b> " + order.getPhone() + "</div>"
                    + "        <div><b>Địa chỉ giao hàng:</b> " + order.getShippingAddress() + "</div>"
                    + "      </div>"
                    + "      "
                    + "      <!-- Items Table -->"
                    + "      <h3 style='margin:30px 0 10px 0; color:#065f46; border-bottom: 2px solid #e5e7eb; padding-bottom:8px; font-size:16px;'>Chi tiết hóa đơn mua hàng</h3>"
                    +        itemsTable.toString()
                    + "      "
                    + "      <!-- Grand Total -->"
                    + "      <div style='margin-top:25px; text-align:right; font-size:18px; color:#1f2937;'>"
                    + "        Tổng giá trị đơn hàng: <span style='font-size:22px; font-weight:bold; color:#10b981;'>" + formatVND(order.getTotalAmount().doubleValue()) + "</span>"
                    + "      </div>"
                    + "      "
                    + "      <!-- Tracking CTA -->"
                    + "      <div style='text-align:center; margin:35px 0 15px 0;'>"
                    + "        <a href='http://localhost:3000/orders' target='_blank' style='display:inline-block; background-color:#10b981; color:#ffffff; font-weight:bold; text-decoration:none; padding:15px 35px; border-radius:50px; box-shadow:0 4px 6px -1px rgba(16,185,129,0.2), 0 2px 4px -1px rgba(16,185,129,0.1); font-size:15px;'>Xem chi tiết đơn hàng của bạn</a>"
                    + "      </div>"
                    + "    </div>"
                    + "    "
                    + "    <!-- Footer Section -->"
                    + "    <div style='background-color:#f9fafb; padding:30px; text-align:center; border-top:1px solid #f0fdf4; font-size:12px; color:#6b7280;'>"
                    + "      <p style='margin:0 0 10px 0; font-weight:bold; color:#374151;'>🏥 NutraWell — Dược Phẩm Vì Sức Khỏe Cộng Đồng</p>"
                    + "      <p style='margin:0 0 10px 0;'>Hotline hỗ trợ: 1900 6789 | Email: khongminhhieu0708@gmail.com</p>"
                    + "      <p style='margin:0;'>Bản quyền thuộc về Nhóm phát triển NutraWell © 2026. Mọi quyền được bảo lưu.</p>"
                    + "    </div>"
                    + "  </div>"
                    + "</body>"
                    + "</html>";

            helper.setText(htmlTemplate, true);
            mailSender.send(message);
            System.out.println("Email gửi thành công tới " + toEmail + " cho đơn hàng #" + order.getId());
        } catch (Exception e) {
            System.err.println("Gặp lỗi khi gửi email cho đơn hàng #" + order.getId() + ": " + e.getMessage());
            e.printStackTrace();
        }
    }
}
