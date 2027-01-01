#!/usr/bin/env bash
set -euo pipefail

output=frontend/src/data/collections.generated.ts
prefix=automation/public-collections-sync-
marker='<!-- public-collections-sync -->'
base=$(gh api "repos/$GITHUB_REPOSITORY" --jq .default_branch)
if git diff --quiet -- "$output"; then
  echo "O portfólio já corresponde aos catálogos."
  exit 0
fi

temporary=$(mktemp)
trap 'rm -f "$temporary"' EXIT
cp "$output" "$temporary"
git restore -- "$output"
numbers=$(gh api --paginate "repos/$GITHUB_REPOSITORY/pulls?state=open&base=$base&per_page=100" \
  --jq '.[] | select(.user.login == "github-actions[bot]" and (.head.ref | startswith("automation/public-collections-sync-")) and (.body // "" | contains("<!-- public-collections-sync -->"))) | .number')
existing=()
if [[ -n "$numbers" ]]; then mapfile -t existing <<< "$numbers"; fi
if (( ${#existing[@]} > 1 )); then
  echo "Mais de um PR de sincronização aberto; revisão necessária." >&2
  exit 1
fi

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
if (( ${#existing[@]} == 1 )); then
  number=${existing[0]}
  branch=$(gh api "repos/$GITHUB_REPOSITORY/pulls/$number" --jq .head.ref)
  head_repo=$(gh api "repos/$GITHUB_REPOSITORY/pulls/$number" --jq .head.repo.full_name)
  author=$(gh api "repos/$GITHUB_REPOSITORY/commits/$branch" --jq .author.login)
  files=$(gh api --paginate "repos/$GITHUB_REPOSITORY/pulls/$number/files?per_page=100" --jq '.[].filename')
  if [[ "$head_repo" != "$GITHUB_REPOSITORY" || "$author" != 'github-actions[bot]' || "$files" != "$output" ]]; then
    echo "O PR existente contém alterações que exigem revisão humana." >&2
    exit 1
  fi
  git fetch origin "refs/heads/$branch:refs/remotes/origin/$branch"
  git switch -c "$branch" "origin/$branch"
  if cmp -s "$temporary" "$output"; then
    echo "O PR existente já contém a atualização."
    exit 0
  fi
else
  branch="$prefix$GITHUB_RUN_ID-$GITHUB_RUN_ATTEMPT"
  git switch -c "$branch"
fi

cp "$temporary" "$output"
git add -- "$output"
git commit -m 'chore(catalog): sincroniza coleções públicas'
git push origin "HEAD:refs/heads/$branch"
if (( ${#existing[@]} == 0 )); then
  gh pr create --base "$base" --head "$branch" \
    --title 'chore(catalog): sincroniza coleções públicas' \
    --body "$marker

Atualiza o portfólio a partir dos cinco catálogos públicos. A sincronização não integra o PR automaticamente."
fi
