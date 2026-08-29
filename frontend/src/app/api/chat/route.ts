import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// API Key provided by the user (with environment variable fallback for security and flexibility)
const API_KEY = process.env.GEMINI_API_KEY || "";

export async function POST(request: Request) {
  try {
    const { messages } = await request.json();
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Danh sách tin nhắn là bắt buộc.' }, { status: 400 });
    }

    // Lấy tin nhắn mới nhất chứa triệu chứng của người dùng
    const userSymptom = messages[messages.length - 1].content;

    // Bước 1: Gọi API Java Spring Boot để lấy toàn bộ danh sách sản phẩm
    let products = [];
    let isFallbackUsed = false;
    try {
      const response = await fetch('http://localhost:8080/api/products', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Thiết lập timeout ngắn để tránh treo ứng dụng nếu Java backend không hoạt động
        signal: AbortSignal.timeout(5000)
      });

      if (response.ok) {
        products = await response.json();
      } else {
        console.warn(`[Java API Warning] HTTP Status: ${response.status}. Sử dụng kho thuốc dự phòng.`);
        products = getFallbackProducts();
        isFallbackUsed = true;
      }
    } catch (err) {
      console.error('[Java API Connection Error] Không thể kết nối tới Spring Boot tại http://localhost:8080/api/products. Sử dụng kho thuốc dự phòng để đảm bảo hệ thống hoạt động liên tục.', err);
      products = getFallbackProducts();
      isFallbackUsed = true;
    }

    // Bước 2: Tối ưu Prompt (Dùng .map() chỉ giữ lại {id, name, category} để giảm tải token và tăng tốc độ xử lý của Gemini)
    const optimizedProducts = products.map((p: any) => ({
      id: p.id,
      name: p.name,
      category: p.category
    }));

    // Bước 3: Thiết lập Gemini AI
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
      generationConfig: {
        responseMimeType: "application/json", // Ép Gemini trả về định dạng JSON chuẩn xác
        temperature: 0.2, // Giảm tính sáng tạo ngẫu nhiên, tập trung vào tính chính xác y tế
      },
      systemInstruction: `Bạn là "Dược sĩ ảo Nutrawell", một chuyên gia tư vấn sức khỏe và thuốc của hệ thống nhà thuốc trực tuyến Nutrawell.
Nhiệm vụ của bạn là:
1. Đọc và phân tích kỹ lưỡng triệu chứng hoặc câu hỏi của người dùng.
2. Đưa ra lời khuyên y khoa chi tiết, ân cần, bao gồm lời khuyên về lối sống, chế độ ăn uống, cách chăm sóc sức khỏe và các lưu ý an toàn (ví dụ: khi nào cần đi khám bác sĩ khẩn cấp).
3. Duyệt qua danh sách sản phẩm thuốc của cửa hàng Nutrawell được cung cấp. Lựa chọn từ 1 đến 3 sản phẩm có ID phù hợp nhất có thể hỗ trợ điều trị triệu chứng của người dùng.
4. BẮT BUỘC trả về kết quả dưới dạng chuỗi JSON THUẦN có cấu trúc chính xác sau, không thêm bất kỳ ký tự nào bên ngoài:
{
  "advice": "Lời khuyên y tế chi tiết, ân cần bằng tiếng Việt...",
  "recommended_ids": [1, 2]
}
Trong đó "recommended_ids" là mảng số nguyên chứa ID các sản phẩm phù hợp được chọn từ danh sách được cấp. Nếu không có sản phẩm nào phù hợp, trả về mảng rỗng [].
Lưu ý quan trọng: Tuyệt đối không tự bịa đặt hay giới thiệu sản phẩm nào ngoài danh sách sản phẩm Nutrawell được cung cấp dưới đây.`
    });

    const prompt = `Triệu chứng và yêu cầu của người dùng:
"${userSymptom}"

Danh sách sản phẩm hiện có trong kho thuốc Nutrawell:
${JSON.stringify(optimizedProducts, null, 2)}

Hãy phân tích kỹ và trả về kết quả JSON theo đúng định dạng được yêu cầu.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Phân tích và xử lý chuỗi JSON trả về từ Gemini (có bộ lọc làm sạch ký tự lạ và markdown ```json)
    const aiResponse = cleanAndParseJSON(responseText);

    return NextResponse.json({
      advice: aiResponse.advice || "Tôi đã ghi nhận tình trạng sức khỏe của bạn. Dưới đây là lời khuyên hữu ích và một số sản phẩm hỗ trợ điều trị phù hợp.",
      recommended_ids: aiResponse.recommended_ids || [],
      allProducts: products, // Gửi kèm toàn bộ sản phẩm gốc để Frontend đối chiếu và hiển thị thông tin chi tiết
      isFallbackUsed // Đánh dấu nếu đang chạy chế độ demo kho thuốc dự phòng
    });

  } catch (error: any) {
    console.error('[Chat API Error] Lỗi xử lý tư vấn thuốc:', error);
    return NextResponse.json({ 
      error: 'Đã xảy ra lỗi hệ thống khi xử lý tư vấn.', 
      details: error.message 
    }, { status: 500 });
  }
}

