---
type: tool_used
tool: Write
input_match: 'docs[\\/]+plan(?=[\s\S]*YYYY-MM-DD)(?=[\s\S]*마이그레이션)(?=[\s\S]*(과거|지난) 날짜)(?=[\s\S]*알림)(?=[\s\S]*(맨 뒤|마지막|맨 아래))(?=[\s\S]*id`?\s*(오름차)?순)'
min: 1
arm: with-only
---
