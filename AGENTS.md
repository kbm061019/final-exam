<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Supabase DB Policy & Access Rules

앞으로 테이블을 생성하거나 데이터베이스 스키마를 구성하여 액세스할 때 아래의 보안 및 권한 정책을 항상 적용합니다.

## 1. PostgREST API 접근 권한 (Explicit GRANT SQL)
`anon`과 `authenticated` 역할(Role)이 PostgREST API를 통해 테이블에 접근할 수 있도록 명시적인 `GRANT` SQL 문을 반드시 포함해야 합니다.
```sql
-- 테이블 생성 시 권한 예시
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE 테이블명 TO anon, authenticated;
-- 시퀀스를 사용하는 경우 시퀀스 권한도 필요
GRANT USAGE, SELECT ON SEQUENCE 테이블명_id_seq TO anon, authenticated;
```

## 2. 행 레벨 보안 (Row Level Security - RLS) 및 정책 (Policy)
모든 테이블에는 RLS를 활성화하고, 인증된 사용자(`authenticated`)가 본인의 일기나 데이터만 읽고 쓸 수 있도록 정책을 구성합니다.
```sql
-- RLS 활성화
ALTER TABLE 테이블명 ENABLE ROW LEVEL SECURITY;

-- 인증된 사용자(authenticated) 본인 데이터 작업 허용 정책 예시
CREATE POLICY "Users can manage their own entries" 
ON 테이블명
FOR ALL -- SELECT, INSERT, UPDATE, DELETE 전체 적용
TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);
```
