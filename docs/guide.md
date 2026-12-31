# mak 사용 가이드

> 대상: `mak` 플러그인의 skill 14종 + agent 7종 + `/mak:setup` 이 설치하는 공통 Workflow 규칙
> 목적: 어떤 프로젝트에서도 일관된 "발산 → 착수/아키텍처 자문 → 설계 → 구현 → 검증 → 리뷰 → 커밋" 흐름 재현, 그리고 프로젝트 전체 방향을 다루는 로드맵 축 지원
>
> English version: [guide.en.md](guide.en.md)

---

## 1. 이 kit 의 목적

**개발 프로세스 skill 세트 (발산 → 착수/아키텍처 자문 → 설계 → 구현 → 검증 → 리뷰 → 커밋) + 상위 로드맵 축 + 코딩 원칙(§Coding Rules)**

프로젝트마다 반복되는 핵심 단계(아이디어 발산 → 개발 착수·수렴 → 필요 시 아키텍처 자문 → 설계 문서화 → 구현 검증 → 리뷰 보고 → 마무리 커밋)를 일관된 절차와 형식으로 수행할 수 있도록 재사용 가능한 skill 을 묶어 제공한다. 여기에 더해, 여러 Phase 에 걸친 중장기 방향을 다루는 `mak:roadmap-planning` 을 별도 축으로 제공한다.

- 특정 언어, 프레임워크, 빌드 도구에 종속되지 않는다
- agent(mak:planner/coder/reviewer/doc-editor/analyzer/auditor/researcher)가 있으면 각 skill 을 위임 형태로 활용하고, agent 위임이 어려운 환경에서도 skill 만으로 동일한 흐름을 수행할 수 있다
- 코딩 원칙(코딩하기 전에 생각하기 / 단순함이 최우선 / 정밀한 수정 / 목표 중심적 실행)은 본 가이드 §2.2 에 정의되며, 각 skill 절차 안에 자가 점검·게이트로 녹아 있다. 사용자가 전역/프로젝트 CLAUDE.md 에 자체 §Coding Rules 를 두면 그것이 우선한다
- `/mak:setup` 은 Workflow 작업 등급·코딩 원칙 매핑(§2.2 사본)·mak 위임 규칙(위임 기준을 충족하는 subagent 위임의 사전 승인 포함)을 `~/.claude/CLAUDE.md` 마커 블록으로 설치한다 (개인 규칙은 건드리지 않음)

## 2. 각 skill 개요

