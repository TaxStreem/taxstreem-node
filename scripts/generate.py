#!/usr/bin/env python3
"""
Writes src/generated.ts from the TaxStreem API's OpenAPI description: one class per product with one method per
endpoint, and a TypeScript type for each request body.

    python3 scripts/generate.py                       # from https://api.taxstreem.com/v1/openapi.json
    python3 scripts/generate.py path/to/openapi.json  # from a saved copy

Method names follow the operationId without its product: fluxValidateRc -> taxstreem.flux.validateRc(rc).
Arguments: the path values in path order, then the body (or the query for a GET), then options.
"""
from __future__ import annotations

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from taxstreem_spec import DEFAULT_SPEC, PRODUCTS, Operation, camel, load_operations, one_line, pascal  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "src", "generated.ts")
README = os.path.join(ROOT, "README.md")
START, END = "<!-- methods:start -->", "<!-- methods:end -->"

TS_RESERVED = {"delete", "default", "function", "new", "return", "switch", "this", "void", "with", "yield", "class", "enum", "export", "import", "in", "instanceof", "typeof"}


def ident(name: str) -> str:
    n = camel(name)
    return f"{n}_" if n in TS_RESERVED else n


def ts_key(name: str) -> str:
    return name if name.replace("_", "a").isalnum() and not name[0].isdigit() else json.dumps(name)


def ts_type(schema: dict | None, indent: str = "") -> str:
    """A TypeScript type for a JSON Schema, close enough to guide an editor; the API checks the details."""
    if not schema:
        return "unknown"
    if "const" in schema:
        return json.dumps(schema["const"])
    if "enum" in schema:
        return " | ".join(json.dumps(v) for v in schema["enum"])
    for key in ("anyOf", "oneOf"):
        if key in schema:
            parts = []
            for s in schema[key]:
                t = ts_type(s, indent)
                if t not in parts:
                    parts.append(t)
            return " | ".join(parts) if len(parts) > 1 else parts[0]
    if "allOf" in schema:
        return " & ".join(ts_type(s, indent) for s in schema["allOf"])
    t = schema.get("type")
    if isinstance(t, list):
        return " | ".join(ts_type({**schema, "type": x}, indent) for x in t)
    if t == "string":
        return "string"
    if t in ("number", "integer"):
        return "number"
    if t == "boolean":
        return "boolean"
    if t == "null":
        return "null"
    if t == "array":
        inner = ts_type(schema.get("items"), indent)
        return f"Array<{inner}>"
    if t == "object" or "properties" in schema:
        props = schema.get("properties", {})
        required = set(schema.get("required", []))
        inner = indent + "  "
        lines = []
        for name, sub in props.items():
            doc = one_line(sub.get("description", ""), 200) if isinstance(sub, dict) else ""
            if doc:
                lines.append(f"{inner}/** {doc.replace('*/', '* /')} */")
            lines.append(f"{inner}{ts_key(name)}{'' if name in required else '?'}: {ts_type(sub, inner)};")
        extra = schema.get("additionalProperties")
        pattern = schema.get("patternProperties")
        if pattern:
            values = " | ".join(dict.fromkeys(ts_type(s, inner) for s in pattern.values()))
            lines.append(f"{inner}[key: string]: {values} | undefined;")
        elif extra:
            lines.append(f"{inner}[key: string]: {'unknown' if extra is True else ts_type(extra, inner)};")
        if not lines:
            return "Record<string, unknown>"
        return "{\n" + "\n".join(lines) + f"\n{indent}}}"
    return "unknown"


def body_type_name(o: Operation) -> str:
    return f"{pascal(o.product)}{o.method_name}Body"


def query_type_name(o: Operation) -> str:
    return f"{pascal(o.product)}{o.method_name}Query"


def method_doc(o: Operation) -> list[str]:
    lines = ["  /**", f"   * {one_line(o.summary)}. `{o.http_method} {o.path}`"]
    desc = one_line(o.description, 600)
    if desc:
        lines.append(f"   *\n   * {desc.replace('*/', '* /')}")
    if o.prices:
        lines.append(f"   *\n   * Priced as: {', '.join(o.prices)}.")
    if o.idempotency != "none":
        lines.append("   *\n   * Sends an Idempotency-Key: yours from `options.idempotencyKey`, or a new one made for this call.")
    if o.deprecated:
        lines.append("   * @deprecated An older name: the API reference names its replacement.")
    lines.append("   */")
    return lines


