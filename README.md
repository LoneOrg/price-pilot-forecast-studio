# Price Pilot Forecast Studio

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://price-pilot-forecast-studio.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/191ac7cb-b63e-4366-9fa2-1f5bec686867).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
# Airline Pricing & Commercial Optimization Suite

An enterprise-grade, end-to-end data science and commercial optimization platform for commercial aviation, featuring machine learning fare prediction, EMSR-b yield management, dynamic pricing, competitor MNL choice modeling, no-show overbooking analytics, and network-level O&D bid pricing.

---

## Key Features & Strategic Modules

1. **Market Fare Predictor (`pipeline/`, `app.py`):**
   - ML-powered predictive modeling (Random Forest / XGBoost) across 28 route, carrier, and market features ($R^2 = 0.9983$).
2. **EMSR-b Yield Management (`revenue_management/`):**
   - Single-leg seat inventory control and nested booking limit optimization using Peter Belobaba's MIT model.
3. **Dynamic Pricing & Elasticity (`dynamic_pricing/`):**
   - Real-time price optimization based on price elasticity of demand ($\epsilon$).
4. **Competitor Intelligence & MNL Choice (`competitor_mnl/`):**
   - Multinomial Logit choice simulation modeling market share shifts across competing airlines.
5. **Overbooking Analytics (`no_show_analytics/`):**
   - Binomial overbooking optimization balancing seat utilization against denied-boarding compensation costs.
6. **Network O&D Bid Pricing (`network_od/`):**
   - Multi-leg connecting itinerary capacity allocation and marginal seat valuation via Linear Programming (LP) decomposition and shadow prices.

---

## Getting Started

1. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the 6-Tab Web Dashboard:**
   ```bash
   python app.py
   ```
   Open your browser at `http://127.0.0.1:5000`.

3. **Run CLI Inference:**
   ```bash
   python inference_cli.py
   ```
