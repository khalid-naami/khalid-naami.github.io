use serde::Serialize;

/// Pure-Rust Black-Scholes pricing + 1st & 2nd-order Options Greeks
/// (Delta, Gamma, Vega, Theta, Rho, Vanna, Charm).
#[derive(Debug, Clone, Serialize)]
pub struct GreeksResult {
    pub spot: f64,
    pub strike: f64,
    pub days: f64,
    pub iv_pct: f64,
    pub rate_pct: f64,
    pub call_price: f64,
    pub put_price: f64,
    pub call_delta: f64,
    pub put_delta: f64,
    pub gamma: f64,
    pub vega_per_1pct: f64,
    pub call_theta_daily: f64,
    pub put_theta_daily: f64,
    pub call_rho_per_1pct: f64,
    pub put_rho_per_1pct: f64,
    pub vanna: f64,
    pub charm_daily: f64,
}

fn norm_pdf(x: f64) -> f64 {
    const INV_SQRT_2PI: f64 = 0.3989422804014327;
    INV_SQRT_2PI * (-0.5 * x * x).exp()
}

/// Abramowitz & Stegun 7.1.26 approximation for erf(x), accurate to ~1.5e-7
fn erf_approx(x: f64) -> f64 {
    let sign = if x < 0.0 { -1.0 } else { 1.0 };
    let ax = x.abs();
    let t = 1.0 / (1.0 + 0.3275911 * ax);
    let y = 1.0
        - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t
            + 0.254829592)
            * t
            * (-ax * ax).exp();
    sign * y
}

fn norm_cdf(x: f64) -> f64 {
    0.5 * (1.0 + erf_approx(x / std::f64::consts::SQRT_2))
}

fn round4(v: f64) -> f64 {
    (v * 10_000.0).round() / 10_000.0
}

pub fn compute_greeks(
    spot: f64,
    strike: f64,
    days: f64,
    iv_pct: f64,
    rate_pct: f64,
) -> Result<GreeksResult, String> {
    if spot <= 0.0 || strike <= 0.0 {
        return Err("Spot and strike must be strictly positive numbers.".into());
    }
    if days <= 0.0 {
        return Err("Days to expiration must be > 0.".into());
    }
    if iv_pct <= 0.0 {
        return Err("Implied volatility (%) must be > 0.".into());
    }

    let t = days / 365.0;
    let sigma = iv_pct / 100.0;
    let r = rate_pct / 100.0;
    let sqrt_t = t.sqrt();

    let d1 = ((spot / strike).ln() + (r + 0.5 * sigma * sigma) * t) / (sigma * sqrt_t);
    let d2 = d1 - sigma * sqrt_t;

    let nd1 = norm_cdf(d1);
    let nd2 = norm_cdf(d2);
    let n_neg_d1 = norm_cdf(-d1);
    let n_neg_d2 = norm_cdf(-d2);
    let pdf_d1 = norm_pdf(d1);
    let disc = (-r * t).exp();

    let call_price = spot * nd1 - strike * disc * nd2;
    let put_price = strike * disc * n_neg_d2 - spot * n_neg_d1;

    let call_delta = nd1;
    let put_delta = nd1 - 1.0;
    let gamma = pdf_d1 / (spot * sigma * sqrt_t);
    let vega = (spot * pdf_d1 * sqrt_t) / 100.0;

    let call_theta_annual =
        -(spot * pdf_d1 * sigma) / (2.0 * sqrt_t) - r * strike * disc * nd2;
    let put_theta_annual =
        -(spot * pdf_d1 * sigma) / (2.0 * sqrt_t) + r * strike * disc * n_neg_d2;

    let call_rho = (strike * t * disc * nd2) / 100.0;
    let put_rho = -(strike * t * disc * n_neg_d2) / 100.0;

    // Second-order Greeks: Vanna (dDelta/dVol) & Charm (-dDelta/dTime, per day)
    let vanna = -pdf_d1 * d2 / sigma;
    let charm_annual = -pdf_d1 * (2.0 * r * t - d2 * sigma * sqrt_t) / (2.0 * t * sigma * sqrt_t);

    Ok(GreeksResult {
        spot,
        strike,
        days,
        iv_pct,
        rate_pct,
        call_price: round4(call_price),
        put_price: round4(put_price),
        call_delta: round4(call_delta),
        put_delta: round4(put_delta),
        gamma: round4(gamma),
        vega_per_1pct: round4(vega),
        call_theta_daily: round4(call_theta_annual / 365.0),
        put_theta_daily: round4(put_theta_annual / 365.0),
        call_rho_per_1pct: round4(call_rho),
        put_rho_per_1pct: round4(put_rho),
        vanna: round4(vanna),
        charm_daily: round4(charm_annual / 365.0),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn black_scholes_atm_call_put_parity() {
        let g = compute_greeks(100.0, 100.0, 365.0, 20.0, 5.0).unwrap();
        // Known benchmark: S=100, K=100, T=1, sigma=0.20, r=0.05 -> Call ~ 10.4506, Put ~ 5.5735
        assert!((g.call_price - 10.4506).abs() < 0.01, "call={}", g.call_price);
        assert!((g.put_price - 5.5735).abs() < 0.01, "put={}", g.put_price);
        assert!((g.call_delta - 0.6368).abs() < 0.01, "delta={}", g.call_delta);
        assert!(g.gamma > 0.018 && g.gamma < 0.020, "gamma={}", g.gamma);
        // Put-call parity check: C - P = S - K * e^(-rT)
        let lhs = g.call_price - g.put_price;
        let rhs = 100.0 - 100.0 * (-0.05_f64).exp();
        assert!((lhs - rhs).abs() < 0.005);
    }

    #[test]
    fn rejects_invalid_inputs() {
        assert!(compute_greeks(-10.0, 100.0, 30.0, 20.0, 4.0).is_err());
        assert!(compute_greeks(100.0, 100.0, 0.0, 20.0, 4.0).is_err());
        assert!(compute_greeks(100.0, 100.0, 30.0, 0.0, 4.0).is_err());
    }
}
