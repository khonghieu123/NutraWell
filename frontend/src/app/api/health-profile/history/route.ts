import { NextResponse } from 'next/server';
import { getSession } from '@/actions/auth';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.token) {
      return NextResponse.json([]);
    }

    const res = await fetch(`${BACKEND_URL}/api/health/assessments`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${session.token}`
      }
    });

    if (!res.ok) {
      return NextResponse.json([]);
    }

    const list = await res.json();
    
    // Map raw database assessments to HistoryList props structure
    const result = list.map((a: any, idx: number) => {
      let highlights: string[] = ['Đánh giá sức khỏe'];
      try {
        const plans = JSON.parse(a.aiRecommendationJson);
        if (Array.isArray(plans)) {
          highlights = plans.slice(0, 3).map(p => p.title);
        }
      } catch {}

      const dateObj = new Date(a.createdAt);
      const formattedDate = `Ngày ${dateObj.getDate()} tháng ${dateObj.getMonth() + 1}, ${dateObj.getFullYear()}`;

      let prevScore = a.healthScore;
      if (idx < list.length - 1) {
        prevScore = list[idx + 1].healthScore;
      }

      return {
        id: a.id.toString(),
        date: formattedDate,
        score: a.healthScore,
        previousScore: prevScore,
        highlights: highlights
      };
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error('Lỗi khi fetch và chuyển đổi lịch sử sức khỏe:', error);
    return NextResponse.json([]);
  }
}
