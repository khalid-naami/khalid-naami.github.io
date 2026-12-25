mod api;
mod greeks;

use serde_json::{json, Value};
use std::io::{self, Write};

const VERSION: &str = env!("CARGO_PKG_VERSION");

#[derive(Clone, Copy)]
struct Style {
    color: bool,
}

impl Style {
    fn new(no_color: bool) -> Self {
        let env_no_color = std::env::var_os("NO_COLOR").is_some();
        Self {
            color: !no_color && !env_no_color,
        }
    }
    fn cyan(&self, s: &str) -> String {
        if self.color { format!("\x1b[36m{s}\x1b[0m") } else { s.to_string() }
    }
    fn green(&self, s: &str) -> String {
        if self.color { format!("\x1b[32m{s}\x1b[0m") } else { s.to_string() }
    }
    fn yellow(&self, s: &str) -> String {
        if self.color { format!("\x1b[33m{s}\x1b[0m") } else { s.to_string() }
    }
    fn red(&self, s: &str) -> String {
        if self.color { format!("\x1b[31m{s}\x1b[0m") } else { s.to_string() }
    }
    fn bold(&self, s: &str) -> String {
        if self.color { format!("\x1b[1m{s}\x1b[0m") } else { s.to_string() }
    }
    fn dim(&self, s: &str) -> String {
        if self.color { format!("\x1b[90m{s}\x1b[0m") } else { s.to_string() }
    }
}

fn print_banner(st: Style) {
    println!();
    println!(
        "{}",
        st.cyan("  ██╗  ██╗██╗  ██╗ █████╗ ██╗     ██╗██████╗     ███╗   ██╗ █████╗  █████╗ ███╗   ███╗██╗")
    );
    println!(
        "{}",
        st.cyan("  ██║ ██╔╝██║  ██║██╔══██╗██║     ██║██╔══██╗    ████╗  ██║██╔══██╗██╔══██╗████╗ ████║██║")
    );
    println!(
        "{}",
        st.cyan("  █████╔╝ ███████║███████║██║     ██║██║  ██║    ██╔██╗ ██║███████║███████║██╔████╔██║██║")
    );
    println!(
        "{}",
        st.cyan("  ██╔═██╗ ██╔══██║██╔══██║██║     ██║██║  ██║    ██║╚██╗██║██╔══██║██╔══██║██║╚██╔╝██║██║")
    );
    println!(
        "{}",
        st.cyan("  ██║  ██╗██║  ██║██║  ██║███████╗██║██████╔╝    ██║ ╚████║██║  ██║██║  ██║██║ ╚═╝ ██║██║")
    );
    println!(
        "{}",
        st.dim("  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝╚═╝╚═════╝     ╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝")
    );
    println!();
    println!(
        "  {} {}",
        st.bold(&format!("khalidnaami CLI v{VERSION}")),
        st.dim("· Pure Rust · Founder of KRONVEX · Live Code-Mode MCP")
    );
    println!(
        "  {}",
        st.dim("https://khalidnaami.com · https://mcp.khalidnaami.com/mcp · https://kronvex.org")
    );
    println!();
}

fn print_help(st: Style) {
    print_banner(st);
    println!("{}", st.bold("USAGE"));
    println!("  khalidnaami [command] [args] [--json] [--no-color]");
    println!();
    println!("{}", st.bold("COMMANDS"));
    let cmds = [
        ("doctor", "Probe live latency of khalidnaami.com & mcp.khalidnaami.com + host info"),
        ("profile", "Display verified Khalid Naami bio, KRONVEX pillars, and official links"),
        ("search <query>", "Fuzzy search across blog, 200 books, resume & projects via Code-Mode MCP"),
        ("blog [list|read <slug|#>]", "List all published articles or read any full article in terminal"),
        ("books [read|to-read|all]", "Browse or filter 200 curated books (--filter <q> --limit <n>)"),
        ("resume [exp|edu|articles]", "Inspect career experience, academic background, and publications"),
        ("projects", "List key quantitative & AI projects (Seasonality, Black-Scholes, Zoro AI)"),
        ("timeline", "Show professional & engineering journey timeline (2022-2026)"),
        ("mcp [discover|tools|config <client>]", "Inspect live MCP server & generate configs for 8 AI clients"),
        ("greeks <S> <K> <days> <iv%> [r%]", "Offline Rust Black-Scholes + Delta/Gamma/Vega/Theta/Rho/Vanna/Charm"),
        ("open <page>", "Print canonical URL (home, blog, books, resume, mcp, cli, kronvex)"),
        ("version", "Print CLI version, Rust target, and release URL"),
    ];
    for (c, d) in cmds {
        println!("  {:<38} {}", st.cyan(c), d);
    }
    println!();
    println!("{}", st.bold("GLOBAL FLAGS"));
    println!("  {:<38} {}", st.green("--json"), "Emit deterministic JSON output for AI agents & scripts");
    println!("  {:<38} {}", st.green("--no-color"), "Disable ANSI terminal colors (also respects NO_COLOR)");
    println!("  {:<38} {}", st.green("-h, --help"), "Show this help message");
    println!("  {:<38} {}", st.green("-V, --version"), "Show CLI version");
    println!();
    println!("{}", st.dim("Run `khalidnaami` with no arguments to launch the interactive REPL."));
}

