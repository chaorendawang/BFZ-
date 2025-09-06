# ThatBakons Shopify Theme

A modern, fashion-forward Shopify theme with a dark, glossy aesthetic.

## Quick start

1. Install Shopify CLI
```bash
npm i -g @shopify/cli @shopify/theme
```
2. Login and link your store
```bash
shopify login --store thatbakons.com
```
3. Serve locally
```bash
shopify theme dev --path=./thatbakons-theme
```
4. Deploy
```bash
shopify theme push --path=./thatbakons-theme
```

## Customize
- Theme settings: colors, radius, fonts in `config/settings_schema.json`
- Header/Footer logos and text in their section settings
- Homepage sections can be rearranged in the customizer

## Notes
- Google Fonts loaded for headings and body, configurable in settings
- Minimal JS, responsive from 360px to desktop