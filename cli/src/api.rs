use serde_json::{json, Value};
use std::time::{Duration, Instant};

pub const SITE_ORIGIN: &str = "https://khalidnaami.com";
pub const MCP_ENDPOINT: &str = "https://mcp.khalidnaami.com/mcp";
pub const MCP_HEALTH: &str = "https://mcp.khalidnaami.com/health";
pub const USER_AGENT: &str = concat!("khalidnaami-cli/", env!("CARGO_PKG_VERSION"));

fn agent() -> ureq::Agent {
    ureq::AgentBuilder::new()
        .timeout_connect(Duration::from_secs(6))
        .timeout_read(Duration::from_secs(12))
        .timeout_write(Duration::from_secs(8))
        .user_agent(USER_AGENT)
        .build()
}

pub fn fetch_site_json(rel_path: &str) -> Result<Value, String> {
    let url = format!("{SITE_ORIGIN}{rel_path}");
    let resp = agent()
        .get(&url)
        .set("Accept", "application/json")
        .call()
        .map_err(|e| format!("Failed fetching {url}: {e}"))?;
    resp.into_json::<Value>()
        .map_err(|e| format!("Invalid JSON from {url}: {e}"))
}

pub fn mcp_rpc(method: &str, params: Value) -> Result<Value, String> {
    let payload = json!({
        "jsonrpc": "2.0",
        "id": 1,
        "method": method,
        "params": params
    });
    let resp = agent()
        .post(MCP_ENDPOINT)
        .set("Content-Type", "application/json")
        .set("Accept", "application/json")
        .send_json(payload)
        .map_err(|e| format!("MCP request failed ({MCP_ENDPOINT}): {e}"))?;
    let body: Value = resp
        .into_json()
        .map_err(|e| format!("Invalid MCP JSON-RPC response: {e}"))?;
    if let Some(err) = body.get("error") {
        return Err(format!(
            "MCP error {}: {}",
            err.get("code").and_then(|v| v.as_i64()).unwrap_or(-1),
            err.get("message")
                .and_then(|v| v.as_str())
                .unwrap_or("unknown error")
        ));
    }
    Ok(body.get("result").cloned().unwrap_or(Value::Null))
}

pub fn probe_url(url: &str) -> (u16, u64, Option<String>) {
    let start = Instant::now();
    match agent().get(url).call() {
        Ok(resp) => (resp.status(), start.elapsed().as_millis() as u64, None),
        Err(ureq::Error::Status(code, _)) => (
            code,
            start.elapsed().as_millis() as u64,
            Some(format!("HTTP {code}")),
        ),
        Err(e) => (0, start.elapsed().as_millis() as u64, Some(e.to_string())),
    }
}

pub fn build_mcp_client_config(client: &str) -> Result<(&'static str, String), String> {
    match client.to_lowercase().as_str() {
        "antigravity" => Ok((
            "~/.gemini/config/mcp_config.json",
            serde_json::to_string_pretty(&json!({
                "mcpServers": { "khalidnaami": { "url": MCP_ENDPOINT } }
            }))
            .unwrap(),
        )),
        "claude-desktop" | "claude" => Ok((
            "claude_desktop_config.json",
            serde_json::to_string_pretty(&json!({
                "mcpServers": { "khalidnaami": { "type": "http", "url": MCP_ENDPOINT } }
            }))
            .unwrap(),
        )),
        "claude-code" => Ok((
            "Terminal command",
            format!("claude mcp add --transport http khalidnaami {MCP_ENDPOINT}"),
        )),
        "cursor" => Ok((
            ".cursor/mcp.json",
            serde_json::to_string_pretty(&json!({
                "mcpServers": { "khalidnaami": { "type": "http", "url": MCP_ENDPOINT } }
            }))
            .unwrap(),
        )),
        "vscode" => Ok((
            ".vscode/mcp.json",
            serde_json::to_string_pretty(&json!({
                "servers": { "khalidnaami": { "type": "http", "url": MCP_ENDPOINT } }
            }))
            .unwrap(),
        )),
        "windsurf" => Ok((
            "~/.codeium/windsurf/mcp_config.json",
            serde_json::to_string_pretty(&json!({
                "mcpServers": { "khalidnaami": { "type": "http", "url": MCP_ENDPOINT } }
            }))
            .unwrap(),
        )),
        "cline" => Ok((
            "cline_mcp_settings.json",
            serde_json::to_string_pretty(&json!({
                "mcpServers": { "khalidnaami": { "type": "http", "url": MCP_ENDPOINT } }
            }))
            .unwrap(),
        )),
        "codex" => Ok((
            "~/.codex/config.toml",
            format!("[mcp_servers.khalidnaami]\nurl = \"{MCP_ENDPOINT}\""),
        )),
        other => Err(format!(
            "Unknown client '{other}'. Supported: antigravity, claude-desktop, claude-code, cursor, vscode, windsurf, cline, codex"
        )),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn generates_configs_for_supported_clients() {
        for c in [
            "antigravity",
            "claude-desktop",
            "claude-code",
            "cursor",
            "vscode",
            "windsurf",
            "cline",
            "codex",
        ] {
            let (_, cfg) = build_mcp_client_config(c).unwrap();
            assert!(cfg.contains(MCP_ENDPOINT));
        }
        assert!(build_mcp_client_config("invalid-client").is_err());
    }
}