fn flag_value(args: &[String], flag: &str) -> Option<String> {
    args.windows(2)
        .find(|w| w[0] == flag)
        .map(|w| w[1].clone())
}

fn positional_args(args: &[String]) -> Vec<String> {
    let mut out = Vec::new();
    let mut skip_next = false;
    for a in args {
        if skip_next {
            skip_next = false;
            continue;
        }
        if matches!(a.as_str(), "--category" | "--limit" | "--filter" | "--tag") {
            skip_next = true;
            continue;
        }
        if a.starts_with("--") || a == "-h" || a == "-V" {
            continue;
        }
        out.push(a.clone());
    }
    out
}

fn print_json(val: &Value) {
    println!("{}", serde_json::to_string_pretty(val).unwrap_or_else(|_| "{}".into()));
}

fn cmd_doctor(json_mode: bool, st: Style) -> Result<(), String> {
    let probes = [
        ("Website", api::SITE_ORIGIN),
        ("MCP Health", api::MCP_HEALTH),
        ("MCP Manifest", "https://khalidnaami.com/.well-known/mcp.json"),
    ];
    let mut results = Vec::new();
    for (name, url) in probes {
        let (status, ms, err) = api::probe_url(url);
        results.push(json!({
            "service": name,
            "url": url,
            "status": status,
            "ok": status >= 200 && status < 400,
            "latencyMs": ms,
            "error": err,
        }));
    }
    let payload = json!({
        "cli": "khalidnaami",
        "version": VERSION,
        "os": std::env::consts::OS,
        "arch": std::env::consts::ARCH,
        "checks": results,
    });
    if json_mode {
        print_json(&payload);
        return Ok(());
    }
    println!("{}", st.bold("◈ khalidnaami Doctor — Live Edge Diagnostics"));
    println!(
        "  Host: {} / {}  ·  CLI v{}\n",
        std::env::consts::OS,
        std::env::consts::ARCH,
        VERSION
    );
    for item in payload["checks"].as_array().unwrap() {
        let ok = item["ok"].as_bool().unwrap_or(false);
        let badge = if ok { st.green("PASS") } else { st.red("FAIL") };
        println!(
            "  [{}] {:<14} HTTP {:<3}  {:>4}ms  {}",
            badge,
            item["service"].as_str().unwrap_or(""),
            item["status"].as_u64().unwrap_or(0),
            item["latencyMs"].as_u64().unwrap_or(0),
            st.dim(item["url"].as_str().unwrap_or(""))
        );
    }
    Ok(())
}

fn cmd_profile(json_mode: bool, st: Style) -> Result<(), String> {
    let data = api::fetch_site_json("/mcp/data/profile.json")?;
    if json_mode {
        print_json(&data);
        return Ok(());
    }
    let id = &data["identity"];
    let kv = &data["kronvex"];
    println!("{}", st.bold("◈ Khalid Naami — Verified Profile"));
    println!("  Name       : {}", st.cyan(id["name"].as_str().unwrap_or("")));
    println!("  Role       : {}", id["role"].as_str().unwrap_or(""));
    println!("  Location   : {}", id["location"].as_str().unwrap_or(""));
    println!("  Philosophy : \"{}\"", id["philosophy"].as_str().unwrap_or(""));
    println!(
        "  Emails     : {} · {}",
        id["emails"]["personal"].as_str().unwrap_or(""),
        id["emails"]["kronvex"].as_str().unwrap_or("")
    );
    println!();
    println!("{}", st.bold("◈ KRONVEX"));
    println!("  URL        : {}", st.cyan(kv["url"].as_str().unwrap_or("")));
    if let Some(pillars) = kv["pillars"].as_array() {
        for p in pillars {
            println!("  • {}", p.as_str().unwrap_or(""));
        }
    }
    Ok(())
}