| skill | 한 줄 설명 |
| :--- | :--- |
| `mak:roadmap-planning` | 프로젝트 전체 Phase 구조 수립·유지. 중장기 방향·우선순위·상태 추적 전담. 구현·코드 수정 금지 |
| `mak:brainstorming` | 요구사항이 불명확하거나 방향이 여러 갈래일 때 아이디어를 발산하고 가볍게 순위화하는 단계. 평가 축에 단순성 포함, "더 단순한 대안" 자문 강제. 상세 요구사항 수렴·설계 문서 작성은 후속 skill 소관(구현·설계 문서 작성 금지) |
| `mak:dev-kickoff` | Standard / Risky 또는 등급 불명확 작업의 착수 분류·대화형 오케스트레이션. 요구사항 수렴 → planner 자문 여부 결정 → 접근법 제안 → 검증 가능한 목표 변환 → 승인 게이트 → 문서화 인계. 설계 승인 전 구현 금지 |
| `mak:dev-resume` | 다음 작업 자체가 미정인 재진입점. 문서(로드맵 상태·설계 문서 Status·최근 커밋)에서 진행 상황·문제점·다음 한 걸음을 근거와 함께 도출. 이름 호출 전용, 진단·보고·라우팅만, 파일 수정 금지 |
| `mak:design-doc-template` | 설계 문서의 §1~§8 섹션 구성, §5.0 Step → verify 표, 옵션 비교 표, 추정 표기, 품질 체크리스트, **저장 경로 규칙 SSOT(기본 `.claude/mak/plan/`)** 제공 |
| `mak:verify-checklist` | 구현 완료 후 빌드→린트→테스트→포맷(변경 파일만)→수동 시나리오 순 검증. 보고 직전 자가 질의 + "사전 정의 성공 기준 vs 결과" 표 |
| `mak:review-report` | 리뷰 절차와 보고서 형식의 SSOT. 🔴 Critical / 🟡 Warning / 🟢 Pass / 📝 메모 분류, Warning 세부 점검 7종. 리뷰는 단계당 최대 2회(첫 리뷰 + 재리뷰 1회) |
| `mak:security-audit` | 프로젝트·모듈 전체 보안 점검. 스택 감지 → OWASP Top 10:2025 + 조건부 모듈(비밀값·의존성·IaC/컨테이너·API Top 10:2023·LLM Top 10:2025) → 설치된 스캐너만 읽기 전용 실행 → 심각도·확신도 분류 → 보고서 저장(기본 `docs/security/`). 변경분 리뷰는 `mak:review-report` 소관. 보고만 하고 코드는 수정하지 않음 |
| `mak:doc-audit` | 문서 ↔ 문서 정합성 감사 + 문서가 인용한 코드 경로·심볼의 실재성 대조. `mak:review-report` 는 설계서 하나와 구현을 대조할 뿐, 그 슬라이스를 참조하는 다른 문서들이 여전히 유효한지는 보지 않음 — 그 빈칸 담당. 슬라이스·phase 완료 직후 / phase 전환 / 미완료 세션 인계 전 호출. 보고만 하고 문서는 수정하지 않음 |
| `mak:test-audit` | 기존 테스트 코드 점검. 진입점(지정·변경 모듈)의 테스트를 추적해 중복·가치 낮음·구조 이탈·방치·불안정 신호·자원 과다·공백 7항목을 `mak:review-report` 등급으로 보고하고, 항목별 정리안(유지·병합·삭제·이동·보강)을 근거와 함께 제안. 테스트 상세 판정 기준의 SSOT. 명시 요청 시에만 호출, 테스트 실행·수정 금지 |
| `mak:commit` | 작업 마무리 커밋. 사전 게이트(검증 수행 확인·변경 라인=요청 직결·잡파일/시크릿 스캔) → 저장소 컨벤션에 맞는 메시지로 커밋 → 변경 내용 한눈 보고. 작업 하나가 끝나고 검증되면 묻지 않고 실행하며(검증 실패·시크릿 의심·미결정 사항이 있으면 멈추고 질문), push·amend·rebase 등 기타 git 명령은 사용자가 명시 요청할 때만 수행 |
| `mak:setup` / `mak:teardown` | 공통 규칙을 `~/.claude/CLAUDE.md` 마커 블록으로 설치 / 제거 |
| `mak:reverse-engineering` | 문서 세트(핵심 7종 + `domains/`·`processes/`)를 프로젝트 `docs/` 로 복사하고 코드 분석으로 채움 |

> 각 skill 상단에 "다음 경우엔 다른 skill 로" 포인터가 있어, 잘못된 skill 을 골라도 절차 중 올바른 skill 로 자가 유도된다.

### 2.1 작업 등급

작업은 먼저 크기와 위험도로 분류한다. 이 분류가 `mak:dev-kickoff` 와 `mak:planner` 사용 여부를 결정한다.

| 등급 | 기준 | 기본 흐름 |
| :--- | :--- | :--- |
| **Trivial** | 오타·포맷·주석·1줄 수정·명백한 단일 파일 독립 수정 | 설계 문서·승인 게이트 없이 기존 파일을 읽고 바로 수정. 사용자가 요청할 때만 `mak:coder` 에 위임 |
| **Small** | 영향 범위가 작고 되돌리기 쉬운 버그 수정·소규모 동작 변경 | 짧은 변경 의도와 검증 방법을 공유한 뒤 진행. 보통 `mak:dev-kickoff` 생략 (버그는 재현·검증 유지) |
| **Standard** | 여러 파일·모듈 영향, 새 기능·컴포넌트, 구조 선택이 필요한 변경 | `mak:dev-kickoff` 로 착수. 기존 구조가 복잡하거나 선택지가 갈리면 `mak:planner` Architecture Brief 요청 |
| **Risky** | 데이터 모델·의존성·보안·배포·마이그레이션 | `mak:dev-kickoff` + `mak:planner` Architecture Brief 원칙적 사용 |

> 착수 전에 등급을 한 줄로 선언한다 — 예: `[Standard] → mak:dev-kickoff`. `/mak:setup` 이 설치하는 블록이 이 선언과 요청 유형별 진입점 라우팅을 규칙으로 담고 있다.

