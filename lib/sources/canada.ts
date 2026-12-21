/**
 * Canada-only gate. J's decision (Nov 2026): Canada first, US paused.
 * Applied to every source in lib/jobSync.ts unless CANADA_ONLY=false.
 */

const PROVINCE_ABBR = /,\s*(ON|BC|AB|QC|MB|SK|NS|NB|NL|PE|NT|YT|NU)\b/;

const CANADA_WORDS =
  /canada|ontario|british columbia|alberta|quebec|québec|manitoba|saskatchewan|nova scotia|new brunswick|newfoundland|prince edward|toronto|vancouver|montreal|montréal|calgary|edmonton|ottawa|winnipeg|halifax|waterloo|kitchener|mississauga|brampton|hamilton|london, on|victoria, bc|saskatoon|regina|markham|pickering|ajax|oshawa/i;

// Remote postings that name a non-Canadian region are not open to Canada.
const NON_CANADA_REGION =
  /united states|\bUSA?\b|\bU\.S\.|europe|emea|united kingdom|\bUK\b|apac|latam|india|australia/;

export function isCanadian(location: string | null, remote: boolean): boolean {
  if (location && (PROVINCE_ABBR.test(location) || CANADA_WORDS.test(location))) {
    return true;
  }
  if (remote && (!location || !NON_CANADA_REGION.test(location))) return true;
  return false;
}

export function canadaOnly(): boolean {
  return process.env.CANADA_ONLY !== "false";
}

const US_STATE_ABBR =
  /,\s*(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)\b/;
const US_WORDS =
  /united states|\bUSA\b|\bU\.S\.|alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|wisconsin|wyoming|chicago|los angeles|san francisco|seattle|boston|austin|denver|atlanta|miami|dallas|houston/i;
const NON_US_REGION = /canada|europe|emea|united kingdom|\bUK\b|apac|latam|india|australia/i;

export type Country = "CA" | "US";
export const COUNTRY_NAME: Record<Country, string> = { CA: "Canada", US: "United States" };

/** Is this posting in (or remote and open to) the given country? */
export function isInCountry(location: string | null, remote: boolean, country: string): boolean {
  if (country !== "US") return isCanadian(location, remote);
  if (location && (US_STATE_ABBR.test(location) || US_WORDS.test(location)) && !/canada/i.test(location)) return true;
  return remote && (!location || !NON_US_REGION.test(location));
}
