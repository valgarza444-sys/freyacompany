# Audit implementation report: Freya & Company website

This covers the 76-decision audit, implemented on the `dream-homepage` preview branch (PR #10). Nothing is merged or published.

The preview branch already contains `main` and nothing on it conflicts. The newer homepage work, including the scroll experience, curtain and About emblem, is unchanged except where a decision touched it.

## Page by page

### Global
| # | Change |
|---|---|
| 4 | "Defined by Detail", "Request a Quote" and "One point of contact" are kept. The new copy follows the I / we / you voice. |
| 5 | Both menus already said "Realtors". The footer link "Realtors & Builders" now also reads **Realtors**. The page's SEO title and the homebuilder services are unchanged. |
| 6 | The service-area sentence now appears only in the footer. It's removed from under "Related services" on Corporate, Realtors, Backdrops, Tablescapes, Audio Guestbook and Garlands. The structured data still names the cities for local SEO. |
| 7 | The menu keeps "Corporate". The audience card reads **Corporate & Business Events** and the service links read **Corporate Décor**. The quote-form service value is unchanged so reporting isn't affected. |
| 8, 23 | Every prepaid-offer link reads **Reserve a HOME Display**. The product is named **Signature HOME Display** throughout. |
| 76 | Photos get a soft feathered edge in CSS. This covers the Corporate hero, Realtors photos, Backdrops, Tablescapes, the Audio Guestbook photo and the new Garlands pair. Portfolio gallery photos are left crisp on purpose. **No image files were changed.** |

### Homepage
| # | Change |
|---|---|
| 9 | The banner shows the approved text exactly. It still removes itself after Dec 31, 2026, 11:59 PM CT. |
| 10 | The ribbon reads "Tablescapes" and "Balloon Décor" in both passes. |
| 11 | The founder paragraph is under "Where Details Tell the Story", with the script signature "Valerie" beside Our Story. |
| 12 | The text reads "Explore our real events and save the looks you love." "Touch a balloon" is kept. Hearts only save inspiration. The quote hand-off is removed: the bar now says "View saved looks" and goes to the Portfolio. |
| 13 | The full phrase "Created with Intention." is announced once to screen readers through a hidden heading. The artwork is unchanged. |

### Services overview
| # | Change |
|---|---|
| 14 | The Grab & Go starting price uses the approved sentence. |
| 15 | New intro line. |
| 16 | New Event Styling copy. |
| 17 | New Audio Guestbook copy. The recording hand-off sentence is kept. |
| 59 | No photo added. This keeps the overview uncluttered. Garland photos were added to the Garlands page instead (#35). |

### Corporate
| # | Change |
|---|---|
| 18 | The opening now reads "Your reputation matters. So does mine." with the new paragraph. "Creative vision. Reliable execution." and the hosting reassurance are kept. A new **Experience behind the creativity.** section, signed by Valerie, sits before the partnership section. |
| 19 | New budget sentence. The written-price commitment is kept. |
| 20 | New partnership paragraph. The repetitive example is removed and "One dependable partner, all year." is kept. |
| 22 | "Planning ahead?…" is added above **Explore a Partnership**. See note A. |
| 71 | Long-term partnership card text replaced. |
| 72 | The post-event follow-up step is removed. |
| 76 | The booth photo is softened. See the before/after screenshots. |

### Realtors
| # | Change |
|---|---|
| 21 | New Signature HOME Display copy. |
| 24 | New FAQ answer about closing dates. |
| 25 | The personalized balloon stack card uses the new copy and is labelled **Optional upgrade**. The $50 price appears only with the promotion. |
| 26 | The label reads REALTORS and the heading is "Turning milestones into memorable moments." The SEO title and homebuilder section are kept. |

### HOME reservation
| # | Change |
|---|---|
| 1, 27 | The payment deadline is shown beside **Total due**, in How it works and in the terms. |
| 28 | Payment-confirmed redemption is reflected in the intro, the terms and the confirmation email text in the repo copy (note B). |
| 29 | The How it works scheduling step is updated. |
| 30 | The button reads **Submit Reservation Request**, with the approved supporting text. Tested with a mocked server: after submitting, the page says "Reservation request received" and "Payment has not been verified yet", and shows the Zelle instructions and the payment due time in Central Time. |
| 56 | The HOME photo is now the dominant landscape image. The stack photo is smaller and marked as an optional upgrade. The $150 and $50 prices are labelled. Both are shown whole, never cropped. |
| 61 | The limit of 3 per reservation and "includes applicable sales tax" are kept and tested. |
| 62 | Wording is "within the first 10 driving miles" and "additional travel quoted by installation address". No address is published. |
| 63 | "The client keeps the HOME display. No removal or collection is required." Permission and one-property-per-date terms are kept. |
| 64 | The November 1, 2027 reminder is removed. |
| 65 | Expiration and credit sentence replaced. "Subject to applicable law" is removed. |
| 66 | Refund timing sentence replaced. |
| 67 | Transfer policy removed. |
| 68 | Rescheduling sentence removed. |
| 70 | The privacy line is aligned with the approved wording. |
| (#23) | The SEO page title "Reserve Your HOME — 2027 Promotion" is unchanged. |

### Balloon Garlands
| # | Change |
|---|---|
| 31 | New delivery and travel text. It replaces the "Areas we serve" block (#6). Installation from $35 is unchanged. |
| 32 | "Not sure which collection…" added below the tiers. |
| 33 | Pricing note replaced. The specialty-balloon note and the final-total approval are kept. |
| 34 | The heading "Something on a larger scale?" is added with its copy and an inquiry link. |
| 35 | Two existing authentic garland photos are added, with no collection labels. |
| 75 | Collection names, prices and minimums are unchanged. |

### Backdrop Rentals
| # | Change |
|---|---|
| 36 | New intro copy. |
| 38 | New intro copy. |
| 37 | Proposal wording in the How it works step and the FAQ. |
| 57 | The cherry photo keeps its natural portrait proportions, uncropped. See note C. |

### Tablescapes
| # | Change |
|---|---|
| 39 | Label TABLESCAPES and heading "Tables worth gathering around." The repeated heading below is renamed "Designed for every occasion". The SEO title is kept. |
| 40 | New intro. |
| 41 | Proposal wording added to the FAQ. Plates, glassware and florals are kept. |

### Audio Guestbook
| # | Change |
|---|---|
| 42 | Both buttons read **Request a Quote**. The service preselection was tested. |
| 43 | New intro. The How it works steps are kept. |
| 44 | New business-events copy, plus a new **More than a recording.** section. It makes no promises on length, turnaround or revisions. |
| 45 | New FAQ question and answer, with no delivery method or turnaround. |
| 74 | Every booking includes a guest instruction sign. |

### Portfolio
| # | Change |
|---|---|
| 46 | New intro, signed by Valerie. All seven titles are kept. |
| 47 | New closing call to action. Request a Quote is kept. |
| 48 | Hearts now appear on every Portfolio photo. They use the same icon, double-click/double-tap and confirmation ("Saved to your looks" / "Removed from your looks") as the homepage, and share the same saved list. A "Show saved looks" filter was added. Nothing is ever sent with a quote request. |

### Our Story (About)
| # | Change |
|---|---|
| 49 | New paragraph. The listening intro and the reassurance are kept. |
| 50 | New closing line. "Created with Intention. Defined by Detail." is kept as the signature. |
| 51 | **Not done: the photo wasn't available.** See note D. |

### Request a Quote
| # | Change |
|---|---|
| 52 | New budget ranges. See note E. |
| 53 | New intro. The required-field note is kept. |
| 54 | New label "How do you want your guests to feel?" with helper text. |
| — | The old "Looks You Saved" field and its hidden input are removed (#12, #48). |
| 55, 73, 66, 69, 70 | Added as a short "Good to know" list under the form. |

## Tests
| Check | Result |
|---|---|
| Homepage hearts: click, keyboard Enter, confirmation, accessible name | Pass |
| Saved looks carry over to the Portfolio and are never included in the quote | Pass |
| Portfolio filter, touch tap and double-tap at 375 px | Pass |
| Quote service preselection, budget options, new label | Pass |
| HOME total, max 3, deadline beside total, button text | Pass |
| HOME pending state, payment instructions, Central Time (mocked server; no real request sent) | Pass |
| HOME terms: removed items gone, "client keeps it" present | Pass |
| Promo banner, ribbon, hidden "Created with Intention." heading | Pass |
| Internal links on all 13 pages | Pass |
| Horizontal overflow at 1440 / 375 / 430 px, all 12 linked pages | Pass (none) |
| Original image files unchanged (`git status public/images`) | Pass |
| Real Netlify form submission, real HOME email, analytics | Not tested (would create live records) |

## Notes, deviations and blockers
**A. #22.** The decision is filed under Realtors, but the existing "Explore a Partnership" button is on the Corporate page. I added the line there. If you want it on the Realtors page too, that needs a new button there.

**B. HOME confirmation email (#28, #65).** The email is sent by your Google Apps Script. I updated the wording in the repo copy (`apps-script/reserve-home.gs`). **The live script needs that change pasted in and redeployed**, otherwise emails will still say "subject to applicable law". Internal records were not touched.

**C. #57.** I couldn't find an original cherry photo with more headroom. The current one is shown whole.

**D. #51.** "Valerie arranging balloons.webp" wasn't attached, isn't in the repo and isn't in your Downloads folder. The About page keeps the gold emblem until the photo is provided.

**E. #52.** No budget mapping exists in the website code. If Freya HQ or a spreadsheet groups budgets by the old labels ("$500 – $1,000" and so on), update it to the new ones.

**F. #46.** The categories already mark two items (Venue Showcase, Freya Booth). Which of the others are commissions and which are your own displays is your call to confirm. I didn't guess.

**G. #66, #69, #70, #55.** These are published as written. I haven't verified actual privacy practices, the refund workflow or payment compliance, so please confirm them before publication.

**Future tasks, not started:** collection-specific photos, Signature/Luxe specifications, keepsake video pricing and scope, and more corporate and guestbook photos.