### 2.2 코딩 원칙 매핑 (kit 코딩 원칙의 SSOT)

| 원칙 | 핵심 행동 | 강제 게이트 |
| :--- | :--- | :--- |
| **코딩하기 전에 생각하기** | 가정 명시("추정") · 다중 해석 모두 제시 · 더 단순한 대안 제안/반박 · 이해 안 되면 멈춤·질문 | mak:brainstorming §Procedure 3·5, mak:dev-kickoff §2·§3·§4, mak:planner Brief, mak:design-doc-template §Quality Checklist |
| **단순함이 최우선** | 미요청 기능·추측성 유연성·발생 불가 오류 처리 금지 · 단순한 대안 포함 · 테스트는 바뀐 동작을 지키는 최소한만, 기존 구조에 맞춰 | mak:dev-kickoff §3·§4·§8, mak:planner Brief, mak:design-doc-template §Quality Checklist, mak:verify-checklist §Self-Check, mak:review-report §Warning |
| **정밀한 수정** | 범위 밖 파일 금지 · 단일 목적 · 인접 코드 개선 금지 · 기존 스타일 일치 · 변경 라인=요청 직결 | mak:dev-kickoff §8, mak:verify-checklist §Self-Check, mak:review-report §Warning, mak:coder agent |
| **목표 중심적 실행** | 검증 가능한 목표로 전환 · `Step → verify: check` 계획 · 변경 후 검증 · 동작 확인 후 보고 | mak:dev-kickoff §5·§10, mak:design-doc-template §5.0, mak:verify-checklist §Self-Check·§Report Format |

> 출처: 위 4원칙은 Andrej Karpathy 가 공유한 AI 코딩 가이드라인에서 영감을 받아 재구성한 것이다.

## 3. 사용 시나리오 흐름

```
[상위 축] mak:roadmap-planning ── 프로젝트 Phase 구조를 먼저 잡고, 각 Phase 착수 시 아래 주기로
[재개]    mak:dev-resume ─────── 다음 작업 자체가 미정일 때 (세션 재개·인계)
   │                             문서에서 진행 상황·문제점·다음 후보를 근거와 함께 도출
   │ 작업 확정
   ▼
요구사항 접수
   │
   ▼
[선택] ① mak:brainstorming ───── 막연하거나 방향이 여러 갈래일 때만
   │ 방향 선택
   ▼
   ② mak:dev-kickoff ─────────▶ [위임·선택] mak:planner — Architecture Brief, 읽기 전용
   │
   │ ⚑ 승인 게이트 — 설계 전체 1회 승인. 승인 전에는 어떤 파일도 쓰지 않는다
   ▼
   ③ mak:design-doc-template ── 설계 문서 = 단계 간 상태 저장소
   │                            §5.0 Step → verify 표에 진행 상태(⬜ / ▶ / ✅) 기록
   │ 저장 후 바로 구현 — 승인된 결정이 바뀔 때만 재확인
   ▼
   ④ 구현 → mak:verify-checklist ──▶ [위임] mak:coder
   ▲        빌드→린트→테스트→포맷→수동      Step 통과 시 §5.0 Status 갱신
   │            │
   │            ▼
   │        ⑤ mak:review-report ──────▶ [위임] mak:reviewer — 보고만, 코드 수정 금지
   └────────────┤ 수정 필요 → reviewer 가 직접 고치지 않고 메인이 ④ 로 재위임
                ┊
                ┊ 작업이 끝나고 검증되면 메인이 묻지 않고 커밋
                ▼
                ⑥ mak:commit ── 게이트(검증·정밀성·위생) 통과 후 커밋
                   push·amend 등 기타 git 명령은 각각 별도 명시 요청 시에만

[주기 밖] mak:doc-audit ─▶ [위임] mak:auditor — 보고만, 문서 수정 금지
          슬라이스·phase 완료 직후 / phase 전환 / 미완료 세션 인계 전
[주기 밖] 자료 조사 요청 ─▶ [위임] mak:researcher — 지정 경로에 조사 문서 산출
          경로는 메인이 정해 넘김 · 산출 문서가 서로 다른 파일이면 병렬 위임
```

> 기호: `▼ │` 기본 진행 · `▶` agent 위임 · `┊` 조건이 맞을 때만 이어지는 단계 · `⚑` 승인 게이트(사용자 확인 없이는 통과 불가) · `▲ └─` 재작업 루프

