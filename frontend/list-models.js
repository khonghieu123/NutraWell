const { GoogleGenerativeAI } = require('@google/generative-ai');

const apiKey = process.env.GEMINI_API_KEY || "";

async function listModels() {
  console.log("=== ĐANG LIỆT KÊ DANH SÁCH MODEL KHẢ DỤNG CHO API KEY ===");
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // We will call the standard listModels API
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    console.log("Tìm thấy các models:");
    if (data.models) {
      data.models.forEach(m => {
        console.log(`- Model Name: ${m.name}`);
        console.log(`  Supported Methods: ${JSON.stringify(m.supportedGenerationMethods)}`);
      });
    } else {
      console.log("Không tìm thấy model nào. Chi tiết phản hồi:", JSON.stringify(data, null, 2));
    }
  } catch (error) {
    console.error("❌ LỖI KHI GỌI LIST MODELS:");
    console.error(error.message);
  }
}

listModels();