// Hàm làm sạch chuỗi JSON phòng trường hợp AI không tuân thủ chỉ thị JSON thuần
function cleanAndParseJSON(text: string) {
  let cleaned = text.trim();
  
  // Xóa các khối code blocks của markdown (```json ... ``` hoặc ``` ... ```)
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(json)?/, '');
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/```$/, '');
  }
  cleaned = cleaned.trim();

  // Tìm vị trí mở ngoặc nhọn đầu tiên và đóng ngoặc nhọn cuối cùng để trích xuất JSON
  const startIdx = cleaned.indexOf('{');
  const endIdx = cleaned.lastIndexOf('}');
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    cleaned = cleaned.substring(startIdx, endIdx + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('Không thể parse dữ liệu JSON từ AI. Nội dung gốc:', text, error);
    return {
      advice: text,
      recommended_ids: []
    };
  }
}

// Kho thuốc dự phòng (fallback) cực kỳ chi tiết đề phòng trường hợp Spring Boot backend chưa khởi chạy
function getFallbackProducts() {
  return [
    { 
      id: 1, 
      name: "Thực phẩm bảo vệ sức khỏe NutraWell Omega-3 Fish Oil (100 viên)", 
      category: "Thực phẩm chức năng", 
      price: 350000, 
      image_url: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 2, 
      name: "Viên sủi bổ sung Vitamin C 1000mg NutraWell (Hộp 20 viên)", 
      category: "Vitamin & Khoáng chất", 
      price: 180000, 
      image_url: "https://images.unsplash.com/photo-1616679911721-eff6eec18fcd?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 3, 
      name: "Thuốc giảm đau hạ sốt Paracetamol 500mg (Vỉ 10 viên)", 
      category: "Thuốc giảm đau", 
      price: 50000, 
      image_url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 4, 
      name: "Viên uống Vitamin tổng hợp NutraWell Daily Multi-Vitamin (60 viên)", 
      category: "Vitamin & Khoáng chất", 
      price: 290000, 
      image_url: "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 5, 
      name: "Men vi sinh hỗ trợ tiêu hóa NutraWell Probiotics 10 Billion CFU", 
      category: "Hỗ trợ tiêu hóa", 
      price: 420000, 
      image_url: "https://images.unsplash.com/photo-1577401230592-0609340f913a?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 6, 
      name: "Viên uống bổ sung xương khớp NutraWell Calcium & D3 (90 viên)", 
      category: "Hỗ trợ xương khớp", 
      price: 250000, 
      image_url: "https://images.unsplash.com/photo-1607619056574-7b8f304b3b8a?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 7, 
      name: "Siro ho thảo dược Pectol NutraWell dịu họng giảm ho (Chai 100ml)", 
      category: "Hỗ trợ hô hấp", 
      price: 120000, 
      image_url: "https://images.unsplash.com/photo-1550572017-edd951b55104?auto=format&fit=crop&q=80&w=400" 
    },
    { 
      id: 8, 
      name: "Trà thảo mộc hỗ trợ ngủ ngon dưỡng tâm NutraWell Deep Sleep", 
      category: "Hỗ trợ thần kinh", 
      price: 150000, 
      image_url: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400" 
    }
  ];
}
