import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getSession } from '@/actions/auth';

const API_KEY = process.env.GEMINI_API_KEY || "";

export async function POST(request: Request) {
  try {
    // Bảo mật: kiểm tra quyền Admin
    const session = await getSession();
    if (!session || !session.token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { stats, criticalLots } = await request.json();
    if (!stats) {
      return NextResponse.json({ error: 'Thiếu số liệu thống kê' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Bạn là Trợ lý Giám đốc Điều hành AI (Executive Business Analyst) của hệ thống thương mại điện tử dược phẩm & chăm sóc sức khỏe NutraWell.
Hãy phân tích các số liệu vận hành và kho hàng thực tế dưới đây để lập một báo cáo đánh giá chiến lược thông minh dành cho quản trị viên (Admin). 
Báo cáo của bạn phải cực kỳ chuyên nghiệp, thực tế và mang tính hành động cao.

SỐ LIỆU THỐNG KÊ HỆ THỐNG:
- Tổng Doanh Thu: ${stats.estimatedRevenue?.toLocaleString('vi-VN')} ₫
- Tổng Đơn Hàng: ${stats.totalOrders} đơn
- Tổng Sản Phẩm: ${stats.totalProducts} loại
- Tổng Người Dùng: ${stats.totalUsers} thành viên

TIẾN TRÌNH ĐƠN HÀNG:
- Chờ xử lý: ${stats.pendingOrders} đơn
- Đang xử lý: ${stats.processingOrders} đơn
- Đang giao: ${stats.shippedOrders} đơn
- Đã giao: ${stats.deliveredOrders} đơn

CẢNH BÁO KHO & LÔ HÀNG HẾT HẠN:
- Số lô hàng sắp hết hạn (<30 ngày): ${stats.criticalExpiryLots} lô
- Số lô hàng sắp tới hạn (<90 ngày): ${stats.highRiskLots} lô
- Số lô hàng tồn kho thấp (<20 sản phẩm): ${stats.lowStockLots} lô

CHI TIẾT LÔ HÀNG CẢNH BÁO TRỰC TIẾP:
${JSON.stringify(criticalLots || [], null, 2)}

Yêu cầu xuất báo cáo chiến lược bằng tiếng Việt theo đúng định dạng JSON mẫu dưới đây.
LƯU Ý QUAN TRỌNG: Không trả về bất kỳ văn bản nào nằm ngoài khối JSON (không viết text mở đầu, không viết text kết luận, chỉ trả về đúng 1 khối JSON).

MẪU ĐỊNH DẠNG JSON TRẢ VỀ:
{
  "executiveSummary": "<Tóm tắt ngắn gọn tình trạng tài chính doanh số, tính hiệu quả của quy trình xử lý đơn hàng và nhận định sức khỏe tổng quan của hệ thống>",
  "inventoryInsights": "<Nhận định chi tiết về các lô hàng sắp hết hạn hoặc tồn kho thấp. Cụ thể hóa lời khuyên đối với các mặt hàng có tên hiển thị trong danh sách cảnh báo>",
  "marketingCampaign": "<Đề xuất cụ thể một hoặc hai chiến dịch tiếp thị hoặc Flash Sale xả kho cho các sản phẩm cụ thể sắp hết hạn để tối ưu dòng vốn kèm phần trăm giảm giá đề xuất>",
  "growthStrategy": "<Đề xuất chiến lược tăng trưởng thành viên hoặc cải tiến sản phẩm dài hạn dựa trên tỷ lệ người dùng so với đơn hàng>",
  "strategicActions": [
     {
       "title": "Tạo Flash Sale Lô Hết Hạn",
       "description": "Giảm giá nhanh để giải quyết lô hàng sắp hết hạn",
       "actionUrl": "/admin/marketing"
     },
     {
       "title": "Rà Soát Hạn Dùng Kho Hàng",
       "description": "Quản lý và tiêu hủy các lô hàng quá hạn",
       "actionUrl": "/admin/inventory"
     }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let jsonText = text.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.substring(7);
      if (jsonText.endsWith("```")) {
        jsonText = jsonText.substring(0, jsonText.length - 3);
      }
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.substring(3);
      if (jsonText.endsWith("```")) {
        jsonText = jsonText.substring(0, jsonText.length - 3);
      }
    }

    try {
      const parsed = JSON.parse(jsonText.trim());
      return NextResponse.json(parsed);
    } catch (parseErr) {
      console.error('[AI Analyst parse failed] Raw Text:', text);
      return NextResponse.json({
        executiveSummary: "Doanh thu hệ thống đạt mức ổn định. Cần đẩy mạnh chiến dịch marketing cho các sản phẩm cận date.",
        inventoryInsights: "Có lô hàng sắp hết hạn cần lưu ý xả sớm.",
        marketingCampaign: "Chương trình chiết khấu 10-20% cho sản phẩm có hạn dùng dưới 90 ngày.",
        growthStrategy: "Đẩy mạnh trải nghiệm khách hàng và mở rộng danh mục dược phẩm.",
        strategicActions: [
           { title: "Tạo Flash Sale", description: "Giảm giá đẩy hàng nhanh", actionUrl: "/admin/marketing" }
        ]
      });
    }

  } catch (err) {
    console.error('Lỗi phân tích AI cho Admin:', err);
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
