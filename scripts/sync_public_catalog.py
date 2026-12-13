#!/usr/bin/env python3
"""Synchronize public project collections from the central catalog."""

from __future__ import annotations

import base64
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

API = os.environ.get("GITHUB_API_URL", "https://api.github.com").rstrip("/")
CATALOG_REPOSITORY_NAME = os.environ.get("CATALOG_REPOSITORY_NAME", "")
CATALOG_SOURCE = f"PHnsilva/{CATALOG_REPOSITORY_NAME}" if CATALOG_REPOSITORY_NAME else ""
COLLECTIONS = {
    "applications": "PHnsilva/Aplicacoes",
    "services_and_integrations": "PHnsilva/Servicos-e-Integracoes",
    "tools": "PHnsilva/Ferramentas",
    "applied_ai": "PHnsilva/IA-Aplicada",
    "games": "PHnsilva/Jogos",
}
PORTFOLIO = "PHnsilva/portfolio-PHnsilva"
PORTFOLIO_PATH = "frontend/src/data/collections.generated.ts"
BRANCH_PREFIX = "automation-catalog-sync-"
MARKER = "<!-- public-catalog-sync -->"
README_START = "<!-- repoatlas:generated-collection:start -->"
README_END = "<!-- repoatlas:generated-collection:end -->"


class SyncError(Exception):
    """Expected catalog or GitHub API failure."""


def api_path(repository: str, endpoint: str) -> str:
    owner, name = repository.split("/", 1)
    return f"/repos/{urllib.parse.quote(owner)}/{urllib.parse.quote(name)}{endpoint}"


