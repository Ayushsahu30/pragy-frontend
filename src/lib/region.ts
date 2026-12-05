/** Cookie with "eu" (tracking needs consent first) or "world". Set by src/proxy.ts. */
export const REGION_COOKIE = "acn_region";
/** Set by ?region=eu / ?region=world, to test the banner from India. */
export const REGION_TEST_COOKIE = "acn_region_test";

/**
 * Countries where analytics and ad tracking need the visitor's consent before
 * they start (GDPR): the 27 EU countries, Norway, Iceland, Liechtenstein, the
 * UK and Switzerland. Add a country code here to show the banner there too.
 */
export const CONSENT_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "NO", "IS", "LI",
  "GB", "CH",
]);