fn cmd_search(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    if pos.is_empty() {
        return Err("Usage: khalidnaami search <query> [--category all|blog|books|resume|projects|pages] [--limit N]".into());
    }
    let query = pos.join(" ");
    let category = flag_value(args, "--category").unwrap_or_else(|| "all".into());
    let limit: u64 = flag_value(args, "--limit")
        .and_then(|v| v.parse().ok())
        .unwrap_or(10);

    let res = api::mcp_rpc(
        "tools/call",
        json!({
            "name": "khalidnaami_search",
            "arguments": {
                "query": query,
                "category": category,
                "limit": limit
            }
        }),
    )?;
    let sc = res.get("structuredContent").cloned().unwrap_or(res);
    if json_mode {
        print_json(&sc);
        return Ok(());
    }
    let total = sc["totalMatches"].as_u64().unwrap_or(0);
    println!(
        "{} ({} matches via Code-Mode MCP)\n",
        st.bold(&format!("◈ Search: \"{query}\"")),
        total
    );
    if let Some(rows) = sc["results"].as_array() {
        if rows.is_empty() {
            println!("  No results found.");
        }
        for (i, r) in rows.iter().enumerate() {
            let kind = r["type"].as_str().unwrap_or("item").to_uppercase();
            let title = r["title"]
                .as_str()
                .or_else(|| r["company"].as_str())
                .or_else(|| r["school"].as_str())
                .unwrap_or("Untitled");
            let sub = r["author"]
                .as_str()
                .or_else(|| r["summary"].as_str())
                .or_else(|| r["degree"].as_str())
                .unwrap_or("");
            let url = r["url"].as_str().unwrap_or("");
            println!("  {:>2}. [{}] {}", i + 1, st.cyan(&kind), st.bold(title));
            if !sub.is_empty() {
                let clipped: String = sub.chars().take(110).collect();
                println!("      {}", clipped);
            }
            if !url.is_empty() {
                println!("      {}", st.dim(url));
            }
        }
    }
    Ok(())
}

fn cmd_blog(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    let sub = pos.first().map(|s| s.as_str()).unwrap_or("list");

    if sub == "read" {
        let target = pos
            .get(1)
            .ok_or_else(|| "Usage: khalidnaami blog read <slug | index#>".to_string())?;
        let blog = api::fetch_site_json("/mcp/data/blog.json")?;
        let posts = blog["posts"].as_array().ok_or("Invalid blog index")?;
        let chosen = if let Ok(idx) = target.parse::<usize>() {
            if idx == 0 || idx > posts.len() {
                return Err(format!("Post index out of range (1..={})", posts.len()));
            }
            &posts[idx - 1]
        } else {
            posts
                .iter()
                .find(|p| p["slug"].as_str().unwrap_or("").eq_ignore_ascii_case(target))
                .ok_or_else(|| format!("Article slug not found: {target}"))?
        };
        let slug = chosen["slug"].as_str().unwrap_or("");
        let content = api::fetch_site_json("/mcp/data/blog-content.json")?;
        let markdown = content["posts"][slug].as_str().unwrap_or("");
        let payload = json!({
            "slug": slug,
            "title": chosen["title"],
            "date": chosen["date"],
            "tags": chosen["tags"],
            "url": chosen["url"],
            "markdown": markdown,
        });
        if json_mode {
            print_json(&payload);
            return Ok(());
        }
        println!("{}", st.bold(chosen["title"].as_str().unwrap_or("")));
        println!(
            "{} · {}\n",
            st.dim(chosen["date"].as_str().unwrap_or("")),
            st.cyan(chosen["url"].as_str().unwrap_or(""))
        );
        println!("{markdown}");
        return Ok(());
    }

    let blog = api::fetch_site_json("/mcp/data/blog.json")?;
    let tag_filter = flag_value(args, "--tag").map(|t| t.to_lowercase());
    let limit: usize = flag_value(args, "--limit")
        .and_then(|v| v.parse().ok())
        .unwrap_or(50);

    let posts: Vec<&Value> = blog["posts"]
        .as_array()
        .map(|arr| {
            arr.iter()
                .filter(|p| match &tag_filter {
                    Some(t) => p["tags"]
                        .as_array()
                        .map(|tags| {
                            tags.iter()
                                .any(|x| x.as_str().unwrap_or("").to_lowercase().contains(t))
                        })
                        .unwrap_or(false),
                    None => true,
                })
                .take(limit)
                .collect()
        })
        .unwrap_or_default();

    if json_mode {
        print_json(&json!({ "count": posts.len(), "posts": posts }));
        return Ok(());
    }
    println!(
        "{}\n",
        st.bold(&format!(
            "◈ khalidnaami.com Blog ({} articles)",
            posts.len()
        ))
    );
    for (i, p) in posts.iter().enumerate() {
        println!(
            "  {:>2}. {}  {}",
            i + 1,
            st.dim(p["date"].as_str().unwrap_or("")),
            st.bold(p["title"].as_str().unwrap_or(""))
        );
        println!(
            "      {} {}",
            st.cyan(p["slug"].as_str().unwrap_or("")),
            st.dim(&format!(
                "({} min read)",
                p["readingTimeMin"].as_u64().unwrap_or(1)
            ))
        );
    }
    println!(
        "\n  {}",
        st.dim("Tip: Read any full article via `khalidnaami blog read 1` or `khalidnaami blog read <slug>`")
    );
    Ok(())
}

