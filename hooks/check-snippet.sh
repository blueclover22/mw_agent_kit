#!/bin/sh
# SessionStart notice: the mak block in ~/.claude/CLAUDE.md differs from the installed snippet.
# Notifies only (systemMessage, shown to the user) and never edits the file; anything
# unexpected exits 0 silently. MAK_CLAUDE_MD overrides the target path (scripts/check.sh only).
export LC_ALL=C

target=${MAK_CLAUDE_MD:-$HOME/.claude/CLAUDE.md}
snippet_ko="${CLAUDE_PLUGIN_ROOT}/skills/setup/assets/claude-md-snippet.ko.md"
snippet_en="${CLAUDE_PLUGIN_ROOT}/skills/setup/assets/claude-md-snippet.en.md"
[ -r "$target" ] && [ -r "$snippet_ko" ] && [ -r "$snippet_en" ] || exit 0

# Not installed (no begin marker) or damaged (not exactly one begin before exactly one end) —
# damage is mak:setup's job.
tr -d '\r' < "$target" | awk '/^<!-- mak:begin/ { b++; bl = NR } /^<!-- mak:end -->/ { e++; el = NR }
  END { exit !(b == 1 && e == 1 && bl < el) }' || exit 0

# Strip CR and drop trailing blank lines.
normalize() {
  tr -d '\r' | awk '/^[[:space:]]*$/ { b = b $0 "\n"; next } { printf "%s%s\n", b, $0; b = "" }'
}

block=$(normalize < "$target" \
  | awk '/^<!-- mak:begin/ { on = 1 } on { print } on && /^<!-- mak:end -->/ { exit }') || exit 0
ko=$(normalize < "$snippet_ko") || exit 0
en=$(normalize < "$snippet_en") || exit 0

[ "$block" = "$ko" ] || [ "$block" = "$en" ] || \
  echo '{"systemMessage":"mak: ~/.claude/CLAUDE.md 의 공통 규칙 블록이 설치된 플러그인 버전과 다릅니다 — /mak:setup 을 다시 실행해 갱신하세요. (mak: the common-rules block differs from the installed plugin — re-run /mak:setup.)"}'

exit 0
