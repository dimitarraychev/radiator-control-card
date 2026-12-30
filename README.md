# Radiator Control Card

Version 0.1.5-beta

A compact Home Assistant card for a radiator on a smart plug (such as IKEA GRILLPLATS), styled to match AC Control Card. It has an inline fan/off selector, a runtime pill and a glow animation.

## Install with HACS

1. In Home Assistant, open HACS → ⋮ → **Custom repositories**.
2. Enter `https://github.com/YOUR_USERNAME/radiator-control-card`, choose type **Dashboard**, then select **Add**.
3. Search HACS for **Radiator Control Card** and download it.
4. Refresh the browser, then add the card to a dashboard.

HACS normally adds the dashboard resource for you. If your dashboards are in YAML mode, add it yourself:

```yaml
url: /hacsfiles/radiator-control-card/radiator-control-card.js
type: module
```

If you installed it manually before, remove the old `/local/radiator-control-card.js` resource and file.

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
| `fan_spin` | `true` | Fan icon spins while on |
| `tap_action` | `more-info` | Action when tapping the icon or name |

Without `duration_entity`, the runtime pill counts from the plug's last state change, which can reset after a restart or a dropped connection.

## Safety

Check that the radiator's wattage is within the plug's rating, and don't use an extension lead.