fn cmd_books(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    let mode = pos.first().map(|s| s.as_str()).unwrap_or("all");
    let filter = flag_value(args, "--filter").map(|f| f.to_lowercase());
    let limit: usize = flag_value(args, "--limit")
        .and_then(|v| v.parse().ok())
        .unwrap_or(20);

    let data = api::fetch_site_json("/mcp/data/books.json")?;
    let mut rows: Vec<&Value> = Vec::new();
    if mode == "all" || mode == "read" || mode == "already-read" {
        if let Some(arr) = data["alreadyRead"].as_array() {
            rows.extend(arr.iter());
        }
    }
    if mode == "all" || mode == "to-read" {
        if let Some(arr) = data["toRead"].as_array() {
            rows.extend(arr.iter());
        }
    }
    if let Some(f) = &filter {
        rows.retain(|b| {
            format!(
                "{} {}",
                b["title"].as_str().unwrap_or(""),
                b["author"].as_str().unwrap_or("")
            )
            .to_lowercase()
            .contains(f)
        });
    }
    let total_matched = rows.len();
    let shown: Vec<&Value> = rows.into_iter().take(limit).collect();

    if json_mode {
        print_json(&json!({
            "mode": mode,
            "totalMatched": total_matched,
            "shown": shown.len(),
            "books": shown
        }));
        return Ok(());
    }
    println!(
        "{}\n",
        st.bold(&format!(
            "◈ Khalid Naami Books ({mode} — showing {} of {total_matched})",
            shown.len()
        ))
    );
    for (i, b) in shown.iter().enumerate() {
        let status = b["status"].as_str().unwrap_or("");
        let tag = if status == "already-read" {
            st.green("READ")
        } else {
            st.yellow("NEXT")
        };
        println!(
            "  {:>2}. [{}] {} — {}",
            i + 1,
            tag,
            st.bold(b["title"].as_str().unwrap_or("")),
            st.dim(b["author"].as_str().unwrap_or(""))
        );
    }
    Ok(())
}

