const { GoogleGenerativeAI } = require('@google/generative-ai');

// API Key provided by you
const apiKey = process.env.GEMINI_API_KEY || "";

async function testGemini() {
  console.log("=== ĐANG KIỂM TRA KẾT NỐI GEMINI AI VỚI API KEY CỦA BẠN ===");
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });
    
    const prompt = "Hãy phản hồi ngắn gọn bằng tiếng Việt: 'API key đang hoạt động tốt!'";
    console.log("Đang gửi yêu cầu tới Gemini...");
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log("\n[KẾT QUẢ PHẢN HỒI TỪ GEMINI]:");
    console.log(text.trim());
    console.log("\n=======================================================");
    console.log("🎉 CHÚC MỪNG! API Key của bạn HOẠT ĐỘNG HOÀN HẢO!");
    console.log("=======================================================");
  } catch (error) {
    console.error("\n❌ LỖI KẾT NỐI GEMINI AI:");
    console.error(error.message);
    console.log("\nLưu ý: Bạn có chắc chắn API Key này đã kích hoạt hoặc không bị giới hạn mạng không?");
  }
}

testGemini();
