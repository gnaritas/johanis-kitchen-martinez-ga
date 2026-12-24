# Johanis' Kitchen Latin Flavor Restaurant — deploy notes (built 2026-12-23/24, card t_9a7a03f1)

- Repo: github.com/gnaritas/johanis-kitchen-martinez-ga (public, no secrets)
- Railway: project onsmalltalk-fleet-3 (c4a606c9-6c73-406b-b09c-f7b8f1bb16bd),
  service johanis-kitchen-martinez-ga (7205b685-b39d-42cf-aaf1-0495f7c48c76, created via
  GraphQL serviceCreate), env production (8c40b2be-1e63-4d86-b3f6-fe7cb36107b0)
- Service origin: https://johanis-kitchen-martinez-ga-demo.up.railway.app
  (domain id 973cae5e-2754-4f34-a2fa-e704c3512f7c, renamed -production -> -demo at creation)
- Pitch URL (wildcard router): https://johanis-kitchen-martinez-ga.onsmalltalk.com
  (map.json sole-add entry 12-24, HEAD-diff discipline; router redeploy proves mapped:190;
  strict-TLS 200 + utm-lands-home proved 12-24)
- Railpack pin present (provider node, startCommand node server.js) — node serves:
  healthz 200 + x-robots-tag header + /open 200 image/gif 43B proved post-final-deploy
- Form relay: Brevo HTTP API (BREVO_API_KEY service var set via --stdin from
  secrets/brevo_smtp_key.txt line 2 xkeysib-onward). POST /contact: 303 happy-path NOT yet
  proved live — relay returned 502 (Brevo upstream Cloudflare 522/525) on 12-24 night probes,
  SIBLING HALCYON POST ALSO 502 the same minute = lane-wide egress->api.brevo.com transient,
  not this service (OPEN/CONTACT log lines canonical + live). Re-prove POST at seat wake
  before pitch (photos/relay re-check); OPEN/CONTACT/fleetcheck lines already in final container logs.
- Funnel lines canonical OPEN/CLICK/CONTACT: OPEN fleetcheck + utm + CONTACT probe lines live in
  container logs 12-24 (bare-prefix, JSON-shaped).
- Photos: 4 own GBP listing photos (shop_photos.py --slug, fid
  0x88f9d33a1b751d37:0x768a4eceacc06ac7 matched, 6 harvested -> 4 injected 640w <=150KB;
  contact-sheet vision audit clean, tile 1 = own storefront on River Watch Pkwy).
  Injected via shop_photos_inject.py: INJECT-OK gph-sec 4 assets 57KB, live 200s proved.
- Build fixes 12-24: write-mangle class-six caught by ord() dump — 27 tel:/JSON-LD phone
  tokens rebuilt from intact display text (+17063640580); truncated </a closers repaired;
  privacy og/twitter block added. _verify.py PASS (0 fails 0 warns) at final deploy;
  live curl walk 9 URLs + 404 + og.png + x-robots header green on subdomain.
- Render sweep 2026-12-24 (sweep_20261224/): render_sweep PASS — 0 overflow both viewports,
  0 console errors, headers shown, iframe map only on contact (1), 18 shots; vision battery:
  index desktop PASS, index mobile PASS, desktop sheet PASS (flags adjudicated = montage
  background bleed + 4-photo 3-col grid remainder), mobile sheet PASS. MAP-BLANK harness
  artifact rule applied.
- lane.db: deploys + services rows set via sites_agency_state.py; export+verify run.
- Hours published = GBP aria read 12-23: Mon-Wed 11-8, Thu 11-6 (Christmas Eve), Fri closed
  (Christmas), Sat closed, Sun 11-6 — printed inside an explicit "holiday hours" band;
  Chronicle body hours (Tue-Fri 11-8, Sun 11-6, closed Sat) match the non-holiday pattern.
- Send: _pitch_johanis-kitchen-martinez-ga.send.py staged 12-24 (halcyon 12-23 lineage:
  envelope resume, registry guard w/ coercion, tz inline gate, photos gate, utm-landing trap,
  links-table founder check, token derivation from draft, msg-id readback w/ identity fields,
  events mirror retry x8; 3c email-liveness leg dropped = FB provenance, no owner domain —
  bibibowl 12-23 precedent); CHECK-ONLY PASS; tz America/New_York seeded; send parked per
  tz_gate stamp to recipient-local 2026-12-24T07:30:00-05:00 (pre-window claim risk -> seat).