fn cmd_resume(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    let section = pos.first().map(|s| s.as_str()).unwrap_or("all");
    let data = api::fetch_site_json("/mcp/data/resume.json")?;

    if json_mode {
        let out = match section {
            "exp" | "experience" => json!({ "experience": data["experience"] }),
            "edu" | "education" => json!({ "education": data["education"] }),
            "articles" => json!({ "articles": data["articles"] }),
            _ => data,
        };
        print_json(&out);
        return Ok(());
    }

    if section == "all" || section == "exp" || section == "experience" {
        println!("{}", st.bold("◈ Experience"));
        if let Some(arr) = data["experience"].as_array() {
            for e in arr {
                println!(
                    "  • {} — {} ({})",
                    st.cyan(e["company"].as_str().unwrap_or("")),
                    st.bold(e["title"].as_str().unwrap_or("")),
                    st.dim(e["daterange"].as_str().unwrap_or(""))
                );
            }
        }
        println!();
    }
    if section == "all" || section == "edu" || section == "education" {
        println!("{}", st.bold("◈ Education"));
        if let Some(arr) = data["education"].as_array() {
            for ed in arr {
                println!(
                    "  • {} — {} ({})",
                    st.cyan(ed["school"].as_str().unwrap_or("")),
                    ed["degree"].as_str().unwrap_or(""),
                    st.dim(ed["date"].as_str().unwrap_or(""))
                );
            }
        }
        println!();
    }
    if section == "all" || section == "articles" {
        println!("{}", st.bold("◈ Selected Publications"));
        if let Some(arr) = data["articles"].as_array() {
            for a in arr {
                println!(
                    "  • {} {}",
                    st.bold(a["title"].as_str().unwrap_or("")),
                    st.dim(&format!("[{}]", a["conference"].as_str().unwrap_or("")))
                );
                println!("    {}", st.dim(a["url"].as_str().unwrap_or("")));
            }
        }
    }
    Ok(())
}

fn cmd_projects(json_mode: bool, st: Style) -> Result<(), String> {
    let data = api::fetch_site_json("/mcp/data/profile.json")?;
    let projects = &data["projects"];
    if json_mode {
        print_json(&json!({ "projects": projects, "kronvex": data["kronvex"] }));
        return Ok(());
    }
    println!("{}", st.bold("◈ Featured Projects — Khalid Naami\n"));
    if let Some(arr) = projects.as_array() {
        for p in arr {
            let tech: Vec<&str> = p["technologies"]
                .as_array()
                .map(|t| t.iter().filter_map(|x| x.as_str()).collect())
                .unwrap_or_default();
            println!(
                "  • {}  {}",
                st.cyan(p["name"].as_str().unwrap_or("")),
                st.dim(&format!("[{}]", tech.join(", ")))
            );
            println!("    {}", p["description"].as_str().unwrap_or(""));
            println!("    {}\n", st.dim(p["url"].as_str().unwrap_or("")));
        }
    }
    Ok(())
}

fn cmd_timeline(json_mode: bool, st: Style) -> Result<(), String> {
    let data = api::fetch_site_json("/mcp/data/profile.json")?;
    let tl = &data["timeline"];
    if json_mode {
        print_json(&json!({ "timeline": tl }));
        return Ok(());
    }
    println!("{}", st.bold("◈ Journey Timeline\n"));
    if let Some(arr) = tl.as_array() {
        for item in arr {
            println!(
                "  {}  {}",
                st.cyan(&item["year"].to_string()),
                item["milestone"].as_str().unwrap_or("")
            );
        }
    }
    Ok(())
}

fn cmd_mcp(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    let sub = pos.first().map(|s| s.as_str()).unwrap_or("discover");

    match sub {
        "discover" => {
            let res = api::mcp_rpc("server/discover", json!({}))?;
            if json_mode {
                print_json(&res);
                return Ok(());
            }
            println!("{}", st.bold("◈ Live MCP Server Discovery (mcp.khalidnaami.com/mcp)\n"));
            print_json(&res);
            Ok(())
        }
        "tools" => {
            let res = api::mcp_rpc("tools/list", json!({}))?;
            if json_mode {
                print_json(&res);
                return Ok(());
            }
            println!("{}", st.bold("◈ Code-Mode MCP Tools\n"));
            if let Some(tools) = res["tools"].as_array() {
                for t in tools {
                    println!(
                        "  • {} — {}",
                        st.cyan(t["name"].as_str().unwrap_or("")),
                        t["description"].as_str().unwrap_or("")
                    );
                }
            }
            Ok(())
        }
        "config" => {
            let client = pos.get(1).map(|s| s.as_str()).unwrap_or("antigravity");
            let (path, snippet) = api::build_mcp_client_config(client)?;
            if json_mode {
                print_json(&json!({ "client": client, "configPath": path, "endpoint": api::MCP_ENDPOINT, "snippet": snippet }));
                return Ok(());
            }
            println!(
                "{}\n",
                st.bold(&format!("◈ MCP Config for {client} ({path})"))
            );
            println!("{snippet}");
            Ok(())
        }
        other => Err(format!(
            "Unknown mcp subcommand '{other}'. Use: discover | tools | config <client>"
        )),
    }
}

