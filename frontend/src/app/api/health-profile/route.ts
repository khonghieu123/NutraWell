import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getSession } from '@/actions/auth';

const API_KEY = process.env.GEMINI_API_KEY || "";
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

export async function POST(request: Request) {
  try {
    const formData = await request.json();
    if (!formData) {
      return NextResponse.json({ error: 'Dữ liệu hồ sơ sức khỏe là bắt buộc.' }, { status: 400 });
    }

    // Step 1: Lấy danh sách sản phẩm thực tế từ kho hàng Spring Boot hoặc fallback dự phòng
    let products = [];
    try {
      const response = await fetch(`${BACKEND_URL}/api/products`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000)
      });

      if (response.ok) {
        products = await response.json();
      } else {
        products = getFallbackProducts();
      }
    } catch (err) {
      console.warn('[Health Profile API] Không thể kết nối Spring Boot lấy sản phẩm. Sử dụng kho thuốc dự phòng.', err);
      products = getFallbackProducts();
    }

    // Chuẩn hóa sản phẩm thành danh sách tinh gọn để gửi làm ngữ cảnh cho Gemini
    const optimizedProducts = products.map((p: any) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      categoryName: p.categoryName || p.category || 'Thực phẩm chức năng',
      description: p.description || ''
    }));

    // Step 2: Gọi Gemini AI phân tích hồ sơ sức khỏe và gợi ý sản phẩm phù hợp từ danh sách trên
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

    const prompt = `Bạn là một bác sĩ chuyên gia dinh dưỡng và sức khỏe hàng đầu của Nutrawell.
Hãy phân tích hồ sơ sức khỏe sau của người dùng và đưa ra một báo cáo đánh giá sức khỏe cùng kế hoạch cải thiện chi tiết bằng tiếng Việt dưới định dạng JSON.

HỒ SƠ SỨC KHỎE NGƯỜI DÙNG:
- Họ và Tên: ${formData.name || 'Người dùng'}
- Tuổi: ${formData.age}
- Giới tính: ${formData.gender}
- Chiều cao: ${formData.height} cm
- Cân nặng: ${formData.weight} kg
- Mức độ vận động: ${formData.activityLevel}
- Thời gian ngủ trung bình: ${formData.sleepHours} giờ/đêm
- Chế độ ăn uống: ${formData.dietType}
- Mục tiêu sức khỏe mong muốn: ${Array.isArray(formData.healthGoals) ? formData.healthGoals.join(', ') : formData.healthGoals}

DANH SÁCH SẢN PHẨM KHỎE MẠNH HIỆN CÓ TẠI NUTRAWELL:
${JSON.stringify(optimizedProducts, null, 2)}

HƯỚNG DẪN ĐỊNH DẠNG ĐẦU RA JSON (BẮT BUỘC TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON, KHÔNG CHỨA BẤT KỲ KÝ TỰ BÊN NGOÀI KHUNG JSON):
{
  "healthScore": <một số nguyên từ 0 đến 100 đại diện cho điểm sức khỏe tổng quan của họ. Hãy tính toán logic dựa trên tuổi, chỉ số BMI, mức độ vận động và giờ ngủ>,
  "plans": [
    {
      "id": "1",
      "title": "Tối Ưu Hóa Dinh Dưỡng",
      "description": "Điều chỉnh lượng calo hàng ngày và cân bằng đa lượng",
      "icon": "nutrition",
      "priority": "high",
      "recommendation": "<Lời khuyên cụ thể về ăn uống cho họ, ví dụ tính Calo TDEE dự kiến dựa trên chiều cao, cân nặng và chế độ ăn uống của họ>"
    },
    {
      "id": "2",
      "title": "Lịch Trình Tập Luyện",
      "description": "Kế hoạch tập luyện cá nhân hóa theo mức độ vận động",
      "icon": "exercise",
      "priority": "high",
      "recommendation": "<Lời khuyên cụ thể về tập luyện thể thao hàng tuần dựa trên thể trạng và mức độ vận động của họ>"
    },
    {
      "id": "3",
      "title": "Chất Lượng Giấc Ngủ",
      "description": "Cải thiện thói quen nghỉ ngơi và phục hồi",
      "icon": "sleep",
      "priority": "medium",
      "recommendation": "<Lời khuyên cải thiện giấc ngủ dựa trên số giờ ngủ họ điền (nếu ngủ ít hơn 7 tiếng hãy hướng dẫn cách tối ưu giấc ngủ)>"
    },
    {
      "id": "4",
      "title": "Khuyến Nghị Sản Phẩm NutraWell",
      "description": "Thực phẩm chức năng khuyên dùng cho mục tiêu của bạn",
      "icon": "mental",
      "priority": "medium",
      "recommendation": "<Phân tích và giải thích vì sao sản phẩm khuyên dùng dưới đây lại giúp họ đạt được mục tiêu sức khỏe>"
    }
  ],
  "recommendedProductIds": [<Chọn từ 1 đến 3 ID sản phẩm phù hợp nhất trong danh sách sản phẩm Nutrawell ở trên để giúp cải thiện sức khỏe người dùng>]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    let jsonText = text.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.substring(7);
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.substring(3);
    }
    if (jsonText.endsWith("```")) {
      jsonText = jsonText.substring(0, jsonText.length - 3);
    }
    jsonText = jsonText.trim();

    const parsedResult = JSON.parse(jsonText);

    // Ghép các đối tượng sản phẩm đầy đủ dựa trên ID được AI khuyến nghị
    const recommendedIds = parsedResult.recommendedProductIds || [];
    const recommendedProducts = products.filter((p: any) => recommendedIds.includes(p.id));

    // Fallback: nếu AI trả về rỗng, lấy 2 sản phẩm đầu tiên của danh sách để luôn có sản phẩm hiển thị đẹp mắt
    if (recommendedProducts.length === 0 && products.length > 0) {
      recommendedProducts.push(products[0]);
      if (products.length > 1) {
        recommendedProducts.push(products[1]);
      }
    }

    // Map các trường của fallback cho khớp với kiểu Product của client card
    const formattedRecommendedProducts = recommendedProducts.map((p: any) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      stock: p.stock !== undefined ? p.stock : 100,
      thumbnailUrl: p.thumbnailUrl || p.image_url || 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&q=80&w=400',
      categoryName: p.categoryName || p.category || 'Thực phẩm bảo vệ sức khỏe',
      description: p.description || ''
    }));

    parsedResult.recommendedProducts = formattedRecommendedProducts;

    // Step 3: Đọc session để lấy JWT token lưu dữ liệu vào Spring Boot Database
    const session = await getSession();
    if (session?.token) {
      // 1. Lưu HealthProfile sang Spring Boot
      try {
        const profilePayload = {
          age: parseInt(formData.age),
          weight: parseFloat(formData.weight),
          height: parseFloat(formData.height),
          gender: formData.gender ? formData.gender.toUpperCase() : 'OTHER',
          activityLevel: formData.activityLevel ? formData.activityLevel.toUpperCase() : 'SEDENTARY',
          healthGoals: Array.isArray(formData.healthGoals) ? formData.healthGoals.join(', ') : formData.healthGoals
        };

        const profileRes = await fetch(`${BACKEND_URL}/api/health/profile`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.token}`
          },
          body: JSON.stringify(profilePayload)
        });

        if (!profileRes.ok) {
          console.error('[Spring Boot profile save failed]', await profileRes.text());
        }
      } catch (err) {
        console.error('Lỗi kết nối lưu hồ sơ y tế sang Spring Boot:', err);
      }

      // 2. Lưu HealthAssessment (Lịch sử) sang Spring Boot
      try {
        const assessmentPayload = {
          healthScore: parsedResult.healthScore,
          aiRecommendationJson: JSON.stringify(parsedResult.plans)
        };

        const assessmentRes = await fetch(`${BACKEND_URL}/api/health/assessment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.token}`
          },
          body: JSON.stringify(assessmentPayload)
        });

        if (!assessmentRes.ok) {
          console.error('[Spring Boot assessment save failed]', await assessmentRes.text());
        }
      } catch (err) {
        console.error('Lỗi kết nối lưu lịch sử phân tích AI sang Spring Boot:', err);
      }
    }

    return NextResponse.json(parsedResult);

  } catch (error: any) {
    console.error('Lỗi hệ thống phân tích hồ sơ sức khỏe AI:', error);
    return NextResponse.json({ error: error.message || 'Lỗi hệ thống phân tích AI' }, { status: 500 });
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
