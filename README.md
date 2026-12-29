# Radiator Control Card

Version 0.1.1-beta

A compact Home Assistant card for a radiator on a smart plug (such as IKEA GRILLPLATS), styled to match AC Control Card. It has an inline heat/off selector, a runtime pill and a glow animation.

## Install

1. Copy `radiator-control-card.js` to `/config/www/`.
2. Go to Settings → Dashboards → ⋮ → Resources and add `/local/radiator-control-card.js?v=0.1.1` as a JavaScript module.
3. Hard refresh the browser, then add **Radiator Control Card** to a dashboard.

## Example

```yaml
type: custom:radiator-control-card
entity: switch.grillplats_plug
name: Living Room Heater
power_entity: sensor.grillplats_plug_power
```

## Options

| Option | Default | Description |
| --- | --- | --- |
| `entity` | required | The plug's `switch` (or an `input_boolean`) |
| `name` | entity name | Card title |
| `icon` | `mdi:radiator` | Card icon |
| `power_entity` | none | Power sensor. Shows the reading and glows only above 5 W |
| `duration_entity` | none | Runtime sensor (hours, minutes or seconds) |
| `card_style` | `mushroom` | `mushroom` or `bubble` |
| `color` | `#ff9800` | Accent color when on, as `#rrggbb` |
| `animation` | `true` | Glow animation |

Without `duration_entity`, the runtime pill counts from the plug's last state change, which can reset after a restart or a dropped connection.

## Safety

Check that the radiator's wattage is within the plug's rating, and don't use an extension lead.
