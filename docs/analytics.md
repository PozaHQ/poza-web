# Poza website analytics

## Scope

The public Poza website uses Google Analytics 4 across every page through `BaseLayout.astro`.

- GA4 property measurement ID: `G-ELG4WQVYQX`
- production hosts: `poza.co` and `www.poza.co`
- local development, preview URLs, and non-production hosts do not load Google Analytics
- analytics loads only after the visitor allows analytics
- no email address, waitlist value, name, or other form content is sent to Google Analytics
- advertising storage, advertising user data, advertising personalization, and Google Signals remain disabled

The Measurement ID is a public routing identifier, not a secret.

## Collected events

| Event | Trigger | Parameters |
| --- | --- | --- |
| `page_view` | GA4 configuration after consent | standard GA4 page dimensions |
| `generate_lead` | successful waitlist API response | `form_id`, `page_path` |
| `select_content` | waitlist call to action or internal article selection | `content_type`, `content_id` |
| `share` | copy article link, X share, or LinkedIn share | `method`, `content_type`, `item_id` |

GA4 Enhanced Measurement should remain enabled for standard scroll, outbound click, file download, and other supported automatic events. Do not add equivalent custom events because that would double-count activity.

## Consent behavior

The site uses a first-party analytics preference stored as `poza.analytics-consent.v1` in local storage. Before consent, all Google Consent Mode v2 categories are denied and the Google tag is not requested. Allowing analytics grants only `analytics_storage`. The advertising categories remain denied.

Visitors can reopen the preference panel through `Cookie settings` in the footer. Withdrawing consent updates Consent Mode and attempts to remove `_ga` cookies from the current host and `.poza.co`.

## GA4 administration checklist

Complete these settings in the Google Analytics property after deployment:

1. Confirm the web stream URL is `https://poza.co`.
2. Keep Enhanced Measurement enabled.
3. Mark `generate_lead` as a key event after it first appears in the Events report.
4. Create event-scoped custom dimensions for `form_id` and `content_type` if those breakdowns are needed in standard reports.
5. Set the property data-retention period according to Poza's approved privacy policy and legal review.
6. Define internal traffic for stable company IP addresses, test the filter first, and activate it only after confirming it does not exclude customer traffic.
7. Verify consent, page views, and conversion events with Google Tag Assistant and GA4 Realtime on the production domain.

## Validation

Source and build checks should confirm:

- the Measurement ID appears once in each generated HTML page;
- the Google tag URL is created only at runtime after consent;
- non-production hosts do not show the consent panel or load the tag;
- successful waitlist requests dispatch `generate_lead` without including the submitted email;
- all Analytics event names stay within the allowlist in `GoogleAnalytics.astro`;
- the Privacy Policy describes the deployed collection and consent behavior.
