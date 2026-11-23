# Property Assistant TEST

Made by Montana. Version **0.7.43**, review build.

[Download / install the Tampermonkey script](https://raw.githubusercontent.com/TheOfficialsixx/test/main/enabledplus-property-assistant.test.user.js)

Open the link with Tampermonkey installed, accept the update, and refresh your lead tabs. Alternatively, save the file and import it into Tampermonkey. Disable duplicate older Property Assistant copies. Refreshing a lead alone does not install a script update.

## Automatic checks

Opening a lead starts the checks. No preferred-site selection or Verify click is needed for property lookup. The tool checks Zillow, Redfin and Realtor.com, follows matching listings, and displays the property type with clickable verified source links. Canadian addresses start with Redfin for browser lookup; other addresses start with Zillow. If a source cannot verify the home, another is tried. Lookup tabs open in the background and only tool-owned tabs are closed. Known matching listings can be revisited directly for a fresh read.

A blocked site, human-verification page, missing listing or unreadable property type stays **unverified**. A search result alone does not verify the home. Automatic checks are enabled by default and can be disabled in Settings.

## Cleaner workflow

- One compact property result, with additional source links beside it. Conflicting property types remain explicit.
- Visible Not Home, No Demo and Demo No Sale counts at the top. Click the bar to open dates and guidance. Sales and Cancelled Sales do not generate history alerts.
- One small retry icon for failed checks, preserving successful results.
- Central GTA distance estimates only when the lead's territory tag identifies Central. Eastern and unclassified Toronto leads do not receive Central distances.
- Relevant historic checks for supported New York locations and San Francisco city, with official verification links.
- Read-only duplicate lookup. Strong alerts require matching normalized name, phone and address.
- Mobile/manufactured warnings and conditional unit-number guidance. Not every condo or townhouse needs a unit number.
- Fifty illustrated themes, resizable full and compact views, a circular view, saved section order and window position, and a persistent mute preference.
- No company-record edits.

## Testing and limits

42 automated test files passed for this build. Local browser tests checked the cleaned-up layout, expandable history bar, single retry control and preservation of verified results. Saved real-page replays checked listing readers and history extraction. The previous automatic-flow integration tests verified source fallback, owned-tab cleanup and an unattended 15-minute refresh.

These browser integration tests use synthetic pages and emulated Tampermonkey functions. The latest build has not yet completed an installed Tampermonkey end-to-end test on live Enabled+ leads. Public property websites can block access or lack readable listings; availability is not guaranteed.

Distance is an estimate, potentially including tolls. Street, postal-area and city fallbacks are labeled approximate. Company cutoff guidance requires appropriate route verification; no tool result authorizes confirmation. History and historic guidance must be checked against current company policy.

Address checks send the physical address to external search, housing, geocoding, routing or official map services. Use with company authorization. No customer records or credentials are included in this repository.

This update is for **TheOfficialsixx/test only**. The separate Canada and historic repositories are unchanged. No automatic update URL is configured for this review build.

Unofficial tool, not endorsed by Enabled+ or Renewal by Andersen. See PROPERTY-ASSISTANT-NOTICE.md for attribution and review terms.