> `mak:dev-resume` 과 `mak:doc-audit` 은 ①~⑥ 의 단계가 아니다. 전자는 주기에 **들어오기 전**(무엇을 할지 문서에서 찾을 때, 사용자 이름 호출 전용), 후자는 주기를 **몇 번 돈 뒤**(문서 간 정합성이 틀어졌을 만할 때) 부른다. 매 사이클마다 부르는 것이 아니다.

> 단일 관심사의 다PR 작업(구조 리팩터 등)은 `mak:design-doc-template` 의 **마스터 문서(결정·PR 의존 그래프) + PR별 sub-doc** 로 처리한다.

### 화살표의 의미 — 실행 보장이 아니라 라우팅 힌트

위 화살표는 **자동으로 이어지는 실행 경로가 아니다.** mak 에는 스케줄러가 없고, 단계 전환을 판단·수행하는 주체는 언제나 메인 스레드다. skill·agent 끼리 서로를 직접 호출하지 않는다 — ⑤에서 수정이 필요해도 `mak:reviewer` 가 `mak:coder` 를 직접 부르지 않고, 메인에 보고해 재위임을 요청한다. 즉 이 그림은 메인이 참고하는 조언 그래프이며:

- 단계를 건너뛰거나 되돌아가는 것은 정상이다 — 각 skill 의 진입 조건(frontmatter `description` 과 §When to Use)이 화살표보다 우선한다
- ⑥ `mak:commit` 은 작업 하나가 끝나고 검증되면 메인이 묻지 않고 실행한다. 멈추고 물어야 하는 조건은 그 skill 의 §When to commit 이 정하고, push 는 항상 명시 요청이 필요하다
- 단계 사이에 남는 상태는 대화 맥락이 아니라 **설계 문서**다(§5.0 Step 상태 열 포함). 세션이 끊기면 문서에 적힌 것만 살아남으므로, 재개는 `mak:dev-resume` 이 그 문서를 읽는 데서 시작한다

## 4. `mak:roadmap-planning` — 프로젝트 로드맵 축

위 6단계 개발 흐름을 감싸는 **별개의 상위 축**으로 동작한다. 프로젝트 전체 방향(Phase 구조)을 먼저 잡은 뒤, 각 Phase 착수 시 6단계 흐름을 적용한다.

```
mak:roadmap-planning (프로젝트 초기 1회 + 주기적 갱신)
      │  Phase 선택
      ▼
[선택] mak:brainstorming → mak:dev-kickoff → [필요 시 mak:planner Brief]
      → mak:design-doc-template → 구현 → mak:verify-checklist → mak:review-report
      → mak:commit (작업 완료·검증 후)
```

## 5. 설치와 적용

**터미널에서 실행 시:**

```bash
claude plugin marketplace add blueclover22/mw_agent_kit   # 최초 1회
claude plugin install mak@mw-agent-kit
```

**Claude Code 세션에서 실행 시** (빌트인 명령 — 모델 미개입·토큰 무소모):

```
/plugin marketplace add blueclover22/mw_agent_kit
/plugin install mak@mw-agent-kit
```

| 단계 | 명령/행동 | 효과 |
| :--- | :--- | :--- |
| 공통 규칙 설치 (1회) | `/mak:setup` | `~/.claude/CLAUDE.md` 에 Workflow 작업 등급·코딩 원칙 매핑·mak 위임 규칙 마커 블록 추가. 재실행 시 블록만 갱신, 개인 규칙 비접촉 |
| 프로젝트 문서 세트 (선택) | `/mak:reverse-engineering` | 문서 세트(핵심 7종 + `domains/`·`processes/`)를 `docs/` 로 복사하고 코드 분석으로 채움 |
| 프로젝트 특화 규칙 (권장) | `<project>/.claude/CLAUDE.md` 직접 작성 | 검증 명령·문서 경로·도메인 규칙 등 프로젝트 고유 사항. skill 들이 이 파일을 우선 참조한다 |
| 제거 | `/mak:teardown` → `claude plugin uninstall` | 마커 블록 원복 후 삭제 |

