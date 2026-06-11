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

    const { courses, college, department } = await req.json()

    if (!courses || !Array.isArray(courses)) {
      return new Response(
        JSON.stringify({ error: 'Invalid or missing courses data' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      )
    }

    // Format target name
    const targetName = department ? `${college} - ${department}` : college ? college : '전체 강좌'

    // Formulate a structured prompt summarizing the course load for Gemini
    const summaryText = courses.slice(0, 50).map(c => 
      `- ${c.course_name} (${c.course_code}): ${c.professor || '미지정'}, ${c.credit}학점, ${c.course_type}, ${c.teaching_method}, ${c.enrolled}/${c.capacity}명`
    ).join('\n')

    const prompt = `
당신은 대학 학술 기획처의 수석 데이터 분석가입니다.
인천대학교 2026학년도 1학기 '${targetName}'의 교과목 데이터 분석 보고서를 작성해주세요.

다음은 해당 카테고리에 속한 대표 강좌 데이터(일부)입니다:
${summaryText}

총 강좌 개수: ${courses.length}개

요구사항:
1. 이 데이터를 바탕으로 현재 학과의 개설 과목 편중성, 수강 정원 대비 충원 효율성(수강률), 수업 방식(대면/비대면)의 다양성 관점에서 전문적이고 날카로운 AI 분석 리포트를 한국어로 작성해주세요.
2. 마크다운 형식으로 작성해주세요.
`

    // Use Gemini 2.5 Flash / Gemini 2.0 Flash or similar.
    // The prompt requested: "Gemini 3.1 Flash-Lite" or "gemini-2.5-flash" depending on target availability.
    // We will use "gemini-2.5-flash" as the standard model identifier, or "gemini-1.5-flash" / "gemini-2.0-flash" depending on the SDK.
    // Let's use "gemini-2.5-flash" as it is the current standard.
    
    // We will create a streaming response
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
    console.error('Gemini API Error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal Server Error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