fn cmd_greeks(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    if pos.len() < 4 {
        return Err(
            "Usage: khalidnaami greeks <spot> <strike> <days> <iv%> [rate%]\nExample: khalidnaami greeks 580 600 30 22 4.5"
                .into(),
        );
    }
    let spot: f64 = pos[0].parse().map_err(|_| "Invalid <spot> number")?;
    let strike: f64 = pos[1].parse().map_err(|_| "Invalid <strike> number")?;
    let days: f64 = pos[2].parse().map_err(|_| "Invalid <days> number")?;
    let iv_pct: f64 = pos[3].parse().map_err(|_| "Invalid <iv%> number")?;
    let rate_pct: f64 = pos
        .get(4)
        .map(|s| s.parse::<f64>().map_err(|_| "Invalid [rate%] number"))
        .transpose()?
        .unwrap_or(4.5);

    let g = greeks::compute_greeks(spot, strike, days, iv_pct, rate_pct)?;
    if json_mode {
        print_json(&serde_json::to_value(&g).unwrap());
        return Ok(());
    }
    println!(
        "{}\n",
        st.bold(&format!(
            "◈ Black-Scholes Options Greeks (S={spot} · K={strike} · T={days}d · IV={iv_pct}% · r={rate_pct}%)"
        ))
    );
    println!("  {:<22} {:>12}   {:>12}", st.dim("METRIC"), st.green("CALL"), st.yellow("PUT"));
    println!("  {:<22} {:>12.4}   {:>12.4}", "Theoretical Price", g.call_price, g.put_price);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Delta (Δ)", g.call_delta, g.put_delta);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Gamma (Γ)", g.gamma, g.gamma);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Vega (ν / 1% IV)", g.vega_per_1pct, g.vega_per_1pct);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Theta (Θ / day)", g.call_theta_daily, g.put_theta_daily);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Rho (ρ / 1% r)", g.call_rho_per_1pct, g.put_rho_per_1pct);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Vanna (∂Δ/∂σ)", g.vanna, g.vanna);
    println!("  {:<22} {:>12.4}   {:>12.4}", "Charm (∂Δ/∂t day)", g.charm_daily, g.charm_daily);
    Ok(())
}

fn cmd_open(args: &[String], json_mode: bool, st: Style) -> Result<(), String> {
    let pos = positional_args(args);
    let target = pos.first().map(|s| s.as_str()).unwrap_or("home");
    let url = match target.to_lowercase().as_str() {
        "home" | "site" => "https://khalidnaami.com/",
        "blog" => "https://khalidnaami.com/blog/",
        "books" => "https://khalidnaami.com/books/already-read/",
        "resume" => "https://khalidnaami.com/resume/experience/",
        "mcp" => "https://khalidnaami.com/mcp/",
        "cli" => "https://khalidnaami.com/cli/",
        "intelligence" | "graph" => "https://khalidnaami.com/intelligence/",
        "kronvex" => "https://kronvex.org/",
        "github" => "https://github.com/khalid-naami",
        other => {
            return Err(format!(
                "Unknown page '{other}'. Valid: home, blog, books, resume, mcp, cli, intelligence, kronvex, github"
            ))
        }
    };
    if json_mode {
        print_json(&json!({ "page": target, "url": url }));
    } else {
        println!("{} {}", st.bold("◈ URL:"), st.cyan(url));
    }
    Ok(())
}

fn dispatch(args: &[String], json_override: bool, st: Style) -> Result<(), String> {
    let json_mode = json_override || args.iter().any(|a| a == "--json");
    let cmd = args
        .iter()
        .find(|a| !a.starts_with('-'))
        .map(|s| s.as_str())
        .unwrap_or("help");

    let cmd_pos = args.iter().position(|a| a == cmd).unwrap_or(0);
    let rest = if cmd_pos + 1 <= args.len() {
        &args[cmd_pos + 1..]
    } else {
        &[]
    };

    match cmd {
        "doctor" => cmd_doctor(json_mode, st),
        "profile" | "whoami" => cmd_profile(json_mode, st),
        "search" | "s" => cmd_search(rest, json_mode, st),
        "blog" | "posts" => cmd_blog(rest, json_mode, st),
        "books" => cmd_books(rest, json_mode, st),
        "resume" | "cv" => cmd_resume(rest, json_mode, st),
        "projects" => cmd_projects(json_mode, st),
        "timeline" => cmd_timeline(json_mode, st),
        "mcp" => cmd_mcp(rest, json_mode, st),
        "greeks" | "bs" => cmd_greeks(rest, json_mode, st),
        "open" => cmd_open(rest, json_mode, st),
        "version" => {
            if json_mode {
                print_json(&json!({
                    "name": "khalidnaami",
                    "version": VERSION,
                    "os": std::env::consts::OS,
                    "arch": std::env::consts::ARCH,
                    "mcp": api::MCP_ENDPOINT,
                }));
            } else {
                println!(
                    "khalidnaami v{VERSION} ({}/{})",
                    std::env::consts::OS,
                    std::env::consts::ARCH
                );
            }
            Ok(())
        }
        "help" => {
            print_help(st);
            Ok(())
        }
        other => Err(format!("Unknown command '{other}'. Run `khalidnaami --help` for usage.")),
    }
}