def method(o: Operation) -> list[str]:
    args = [f"{ident(p.name)}: string | number" for p in o.path_params]
    if o.has_body:
        args.append(f"body{'' if o.body_required else '?'}: {body_type_name(o)}")
        query_in_options = bool(o.query_params)
    elif o.query_params:
        required = any(p.required for p in o.query_params)
        args.append(f"query{'' if required else '?'}: {query_type_name(o)}")
        query_in_options = False
    else:
        query_in_options = False
    args.append("options: RequestOptions = {}")
    path_expr = "`" + o.path.replace("{", "${encodeURIComponent(String(").replace("}", "))}") + "`"
    for p in o.path_params:
        path_expr = path_expr.replace(f"String({p.name})", f"String({ident(p.name)})")
    call = {
        "method": json.dumps(o.http_method),
        "path": path_expr,
        "query": "options.query" if query_in_options or not o.query_params else "{ ...query, ...options.query }",
        "body": "body" if o.has_body else "undefined",
    }
    return [
        *method_doc(o),
        f"  {camel(o.method_name)}({', '.join(args)}): Promise<TaxStreemResponse> {{",
        f"    return this.runtime.call({{ method: {call['method']}, path: {call['path']}, query: {call['query']}, body: {call['body']}, "
        f"idempotency: {json.dumps(o.idempotency)}, retrySafe: {'true' if o.retry_safe else 'false'}, options }});",
        "  }",
    ]


def generate(source: str) -> str:
    spec, ops = load_operations(source)
    out = [
        "// Written by scripts/generate.py from the TaxStreem API's OpenAPI description. Do not edit by hand.",
        f"// API description version {spec.get('info', {}).get('version', '?')}, {len(ops)} endpoints.",
        "/* eslint-disable */",
        "import type { RequestOptions, TaxStreemResponse, TaxStreemRuntime } from './runtime';",
        "",
    ]
    for o in ops:
        if o.has_body:
            out.append(f"/** Request body of {o.product}.{camel(o.method_name)} (`{o.http_method} {o.path}`). */")
            out.append(f"export type {body_type_name(o)} = {ts_type(o.body_schema)};")
            out.append("")
        if o.query_params:
            fields = []
            for p in o.query_params:
                doc = one_line(p.description, 200)
                if doc:
                    fields.append(f"  /** {doc} */")
                t = ts_type(p.schema, "  ")
                # Query values travel as text, so numbers and booleans are fine wherever the API reads a string.
                fields.append(f"  {ts_key(p.name)}{'' if p.required else '?'}: {'string | number | boolean' if t == 'string' else t};")
            out.append(f"/** Query of {o.product}.{camel(o.method_name)}. */")
            out.append(f"export interface {query_type_name(o)} {{\n" + "\n".join(fields) + "\n}")
            out.append("")
    for product, blurb in PRODUCTS.items():
        mine = [o for o in ops if o.product == product]
        if not mine:
            continue
        out.append(f"/** {blurb} */")
        out.append(f"export class {pascal(product)}Api {{")
        out.append("  constructor(protected readonly runtime: TaxStreemRuntime) {}")
        for o in mine:
            out.append("")
            out.extend(method(o))
        out.append("}")
        out.append("")
    out.append("/** Every endpoint, for tools and tests: product, method name, HTTP method and path. */")
    out.append("export const OPERATIONS = " + json.dumps(
        [{"operationId": o.operation_id, "product": o.product, "method": camel(o.method_name), "httpMethod": o.http_method, "path": o.path} for o in ops],
        indent=2,
    ) + " as const;")
    out.append("")
    return "\n".join(out)


def methods_table(source: str) -> str:
    _, ops = load_operations(source)
    out = [START, ""]
    for product, blurb in PRODUCTS.items():
        mine = [o for o in ops if o.product == product]
        if not mine:
            continue
        out += [f"### `taxstreem.{product}`", "", blurb, "", "| Method | Endpoint | What it does |", "| --- | --- | --- |"]
        for o in mine:
            args = [camel(p.name) for p in o.path_params] + (["body"] if o.has_body else (["query"] if o.query_params else []))
            note = " (older name)" if o.deprecated else ""
            out.append(f"| `{camel(o.method_name)}({', '.join(args)})` | `{o.http_method} {o.path}` | {one_line(o.summary)}{note} |")
        out.append("")
    out.append(END)
    return "\n".join(out)


def write_readme(source: str) -> None:
    with open(README, encoding="utf-8") as f:
        text = f.read()
    if START not in text or END not in text:
        raise SystemExit(f"README.md needs {START} and {END} where the method list goes")
    head, rest = text.split(START, 1)
    _, tail = rest.split(END, 1)
    with open(README, "w", encoding="utf-8") as f:
        f.write(head + methods_table(source) + tail)


if __name__ == "__main__":
    source = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_SPEC
    text = generate(source)
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(text)
    write_readme(source)
    print(f"wrote {os.path.relpath(OUT, ROOT)} and the method list in README.md")