설계 문서 기본 경로는 `.claude/mak/plan/` 이며, 프로젝트 `.claude/CLAUDE.md` 에 다른 경로를 명시하면 그쪽이 우선한다 (`mak:design-doc-template` §Save location 이 SSOT). `.claude/` 는 Claude Code 의 보호 경로라, default·acceptEdits 모드에서는 이 경로에 쓸 때마다(`mak:coder` 의 §5.0 Status 갱신 포함) 승인을 묻고 allow 규칙으로도 미리 승인되지 않으며, `-p` 같은 비대화 실행에서는 거부된다. 승인 창을 줄이려면 (auto 모드에서는 분류기가 판단) 프로젝트 `.claude/CLAUDE.md` 에 `docs/plan/` 같은 경로를 지정하고 기존 문서를 직접 옮긴다.

> 기계적 강제(비밀 파일 read-deny, 검증 명령 allow, 훅 등)는 프로젝트·개인 환경마다 달라 플러그인에 포함하지 않는다. 필요하면 `~/.claude/settings.json` / `<project>/.claude/settings.json` 에서 직접 구성한다. 예외는 플러그인 훅 두 개다. 서브에이전트 git 가드는 `mak:*` agent 의 `git commit`·`git push` 를 차단하며, 메인 스레드와 다른 agent 에는 적용되지 않는다. 실수 방지용이며 보안 경계가 아니다. snippet 불일치 알림은 세션 시작 시 `~/.claude/CLAUDE.md` 의 mak 블록이 설치된 플러그인의 snippet 과 다르면 `/mak:setup` 재실행을 안내한다 — 사용자 파일은 수정하지 않고 알림만 한다. **agent 의 "문서만 수정"·"코드 수정 금지" 류 제약은 프롬프트 수준 규칙**이라(도구 목록으로 표면은 좁혀 두었지만) 오작동·프롬프트 주입까지 기술적으로 막지는 못한다 — 민감한 코드베이스에서는 권한 설정·샌드박스·명령 허용 목록으로 보완한다.

## 6. agent 와의 관계

| 상황 | 동작 방식 |
| :--- | :--- |
| `mak:planner` 사용 가능 | Standard / Risky 작업에서 메인 스레드가 범위를 넘겨 Architecture Brief 를 요청. planner 는 옵션·권장안·리스크·결정 필요 사항을 보고한다. 읽기 전용이라 문서를 쓰지 않으며, 사용자에게 질문하거나 결정을 확정하지 않는다 |
| `mak:coder` 사용 가능 | Trivial / Small 은 메인이 직접 수정 — 사용자가 요청하면 계획 승인 없이 위임, Standard 이상은 설계 승인 후 위임 |
| `mak:reviewer` 사용 가능 | Standard 이상 단계 완료 시와 사용자가 요청할 때 검토 위임. Trivial / Small 의 `mak:coder` 변경은 메인이 diff 를 직접 읽어 확인한다. 보고만 하고 코드 수정 금지 |
| `mak:doc-editor` 사용 가능 | 기능 완료 후 문서 동기화 위임. 메인이 경로와 내용을 지정하면 신규 문서 생성도 수행하며, 구조·내용 출처가 특정되지 않은 생성 위임은 거절하고 되묻는다 |
| `mak:analyzer` 사용 가능 | `mak:reverse-engineering` 의 분석·문서 채움 단계를 배치 단위로 위임. 명시 요청 시 단독 코드베이스 분석 보고도 수행. 사실(is)만 기록, 코드 수정 금지. 대화형 결정(병합·덮어쓰기)과 문서 간 동기화 반영은 메인이 수행 |
| `mak:auditor` 사용 가능 | `mak:doc-audit` 감사를 위임. 이 skill 을 companion 으로 로드해 체크리스트·보고 형식 재전달이 불필요하다. 보고만 하고 감사 대상 문서를 편집하지 않는다 |
| `mak:researcher` 사용 가능 | 외부 자료 조사와 조사 문서 집필을 위임. 저장 경로는 메인이 정해 넘기고, 대상 프로젝트에 조사 규칙이 있으면 그 규칙이 우선한다. 요구사항 확인·저장 위치 승인·검증 판정·사용자 보고는 메인이 수행 |
| agent 위임 불가 환경 | 해당 skill 의 절차를 메인이 직접 수행 — skill 내부 자가 점검 게이트가 코딩 원칙(§2.2)을 강제 |

