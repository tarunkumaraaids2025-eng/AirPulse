# AirPulse India

AirPulse India is an interactive data-science and data-analytics dashboard for exploring AQI patterns across five Indian cities. It is designed as a reproducible project scaffold: the bundled CSV is a deterministic demonstration dataset with an explicit data note, rather than a live CPCB feed.

## Business question

Which cities have the worst winter pollution, is that pattern changing over time, which pollutant leads the mix, and how should monitoring coverage shape interpretation?

## Included deliverables

The project includes an interactive React dashboard with filters for city, year, season, and AQI category; linked trendline, city ranking, seasonal, pollutant-driver, and monitoring-coverage views; a deterministic CSV export; an insight memo with responsible interpretation caveats; and a reproducibility panel with metric definitions, limits, and replacement guidance.

## Screenshots

### Dashboard overview & monthly AQI trendline
![AirPulse India Dashboard Overview](screenshots/dashboard-overview.png)

### Seasonal lens, pollutant driver & monitoring footprint
![AirPulse India Seasonal Analytics and Coverage](screenshots/analytics-and-coverage.png)

### Insight memo & next analysis view
![AirPulse India Insight Memo and Footer](screenshots/insight-memo-and-footer.png)

## Dataset

The dashboard uses a curated demonstration dataset for Delhi, Mumbai, Bengaluru, Kolkata, and Lucknow across 2022–2025 with monthly city-level records. Values are deterministic so the app is stable across runs. Replace this with a licensed CPCB/OpenAQ extract before making real-world claims. Keep raw data out of the repository when licensing requires it.

AQI buckets use the CPCB-style bands used in the brief: Good (0–50), Satisfactory (51–100), Moderate (101–200), Poor (201–300), Very Poor (301–400), Severe (401+). Coverage gaps are illustrative metadata kept separate from AQI records.

## Run locally

```bash
pnpm install
pnpm dev:static
```

## Next analysis step

Join licensed AQI data with weather, traffic, land-use, and station metadata; keep city-level and station-level data separate and show missingness alongside every comparison. Seasonal patterns are descriptive associations, not causal claims or personal health advice.
