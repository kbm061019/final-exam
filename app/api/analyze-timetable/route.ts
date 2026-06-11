import { NextRequest } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize the Google Gen AI client with the key from environment
const apiKey = process.env.GEMINI_API_KEY
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null

export async function POST(req: NextRequest) {
  try {
    if (!genAI) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY is not configured in .env.local' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    }

    const { schedule } = await req.json()

    if (!schedule || !Array.isArray(schedule)) {
      return new Response(
        JSON.stringify({ error: 'Invalid or missing schedule data' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Format schedule text for Gemini
    const scheduleSummary = schedule.map((sc: any) => 
      `- ${sc.course.course_name} (${sc.course.professor}): ${sc.dayOfWeek}요일 ${sc.startHour}:00 ~ ${sc.endHour}:00 (${sc.course.credit}학점, ${sc.course.course_type})`
    ).join('\n')

    const prompt = `
당신은 대학 생활 및 학업 컨설턴트 AI입니다.
다음은 학생이 작성한 시간표 데이터입니다:

${scheduleSummary || '시간표에 등록된 강좌가 없습니다.'}

다음 네 가지 항목에 대해 상세하고 구체적인 분석 보고서를 한국어로 작성해주세요.
각 섹션은 마크다운 제목(#, ##)을 사용하여 잘 조직해주세요.

1. 시간표 밸런스 (요일별 균형)
2. 공강 시간 활용 제안 (요일간 공강 분석 및 추천 활동)
3. 학습 부담 분석 (과목 성격, 학점 수, 등교 횟수 기준)
4. 개선 제안 (시간 변경 혹은 추천 수업 성향 등)

요구사항:
- 마크다운 형식으로 작성할 것.
- 친절하면서도 전문적인 톤을 유지할 것.
`

    const model = genAI.getGenerativeModel({ model: 'gemini-3.1-flash-lite' })
    const responseStream = await model.generateContentStream(prompt)

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of responseStream.stream) {
            const text = chunk.text()
            if (text) {
              controller.enqueue(new TextEncoder().encode(text))
            }
          }
          controller.close()
        } catch (err) {
          controller.error(err)
        }
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      }
    })

  } catch (error: any) {
    console.error('Gemini API Error (Timetable):', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