**위임 원칙**: 대화가 필요한 단계(요구사항 수렴·옵션 승인·설계 게이트)는 메인 스레드가 직접 수행한다(subagent 는 사용자와 대화 불가). Standard 이상은 설계 승인 없이 `mak:coder` 를 호출하지 않는다. `mak:reviewer` 는 "확인해줘" 같은 일반 단어에는 자동 호출하지 않는다. subagent 의 보고는 사용자에게 보이지 않으므로, 메인 스레드가 위임이 끝날 때마다 결과를 정리해 사용자에게 보고한다.

**병렬 위임**: 조사 전용 위임은 **조사 범위**가, 쓰기 위임(`mak:coder`·`mak:doc-editor`·`mak:analyzer`·`mak:researcher`)은 **쓰기 대상**이 겹치지 않을 때만 동시에 호출하고, 결과 취합은 언제나 메인이 한다. 세부 조건의 SSOT 는 `/mak:setup` 이 설치하는 블록의 mak 위임 규칙이다.

## 7. 템플릿 커스터마이징

설치된 플러그인 파일은 직접 수정할 수 없다. 저장소를 fork 해 아래를 수정한 뒤 자체 마켓플레이스로 배포한다.

| 파일 | 커스터마이징 예시 |
| :--- | :--- |
| `skills/design-doc-template/assets/design-doc.template.md` | 프로젝트 고유 섹션 추가 (DB 스키마, API 명세 등) |
| `skills/review-report/assets/review-report.template.md` | 팀 규약에 맞는 등급 기준·필수 체크 항목 |
| `skills/roadmap-planning/assets/roadmap.template.md` | Phase 개수·상태 아이콘·네이밍 |
| `skills/reverse-engineering/assets/project_docs/` | 문서 세트 구성·스택 매핑 |
| `skills/setup/assets/claude-md-snippet.ko.md` / `.en.md` | 주입되는 공통 규칙 자체 (한/영 미러 — 함께 수정) |
| `skills/security-audit/assets/checklist.md` / `security-report.template.md` | 사내 보안 기준 항목·스캐너 목록·심각도 기준·보고서 형식 |
| `hooks/hooks.json`, `hooks/block-agent-git.sh`, `hooks/check-snippet.sh` | 플러그인 훅 등록, 서브에이전트 git 가드의 차단 패턴, snippet 불일치 알림 |

템플릿 수정 시 `{{placeholder}}` 변수 구조를 유지하면 skill 이 채울 위치를 인식할 수 있다.

## 8. 운영 팁 (경량 모드·관측·회귀)

- **필요한 만큼만 쓴다** — Trivial / Small 위주 프로젝트라면 `mak:verify-checklist` 만으로 시작하고, 필요할 때 dev-kickoff → planner/reviewer 로 올린다. 문서 세트도 `_(TODO)_` 를 남기며 단계적으로 채운다.
- **관측** — 보고 전 자가검토(verify-checklist §Self-Check)를 습관화한다: 변경 라인=요청 직결? 범위 밖 수정 없나? 검증 수행했나?
- **회귀 점검** — fork 에서 skill/규칙을 고치면 대표 시나리오 2개로 흐름을 수동 확인한다: ① Trivial 작업이 게이트에 막히지 않는가 ② Standard 새 기능이 "승인 전 구현 금지 / planner 는 자문만 / 집필 1회 / reviewer 코드 미수정" 을 지키는가.
- **긴 구현은 `/goal` 로 끝까지** — 승인된 설계의 구현이 여러 단계라 중간에 멈추는 일이 잦으면, 구현을 시작할 때 Claude Code 내장 `/goal` 을 직접 입력한다. 예: `/goal <설계 문서 경로> §5.0 의 모든 행이 ✅ done 이고 각 단계의 검증 결과가 대화에 표시됨`. 판정 모델은 명령을 실행하지 않고 대화만 보므로, `mak:verify-checklist` 의 `## Verification Results` 보고가 판정 근거가 된다. 무인으로 이어 가려면 auto 모드가 필요하고 판정 비용이 따로 든다. Claude 가 대신 켤 수 없는 사용자 명령이라 mak 흐름은 이를 제안하지 않는다.
- **메모리** — 반복되는 교정·선호·결정은 프로젝트 `CLAUDE.md` / `docs/` / Claude Code 메모리 중 적절한 곳에 누적한다.