def api(method: str, path: str, token: str, payload: Any = None, missing_ok: bool = False) -> Any:
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
        "User-Agent": "public-project-catalog-sync",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = urllib.request.Request(
        f"{API}{path}",
        data=body,
        method=method,
        headers=headers,
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read()
    except urllib.error.HTTPError as error:
        if missing_ok and error.code == 404:
            return None
        raise SyncError(f"GitHub API request failed with HTTP {error.code}.") from None
    except urllib.error.URLError:
        raise SyncError("GitHub API could not be reached.") from None
    if not raw:
        return None
    try:
        return json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        raise SyncError("GitHub API returned an unreadable response.") from None


def repo(repository: str, token: str) -> dict[str, Any]:
    result = api("GET", api_path(repository, ""), token)
    if not isinstance(result, dict):
        raise SyncError("A required GitHub repository could not be read.")
    return result


def file(repository: str, path: str, ref: str, token: str) -> dict[str, str] | None:
    encoded = urllib.parse.quote(path, safe="/")
    query = urllib.parse.urlencode({"ref": ref})
    result = api("GET", api_path(repository, f"/contents/{encoded}?{query}"), token, missing_ok=True)
    if result is None:
        return None
    try:
        content = base64.b64decode(result["content"]).decode("utf-8")
        return {"content": content, "sha": result["sha"]}
    except (KeyError, TypeError, ValueError, UnicodeDecodeError):
        raise SyncError("A GitHub file could not be decoded as UTF-8.") from None


def github_url(value: Any) -> bool:
    if not isinstance(value, str):
        return False
    try:
        parsed = urllib.parse.urlparse(value)
    except ValueError:
        return False
    return parsed.scheme == "https" and parsed.netloc.lower() == "github.com"


def validate(catalog: Any) -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    if not isinstance(catalog, dict) or catalog.get("schema_version") != "1.0":
        raise SyncError("The central catalog has an unsupported schema.")
    categories, entries = catalog.get("categories"), catalog.get("repositories")
    if not isinstance(categories, list) or not isinstance(entries, list):
        raise SyncError("The central catalog is missing required lists.")

    category_map: dict[str, dict[str, Any]] = {}
    for category in categories:
        if not isinstance(category, dict):
            raise SyncError("A category record is malformed.")
        key = category.get("id")
        if key not in COLLECTIONS or key in category_map:
            raise SyncError("The catalog has an unsupported or duplicate category.")
        if category.get("catalog_repository") != COLLECTIONS[key]:
            raise SyncError("A category points to an unexpected collection.")
        if not all(isinstance(category.get(field), str) and category[field].strip()
                   for field in ("name", "name_en", "icon")):
            raise SyncError("A category is missing public display metadata.")
        if category.get("url") != f"https://github.com/{COLLECTIONS[key]}":
            raise SyncError("A category URL does not match its collection repository.")
        subsections = category.get("subcategories")
        if not isinstance(subsections, list) or not subsections:
            raise SyncError("A category must define its subsections.")
        ids: set[str] = set()
        for subsection in subsections:
            if not isinstance(subsection, dict):
                raise SyncError("A subsection record is malformed.")
            sub_id = subsection.get("id")
            if not isinstance(sub_id, str) or sub_id in ids:
                raise SyncError("A subsection identifier is invalid or duplicated.")
            if not all(isinstance(subsection.get(field), str) and subsection[field].strip()
                       for field in ("name", "name_en", "icon")):
                raise SyncError("A subsection is missing display metadata.")
            ids.add(sub_id)
        category_map[key] = category
    if set(category_map) != set(COLLECTIONS):
        raise SyncError("All five public collections must be defined.")

    required = ("repository", "url", "category", "subcategory_id", "collection_name",
                "collection_name_en", "collection_summary", "collection_summary_en", "icon")
    seen: set[str] = set()
    orders: set[tuple[str, str, int]] = set()
    public: list[dict[str, Any]] = []
    for index, item in enumerate(entries, 1):
        if not isinstance(item, dict):
            raise SyncError(f"Catalog entry {index} is malformed.")
        if any(not isinstance(item.get(key), str) or not item[key].strip() for key in required):
            raise SyncError(f"Catalog entry {index} is missing publication metadata.")
        if item.get("visibility") != "public":
            raise SyncError(f"Catalog entry {index} is not confirmed public; nothing was published.")
        repository = item["repository"]
        if re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", repository) is None:
            raise SyncError(f"Catalog entry {index} has an invalid repository identifier.")
        if repository in seen:
            raise SyncError("The catalog contains duplicate repository entries.")
        seen.add(repository)
        if item["url"] != f"https://github.com/{repository}" or not github_url(item["url"]):
            raise SyncError(f"Catalog entry {index} has an inconsistent public URL.")
        category = category_map.get(item["category"])
        if category is None or item["subcategory_id"] not in {
            sub["id"] for sub in category["subcategories"]
        }:
            raise SyncError(f"Catalog entry {index} has an incompatible category or subsection.")
        order = item.get("collection_order")
        if isinstance(order, bool) or not isinstance(order, int) or order < 0:
            raise SyncError(f"Catalog entry {index} has an invalid order.")
        position = (item["category"], item["subcategory_id"], order)
        if position in orders:
            raise SyncError("The catalog has duplicate display positions.")
        orders.add(position)
        if not isinstance(item.get("team_project"), bool):
            raise SyncError(f"Catalog entry {index} lacks a confirmed participation type.")
        evidence = "team_source" if item["team_project"] else "individual_source"
        if not github_url(item.get(evidence)) or not github_url(item.get("status_source")):
            raise SyncError(f"Catalog entry {index} lacks public evidence.")
        public.append(item)
    return public, category_map


def render_readme(category: dict[str, Any], projects: list[dict[str, Any]]) -> str:
    lines = [f"# {category['icon']} {category['name']}", "",
             "Projetos públicos organizados por finalidade e participação."]
    for subsection in category["subcategories"]:
        items = sorted(
            (item for item in projects
             if item["category"] == category["id"]
             and item["subcategory_id"] == subsection["id"]),
            key=lambda item: (item["collection_order"], item["collection_name"].casefold()),
        )
        if not items:
            continue
        lines.extend(["", f"## {subsection['icon']} {subsection['name']}"])
        for item in items:
            url = item["url"]
            slug = urllib.parse.quote(item["repository"], safe="")
            badge = (
                f"https://img.shields.io/badge/GitHub-{slug}-181717"
                "?style=flat-square&logo=github&logoColor=white"
            )
            role = "👥 Em equipe" if item["team_project"] else "👤 Individual"
            lines.extend([
                "",
                f"### {item['icon']} [{item['collection_name']}]({url}) "
                f"[![{item['repository']}]({badge})]({url}) · {role}",
                "",
                item["collection_summary"].strip(),
            ])
    return README_START + "\n" + "\n".join(lines).rstrip() + "\n" + README_END + "\n"


def render_typescript(projects: list[dict[str, Any]], categories: dict[str, dict[str, Any]]) -> str:
    output = []
    for category_id in COLLECTIONS:
        category = categories[category_id]
        subsections = []
        for subsection in category["subcategories"]:
            items = sorted(
                (item for item in projects
                 if item["category"] == category_id
                 and item["subcategory_id"] == subsection["id"]),
                key=lambda item: (item["collection_order"], item["collection_name"].casefold()),
            )
            subsections.append({
                "id": subsection["id"], "name": subsection["name"],
                "nameEn": subsection["name_en"], "icon": subsection["icon"],
                "projects": [{
                    "repository": item["repository"], "url": item["url"],
                    "name": item["collection_name"], "nameEn": item["collection_name_en"],
                    "summary": item["collection_summary"],
                    "summaryEn": item["collection_summary_en"], "icon": item["icon"],
                    "teamProject": item["team_project"],
                } for item in items],
            })
        output.append({
            "id": category_id, "name": category["name"], "nameEn": category["name_en"],
            "url": category["url"], "icon": category["icon"], "subcategories": subsections,
        })
    raw = json.dumps(output, ensure_ascii=False, indent=2)
    raw = raw.replace(chr(96), "\\u0060").replace(chr(36) + "{", "\\u0024{")
    tick = chr(96)
    return (
        "export type CatalogProject = {\n  repository: string;\n  url: string;\n"
        "  name: string;\n  nameEn: string;\n  summary: string;\n  summaryEn: string;\n"
        "  icon: string;\n  teamProject: boolean;\n};\n\n"
        "export type CatalogSubcategory = {\n  id: string;\n  name: string;\n"
        "  nameEn: string;\n  icon: string;\n  projects: CatalogProject[];\n};\n\n"
        "export type PublicCollection = {\n  id: string;\n  name: string;\n  nameEn: string;\n"
        "  url: string;\n  icon: string;\n  subcategories: CatalogSubcategory[];\n};\n\n"
        "/** Generated by the public catalog synchronization workflow. Do not edit manually. */\n"
        "export const publicCollections = JSON.parse(\n  String.raw" + tick + raw + tick
        + ",\n) as PublicCollection[];\n"
    )


def pulls(repository: str, base: str, token: str) -> list[dict[str, Any]]:
    query = urllib.parse.urlencode({"state": "open", "base": base, "per_page": 100})
    result = api("GET", api_path(repository, f"/pulls?{query}"), token)
    if not isinstance(result, list):
        raise SyncError("Open pull requests could not be listed.")
    return result


def pull_changes_path(repository: str, pull_number: int, path: str, token: str) -> bool:
    for page in range(1, 11):
        query = urllib.parse.urlencode({"per_page": 100, "page": page})
        result = api("GET", api_path(repository, f"/pulls/{pull_number}/files?{query}"), token)
        if not isinstance(result, list):
            raise SyncError("Pull request changes could not be verified.")
        if any(isinstance(item, dict) and item.get("filename") == path for item in result):
            return True
        if len(result) < 100:
            return False
    raise SyncError("A pull request has too many changed files to verify the generated output.")


def same_generated_output(path: str, current: dict[str, str] | None, expected: str) -> bool:
    if current is None:
        return False
    if path != "README.md":
        return current["content"] == expected
    text = current["content"]
    if text.count(README_START) != 1 or text.count(README_END) != 1:
        return False
    start = text.index(README_START)
    end = text.index(README_END, start) + len(README_END)
    return text[start:end] + "\n" == expected


def compose_readme(existing: str, generated: str) -> str:
    has_start = README_START in existing
    has_end = README_END in existing
    if has_start != has_end or existing.count(README_START) > 1 or existing.count(README_END) > 1:
        raise SyncError("A collection README has malformed generated-content markers.")
    if not has_start:
        # The initial collection READMEs contain only the prior generated project list.
        return generated
    start = existing.index(README_START)
    end = existing.index(README_END, start) + len(README_END)
    before = existing[:start].strip()
    after = existing[end:].strip()
    parts = [part for part in (before, generated.rstrip(), after) if part]
    return "\n\n".join(parts) + "\n"


def write_file(repository: str, path: str, branch: str, content: str, token: str) -> None:
    current = file(repository, path, branch, token)
    if path == "README.md":
        content = compose_readme(current["content"] if current is not None else "", content)
    payload: dict[str, Any] = {
        "message": "chore(catalog): sync generated public collection",
        "content": base64.b64encode(content.encode("utf-8")).decode("ascii"),
        "branch": branch,
    }
    if current is not None:
        payload["sha"] = current["sha"]
    encoded = urllib.parse.quote(path, safe="/")
    api("PUT", api_path(repository, f"/contents/{encoded}"), token, payload)


def create_branch(repository: str, branch: str, base: str, token: str) -> None:
    ref = urllib.parse.quote(f"heads/{branch}", safe="/")
    if api("GET", api_path(repository, f"/git/ref/{ref}"), token, missing_ok=True):
        raise SyncError("A synchronization branch already exists.")
    base_ref = urllib.parse.quote(f"heads/{base}", safe="/")
    source = api("GET", api_path(repository, f"/git/ref/{base_ref}"), token)
    api("POST", api_path(repository, "/git/refs"), token,
        {"ref": f"refs/heads/{branch}", "sha": source["object"]["sha"]})


def sync_target(repository: str, path: str, content: str, label: str, issue: str, token: str) -> str:
    base = repo(repository, token).get("default_branch")
    if not isinstance(base, str) or not base:
        raise SyncError("A destination has no default branch.")
    current = file(repository, path, base, token)
    current_matches = same_generated_output(path, current, content)

    sync_pr = None
    for pull in pulls(repository, base, token):
        head = pull.get("head", {})
        branch = head.get("ref")
        if not isinstance(branch, str) or (head.get("repo") or {}).get("full_name") != repository:
            continue
        candidate = file(repository, path, branch, token)
        if same_generated_output(path, candidate, content):
            pull_number = pull.get("number")
            if isinstance(pull_number, bool) or not isinstance(pull_number, int):
                raise SyncError("An open pull request has an invalid identifier.")
            if pull_changes_path(repository, pull_number, path, token):
                return "already proposed"
            if branch.startswith(BRANCH_PREFIX):
                api("PATCH", api_path(repository, f"/pulls/{pull_number}"), token, {"state": "closed"})
                continue
        if branch.startswith(BRANCH_PREFIX) and sync_pr is None:
            sync_pr = pull

    if current_matches:
        if sync_pr is not None:
            pull_number = sync_pr.get("number")
            if isinstance(pull_number, bool) or not isinstance(pull_number, int):
                raise SyncError("An obsolete synchronization pull request has an invalid identifier.")
            api("PATCH", api_path(repository, f"/pulls/{pull_number}"), token, {"state": "closed"})
            return "closed obsolete sync PR"
        return "up to date"
    if sync_pr is not None:
        write_file(repository, path, sync_pr["head"]["ref"], content, token)
        return "updated existing sync PR"

    digest = hashlib.sha256(content.encode("utf-8")).hexdigest()[:12]
    branch = f"{BRANCH_PREFIX}{digest}"
    ref = urllib.parse.quote(f"heads/{branch}", safe="/")
    exists = api("GET", api_path(repository, f"/git/ref/{ref}"), token, missing_ok=True)
    if exists is not None:
        attempt = os.environ.get("GITHUB_RUN_ATTEMPT", "1")
        branch += "-" + os.environ.get("GITHUB_RUN_ID", "manual") + "-" + attempt
    create_branch(repository, branch, base, token)
    write_file(repository, path, branch, content, token)
    body = (
        f"{MARKER}\n\nAtualiza **{label}** com os dados públicos validados do catálogo central.\n\n"
        f"- Arquivo gerado: {path}.\n"
        "- A alteração fica em PR para revisão e não integra automaticamente.\n"
        f"- Referência: {issue}."
    )
    api("POST", api_path(repository, "/pulls"), token, {
        "title": f"chore(catalog): sync {label}",
        "head": branch,
        "base": base,
        "body": body,
    })
    return "opened PR"


def verify_public_sources(projects: list[dict[str, Any]]) -> None:
    for index, project in enumerate(projects, 1):
        repository = project["repository"]
        result = api("GET", api_path(repository, ""), "", missing_ok=True)
        if (
            not isinstance(result, dict)
            or result.get("private") is not False
            or str(result.get("full_name", "")).casefold() != repository.casefold()
        ):
            raise SyncError(
                f"Catalog entry {index} is not currently verifiable as a public GitHub repository."
            )


def run() -> None:
    read_token = os.environ.get("ATLAS_READ_TOKEN", "")
    write_token = os.environ.get("COLLECTION_WRITE_TOKEN", "")
    if not read_token or not write_token:
        raise SyncError("The required GitHub App tokens are not configured.")
    if not CATALOG_SOURCE:
        raise SyncError("The catalog source repository is not configured.")
    atlas = repo(CATALOG_SOURCE, read_token)
    branch = atlas.get("default_branch")
    if not isinstance(branch, str) or not branch:
        raise SyncError("The central catalog has no default branch.")
    source = file(CATALOG_SOURCE, "catalog/repositories.json", branch, read_token)
    if source is None:
        raise SyncError("The central catalog file is missing.")
    try:
        catalog = json.loads(source["content"])
    except json.JSONDecodeError:
        raise SyncError("The central catalog is not valid JSON.") from None
    projects, categories = validate(catalog)
    verify_public_sources(projects)

    outputs = [
        (target, "README.md", render_readme(categories[key], projects), categories[key]["name"])
        for key, target in COLLECTIONS.items()
    ]
    outputs.append((PORTFOLIO, PORTFOLIO_PATH, render_typescript(projects, categories), "portfolio"))
    for target, path, content, label in outputs:
        issue = "https://github.com/PHnsilva/portfolio-PHnsilva/issues/9"
        print(f"{target}: {sync_target(target, path, content, label, issue, write_token)}")


if __name__ == "__main__":
    try:
        run()
    except SyncError as error:
        print(f"Catalog sync stopped: {error}", file=sys.stderr)
        sys.exit(1)
    except Exception:
        print("Catalog sync stopped because of an unexpected error.", file=sys.stderr)
        sys.exit(1)
