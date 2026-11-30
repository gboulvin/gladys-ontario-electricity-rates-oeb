# Ontario electricity rates

Electricity rates of the Ontario Energy Board (OEB): Time-of-Use (TOU), Ultra-Low Overnight (ULO) and Tiered prices, with the Ontario statutory holiday calendar the TOU schedule depends on. Everything is computed locally, no account needed.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Ontario electricity rates** and click **Install**.
3. Wait for the container to start, then open **Discovery** and add the **Ontario electricity rates** device.

## Configuration

The OEB sets the prices (cents per kWh) and revises them about every 1 November. The defaults are the prices of 1 November 2025: check them on the [OEB website](https://www.oeb.ca/consumer-information-and-protection/electricity-rates) and edit them in the **Configuration** tab. The schedules (TOU: on-peak 7-11 and 17-19, mid-peak 11-17, off-peak 19-7, weekends and holidays; ULO: ultra-low 23-7, on-peak 16-21 on weekdays) and the holidays (New Year, Family Day, Good Friday, Victoria Day, Canada Day, Labour Day, Thanksgiving, Christmas, Boxing Day) are built in, in Ontario time.

## Usage

The device publishes, every minute: the TOU price and period, the ULO price and period, the tier 1 and tier 2 prices (in $/kWh) and the day type (weekday, weekend or holiday). Periods are `off_peak`, `mid_peak`, `on_peak`, `ultra_low` and `weekend_off_peak`. The tiered plan switches to tier 2 above 1000 kWh a month in winter (November to April) and 600 kWh in summer.

## Scenes and dashboards

- **Trigger** _Rate period changed_: fires when the period of the TOU or ULO plan changes; filter on the plan and the new period; variables: plan, period, previous period, price (¢/kWh).
- **Action** _Get the current rate_: returns the current period and price of a plan, the next period and the minutes until it starts.
- **Widget** _Ontario rates_: current TOU and ULO prices, periods and the next TOU change.