fn split_repl_tokens(line: &str) -> Vec<String> {
    let mut out = Vec::new();
    let mut cur = String::new();
    let mut in_quotes = false;
    let mut quote_ch = '"';
    for ch in line.chars() {
        if in_quotes {
            if ch == quote_ch {
                in_quotes = false;
            } else {
                cur.push(ch);
            }
        } else if ch == '"' || ch == '\'' {
            in_quotes = true;
            quote_ch = ch;
        } else if ch.is_whitespace() {
            if !cur.is_empty() {
                out.push(std::mem::take(&mut cur));
            }
        } else {
            cur.push(ch);
        }
    }
    if !cur.is_empty() {
        out.push(cur);
    }
    out
}

fn run_repl(st: Style) {
    print_banner(st);
    println!(
        "  {}",
        st.dim("Type any command (e.g. `doctor`, `blog`, `search polars`, `greeks 580 600 30 22`), `/json` to toggle JSON, `/help`, or `/exit`.")
    );
    println!();

    let mut json_toggle = false;
    let stdin = io::stdin();
    let mut line = String::new();
    loop {
        let mode_tag = if json_toggle { " [json]" } else { "" };
        print!("{}{} ", st.cyan("khalidnaami ❯"), st.yellow(mode_tag));
        let _ = io::stdout().flush();
        line.clear();
        match stdin.read_line(&mut line) {
            Ok(0) => break,
            Ok(_) => {
                let trimmed = line.trim();
                if trimmed.is_empty() {
                    continue;
                }
                match trimmed {
                    "exit" | "quit" | "/exit" | "/quit" => break,
                    "/json" => {
                        json_toggle = !json_toggle;
                        println!(
                            "  JSON output mode: {}",
                            if json_toggle { st.green("ON") } else { st.dim("OFF") }
                        );
                        continue;
                    }
                    "/help" => {
                        print_help(st);
                        continue;
                    }
                    _ => {}
                }
                let tokens = split_repl_tokens(trimmed);
                if let Err(e) = dispatch(&tokens, json_toggle, st) {
                    eprintln!("  {} {e}", st.red("error:"));
                }
                println!();
            }
            Err(e) => {
                eprintln!("  {} {e}", st.red("stdin error:"));
                break;
            }
        }
    }
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let no_color = args.iter().any(|a| a == "--no-color");
    let st = Style::new(no_color);

    if args.is_empty() {
        run_repl(st);
        return;
    }
    if args.iter().any(|a| a == "-h" || a == "--help") {
        print_help(st);
        return;
    }
    if args.iter().any(|a| a == "-V" || a == "--version") {
        let _ = dispatch(&["version".to_string()], args.iter().any(|a| a == "--json"), st);
        return;
    }

    if let Err(e) = dispatch(&args, false, st) {
        if args.iter().any(|a| a == "--json") {
            print_json(&json!({ "ok": false, "error": e }));
        } else {
            eprintln!("{} {e}", st.red("error:"));
        }
        std::process::exit(1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn repl_tokenizer_preserves_quoted_phrases() {
        let t = split_repl_tokens("search \"gamma exposure\" --category blog");
        assert_eq!(t, vec!["search", "gamma exposure", "--category", "blog"]);
    }

    #[test]
    fn positional_args_skips_flag_values() {
        let a: Vec<String> = vec!["polars", "--category", "blog", "--limit", "5", "--json"]
            .into_iter()
            .map(String::from)
            .collect();
        assert_eq!(positional_args(&a), vec!["polars"]);
    }
}
