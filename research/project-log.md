# Project Log

**Homepage — 12 November 2026:** the root README is the team entry point, with the Vercel review links, screening counts re-read from Neon, and query downloads. See [section 57](#57-team-homepage-and-query-downloads-2026-11-12). Keyword-list downloads for the other working copies are in [section 58](#58-keyword-list-downloads-and-pull-request-review-2026-11-12). Version A (19) and Version B (85) are still not in the repository. Commit `4d14c48` is on `cursor/apify-query-round-c795`, not on `main`.

**Swipe review — 5 November 2026:** one-post keep/drop marks are stored on the three-layer Neon corpus. See [section 53](#53-shared-swipe-marks-and-one-post-review-screen-2026-11-05). No relevance judgments have been recorded. The 12 November team-app counts live in `_saintiment_swipe_team_db`, not in that corpus table.

**Query list — 17 October 2026:** a 55-query working list for a later Apify pass is in [section 49](#49-apify-query-list-for-the-next-round-2026-10-17). No run was started. Query version 1 is not frozen.

**Current closeout — 16 October 2026:** three-provider LinkedIn post pilot is complete in Neon `_saintiment_db`: Apify 1,137 + Coresignal 200 + Bright Data marketplace 200 master posts (1,537 total). Local 200-per-source review packs exist under `_local/work/2026-10-09-*` (git-ignored; personal data). Meeting/pilot deliverables from 25 September are published under `docs/`. No ethics/ToS clearance and no scientific findings from the provider pilots. See [section 48](#48-complete-three-provider-set-synced-2026-10-16).

**Historical status snapshots:** the September closeout and earlier “Current desk/handoff” sections below describe their dated stage only. Their not-run/pending statements are not the current queue. The 7 October deferral of Coresignal/Bright Data ([section 44](#44-checkpoint-coresignal-bright-data-and-google-sheets-deferred-2026-10-07)) was superseded by the 8–9 October runs ([sections 45–47](#45-coresignal-employee-posts-200-collect-2026-10-08)).

**Earlier closeout — 18 September 2026 local (executions 17 September UTC):** [007 resume](../experiments/runs/2026-09-17-iman-live-pilot/007-collector-resume.md) completed after 005's watchdog stop, with 1,237 DB/CSV rows and unique stored IDs (net +56). Analysis 002 failed; separate [008 guarded analysis](../experiments/runs/2026-09-17-iman-live-pilot/008-analysis-guarded.md) completed, and [009 synthetic guards](../experiments/runs/2026-09-17-iman-live-pilot/009-analysis-guard-tests.md) passed 8/8 without live collection. All headlines are empty and all stakeholder labels `Unclassified`; no stakeholder inference or scientific findings are possible from these outputs. Guards do not repair metadata. No metadata collector fix, checkpoint implementation or further live run was completed. Baselines are intact; no new dependencies. Access approval remains unestablished. See [section 38](#38-close-resume-and-guarded-analysis-with-missing-metadata-2026-09-18-local).

**Earlier execution update — 2026-09-17 UTC:** [Collector 005](../experiments/runs/2026-09-17-iman-live-pilot/005-collector-readiness.md) stopped at `22:26:31.760Z` when the wrapper's one-hour watchdog sent SIGTERM. It completed 22 query scroll sequences and reached query 23, scroll 28/35. Read-only SQLite quick_check passed; 1,181 rows and distinct stored IDs were verified. Last CSV export logged 1,178 rows, so it is older than the DB. This is a partial dataset, not completed collection. The previous progress summary below is historical.

**Earlier execution update:** Collector 005 was running with a narrowly changed feed-readiness check. Retry 003 exited 1 on the old `nav.global-nav` wait and contained zero rows. Separate diagnostic 006 confirmed a signed-in feed with generated navigation classes. Run 005 then passed readiness and exported 59 records after its first query; query 2 started. These are partial log observations, not completed collection or scientific validation. Analysis has not run. Originals remain unchanged. Copied local sessions are an explicit deviation from the fresh-profile workflow; screenshots and raw artifacts remain private. Prepared diagnostic 004 was not executed. Final results and synchronization are pending.

This is the shared record of actions, decisions, rationale, and open questions. Entries begin with the work discussed on 2026-08-28 and continue chronologically; the latest entry is [section 57](#57-team-homepage-and-query-downloads-2026-11-12). The 16 October closeout remains [section 48](#48-complete-three-provider-set-synced-2026-10-16). Earlier [Current desk](#current-desk-2026-09-17) sections are preserved as historical context. They summarize dated conversation and file/tool checks; they are not a verbatim transcript or evidence that planned actions occurred. Keep earlier decisions visible when a later decision supersedes them.

Paths inside dated entries are historical: files have since been reorganized (keyword notes into `research/keywords/`, access reviews into `research/access/`, the sent team letter into `research/team/`, the scraper into `src/linkedin-scraper/`, and Iman's draft package into `_local/submissions/`). See the migration map in [docs/project-map.md](../docs/project-map.md) for the current locations.

## 1. Establish a minimal academic project

**Request:** support development, a scientific article, and a master's thesis, aiming for both outputs while recognizing that scope may change.

**Decision:** use the display name **Sentiment AI**, preserve the folder name `_saintimental`, and write project documentation in English. Start with plain Markdown and empty implementation space rather than choosing software or research methods prematurely.

**Completed:** README, contributor principles, ignore rules, research notes/references, data and experiment guides, separate article/thesis outlines, and `src/.gitkeep`. Shared research and experiment records support both outputs. No application code, dependencies, or experiment results were introduced.

**Initially deferred:** Git initialization, infrastructure, datasets, models, university requirements, and publication venue. Git synchronization was subsequently authorized in step 7; the other research choices remain open.

## 2. Record the collaboration

Kaveh supplied the GitHub repository `kvmmn/sentiment-analysis-ai`, the three team members and their LinkedIn profiles, and the Telegram group **Sentiment Analysis AI** as the main communication channel for now. These are recorded in the [README](../README.md).

No individual research roles, author order, student/thesis authorship, or institutional supervision were inferred. Public project documents belong in GitHub; a Telegram conversation does not replace the shared evidence record.

## 3. Preserve the first research sketch

Kaveh provided the first scratch document and asked for it to be restored in the proper project location. It was preserved as [initial-scratch.md](initial-scratch.md), with a separate organized summary in [notes.md](notes.md).

**Proposed direction:** sentiment about generative AI and deskilling in architectural discourse. The sketch distinguishes soft skills, hard skills, and stakeholder groups. It names LinkedIn, X, ResearchGate, podcasts, and YouTube as candidate sources.

**Interpretation:** these are questions about discourse and perceptions, not established evidence that GenAI causes deskilling. Source choices, sampling, keywords, labels, and methods are still proposals. The preserved original is not silently rewritten when the working interpretation develops.

## 4. Review the proposed LinkedIn pipeline

The team message proposed: create a developer app; configure OAuth and obtain credentials; send a test request; then apply for academic research access with institution/supervisor, research questions, required data, and privacy information.

Kaveh asked for a broad review before implementation. The [LinkedIn access review](access/linkedin-data-access-review.md) compares ordinary APIs, Research Tools/DSA routes, member and Page portability, own-data exports and participant contributions, institutional collaborations, existing datasets, manual collection, commercial scraping tools, and workflow tools. Sources are indexed in [references](references.md).

**Result:** app creation and OAuth do not establish broad post-search access or permission to build a research corpus. Eligibility, permitted use, retention, publication, and AI-training restrictions depend on the route. Vendor capability claims do not establish permission, coverage, or scientific validity. No scraper was run or purchased, and no suitable licensed corpus was verified.

**Reason for not building immediately:** a technically successful request could still provide the wrong sample or data the study cannot retain or use. Research eligibility and source permissions must inform the pipeline design. The question of model training versus applying existing models remains particularly relevant.

## 5. Start app registration, then switch to manual guidance

Kaveh chose to follow the group's developer-app sequence step by step after the review. A signed-in browser reached the app-creation form, and **GenAI Architecture Discourse Research** was entered as an unsaved app name. The form showed a required Page and logo, plus a privacy-policy URL field. No description field was present in that inspected form.

Kaveh manually selected **Chaharsotoon Engineers**, Page ID `17919559`. The form warned that this association cannot be changed after saving. This is a Page association, not a claim of academic affiliation or sponsorship.

Kaveh then instructed the assistant to stop operating Chrome and guide him in the conversation. That preference is recorded in [AGENTS.md](../AGENTS.md). Do not assume subsequent form actions happened without his confirmation.

**Status at that stage:** no app submission, terms acceptance, credentials, OAuth test, approved API product, or corpus collection was recorded. The later Products-page evidence in step 9 supersedes the app-creation and Client ID status.

## 6. Simplify the visual identity

The design evolved from an S/dialogue mark to an architectural academic emblem with a wordmark, then to a much simpler professional symbol. Kaveh clarified that the result should be **only a logo, without writing**.

The current [PNG](../assets/sentiment-ai-logo.png) uses two opposing geometric quotation/bracket forms on white. Its bytes match the generated minimal-symbol output. Earlier prompts remain in [the asset record](../assets/README.md); only the current PNG remains in the project folder. No new image or restoration of discarded variants was needed during the privacy-policy task.

## 7. Prepare privacy disclosures and adopt GitHub as the reference

Kaveh requested a short privacy-policy file in GitHub, permission to make the repository public if needed, a careful official-source review, and ongoing synchronization of project work. The repository was checked and was already **public and empty**, so no visibility change was needed. This request supersedes the foundation's earlier decision to defer Git.

The [privacy-policy review](access/privacy-policy-review.md) records why the pasted Lead Gen explanation is not the governing research-access procedure. It also distinguishes the general API policy obligation from the Research Tools exception and its continuing transparency/contact requirements.

**Drafting choice:** publish an accurate preparation-stage policy. Do not invent a university sponsor, controller, active data collection, storage implementation, or granted permissions. Do not add arbitrary platform/model/retention constraints. Existing contractual and legal requirements still apply. A public policy cannot obtain access by itself.

**Hosting choice:** use one rendered Markdown file in the public repository. No website framework, local document tooling, or GitHub Pages deployment is necessary for this first URL. LinkedIn's acceptance of that URL must still be checked by Kaveh.

Kaveh authorized publishing both `kaveh.momeni@gmail.com` and `25199053@ardenuniversity.ac.uk` as his contact addresses. The policy and README list both. Other members' emails will be added when supplied and authorized. No test email was sent, and no institutional sponsorship is inferred from the domain.

Kaveh also requested documentation of all work and the path taken. This log summarizes decisions and alternatives; topic-specific reviews hold the detailed evidence. GitHub synchronization is a working practice, not an unattended automation.

## 8. Choose the name Saintiment

Kaveh chose **Saintiment** as the project and LinkedIn app display name on 2026-08-28. This supersedes **Sentiment AI** and the earlier app-name suggestion **GenAI Architecture Discourse Research**. The current README, privacy policy, writing outlines, asset guide, and contributor instructions were aligned with the new name. Historical entries, original image prompts, and the original research sketch retain their earlier wording.

The supplied form screenshot still displays the earlier app name and the validation message “You must provide a name for your app.” It does not show Saintiment saved or establish why the error occurred. Guidance was to enter `Saintiment` in the App name field manually. No browser actions or successful registration are claimed.

The folder `_saintimental`, repository `kvmmn/sentiment-analysis-ai`, policy URL, Telegram group **Sentiment Analysis AI**, and existing text-free logo remain unchanged. This is a naming decision, not a change to the research scope or evidence of trademark/domain availability.

Local verification passed: current document headings and the policy use Saintiment, relative Markdown links resolve, and the original research sketch and current logo remain byte-identical to their prior committed versions. Earlier publication hashes below describe the initial policy, before this naming update.

## 9. Inspect the created app's Products page

Kaveh supplied a two-page PDF of the Products tab, printed on 2026-08-28 at 15:34. Both pages were read and visually inspected. The header confirms the created **Saintiment** standalone app, a Client ID, creation date, and the chosen logo. The page lists 13 available products with Request access labels, but no approved product or successful OAuth/data request.

The [setup notes](notes.md) record the product groups and verified guidance. A useful new constraint emerged: Community Management's documented initial Development Tier route requires a new app without other API products. Accordingly, do not automatically request OIDC or Share on LinkedIn just because they are listed. OIDC can test sign-in, not retrieve a research corpus.

The immediate recommendation is to inspect Settings and, if needed, verify the app's association with its Page through an authorized super admin. The PDF cannot establish why the request labels appear gray. Research access remains a separate eligibility/application question.

The raw developer-console PDF was left unchanged and excluded from public Git history, together with temporary page renders. Only the summary and public documentation links are shared. No browser actions, product requests, authorization, or API calls were performed during this review. The README, privacy-policy app description, and asset status now reflect confirmed app creation.

## 10. Confirm Page-association verification

Kaveh reports completing verification himself as the Page admin. His Settings screenshot shows **Chaharsotoon Engineers — Verified: Aug 28, 2026**, app name **Saintiment**, the selected logo, and the correct GitHub privacy-policy URL. The app-to-Page association and saved URL are now confirmed. This does not prove product approval, an OAuth test, research eligibility, or substantive review of the policy.

The next suggested step is to inspect the Auth tab's OAuth settings and scopes without sharing secrets or tokens and without changing configuration yet. Product selection remains open. The screenshot itself was not uploaded to GitHub, and no browser action or API call was performed by the assistant.

## 11. Inspect OAuth configuration and prioritize access eligibility

Two Auth screenshots supplied by Kaveh show the Client ID and masked Primary Client Secret field, no authorized redirect URLs, and **No permissions added**. The displayed token lifetime is two months (5,184,000 seconds); it is not evidence of token issuance. No plaintext secret was visible. The screenshots and credential values were not copied into the repository.

The app's registration and Page verification have not provisioned the research permissions. The recommended next step is to inspect the official DSA research-access form without submitting it. The public form URL still requires sign-in, so its questions remain unverified. The original plan's OAuth implementation/test is deferred until the relevant permission route is established; an identity-only test would not validate access to the required discourse data.

The [setup notes](notes.md) link the official documentation rechecked for this decision and preserve the unresolved EU systemic-risk eligibility requirement. No product was requested, secret rotated, redirect set, token generated, or API tested. This is a recommended sequence, not a confirmed eligibility decision or a claim that an application was submitted.

## 12. Read the actual research application

Kaveh provided the three-page research contact-form PDF, printed at 15:46 on 2026-08-28. All pages were extracted and visually inspected. Unlike the earlier public sign-in page, this shows the actual Article 40(12) application questions. The closed dropdown choices and conditional behavior remain unknown.

The [application worksheet](access/linkedin-application-worksheet.md) records the questions, known answers, missing facts, declaration, and source hash. Two key answers have a **250-character** limit. No supervisor-specific field is visible, although organization, department, role, and organizational profile information are requested. Existing email and company-Page details must not be mistaken for research sponsorship.

The recommendation is to clarify institutional/independent status and research eligibility before drafting submission-ready answers. No funding source, security implementation, storage location, GDPR responsibility, or systemic-risk objective was invented. Existing API/publication intentions are recorded as intentions. No form was submitted. The original account-page PDF and its renders remain local and excluded from Git; only the worksheet and summary are published.

## 13. Clarify the contact email and organization distinction

Kaveh confirmed Gmail as his primary, long-term email, mentioned an additional company-domain mailbox address, and stated that he does not have admin access for the university. He described the app/project as registered under the company, consistent with the verified Page association. This does not yet establish who formally conducts, funds, or takes responsibility for the research.

The recommendation is to use Gmail in **Email Contact**, rather than choose a domain for its appearance. No same-domain or academic-domain requirement was found in the supplied form or reviewed public researcher guidance. Additional evidence could still be requested by LinkedIn. The university address remains an additional published contact; the newly mentioned company address itself was not added to public records.

The worksheet now distinguishes contact email, the verified app publisher, and actual research affiliation. No Page reassociation, change to the live form, or claim of academic sponsorship was made. The open question is the company's actual role in the research, beyond publishing the app.

## 14. Confirm Chaharsotoon's limited role

Kaveh clarified that Chaharsotoon provides **only its LinkedIn Page** for the app association, rather than conducting or funding the research. The worksheet now records this distinction. The existing verified app association is unchanged; Chaharsotoon should not be named as the research organization solely because it is the app publisher.

Gmail remains the recommended application contact. The remaining affiliation question is whether this research is formally part of Kaveh's Arden studies or currently an independent group effort. Other funding sources, commercial-purpose details, and data-protection responsibility are not inferred from the company's limited role. No form fields or account settings were changed.

## 15. Record intended Arden dissertation use

Kaveh clarified that he wants this research to form part of his dissertation at Arden University, but that this is not yet finalized. The README, thesis outline, and application worksheet now distinguish this intention from institutional approval, sponsorship, or responsibility. The research remains a collaborative project; no new research purpose or eligibility claim was inferred.

The worksheet also refines the earlier organization question: the form's organization fields appear under About You/Research Team, so an applicant's actual student affiliation can be described separately from the project's approval status. Confirm the exact current degree/program and department before specifying the role. Gmail remains the primary contact, and the app's existing company-Page association stays unchanged. No form was submitted.

## 16. Recover existing academic context

After Kaveh pointed out that his academic background had already been discussed, the assistant checked existing local academic records. The Assignment Brain README explicitly identifies his studies as **MSc Data Science at Arden University Berlin**. The application worksheet now records this context instead of asking him to repeat it. Private academic records and the student identifier were not copied into this project.

The role can be described as master's student; the official department name and the form's available role choices remain unverified. This does not change the unfinalized status of Saintiment's dissertation integration, imply university approval, or establish research-access eligibility. No form was submitted. Future clarification should first use the available project and academic context.

## 17. Prepare the first form fields

On 2026-08-28, the official Arden Berlin campus page was checked for its address and linked in the application worksheet and references. The recommended first step is to enter known identity and student-affiliation details, inspect the Job Title choices, and leave the Article 40(12) eligibility answer unresolved. LinkedIn's current researcher-access guidance was rechecked: an academic project alone does not establish the required systemic-risk fit. Do not submit while that and the research/privacy answers remain unresolved. No live fields were entered, saved, or submitted by the assistant.

## 18. Select the academic email for this application

Kaveh agreed to use **25199053@ardenuniversity.ac.uk** in the research form's Email Contact field, matching his Arden student affiliation. This supersedes the earlier Gmail recommendation for this application only. **kaveh.momeni@gmail.com** remains his primary, permanent project contact; the README and privacy-policy contact listings remain unchanged. The choice does not assert a LinkedIn domain requirement, university approval, or a change to the app's Chaharsotoon Page association. The worksheet was updated; no live form entry or submission was performed or confirmed.

## 19. Clarify the Article 40(12) planning question

Kaveh asked whether to answer Yes or No to the exact question about planning research under Article 40(12). LinkedIn's official researcher guidance was rechecked on 2026-08-28. The question concerns intended research under that framework, not prior university or LinkedIn approval. For the unchanged study, the assistant recommends No if a binary answer is needed and pausing submission: the current sentiment/GenAI/architectural-deskilling purpose has not established the required EU systemic-risk contribution. This is a provisional assessment, not a categorical exclusion of the topic or a user-selected answer.

Yes should follow a genuine research plan satisfying the relevant purpose and conditions, not a fabricated justification for access. LinkedIn's guidance says other public-data research projects are not currently supported, so No must not be presented as an alternative general academic API route. The live form's response to either option is unverified. No form was changed or submitted.

## 20. Draft the remaining form guidance

Kaveh asked to continue through the rest of the form. The worksheet now includes conditional guidance for the remaining team, funding, research, and privacy questions and a provisional 237-character research summary. The summary explicitly leaves timeline and data scope unresolved and is not a complete proposal for submission. No durations, funding sources, commercial-purpose declarations, storage locations, implemented security controls, or responsible persons were invented. API access and publication remain known intentions. No user selection, form entry, or submission is implied by this preparation.

## 21. Record the submitted case and correct the duration interpretation

Kaveh reported selecting three months because a selection was required and submitting the form. His one-page case-details PDF, printed on 2026-08-28 at 16:19, was extracted and visually reviewed. It confirms a DSA Researcher Access (Beta) case with status **Open**, the submitted answers, and an automated acknowledgement. It is not a human eligibility decision or API approval. The raw PDF, case number, and account-specific case URL remain local and are excluded from public Git; the original PDF is unchanged.

The receipt shows **3 Months** under expected data **storage**, not collection. The assistant's initial response to the upload incorrectly described this as a collection duration; the receipt corrects that interpretation. The earlier blank-form PDF does contain a separate collection-duration field, but no value for it appears in this case receipt. Do not infer a three-month collection window, a fixed deletion date, or permission to retain personal data for three months from this selection. Kaveh's report also corrects the practical suggestion to leave the relevant duration selection blank.

The submitted answers include Article 40(12): No; Arden student affiliation and email; API and publication: Yes; self-funded with no external funding; commercial purpose: No; storage country: Germany; external access beyond the identified researchers: No; and no previous applications. These are evidenced declarations, not independent verification of infrastructure or all eligibility conditions. The submitted proposal is the earlier 237-character summary with timeline and data scope still unfinalized. The application record now replaces obsolete preparation-only status with the receipt evidence and remaining follow-up needs. Form submission with No produced a case; it does not establish an alternative access entitlement. No follow-up message, closure, browser action, or automated monitoring was performed by the assistant.

## 22. Draft keywords, search limits, and storage

Kaveh asked to work on the Telegram-group questions: which keywords to search, how far to search, and how to store posts and comments. A working proposal is in [keywords-search-storage.md](keywords/keywords-search-storage.md).

**Decision recorded as a draft, not a team vote:** use two query layers (architecture + GenAI discovery, then skill terms) so deskilling language does not select the sample; keep English, Persian, and German lists separate; propose a first time window from 30 November 2022; store one JSONL record per item under gitignored `data/local/`. Sentiment words are for later coding, not retrieval.

**Not decided:** which terms to keep, whether Persian or German runs proceed, first permitted platform, comment depth, and the retention clock if LinkedIn access is offered (form: three months in Germany; Research Tools default for personal data can be 24 hours).

**Reason for not collecting:** the LinkedIn case remains Open; this lexicon is not a harvest plan. No scraper, API call, or dataset file was added.

## 23. Organize the full keyword catalog

Kaveh asked for a complete, categorized, sorted keyword list aimed at the project questions. The seed tables in the earlier search note were replaced by [keyword-lexicon.md](keywords/keyword-lexicon.md): a core set plus full English sections for architecture, GenAI, RQ1–RQ4, exclusions, and optional Persian/German/hashtag lists. Terms are sorted inside each category. This remains a working catalog, not a validated retrieval study or a collection licence.

## 24. Keyword-systems expansion — three instruments, two layers

On 2026-08-31 the project recorded a keyword-systems expansion **on this repository only** (no social corpus scraped, no live database counts run, no new dependencies).

**Decisions:**

1. **Three instruments never mixed:** literature retrieval ([keyword-literature-strings.md](keywords/keyword-literature-strings.md)), discourse-retrieval catalog ([keyword-discourse-catalog.md](keywords/keyword-discourse-catalog.md)), sentiment/stance coding lexicon ([keyword-lexicon.md](keywords/keyword-lexicon.md) English tables preserved).
2. **Two layers:** Layer A = architecture AND GenAI (RQ1 sampling frame); Layer B = skill/deskilling/authorship/judgment as second filter. Deskilling must **not** select the sample.
3. Construction/AEC/built environment/sociotechnical strings = **related-work only** (`S-RW1`), not primary RQ1.
4. **Do not cite 71 opinions / 6173 words as published** until a PDF is verified. Exact dual match of teammates' Scopus four-block plus LinkedIn _n_ was **not** identified in open full text on 2026-08-31.
5. **Verified analogue:** Ghimire, Kim and Acharya (2024) _Buildings_ 14(1):220 — 32 opinions / 63,778 words, construction professionals, LinkedIn (KS-01).
6. **Closest unread:** Larbi et al. (2026) TFSC 228:124689 — closed OA; 71/6173 unverified; author 76% positive is not a sample-size claim (KS-02).
7. Primary literature strings: **S-A1** (Scopus), **W-A1** (WoS); no LIMIT-TO Engineering; I-A1 (IEEE) and G-A1a–c (Scholar) are supplements.
8. EN/FA/DE lists separate; GAPs marked; no invented translations or hashtags.
9. Query version 1 is **NOT frozen**.

**New files:** [keyword-systems.md](keywords/keyword-systems.md), [keyword-source-identification.md](keywords/keyword-source-identification.md), [keyword-literature-strings.md](keywords/keyword-literature-strings.md), [keyword-discourse-catalog.md](keywords/keyword-discourse-catalog.md).

**Updated:** README current status, keyword-lexicon top map (pointers only), keywords-search-storage pointer, references KS-\* records, notes methodology pointer, article Related Work pointer. [initial-scratch.md](initial-scratch.md) bytes preserved.

**Verification:** Remote `main` fetched before branch; secret-pattern scan before commit; PR against `main`; no force push.

## 25. Public HTML keyword catalog (2026-08-31)

Added a static browser catalog at [docs/index.html](../docs/index.html) (with [docs/.nojekyll](../docs/.nojekyll) for GitHub Pages). The page presents current EN/FA/DE keywords and English coding lists from the existing markdown sources for team review before the next decision. Query version 1 remains **not frozen**. No collection authorised. The 71-comments figure is **not cited** as a published fact.

## 26. Catalog HTML simplified for teammate reading (2026-08-31)

Replaced the public [docs/index.html](../docs/index.html) layout with a quieter single-column page (cream paper, no color legend, no duplicate EN discourse block). Visible sections show search / screen / do-not-search lemmas once; full IT exclusions, construction/AEC strings, Scopus S-A1, and lexicon §1–7 / §10 remain in closed `<details>`. **Lemmas unchanged** — keyword markdown sources not edited.

## 27. Catalog HTML English UI (2026-08-31)

Public [docs/index.html](../docs/index.html) interface copy is English-only LTR; Persian and German keyword chips unchanged.

## Current handoff and open items

Superseded for current desk status by [section 34](#34-register-sent-team-letter-and-close-this-wrap-up-2026-09-17) and [Current desk (2026-09-17)](#current-desk-2026-09-17). Historical items below were current as of late August 2026.

- Publication and anonymous policy-URL verification are complete; see the checks below.
- The submitted application uses the Arden email; retain Gmail as the permanent project contact.
- The case is Open in the supplied receipt with an automated acknowledgement. Await a substantive support response through the same case and academic mailbox; no response deadline, access grant, or authorization test is confirmed. Read the application record before preparing any reply.
- Team: review the [keyword systems map](keywords/keyword-systems.md), [literature strings](keywords/keyword-literature-strings.md), [discourse catalog](keywords/keyword-discourse-catalog.md), and [keyword lexicon](keywords/keyword-lexicon.md); confirm institution/supervisor, study responsibility and legal basis, research eligibility, allowed data/fields, sampling and analysis versus training, retention, processors, and publication conditions before collection.
- Add other members' authorized contact details and confirmed roles when available.
- Preserve undecided university/venue requirements; there are no experiments or findings to report yet.

## Publication verification

Completed on 2026-08-28:

- Initialized Git on `main`, connected the existing repository as `origin`, and fetched before publishing. The remote had no existing commits to preserve. No visibility change or force push was used.
- Reviewed and published 17 files in initial commit `7e1f28c1980d60b3ca160bbf36ea4dfca20d0950`. This included the foundation, original scratch document, research reviews, policy, current logo, and this history. Dataset contents, secrets, and operating-system files were excluded.
- Checked 14 Markdown files, 52 relative links, 10 representative ignore-rule cases, both policy contact addresses, and the current logo hash. A simple secret-pattern scan found no matches; this is not a comprehensive security audit. Staged whitespace checks passed except for the deliberately excluded, unchanged original scratch document.
- Verified the [public policy URL](https://github.com/kvmmn/sentiment-analysis-ai/blob/main/PRIVACY.md) without authentication: HTTP 200, no login redirect, and the title and both contacts present. Its raw contents exactly matched the local file. Policy SHA-256: `56233606c253df81f99f25a068a75e6ea77ac001393a52d2e3875ad2f6fe4082`.
- Verified that local `HEAD` and GitHub `main` matched the initial commit after push. This verification record is saved in a subsequent documentation commit.
- Tooling issues were resolved without weakening security: restricted network/Git metadata operations used approved escalation; an anonymous Python HTTPS check failed because of its local certificate configuration, then system curl passed with TLS verification enabled.

No LinkedIn acceptance of the policy URL, app creation, access grant, inbox-delivery test, or research collection is implied by these checks. No Chrome actions were performed during the privacy-policy/publication work.

## 24. Integrate team scraper and run first controlled test (2026-09-03)

**Context:** a team member contributed a Playwright-based LinkedIn post scraper in `linkedin-scraper/` (scraper.py, keywords.txt, linkedin_posts.csv with 67 posts from a prior run). The LinkedIn DSA Researcher Access case remains Open; this is a pre-API-access exploration.

**Completed:**

- **Repository preparation:** pulled 12 remote commits (keyword catalog work from 2026-08-31), created `_local/` folder for local-only work (git-ignored except README), updated `.gitignore` to protect scraper runtime artifacts (`linkedin_session/`, `linkedin_posts.db`, `scraper.log`, `debug/`).
- **Documentation:** added `linkedin-scraper/README.md` (purpose, setup, usage, security, limitations) and `requirements.txt` (playwright>=1.40.0).
- **Commit and push:** `be67e98` — 7 files, 4103 insertions. Verified sync: local and remote both at `be67e98`.
- **Environment setup:** installed Playwright 1.62.0 and Chromium 151.0.7922.34 on macOS ARM64 with Python 3.12.8.
- **Test run:** executed with `MAX_POSTS_PER_KEYWORD=5`, `MAX_SCROLLS=10` (reduced from 30/35 for quick trial). All 7 keywords processed in ~2.5 minutes. 41 new posts collected. Parameters reverted to original values after test.
- **Test documentation:** `_local/scraper-test-log.md` records configuration, environment, per-keyword results, data quality analysis, and 6 identified issues.

**Issues found in test:**

1. 🔴 Metric extraction (`reactions`, `comments`, `reposts`) returned `None` for all 41 new posts — LinkedIn DOM may have changed since the prior run (which captured metrics correctly).
2. 🔴 `posted_relative` extraction never worked — 0/168 posts have a timestamp.
3. 🔴 DB path is relative to CWD, not script location — DB was created in project root instead of `linkedin-scraper/`.
4. 🟡 `load_keywords()` log message says "Created" even when file exists.
5. 🟡 CSV keyword quoting uses triple quotes (`"""future of architects"""`).
6. 🟢 `author_headline` extraction inconsistent.

**What worked:** login flow, search URL construction, post text extraction, dedup/merge across keywords, incremental CSV export, session persistence across keywords.

**Not decided:** whether to fix the scraper issues now or wait for API access; whether the CSV data should remain in the public repository long-term.

**Open:** the 67 posts from the prior run (2026-09-02) were in the committed CSV but the DB from that run was not preserved. The test run created a fresh DB with only the 41 new posts. The combined CSV (168 rows) includes both runs with overlap handled by dedup.

**Decision (2026-09-03):** before modifying code, run a second test with longer wait times and more scrolls (`INITIAL_WAIT_MS=10000`, `SCROLL_WAIT_MS=4000`, `MAX_SCROLLS=15`) to determine whether the metric extraction failure is a timing issue or a DOM change requiring code fixes. Document both runs in `_local/scraper-test-log.md`. Only fix code if the parameter variation confirms the extraction logic itself is broken.

**Run #2 result (2026-09-03):** 47 posts collected. Metrics still 0/47 despite 2× wait times. Confirmed: **timing is not the issue — LinkedIn changed their DOM** between 2026-09-02 (when metrics worked) and 2026-09-03 (when they stopped). `posted_relative` was never working (0/168 in original run). **Decision: code fix required** — update `EXTRACT_JS` metric extraction regex and `posted_relative` header-line parsing. Parameters reverted to original after test.

**Narrative assessment (2026-09-03):** We took a teammate's LinkedIn scraper and ran two controlled experiments. The scraper itself is solid — login, search, text extraction, dedup, and CSV export all work correctly, collecting 41–47 posts across 7 keywords in ~2 minutes with zero errors. But two critical fields came back empty: engagement metrics and relative post dates. The original run from the day before had captured metrics, so we tested whether longer wait times would fix it. They didn't. This confirmed LinkedIn changed their page structure overnight, breaking the metric extraction code. The date extraction never worked at all — a pre-existing bug. The path forward is clear: inspect LinkedIn's current markup and update the JavaScript extraction function to match the new selectors, then rewrite the date parser.

**Run #3 — code fix verification (2026-09-04):** Four fixes applied after live DOM inspection. Metric extraction now uses a 3-strategy approach (aria-label → last-3-numbers → regex fallback), matching LinkedIn's 2026 DOM where engagement counts appear as unlabeled numbers at the end of post cards. `posted_relative` now matches the `2d •` / `16h •` format. DB path fixed to `Path(__file__).parent`. `load_keywords()` log corrected. **Results: reactions fill rate improved from 0% to 41%, posted_relative from 0% to 95%.** Remaining None metrics are from article posts and company pages (different DOM). All parameters reverted to original. Fixes committed in `linkedin-scraper/scraper.py`.

**Run #4 — full execution (2026-09-04):** Ran the corrected scraper with original parameters (`MAX_POSTS_PER_KEYWORD=30`, `MAX_SCROLLS=35`) across all 7 keywords. The run completed end-to-end in approximately 4 minutes 22 seconds and produced 197 fresh rows. `posted_relative` was present for 185/197 rows (93.9%); reactions and comments each remained empty for 104/197 rows (52.8%), reflecting different card structures and missing visible metrics rather than zero engagement. The output contained 127 feed posts and 70 articles. A simple headline heuristic flagged 9/197 (4.6%) as likely software-architecture noise; this is not a validated relevance classification. The run confirms operational stability and improved date extraction, but the output remains exploratory and requires deduplication/relevance screening before any research analysis. Detailed results are in `_local/archive/2026-09-04-scraper-reports/full-run-2026-09-04.md` and the narrative report.

## 28. Local workspace tidy and 8 September team update (2026-09-09)

Kaveh asked to archive the latest Telegram-group summary and to make the local folder readable, without rushing a next research step.

**Archived (local only):** `_local/archive/2026-09-08-telegram-team-update/saintiment-update-Sep8.md`, copied from `Downloads/saintiment-update-Sep8.md`. Provenance is in `SOURCE.md` in the same folder. The file is a working summary of voice notes among Iman, Morteza, and Kaveh. It is not a signed minute and was not treated as a freeze of the public keyword files.

**What the summary reports (team chat, not independently verified here):**

- Iman circulated three drafts: (1) study protocol, (2) three-pillar keywords, (3) inclusion/exclusion. Those files are **not** in this repository as of 2026-09-09.
- Morteza questioned leftover PRISMA / literature-review framing, uneven pillar substructure, the shift from deskilling to Labor Dynamics, missing Downskilling/Reskilling, and hard technology exclusions (e.g. rule-based CAD) that could drop GenAI comparison papers.
- Reported working agreement: keyword list confirmation (Kaveh, then Morteza) before another code run; protocol and inclusion/exclusion later; Labor Dynamics as a broader umbrella; do not apply those hard technology exclusions in a first filter.
- Reported action items still open: Kaveh’s keyword review; Iman to add Reskilling/Downskilling and align scripts; then collection; then protocol rewrite.

**Workspace moves (no collection, no keyword freeze):**

- `_local/` split into `archive/`, `scraper/`, and `out-of-scope/`.
- LinkedIn evidence PDFs moved to `tmp/pdfs/linkedin-developer/`.
- A Maison Sarah learning-workflow file that had been dropped at the repo root moved to `_local/out-of-scope/`.
- `.gitignore` now ignores `.venv/` and root `scraper.log` / `debug/`.

**Still true:** query version 1 in this repo is not frozen; the LinkedIn research case remains Open on last evidence; scraper output is exploratory; no findings.

## 29. Archive Iman’s Drive review set (2026-09-09)

Kaveh supplied the shared folder [Deskilling_GenAI_Architecture_Sentiment_Study](https://drive.google.com/drive/folders/1hh6Oz9qJk7vUTs1mgGHH9KmMePBIcm1r) as Iman’s version for team review.

**Archived (local only):** `_local/archive/2026-09-06-iman-protocol-drafts/`. Six Google Docs were downloaded as `.docx`, plus plain-text working copies. The folder is owned by a teammate’s personal Google account (recorded in the local `SOURCE.md`, not here). Folder created 2026-09-06; shared with Kaveh 2026-09-09.

| Title                                   | Role in the folder (from the manifest title)       |
| --------------------------------------- | -------------------------------------------------- |
| `01_STUDY_PROTOCOL_AND_METHODOLOGY`     | Protocol / methods draft                           |
| `02_SEARCH_QUERY_MATRIX_AND_TAXONOMY`   | Search strings / pillars draft                     |
| `03_ANNOTATION_CODEBOOK_AND_GUIDELINES` | Coding / inclusion draft                           |
| `README_PROJECT_MANIFEST`               | Folder map and run order                           |
| `collector.py`                          | Playwright harvest script (stored as a Google Doc) |
| `analysis_pipeline.py`                  | Analysis script (stored as a Google Doc)           |

**Not done in this session:** no merge into `research/` or `src/`; no keyword freeze; **scripts were not executed**. This set is the missing counterpart to the 8 September Telegram summary.

## 30. Retrieval model: Iman’s three pillars (2026-09-10)

After comparing Iman’s file 02 with the 2026-08-31 two-layer catalog, Kaveh chose **Iman’s model**: each retrieval query combines Domain ∧ Technology ∧ Labor/Competency. He did not freeze lemmas, vectors, or query version 1, and did not authorise a new harvest.

The 2026-08-31 two-layer rule (Layer A selects the sample; Layer B must not) remains on record as the earlier host evaluation. AEC-as-primary, missing `downskilling`, and whether every LinkedIn vector is kept are still open inside Iman’s list.

## 31. Quality critique documented; meeting brief kept ready (2026-09-10)

After choosing Iman’s three-pillar frame and walking Pillar 3, Kaveh asked for a meticulous quality review, then for full documentation and a living meeting document.

**Archived (local only):** `_local/archive/2026-09-10-quality-review/`

| File                     | Role                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------ |
| `critique-memo.md`       | Full critique (retrieval, protocol, codebook, scripts, process) with prioritised suggestions     |
| `meeting-brief-draft.md` | Single pack for the later team meeting: decision board, compressed critiques, ongoing review log |
| `SOURCE.md`              | Provenance                                                                                       |

**Main findings recorded there (not decided by the team yet):** LinkedIn vectors omit Adaptation while taxonomy includes it; retrieval lemmas overlap analysis lexicons; several vectors are not true Domain ∧ GenAI ∧ Labor; ungrouped `OR` is unsafe on LinkedIn; Loss conflates skill degradation and job replacement; education+deskilling vectors risk preloading H4; docs/code disagree on length, stance, and vector counts; untested `collector.py` lacks post dates and is behind the tested scraper on metrics; PRISMA-S “compliant” claims for social harvest are overstated.

**Still open:** Pillar 3 search policy (all branches vs Loss-only); no keyword freeze; no harvest.

**Tooling note (2026-09-10):** Kaveh asked to record [alphaXiv/OpenResearch](https://github.com/alphaXiv/OpenResearch) as an optional suggestion for the team (local research-agent workspace). Written up in `_local/archive/2026-09-10-quality-review/tooling-openresearch-alphaxiv.md` and listed on the meeting brief. Does not change the keyword-confirmation path.

**Onboarding complete (2026-09-10):** Full walk of Iman’s files 01–03 with per-section critiques; one-pagers for each file plus `iman-package-whole-summary.md` for the team meeting pack (local archive only).

**Feedback letter (2026-09-10):** Kaveh asked for a concise, friendly Persian document in his voice for Iman and Morteza, consolidating strengths, critiques, proposed fixes, and open decisions. Written as `_local/archive/2026-09-10-quality-review/final-feedback-to-team-FA.md`. Position stated there: keyword direction confirmed conditional on four pre-run fixes (OR parentheses, Adaptation + downskilling vectors, education-vector adjustment, GenAI-less vectors clarified); other items before any reported result. Sending is Kaveh’s action; nothing was sent from this desk.

**Letter v2 with vector audit (2026-09-10):** On Kaveh’s request the 24 LinkedIn strings were counted by third leg (Loss 7, Agency 7, Adaptation 0, competency topic 8, other 2), by valence of the search word (negative-leaning 7, positive-leaning 0, neutral 17), by technology term (bare `AI` 6; no ChatGPT/SD/DALL·E/LLM) and by domain term (bare `architecture` 15; no NOT). Counts are design intent, not corpus shares; yield requires a pilot. The letter was rewritten to include this audit, concrete keyword suggestions (vernacular Loss/Adaptation strings, ChatGPT, plural `architects`, NOT clause to test), and conceptual critiques (discourse vs actual deskilling; polarity target; LinkedIn positivity and ranking bias; missing time window; H1 not testable with the listed statistics). Detail: critique-memo Appendix A.

## 32. GitHub synchronization and repository check (2026-09-10)

Kaveh asked for GitHub to be brought up to date and for the repository structure to be kept clear and stable. Actions: staged diff reviewed for secrets and private data; a third-party personal email that had been noted in section 29 was removed from the shared log (the detail stays in the local `SOURCE.md`); README desk update rewritten for 2026-09-10 (three-pillar frame adopted, nothing frozen, no new collection), a LinkedIn scraper row added to the Project Guide, next step 2 refreshed; commit `fbf0763` pushed to `origin/main` without force; local and remote heads verified equal. Structure check: only `_local/README.md` is tracked under `_local/`; `tmp/pdfs/`, `.env*`, scraper session/DB/logs are ignored (verified with `git check-ignore`); all relative links in `README.md` and `_local/README.md` resolve.

**Decision (2026-09-10, Kaveh):** stop tracking the CSV, then purge it from history. First step: `git rm --cached`, `.gitignore` excludes `linkedin-scraper/*.csv` and `*.db`, scraper README updated. Second step (same day, Kaveh authorized alone — no teammate coordination required): `git filter-repo --path linkedin-scraper/linkedin_posts.csv --invert-paths` rewrote all commits; `origin/main` force-pushed. Local CSV kept on disk and copied under `_local/archive/2026-09-10-csv-history-purge/` (git-ignored). Commit SHAs before the rewrite no longer apply. Cached views on GitHub may linger briefly; if a public URL still shows the old file, ask GitHub Support to clear cache.

## Current desk (2026-09-10)

Iman package onboarded; feedback letter drafted for Kaveh to send; test CSV removed from tracking and history. Next: Kaveh reviews/sends the letter; Morteza’s check; a 2–3 vector pilot per the letter. No harvest run here; no query freeze.

## 33. Unpublished 2026-09-10 letter draft (not merged)

A send-ready Persian draft dated 2026-09-10 was opened as [pull request #6](https://github.com/kvmmn/sentiment-analysis-ai/pull/6) on branch `cursor/publish-team-feedback-letter-ca27`. Kaveh later prepared and sent his own file. That pull request is closed without merge; the sent 15 September letter in section 34 is the registered text.

## 34. Register sent team letter and close this wrap-up (2026-09-17)

**Request:** Kaveh said he prepared the feedback file himself and that it was the last thing he sent. Register it; study it as the latest update; put the Google Doc link in the registered letter; close previous open wrap-up work (letter send, messy letter PR, repo hygiene); update GitHub; prepare the next professional experiment path without inventing a heavy toolchain.

**Source of truth:** Google Doc [بررسی و فیدبک کاوه - ۱۵ سپتامبر](https://docs.google.com/document/d/1Ou2smjsdwrfqOho4OnsP7Bg9Hs2cb3XMgS327nf1OoA/edit?usp=sharing), fetched 2026-09-17. Local Mac filename recorded for his reference: `final-feedback-to-team-FA.md` (Downloads). That path was not readable from this environment.

**Completed:**

- Registered the sent Persian letter as [team-feedback-to-team-2026-09-15-FA.md](team/team-feedback-to-team-2026-09-15-FA.md), with the Google Doc link in the English provenance header.
- Closed pull request #6 without merging the 2026-09-10 draft. README and this log now point to the sent file.
- Extended [experiments/README.md](../experiments/README.md) so the next code run uses one git branch per experiment and the existing provenance template (question, dataset version and split, code version, configuration, execution, results, limitations). No new CI, agent workspace, or experiment database was added. The letter’s [OpenResearch](https://github.com/alphaXiv/OpenResearch) note remains an optional later suggestion, not an adopted tool.
- Staged files reviewed for secrets and private data before commit. The Google Doc sharing URL is included because Kaveh asked to keep it findable.
- Merged [pull request #7](https://github.com/kvmmn/sentiment-analysis-ai/pull/7) onto `main` at [`1793584`](https://github.com/kvmmn/sentiment-analysis-ai/commit/1793584e54757b2329652a2b63a040a7edf41443) (GitHub merge by kvmmn, 2026-09-17 09:18:46 UTC).

**Not completed (next work, not done):** Morteza’s keyword check; a substantive LinkedIn DSA support reply; article and thesis beyond their outlines; query version 1 freeze; permitted research-corpus collection; a recorded professional experiment run. Do not treat the letter’s proposed query fixes or pilot as already executed.

**Letter content (as sent; not new findings):** Kaveh counted 24 LinkedIn strings from Iman’s file 02 by design (word presence in queries, not corpus yield). Third-leg shares: Loss 7 (29%), Agency 7 (29%), Adaptation 0, neutral technical-skill terms 8 (33%), education/other 2 (8%). Search-word valence: negative-leaning 7, positive-leaning 0, topical/neutral 17. He argues this risks sampling bias, undermines H1, leaves Adaptation untestable, and cannot be fixed later by coding. He also notes missing named tools (ChatGPT, Stable Diffusion, DALL·E, LLM) and bare `architecture` in 15/24 strings. Four pre-run query fixes: LinkedIn OR parentheses; Adaptation + downskilling vectors; education vector / H4; label incomplete three-pillar strings. Further items (deskilling vs replacement; search/lexicon circularity; threshold/stance mismatches; PRISMA-S and a non-existent “LinkedIn Content Search API”; Scopus NOT block; named-tool list; vernacular vs academic layers; discourse vs actual skill change; polarity target; LinkedIn self-promotion and ranking bias; time window; H1 bimodality) are methodological, not executed. collector.py notes: no post date; engagement regex likely zeros; fragile DOM. Proposed next code step in the letter: a 2–3 vector pilot after those query fixes, not a full harvest. analysis_pipeline.py is described as a lexicon prototype; ABSA/DeBERTa as planned.

## Current desk (2026-09-17)

Sent 15 September letter registered. Query version 1 is **not** frozen. No experiment record in `experiments/` has been filled. LinkedIn DSA case remains Open on last evidence (2026-08-28). Next: Morteza’s keyword check; apply the four pre-run query fixes if the team agrees; then a small pilot on a new experiment branch with a provenance record. Await a substantive LinkedIn support response before treating research access as granted. Article, thesis, and university/venue requirements remain open.

## 35. Establish stable project locations and provenance (2026-09-17)

**Request and acceptance:** Kaveh found the folder crowded and difficult to navigate, especially when locating Iman’s submitted scripts for a future test. He requested a stable, traceable structure across research, code, documentation and assets, then accepted the proposed reorganization. This did not authorize accepting an operating-system licence or executing collection code.

**Completed organization:**

- Added [project map](../docs/project-map.md), [research index](README.md) and [code index](../src/README.md). Root README now acts as the short current dashboard, with direct navigation instead of a long mixed list. Contributor rules require maintaining these locations and preserving submitted originals.
- Moved six keyword records to `research/keywords/`, three access/privacy records to `research/access/`, and the sent letter to `research/team/`. Updated links and marked the August two-layer catalog as a historical alternative to the September three-pillar working frame. No terms were frozen or results asserted.
- Moved the complete existing scraper package to `src/linkedin-scraper/`, including its ignored local runtime artifacts. Code, keywords and requirements were not changed. Keeping runtime files beside the legacy script is a documented exception; new work should use the planned private data boundary.
- Moved the complete Iman package from `_local/archive/` to `_local/submissions/2026-09-06-iman-protocol-drafts/`. Original exports, extracts and `SOURCE.md` were preserved. A separate ignored `RELOCATION.md` records the old/new roots and all 13 pre-move SHA-256 values. No private submission was promoted into public source code.
- Updated the local index and experiment/data guides: separate preserved sources from future editable `_local/work/<experiment-id>/` derivatives; record source and code hashes, environment, working directory, permitted inputs and output artifacts. No derivative, experiment record or new tooling was created merely to populate the structure.
- Updated ignore rules for the moved scraper outputs/session and CWD-relative `corpus_data/` outputs. Historical reports retain paths at the time; the project map records old → new locations rather than leaving duplicate current copies.

**Verification before publication:** 28 shared Markdown/HTML documents checked; 225 local file-link targets resolve on this machine. All 13 original submission hashes match the pre-move baseline. The scraper script, keyword file and requirements match Git HEAD byte-for-byte; independent system SHA-256 checks agree. The initial scratch and complete sent letter also match their original Git bytes. `git diff --check` passed. Representative relocated session/CSV/DB, submission and `corpus_data/` paths are ignored. File-link checks do not verify remote URLs or heading fragments; local-only links will not resolve in a fresh public clone. These are integrity checks, not proof of scientific correctness or data-access permission.

**Limits:** no existing test suite/configuration was found under `src/` or `experiments/`. No research script was imported or executed; no dependency was installed; no browser, inbox or private data contents were inspected. Legacy helper scripts may retain stale path assumptions and need separate review before reuse. The Xcode licence was not accepted; installed Homebrew Git was used. HTML/docs formatting changed alongside navigation/status edits; no keyword-content rewrite was intended.

**Publication (verified 2026-09-17):** the reorganization was committed as `d17726a` ("Reorganize project structure with stable navigation and provenance", 33 files) and pushed normally to `origin/main` without force; local HEAD, fetched remote main and the pushed ref all equal `d17726a252e7c5303b2d0837c5b685e6c1df888e`, and the working tree is clean. The staged diff was reviewed before commit: no credentials, session files, CSV/DB artifacts, or private submission content were included; the only contact pattern matched was the already-public privacy contact line. The source baseline was `d039649` with local and fetched remote main equal before the commit. Research next steps in the current desk above are unchanged. Start a future test from the code index and record it separately; this restructuring is not a completed experiment.

**Guide review (2026-09-17, after the moves):** a read-only pass over the root README, project map, research/code/local indexes, experiment/data/scraper guides and the latest log section found three concrete fixes, all applied: the experiment guide now explains updating local `main` from `origin/main` without a detached HEAD; its historical reference now names the full log heading “24. Integrate team scraper and run first controlled test (2026-09-03)” because the log contains two section-24 headings; and the scraper guide now states the CSV contains personal data and must not be committed or published. A navigation test confirmed the root README reaches both preserved Iman scripts in two clicks without executing anything. No further guide inconsistencies were identified in that review; academic outputs remain outlines.

## 36. Document earlier checks and register the live pilot (2026-09-17)

**Scope:** documentation only, after reading the current guides. The user explicitly authorized a local live collector run, to be launched separately by the primary agent. User authorization is **not platform permission**; no LinkedIn permission or runtime consent is established. This entry does not report live execution or results. The earlier desk and section 35 describe the state before this preparation.

### Earlier invocation 1 — synthetic stakeholder check

- Identity: `2026-09-17-iman-analysis-unit/001-stakeholder`, separate from the live pilot.
- Result timestamp: **2026-09-17T20:31:13Z** (artifact precision: `2026-09-17T20:31:13.144165+00:00`). This is the saved result timestamp, not independently recorded start/end times.
- Evidence present: [test_stakeholder.py](../_local/work/2026-09-17-iman-analysis-unit/runs/001-stakeholder/test_stakeholder.py) and [result.json](../_local/work/2026-09-17-iman-analysis-unit/runs/001-stakeholder/result.json). Links are local-only, unavailable in a fresh public clone.
- **Seven synthetic stakeholder cases passed**, using the AST-extracted taxonomy and classifier function only; the analysis module was not imported. The saved result records source SHA-256 `9aed216de9d9c758c6b409dd4736c27fa653ffc9568db332da30cfa28ec02c0f`. No full-pipeline, real-data, browser or platform-access validation follows from this check.
- **Deviation:** launched from repository CWD `/Users/kaveh/Desktop/base/_LIBRARY/_saintimental`, not its run workspace. Results were script-relative, so the saved result remained in the test's run directory. This does not change the CWD-relative `corpus_data/` requirement for the live scripts.
- Missing event evidence: exact launch command/interpreter, start/end, exit outcome and full environment inventory were not supplied as a complete per-invocation manifest here; script/result hashes and remaining provenance need recording from evidence. Do not fabricate them or equate the result timestamp with execution boundaries.

### Earlier invocation 2 — ad-hoc static login-guard check

- A separate static AST check passed: the missing `nav.global-nav` guard includes a manual-login warning and `wait_for_selector("nav.global-nav", timeout=300000)`. It found no separate login function; credentials were not supplied by that check.
- The supplied terminal context records a `.venv/bin/python -c` AST inspection of the preserved collector from repository CWD with exit code **0**. It parsed source rather than importing/running the collector. This is static control-flow evidence only, not successful login, browser execution, consent, access permission or collection evidence.
- **Incomplete record:** no saved check script or per-invocation manifest; exact event time and complete runtime/environment metadata are unavailable. This retrospective entry preserves the separate invocation without inventing a timestamp, artifact or reproducibility claim. Any repeat must have a new recorded invocation and saved evidence.

### Live-pilot preparation and documentation

- Registered [experiment `2026-09-17-iman-live-pilot`](../experiments/2026-09-17-iman-live-pilot.md) and [001-collector](../experiments/runs/2026-09-17-iman-live-pilot/001-collector.md) / [002-analysis](../experiments/runs/2026-09-17-iman-live-pilot/002-analysis.md). Collector is **planned**, not reported executed. Analysis is **blocked** until an actual nonempty, consistent DB is available and input review is complete. Every invocation, including failed starts/retries, must be documented separately.
- Existing private roots: `_local/work/2026-09-17-iman-live-pilot/runs/001-collector/` and `_local/work/2026-09-17-iman-live-pilot/runs/002-analysis/`. Each has prepared code and a local preparation README; manifests are pending actual metadata, logs and hashes. Public summaries link local files only after presence is confirmed, otherwise use backticked paths.
- Source and snapshot hashes are recorded in the plan and run records. Collector: original `cd31372b9d0bdff414c0e427b754e0fb52011eb00db604a28142f4a43f61fa37`, snapshot `5d06c0f9b25501950cede7211b42416fb80719499b0e4a5d341255331f179386`. Analysis: original `9aed216de9d9c758c6b409dd4736c27fa653ffc9568db332da30cfa28ec02c0f`, snapshot `1b5d21e6445e5ffc9e4eb190657ec6b1e926c83a02af1f8e5220b9a8b03eb8ad`. Preparation evidence reports **LF normalization only**, not byte identity or scientific validation. No source scripts were changed by this documentation task.
- Source-reviewed scope: **24 queries, 35 scrolls**. Query version 1 is **not frozen**. Fresh browser profile required; no cookies/session reuse is authorized for this run. Actual profile freshness and use remain launch-time verification, not an observed runtime fact here.
- Reported preparation reused the existing `.venv`, Python **3.13.11**, macOS **26.6.2**, **arm64**, rather than a dedicated experiment environment: explicit deviation. Dependency installations of `numpy`, `pandas`, `scipy`, `pyarrow`, `statsmodels`, `scikit-posthocs`, `scikit-learn` and `jinja2` completed in the prior preparation context. Exact versions and full inventory are pending per-run manifests; this task performed no installs.
- Fixed run-queue placeholder links to the actual plan and records; updated experiment, code, local, project-map and root navigation. General guides remain distinct from the user's specific authorization; neither establishes platform permission. Existing privacy/access uncertainty and unfrozen queries remain unresolved.

**Remaining evidence:** actual branch/commit/dirty state; invocation, operator, UTC start/end and exit outcome; complete configuration and package/browser versions; manifest/log/artifact hashes; DB schema, counts and consistent-snapshot handoff; input-use, retention/deletion and privacy review; any actual analysis outcome. Missing evidence stays TODO, not guessed. No scientific findings are recorded.

**Task boundary:** no commands, tests, source execution/imports, browser actions, dependency installs or Git operations were performed by this documentation task. No commit/push or remote synchronization was attempted, as explicitly requested. Earlier section 35 publication verification does not apply to these new edits.

## 37. Correct live-run status and record offline integration evidence (2026-09-17)

**Request:** update documentation from current artifacts and supplied event history, preserve the original live manifest and historical registration, and do not run, fix code, commit or push. This entry supersedes the earlier desk/section 36's planned-only status; their historical statements remain visible.

**Live collector 001:** the original manifest records start **2026-09-17T20:49:14.700Z**, branch `experiment/2026-09-17-iman-live-pilot`, checkout `966de34c010b10f3b711df0e2cd17487ac8d3fe5` with dirty tracked/untracked documentation, the actual `.venv/bin/python -u code/collector.py` command from the private run CWD, code-before/wrapper hashes, and the reused `.venv` inventory (Python 3.13.11, macOS 26.6.2/arm64, Playwright 1.62.0). These launch fields are no longer pending. This does not supply missing browser/profile, access or post-run evidence.

**Assistant-initiated stop, not requested by the user:** the user reported login; the assistant then unilaterally stopped the live run. The supplied event history records that killing the terminal stopped the wrapper but left detached Python PID `82380` alive; the assistant sent `kill -TERM -- -82380`, then a `ps` check showed no such PID. This sequence was not re-executed in this documentation task. The earlier live-run authorization did not constitute a user request to stop. No reason for that unilateral decision is established by the saved run artifacts, and none is invented here.

**Observed evidence and missing provenance:** the last application log observed before stopping contained only DB initialization and the manual-login warning. Reading the current saved application log confirms those two entries; stderr also contains EPIPE, observed after the stop in the supplied history. The user login report is retained as a report, not independent confirmation. No login success/failure or collected count is claimed. Exact end time, duration, exit code and actual exit signal are unavailable. TERM delivery plus PID absence is not a clean DB-close or final-count check. The wrapper was killed before its close handler could finalize the manifest, which remains `running`; this stale field is not evidence that the collector is still running.

**Preservation and documentation decision:** left the original manifest, logs, code and result artifacts intact. Added local [interruption-note.md](../_local/work/2026-09-17-iman-live-pilot/runs/001-collector/interruption-note.md), preserving the incomplete evidence rather than silently fabricating a finalized manifest. Updated [public 001](../experiments/runs/2026-09-17-iman-live-pilot/001-collector.md) to **interrupted**, with a dated amendment explicitly overriding—but retaining—its pre-run historical sections. Updated plan, queue and current navigation/status. [Analysis 002](../experiments/runs/2026-09-17-iman-live-pilot/002-analysis.md) remains **blocked and not run**: no reviewed nonempty, consistent DB snapshot or verified handoff is established. No database rows were inspected in this amendment.

**Separate offline attempt:** added [experiment record `2026-09-17-iman-collector-offline`](../experiments/2026-09-17-iman-collector-offline.md) for existing ignored `001-integration/test_integration.py` and `result.json`, both read for this amendment. Recorded harness start/end: **2026-09-17T20:53:36.102645Z → 2026-09-17T20:53:36.568489Z**. Command from `_local/work/2026-09-17-iman-collector-offline/runs/001-integration/`: `/Users/kaveh/Desktop/base/_LIBRARY/_saintimental/.venv/bin/python test_integration.py > stdout.log 2> stderr.log`; terminal context records **exit 0**. These are prior execution facts, not a rerun by this documentation task.

The offline result records **four passing fake-browser scenarios** (already authenticated, manual login completes, expected login timeout, first query fails). The harness executes the full source AST except the Playwright import in synthetic module namespaces, explicitly calls real Python `main()`, and patches browser I/O, sleep and random delay only. Real Python loop/SQLite/CSV paths were exercised with synthetic fixtures; **real DOM JavaScript was NOT run**. No Playwright import, browser process, actual login or network access was requested; this is not a verified OS/network sandbox. The saved source hash is unchanged.

**Failure retained:** the duplicate-upsert reporting probe **FAILED**: first return `inserted`, second return `inserted`, expected second `updated`. The harness records that failure rather than raising for it, explaining exit 0 despite a semantic failed probe. No fix, rerun or whole-collector validation is claimed. Offline branch/commit and complete per-run environment inventory are missing from the result; the live run's metadata is not silently borrowed.

**Artifact caveat:** the offline result inventory hashes logs before final print/stream close; its then-live stdout hash records an empty file, not final stdout. Other still-open log hashes are capture-time values, not certified final hashes. The result's end timestamp also precedes artifact enumeration/final printing. Original recorded hashes were retained with this caveat; no final rehash was performed. Live collector final artifact hashes and post-run code hash remain unavailable because wrapper finalization was lost.

**Interpretation and remaining work:** mocked tests are not a substitute for this interrupted live attempt. No authentication outcome, live count, usable corpus, scientific result, platform permission or runtime consent follows. Missing interruption provenance, DB consistency/handoff, permitted input use, retention/deletion and privacy review remain unresolved; query version 1 remains unfrozen. Any retry or fix needs a separate decision and new run record, not overwriting this attempt.

**Task boundary and verification:** read the current documentation, live manifest/wrapper/application log/stdout/stderr, and full offline harness/result before editing. No commands, tests, imports, installs, code changes, browser actions or Git operations were performed by this documentation update. No commit, push or remote synchronization was attempted, as requested; earlier publication verification does not cover these edits.

## 38. Close resume and guarded analysis with missing metadata (2026-09-18 local)

**Scope and dates:** public documentation closeout from the supplied verified evidence; not a rerun or independent raw-artifact audit by this documentation task. The events below occurred on **2026-09-17 UTC**, with local date **2026-09-18**. Earlier dated plans, failures and unknowns remain historical; this entry supersedes their current-status summaries.

- **005 watchdog:** stopped at `22:26:31.760Z`; 1,181 DB rows versus last CSV 1,178. See [005](../experiments/runs/2026-09-17-iman-live-pilot/005-collector-readiness.md).
- **007 resume:** `22:36:41.264Z–22:41:36.978Z`, exit 0; full 35 scrolls for queries 23 and 24, including replay of 23. Final DB/CSV: **1,237 rows and 1,237 distinct stored IDs**, SQLite quick_check ok. Net increase **+56**, not the inflated “new 62” reporting counter. Upstream artifact hashes validated and parent 005 hash unchanged. See [007](../experiments/runs/2026-09-17-iman-live-pilot/007-collector-resume.md); stored-ID uniqueness is not semantic deduplication.
- **002 failed analysis:** executed on a separate snapshot from **007**, not its historically planned 001 input, at `22:44:09.999Z–22:44:54.104Z`, exit 1, empty-contingency `ValueError`. Enriched CSV/Parquet with 1,237 rows were preserved; input unchanged. Failure remains recorded in [002](../experiments/runs/2026-09-17-iman-live-pilot/002-analysis.md).
- **008 guarded analysis:** separate derivative using the same logical/hash input; `22:54:15.663Z–22:54:20.167Z`, exit 0. CSV/Parquet each contain 1,237 unique matching IDs, all `Unclassified`. Produced five-aspect descriptives, contingency CSV, LaTeX tables 1 and 3, and inferential-status JSON. Kruskal, Dunn and chi-square all **skipped for insufficient stakeholder data**. See [008](../experiments/runs/2026-09-17-iman-live-pilot/008-analysis-guarded.md).
- **009 synthetic guards:** **8/8 pass**, no live collection; see [009](../experiments/runs/2026-09-17-iman-live-pilot/009-analysis-guard-tests.md). This is guard behavior evidence, not validation of live extraction or scientific results.

**Metadata and source diagnosis:** all 1,237 `author_headline` values are empty. CSV `author_name` is nonempty in 189 rows, including 138 `Unknown`; profile URL is nonempty in 1,099 rows. The source normalizes whitespace before splitting on newline, preventing next-line headline extraction. An isolated synthetic Node expression reproduced that defect ad hoc; it was **not a full DOM test**. No stakeholder inference is possible. Analysis guards handle insufficient data explicitly but do not repair missing fields.

**Earlier attempts/deviations retained:** 003 failed at the old selector with zero rows; 004 was not run; 006 diagnosed a signed-in feed. Local session copies deviate from the original fresh-profile plan. 005's earlier readiness change is distinct from the still-unimplemented metadata fix. 001's missing finalization and the offline duplicate-upsert reporting failure remain unresolved historical evidence.

**Decision and limits:** describe this as engineering completion **with missing metadata**, not scientific findings or platform/research access approval. Recommend a separate tested collector derivative before any recollection. No metadata collector fix, checkpoint implementation or further live run was made; earlier assistant proposals are not completed work. Baselines remain intact; no new dependencies. Input-access, retention/deletion and privacy questions remain open.

**Documentation boundary:** updated the root/code/experiment/run guides, pilot summary and this log only, using supplied verification rather than re-executing analysis or collection. Public 002/007 records are not edited here; 008/009 records are maintained separately by the main agent. Raw data, private scripts and profiles stay ignored/local-only. **Git synchronization is pending; no commit or push is claimed.** Earlier publication verification does not cover this closeout.

## 39. Comprehensive analytical pilot on Run 013 and team meeting preparation (2026-09-25)

**Context and objectives:** Kaveh requested an end-to-end analytical pass across statistical, sentiment, and aspect dimensions using the verified Run 013 dataset (`data/linkedin_genai_architecture_discourse_2026-09-20_run013.db`, 1,076 posts, SHA-256 verified `f0ea0952ed5ed806...`) ahead of an internal team meeting with Iman and Morteza. The goal was to establish Kaveh's independent academic methodology (for his MSc thesis at Arden University and the shared research paper), evaluate an Excel artifact provided by Iman (`tmp/Iman-LinkedInGenAIDiscourse-Sep25.xlsx`), and prepare accessible meeting materials.

**Evaluation of external artifact (`tmp/Iman-LinkedInGenAIDiscourse-Sep25.xlsx`):**
- Inspection revealed that the workbook contains an active dashboard and 300 coded rows (rows 2–301 populated, remaining 776 rows empty).
- The post text was rewritten/synthesized using an LLM rather than retaining raw scraped text.
- Deskilling was coded as 0% (in favor of 82.7% Cognitive Offloading), and sentiment was collapsed to 93.7% Neutral due to coarse sentence-level heuristics.
- Key strengths (ten architectural personas, dimensional frameworks like *The Crisis of Judgment*) were recognized as qualitative contributions, while preserving strict methodological separation between synthetic vignettes and empirical corpus mining.

**Independent analytical pipeline and unit testing:**
- Developed `src/analysis/kaveh_analytical_pipeline.py` implementing:
  1. Clause-Level Context-Window Aspect-Based Sentiment Analysis (ABSA) across 5 architectural dimensions.
  2. A 2D continuous Discursive Stance framework (Human Agency $\times$ Discourse Valence), resolving the dichotomy of naive categorical labeling.
  3. Multi-Signal Stakeholder Inference combining credentials (Dr., AIA, Prof.), self-identification cues, and query intent to classify 68.2% (734/1,076) of posts despite empty LinkedIn headline fields.
  4. Non-parametric hypothesis testing (H1–H4) with Sarle's Bimodality Coefficient, Mann-Whitney $U$, Kruskal-Wallis, and ANOVA.
- Created `src/analysis/tests/test_kaveh_pipeline.py` with 7 unit tests covering valence scoring, negation flipping, intensifiers, aspect isolation, 2D stance mapping, stakeholder heuristics, and bimodality calculations. All 7 tests passed.

**Key empirical findings:**
- **H1 (Bimodality):** Naive whole-post lexicons exhibit an artificial bimodal artifact ($BC = 0.586$) caused by neutral zero-inflation, whereas context-window ABSA demonstrates unimodality ($BC = 0.450 < 0.555$) centered around pragmatic caution.
- **H2 (Creativity vs. Judgment):** Strong statistical divergence ($p = 1.48 \times 10^{-7}$, Mann-Whitney $U = 42,018.0$); Creativity/Ideation polarity is significantly positive (+0.219), whereas Cognitive Judgment/Oversight is negative/critical (-0.001).
- **H3 (Stakeholder Differences):** Identified significant nuances between Academics (higher critical skepticism regarding pedagogical deskilling) and Practitioners (focus on workflow productivity and tool integration).
- **Engagement dynamics:** Critical/Resistant posts generated the highest average reactions ($\bar{x} = 68.7$), while Substitutionist ("AI will replace architects") posts generated the lowest ($\bar{x} = 34.3$).

**Deliverables produced:**
1. `docs/team-meeting-guide-2026-09-25.html` (alongside `.docx` and `.md`): Minimalist, self-contained interactive meeting guide formatted in pure monochrome with Rubik typography, discrete in-browser live text editing (`✎`), Base64-embedded figures to prevent broken links, and red accents reserved exclusively for critical warnings and findings.
2. `docs/figures_pilot_2026-09-25/`: 5 high-resolution (300 DPI) bilingual publication-ready figures (`fig1` through `fig5`), with verified robust boxplots and labels.
3. `docs/team-meeting-analysis-2026-09-25.md`, `.docx`, & `.html`: Exhaustive technical and statistical benchmark.
4. `docs/kaveh-independent-methodology.md` & `.docx`: Thesis Chapter 3 draft establishing intellectual independence, rigorous validation, and reproducibility.
5. `src/analysis/`: Independent analytical pipeline (`kaveh_analytical_pipeline.py`), component `README.md`, and unit tests (`tests/test_kaveh_pipeline.py`, 7/7 passing).
6. `docs/thesis_assets/`: Exported LaTeX tables, CSV dataset (`kaveh_enriched_corpus_run013.csv`), and summary JSON statistics.

## 40. Provider pilot: Apify small tests and Boolean-query limit (2026-10-07)

**Context:** the team's 2026-10-03 data-provider comparison ([page](../docs/data-provider-decision-2026-10-03.html)) led to a plan to try Apify, Coresignal and Bright Data at minimal cost. No purchase or ethics/ToS decision is recorded here; the page itself notes that the services' data originates from scraping that LinkedIn's terms do not permit, and that review by the responsible body is needed before purchase. Only small Apify tests were run; Coresignal and Bright Data have **not** been run (no accounts/keys yet; Bright Data's LinkedIn dataset tools are not enabled in this environment).

**Executions (Apify actor `harvestapi/linkedin-post-search`, pay-per-result about USD 0.002/post, posts only, no reactions/comments; estimated total spend about USD 0.2 including empty-query charges):**
- Run `hkWPsSHkVY67BwBcg`: `"generative AI" architecture`, 25 posts.
- Run `VCLkZi3mWsCQytHdv`: `"AI rendering" architect` and `"deskilling" architecture`, 25 posts each.
- Runs `Ib6OPXtgBOIO7Zpzl`, `yeaIsetckEJgRfLgv`, `3DReuXJBKcfANqzW4`, `ryTnLVBt9rP8LuTa6`, `3jEYCqh16gGtnXQBC`: Boolean-query tests with 1–5 posts per query.
- Raw results were inspected in the Apify datasets only; nothing was saved to the repository, and no author names were recorded here.

**Observations (not research findings):**
- Returned fields included post text, date, author headline, and likes/comments/shares. In the 75 posts of the first two runs, 25/25 and about 44/50 headlines were real job titles; about 6/50 in the second run were "N followers" instead.
- Broad terms drift away from architecture of buildings: `"generative AI" architecture` returned mostly recruiter and software-engineering posts; `"deskilling" architecture` returned mostly software/enterprise architecture and general deskilling; `"AI rendering" architect` was the most on-domain of the three.
- The agreed three-block Boolean query (10 × 5 × 13 terms, about 27 operators) returned **0 results**, as did shorter variants with 6 or more operators. Variants with 5 or fewer AND/OR operators returned results, e.g. `(architecture OR architect) AND (AI OR GenAI) AND (skills OR creativity)`. This is an empirical observation from these runs only; the exact limit is not documented by LinkedIn or the actor in anything reviewed here.
- The agreed query text as supplied also had missing spaces (`intelligenceOR`, `architectsOR`) and unquoted multi-word terms; the executed form added spaces and quotes. Original text is preserved in the meeting message and this entry.

**Open decision (not made):** how to run the agreed query on each provider (split into sub-queries of at most 5 operators, filter a broader pull afterwards, or use a provider that accepts the full Boolean string). Master-data schema, query-decomposition method, budget cap, and the ethics/ToS review remain open. No master dataset has been created.



## 41. Neon database created for master data (2026-10-07)

**Decision (Kaveh):** use Neon Postgres as the structured store for provider results; Google Sheets remains the shareable export for the team. Whether Supabase or other stores are needed was left unused.

**Actions:**
- In the new Neon project `_saintimental` (id `cool-cake-91875024`, AWS eu-central-1, Postgres 18, free plan, default branch `production`), created database `_saintiment_db` (owner `neondb_owner`). No credentials or connection strings are stored in the repository; the connection string must be provided to scripts as a local secret.
- Created an initial, provider-neutral schema (tables only, no data): `runs` (one row per provider run: source, tool, cost, input, external reference), `queries` (query set and text), `raw_items` (unmodified provider payloads as `jsonb`, unique per run and item id), `master_posts` (normalized post fields, unique per source and source post id), `post_query_hits` (which query returned which post in which run).
- Verified by listing the tables in the new database. No rows have been loaded.

**Not yet done / open:**
- The Apify dataset `XeYe0ReCWPpyZpG91` (about 1,458 items reported by run `tKJavW6tIKBOP7NlO`) has not been downloaded, deduplicated or loaded; the Apify-to-`master_posts` field mapping is not written and the schema may change when real payloads are inspected.
- Coresignal and Bright Data adapters are not written; whether Coresignal's post data is available through its API (versus monthly flat files) is unverified.
- The Google Sheets export route (Apify's Google Sheets actor versus a script-generated CSV/API upload) is not chosen.
- Handling of author-identifying columns in shared Sheets, and the ethics/ToS review noted in section 40, remain open.

## 42. Apify full run downloaded and loaded into Neon (2026-10-07)

**Question:** can the Apify results be stored cleanly in the new Neon database and exported for Google Sheets?

**Source:** Apify run `tKJavW6tIKBOP7NlO` (actor `harvestapi/linkedin-post-search`), dataset `XeYe0ReCWPpyZpG91`, created 2026-10-07 14:04 UTC. Input: the 105 sub-queries in `data/local/linkedin-boolean-2026-10-07/subqueries.json` (generated by `decompose.py` from the agreed three-block query; each sub-query has at most 5 operators). Dataset metadata reports 1,486 items.

**Execution:**
- Downloaded all 1,486 items through the Apify MCP resource API in pages of 25–50 (larger pages exceed the 256 KB inline limit) to the git-ignored `data/local/linkedin-boolean-2026-10-07/apify_raw/XeYe0ReCWPpyZpG91.jsonl` (6.6 MB). 20 overlapping items from a trial page were removed; the 1,486 count matches the dataset metadata.
- Loaded with `src/ingest/apify_to_neon.py` into `_saintiment_db` (Neon project `cool-cake-91875024`): 1 run, 105 queries, 1,486 raw items, 1,137 unique posts, 1,486 post-query hits. Counts in the database match the local file (verified by SQL). Database size about 18 MB.
- First load attempt failed on a NUL character (`\u0000`) in one payload; nothing was committed. The script now strips NUL characters before storing, so that payload differs from Apify's original in that respect only.
- Exported `master_posts_apify.csv` (1,137 rows, about 1.8 MB, git-ignored) with `src/ingest/export_master_csv.py` as the Google Sheets import candidate. It has not been uploaded anywhere.

**Observations (not research findings):**
- All 1,486 items are posts; 1,388 authors are profiles and 98 are companies. Post dates range from 2022-12-28 to 2026-10-07. Median post text length is 972 characters; 10 items have empty text.
- 93 of the 105 sub-queries returned exactly 15 posts (the maximum seen), and the other 12 returned 2–13. The cap's origin was not checked here, so the pull is likely **truncated for most sub-queries** and is not a complete census of matching posts. 218 of the 1,137 unique posts were returned by more than one sub-query (up to 15).
- Not checked: relevance of results to architecture (no coding or sampling done), representativeness, author privacy handling in shared Sheets.

**Limitations / open:**
- Run cost and start time are not stored in the `runs` table (cost expected near the pay-per-result rate of USD 0.002/post, about USD 3 for 1,486 items, but not verified from billing here).
- The Apify field mapping and `master_posts` schema were written from this one dataset; no tests exist.
- How to deliver the Sheet to the team is undecided (Apify's Google Sheets actor with Google authorization, a script upload, or manual CSV import). The ethics/ToS review from section 40 is still open.

## 43. Plan for the Coresignal and Bright Data runs (2026-10-07)

**Decision (Kaveh):** postpone Google Sheets; move on to the next two providers.

**Status:** no Coresignal or Bright Data API credentials exist in the environment, and the Bright Data tools available here are search/scrape only (no LinkedIn dataset tools). Nothing was run and no adapter was written, because the real payload shapes are unknown. Sources: PD-01 to PD-05 in `research/references.md`.

**What the vendor documentation states (unverified by testing):**
- **Coresignal:** Employee Posts API with Elasticsearch DSL search (free, returns post IDs, up to 1,000 per page) and a collect-by-ID call that deducts credits per post. Free trial: 2,000 credits for 7 days, granted once per company email domain; the exact credit cost per Employee Posts record was not found in the pages read. Posts scraped since 2025-03 (so earlier posts would be absent). Whether the ES DSL text matching can express the agreed three-block Boolean query is untested.
- **Bright Data:** the LinkedIn posts Scraper API (dataset `gd_lyy3tktm25m4avu764`) discovers posts by profile or company URL, not by keyword, and returns about 10 public posts per profile; USD 1.50 per 1,000 records. A separate Marketplace route filters a pre-collected LinkedIn Posts dataset (e.g. post text `includes`), charging per record in the filtered snapshot; its field names, coverage and per-record price were not confirmed.

**Open:** Coresignal API key (trial) and Bright Data API token as environment secrets; which Bright Data route to test; a small spend cap per provider; the ethics/ToS review from section 40.

## 44. Checkpoint: Coresignal, Bright Data and Google Sheets deferred (2026-10-07)

**Decision (Kaveh, Project chat):** defer Coresignal and Bright Data; no new collection, no API spend and no Coresignal or Bright Data calls until work resumes from this Project. Google Sheets stays postponed (section 43). This section consolidates the state so the work can be continued.

**What ran (Apify, the only provider used so far):**
- Actor `harvestapi/linkedin-post-search`, run `tKJavW6tIKBOP7NlO`, 105 sub-queries derived from the agreed three-block Boolean query (provenance in `research/keywords/linkedin-boolean-2026-10-07/`: `decompose.py`, `subqueries.json`; terms only). Run time 2026-10-07 14:04:12 to 14:11:14 UTC.
- Dataset `XeYe0ReCWPpyZpG91`: 1,486 items, 1,137 unique posts. Earlier notes in section 41 cited about 1,458 items; the dataset metadata and the downloaded file both give 1,486, which supersedes that figure.
- Verified run cost: USD 2.97205. Apify monthly usage at that point: 3.19 of the 5 USD free allowance (billing cycle ends 2026-10-10). Remaining allowance is therefore small; a second full run is not covered by it.
- Apify dataset retention is 7 days on this plan, so the dataset is expected to expire around 2026-10-14 (date computed from the retention figure, not confirmed in the console). The Neon copy is the durable record.

**Where the data lives:**
- Neon project `cool-cake-91875024`, database `_saintiment_db`: 1 run, 105 queries, 1,486 raw items, 1,137 master posts, 1,486 post-query hits (about 18 MB; free plan limit 1 GB per branch). Counts were checked by SQL against the local file.
- VM-only, git-ignored files under `data/local/linkedin-boolean-2026-10-07/`: raw JSONL and `master_posts_apify.csv`. These do not persist beyond the cloud VM; they can be regenerated from the Apify dataset (until about 2026-10-14) or exported again from Neon with `src/ingest/export_master_csv.py`.
- Nothing containing post text or author names is committed to git.

**How to continue:**
- Reload or export: `src/ingest/apify_to_neon.py` and `src/ingest/export_master_csv.py` (see `src/README.md`); provenance entry in `data/README.md`.
- Coresignal and Bright Data plan and open questions: section 43. Both need credentials added as Cursor Cloud Agent secrets (Runtime Secret type) before a new VM starts. No adapter exists and payload shapes are untested.

**Open decisions and issues:**
- Why 93 of 105 sub-queries stopped at 15 posts is unknown (possibly an actor input or default limit); results are likely truncated and not a census.
- Google Sheets delivery route, author-identifying columns in shared files, and the ethics/ToS review (section 40).
- Which providers to use after the Apify allowance, and spend caps per provider.
- Security: the Neon role password appeared in tool output during the session (not committed to git). Rotating it in the Neon console is recommended; this has not been done.
- Process: a local-only commit adding a Coresignal MCP configuration to `.cursor/mcp.json` was reverted and never pushed, because the MCP is configured in Kaveh's local Cursor and not available in the cloud agent. Pushes failed with GitHub HTTP 500 for a period during this session; see the PR for the final push status.

## 45. Coresignal Employee Posts: 200 collect (2026-10-08)

**Context:** after the 7 October deferral ([section 44](#44-checkpoint-coresignal-bright-data-and-google-sheets-deferred-2026-10-07)), Coresignal was run locally. Local working notes: `_local/work/2026-10-08-coresignal-posts/README.md` (git-ignored).

**Execution:**
- Free ES DSL search on `article_body` requiring all three blocks (narrower than the 105 Apify sub-queries; no bare `AI` or bare `architecture`): 9,550 unique post IDs across 10 pages. Search did not reduce credits (1,960 remaining after search).
- Collected the first 200 IDs (newest page order), 1 credit each; credits 1,960 → 1,760.
- Loaded into Neon `_saintiment_db` as run `coresignal-employee-posts-2026-10-08-200` (source `coresignal`): 200 `master_posts`, 200 `raw_items`, plus matching `queries` / `post_query_hits`. Apify rows left in place.

**Observations (not research findings):**
- `date_published` range on the 200: 2026-09-11 to 2026-10-04. All bodies nonempty (median about 1,979 characters). 174 distinct profile URLs. `author_headline` empty on all 200.

**Not done:** full collect of 9,550 IDs; relevance coding; shared Sheets export; ethics/ToS review.

## 46. Bright Data Marketplace filter: 200 posts (2026-10-08)

**Context:** Bright Data was tested for a retrieval path comparable to keyword post search. Local notes: `_local/work/2026-10-08-brightdata/README.md` (git-ignored).

**Failed or non-comparable paths (recorded, not used as the comparison sample):**
- Posts Scraper API with API token: HTTP 401 (`API_TOKEN is not a valid token`); no charge recorded.
- Browser zone on 20 profile activity pages: 0 post bodies (sign-up walls).
- Browser re-open of 200 Coresignal permalinks: 198 texts loaded briefly as run `brightdata-browser-posts-2026-10-08`, then **deleted** from Neon because re-fetching known URLs is not a keyword search.
- Profile discovery and LinkedIn content-search URL discovery: not usable keyword search (cancelled or empty/proxy error).

**Kept path:** Marketplace `POST /datasets/filter` on dataset `gd_lyy3tktm25m4avu764`, field `post_text`, tighter three-block `includes` (snapshot `snap_mv00q3kw1p5pkzceb2`, `records_limit` 200). Snapshot status reported cost 0; list price noted as USD 2.50 per 1,000 returned records. Dates in the 200: 2017-08-30 to 2026-09-22.

**Neon:** run `brightdata-marketplace-posts-2026-10-08-200` (source `brightdata`): 200 `master_posts`, 200 `raw_items`, matching hits. No post text committed to git.

## 47. Three-source review pack of 200 posts each (2026-10-09)

**Purpose:** local comparison sheets for the team, not a frozen analysis sample and not an approved corpus.

**Selection (from `_local/work/2026-10-09-review-sheets/notes.csv`):**
- Apify: 200 of 1,130 nonempty posts that passed building-architecture + technology cue + labor/competency filters and software-architecture exclusions; 250 passed, top 200 by fit score kept.
- Coresignal: all 200 collected posts; no further quality cut.
- Bright Data: all 200 marketplace-filter posts; no further quality cut. 26 posts longer than 49,000 characters truncated for Sheet cell limits (original length retained in `text_chars`).

**Artifacts (git-ignored, personal data):** `_local/work/2026-10-09-review-sheets/` and `_local/work/2026-10-09-review-complete/saintiment-review-200.*`. Nothing from these packs is in the public repository.

## 48. Complete three-provider set synced (2026-10-16)

**Decision (Kaveh):** treat the Apify + Coresignal + Bright Data Neon loads and the 200-per-source review packs as the complete provider pilot set, and sync documentation and publishable deliverables to GitHub and the Project store.

**Verified 2026-10-16 (SQL on Neon `_saintiment_db`):**

| Source | `master_posts` | `raw_items` | Run id |
| --- | ---: | ---: | --- |
| apify | 1,137 | 1,486 | `tKJavW6tIKBOP7NlO` |
| coresignal | 200 | 200 | `coresignal-employee-posts-2026-10-08-200` |
| brightdata | 200 | 200 | `brightdata-marketplace-posts-2026-10-08-200` |
| **Total** | **1,537** | **1,886** | three runs |

**Published in this sync (no post text / author names):** `docs/figures_pilot_2026-09-25/` (5 PNGs), `docs/kaveh-independent-methodology.md` (+ `.docx`), meeting guide/analysis `.docx` companions, and `docs/thesis_assets/` figures, LaTeX table, and inferential JSON. The enriched Run 013 CSV (`kaveh_enriched_corpus_run013.csv`) stays local-only because it contains author-identifying fields and post text.

**Still open:** ethics/ToS review before sharing personal data beyond Neon/local packs; formal `experiments/` provenance records; query version 1 freeze; Google Sheets delivery route; Apify 15-post sub-query cap; Neon password rotation (recommended since 7 October); LinkedIn DSA case still open on last evidence.

## 49. Apify query list for the next round (2026-10-17)

**Request:** prepare the keyword list and search queries for a new Apify pass, using the 17 October group note and Iman’s uploaded keyword JSON.

**Decision:** write a working list of 55 executable queries. Do not start the actor. Do not freeze query version 1.

**Why these strings:** the group wants the skill layer inside the query (reproducibility) and a second, two-layer tool-and-AI set (posts that name software instead of “skill”). The 7 October tests returned no posts at six or more `AND`/`OR` operators. Iman’s parent strings have 7 to 11 operators, so they are archived as the received sketch and split into pairs. A file referred to as the 19 option-A queries was not in the repository or found in Drive; tier 2 is the reconstructed 19-query grid, with `(architect OR architectural) AND Copilot` omitted because of the GitHub Copilot collision.

**Record:** [round note](keywords/linkedin-apify-2026-10-17/README.md), [clean three-layer list](keywords/linkedin-apify-2026-10-17/keywords-and-queries.md), [`queries.json`](keywords/linkedin-apify-2026-10-17/queries.json), [`build_queries.py`](keywords/linkedin-apify-2026-10-17/build_queries.py). Every agreed term appears in at least one query. Maximum operator count is 5. Comments stay out of the recommended input, matching the 16 October note. `maxPosts` 50, `postedLimitDate` 2022-11-30, and `sortBy` date are recommendations, not a run.

**Not done:** Apify execution, deduplication, post-filtering of software-architecture noise, and any change to the October Neon corpus.

## 50. Cross-repository keyword audit and Apify query optimization (2026-10-18)

**Request:** review all project documents, repositories, and archives from a fresh perspective; extract missing high-signal keywords needed for the three-layer structure (`Domain/Tools ∧ AI ∧ Skill/Cognition/Process`); and regenerate the keyword list and Apify queries in [`research/keywords/linkedin-apify-2026-10-17/`](keywords/linkedin-apify-2026-10-17/README.md) without altering the core team consensus structure.

**Sources audited:** [`keyword-lexicon.md`](keywords/keyword-lexicon.md), [`keyword-discourse-catalog.md`](keywords/keyword-discourse-catalog.md), [`keyword-systems.md`](keywords/keyword-systems.md), [`team-feedback-to-team-2026-09-15-FA.md`](team/team-feedback-to-team-2026-09-15-FA.md), `_local/archive/2026-09-08-telegram-team-update/saintiment-update-Sep8.md`, `_local/submissions/2026-09-06-iman-protocol-drafts/working-copies/02_SEARCH_QUERY_MATRIX_AND_TAXONOMY.txt`, [`docs/team-meeting-guide-2026-09-25.md`](../docs/team-meeting-guide-2026-09-25.md), [`src/analysis/kaveh_analytical_pipeline.py`](../src/analysis/kaveh_analytical_pipeline.py), and [`linkedin-boolean-2026-10-07/decompose.py`](keywords/linkedin-boolean-2026-10-07/decompose.py).

**Changes and rationale:**
1. **In-place deduplication of the original 36 three-layer queries (0 extra queries):** replaced repeated third-leg terms `(deskilling OR reskilling)` → `(deskilling OR "skill loss")`, `(creativity OR judgment)` → `(creativity OR "design thinking")` (keeping `judgment` in `(authorship OR judgment)`), and `(replace OR automation)` → `(replace OR augmentation)` (keeping `automation` in `(workflow OR automation)` and balancing Substitution vs. Augmentation within the same query per the 15 September methodological critique).
2. **Noise reduction in Layer 1:** replaced bare `architecture` in the creativity queries (Q15–Q16) with self-anchored `archviz` (`(Rendering OR archviz)`), while retaining `(Rendering OR architecture)` in Q39–Q40 so the `architecture` lemma stays covered; added plural `architects` (`(architect OR architects)`) to avoid singular `"software architect"` collisions.
3. **Targeted consensus additions (+12 three-layer queries):** added `downskilling` (8 September team consensus), `"cognitive offloading"` and `overreliance` (25 September Run 013 & Iman 300-post coding convergence), `"Stable Diffusion"`, `DALL-E`, and `"AI rendering"` (Layer 2 visual GenAI anchors), `"human-in-the-loop"` and `"role of the architect"` (adaptation/agency), plus 2 queries for RQ3a (`"technical skills"`, `"environmental design"`, `"building performance"`, `"energy modeling"`) and 2 neutral queries for RQ4 (`"architectural education"`, `"architecture students"` paired with `curriculum`, `learning`, `skills`, `"critical thinking"`). Kept strictly to the three-layer structure (48 queries total; two-layer queries omitted).

**Decision (Kaveh, 2026-10-18):** confirmed this 55-keyword, 48-query three-layer package as the final list for the Apify round and requested synchronization across local and GitHub repositories.

**Verification:** [`build_queries.py`](keywords/linkedin-apify-2026-10-17/build_queries.py) executed and exited 0: 48 three-layer queries, 55 agreed keywords with 100% coverage, maximum 5 Boolean operators per query, maximum length 117 characters, 0 duplicate queries.

## 51. Apify 48-query three-layer run executed and loaded into Neon (2026-10-18)

**Request (Kaveh):** execute the finalized 48 three-layer queries on Apify (`harvestapi/linkedin-post-search`) and load the extracted posts into local storage and Neon Postgres.

**Execution:**
- Ran actor `harvestapi/linkedin-post-search` (actor ID `buIWk2uOUzTmcLsuB`, build `9BWuRUTT3NouYMxcU`), run ID **`X2gdX05u8rP41b4rG`**, dataset ID **`WUsK3RRYo7nKEOUbA`**, started `2026-10-18T17:49:12.622Z`, finished `2026-10-18T17:53:47.096Z` (`SUCCEEDED`, ~274.5 s).
- Input parameters: 48 finalized three-layer queries from [`queries.json`](keywords/linkedin-apify-2026-10-17/queries.json) (SHA-256 `01eeb4346725f17e...`), `maxPosts: 50`, `postedLimitDate: "2022-11-30"`, `sortBy: "date"`, `scrapeComments: false`, `scrapeReactions: false`, `profileScraperMode: "short"`, `contentType: "all"`.
- Cost: **USD 4.31605** (2,158 post events at USD 0.002 + start event USD 0.00005), covered by the FREE plan monthly allowance.
- Downloaded all **2,158 raw items** to git-ignored `data/local/linkedin-apify-2026-10-17/apify_raw/WUsK3RRYo7nKEOUbA.jsonl` (9,778,702 bytes, SHA-256 `e68471e3d0b4a7031221dfd2d666f67a37862d575d190d4a184df8daa4d5c47c`).
- Updated [`src/ingest/apify_to_neon.py`](../src/ingest/apify_to_neon.py) to use 250-item batched `cur.executemany(..., returning=True)` commits after an initial single-transaction load hit a Neon connection-pooler SSL timeout.
- **Dedicated standalone databases (per Kaveh's request to keep this extraction separate with full metadata):**
  1. **Neon Postgres database `_saintiment_apify_three_layer_db`:** created on Neon project `cool-cake-91875024` containing ONLY run `X2gdX05u8rP41b4rG` (`runs`: 1, `queries`: 48 with `query_code` `Q01`–`Q48` and `query_family`, `raw_items`: 2,158, `master_posts`: 1,858 with 34 enriched columns including `entity_id`, `share_urn`, `post_type`, `author_type`, `author_public_id`, `reactions_breakdown`, `content_attributes`, `matched_query_count`, `matched_query_codes`, `matched_families`, and `post_query_hits`: 2,158).
  2. **Local SQLite database:** `data/local/linkedin-apify-2026-10-17/apify_three_layer_2026-10-18.db` (19,521,536 bytes, SHA-256 `b1029855ed5269cff30906f5af69304ad56bcf1b82b3a3110d5e3b9df9c5dc0e`) with the identical 5-table enriched schema.
  3. **Standalone CSV (this run only):** `data/local/linkedin-apify-2026-10-17/apify_three_layer_2026-10-18.csv` (1,858 unique posts, 5,085,021 bytes, SHA-256 `c7a7d05a66e139eb3f0db4a374dc88114c22dd2dcc1bdd65379d3063fd59b13f`).
- Also loaded into the combined multi-provider Neon database `_saintiment_db` and exported `data/local/linkedin-apify-2026-10-17/master_posts_apify_2026-10-18.csv` (3,354 rows, SHA-256 `56dbfa361a661c89a0afc699c01b493ef4fc98f6e56bc1ab88fc4d2bb89844e3`).

**Observations & verified Neon counts (2026-10-18):**
- **Query hit rate:** **48 out of 48 queries (100%)** returned posts (min 10, median 50, max 50; 37 of 48 queries reached the `maxPosts = 50` cap, and 11 queries returned between 10 and 47 posts). Post dates span `2023-01-10` to `2026-10-18`.
- **Unique posts in run `X2gdX05u8rP41b4rG`:** **1,858** unique post IDs from **2,158** raw items (**1,817 net-new unique Apify posts** added to the 1,137 from the 7 October run).

| Database | Source | `master_posts` | `raw_items` | Runs |
| --- | --- | ---: | ---: | --- |
| **`_saintiment_apify_three_layer_db` (Dedicated)** | apify | **1,858** | **2,158** | `X2gdX05u8rP41b4rG` only (48 three-layer queries) |
| `_saintiment_db` (Combined) | apify | 2,954 | 3,644 | `tKJavW6tIKBOP7NlO` (1,486 raw) + `X2gdX05u8rP41b4rG` (2,158 raw) |
| `_saintiment_db` (Combined) | coresignal | 200 | 200 | `coresignal-employee-posts-2026-10-08-200` |
| `_saintiment_db` (Combined) | brightdata | 200 | 200 | `brightdata-marketplace-posts-2026-10-08-200` |
| **`_saintiment_db` Total** | all three | **3,354** | **4,044** | four runs |

## 52. Interactive post swipe-review interface and curated database builder (2026-10-19)

**Request (Kaveh):** add a callout and button at the bottom of the main extraction report page ([`docs/index.html`](../docs/index.html)) that opens a dedicated interactive page where extracted posts can be reviewed one by one with full details and filtered via left/right swipe (keep vs. reject) to remove off-topic items and export the relevant posts into a new curated database.

**Changes implemented:**
1. **Main report entry point ([`docs/index.html`](../docs/index.html)):** added Section 6 at the bottom of the report (plus a shortcut link in the top navigation bar) opening [`docs/swipe-review.html`](../docs/swipe-review.html) in a new tab.
2. **Interactive Swipe Review & Curation page ([`docs/swipe-review.html`](../docs/swipe-review.html)):**
   - Automatically loads the 1,858 unique three-layer posts from the local JSON (`data/local/linkedin-apify-2026-10-17/apify_three_layer_2026-10-18.json`) when opened locally, or directly from the live Apify dataset API (`WUsK3RRYo7nKEOUbA`) when opened on GitHub Pages, with manual JSON upload fallback. No personal post records are committed to git.
   - Displays full post details on a clean card: author name, profile/company badge, full headline, post date, direct LinkedIn URL, matched query codes (`Q01`–`Q48`), analytical family tags, exact three-layer Boolean formulas, color-coded in-text highlighting of all 55 three-layer keywords (Layer 1 Domain/Tools, Layer 2 AI, Layer 3 Skill/Cognition/Process/Pedagogy), attached images/articles, and engagement counts.
   - Supports touch/mouse drag swipe (Swipe Right / `→` = Keep ✅, Swipe Left / `←` = Reject ❌), skip (`↓` / `Space`), undo (`Z` / `Backspace`), queue filtering by review status, analytical family, query code, or search term, and automatic persistence in browser `localStorage`.
   - Provides one-click in-browser export of a standalone SQLite database file (`.db` via `sql.js`), curated CSV, curated JSON, and a reproducible decisions manifest (`saintiment_swipe_decisions.json`).
3. **Curated database builder ([`src/ingest/build_curated_db.py`](../src/ingest/build_curated_db.py)):**
   - Takes `saintiment_swipe_decisions.json` (or curated JSON) and builds a new 6-table local SQLite database (`data/local/linkedin-apify-2026-10-17/apify_curated_2026-10-19.db` containing `runs`, `queries`, `raw_items`, `master_posts`, `post_query_hits` filtered to kept posts, plus `curation_decisions`), alongside CSV/JSON exports, and supports `--push-neon` to populate a dedicated Neon Postgres database (`_saintiment_apify_curated_db`).

**Verification:** tested `build_local_curated_sqlite` against `apify_three_layer_2026-10-18.db` in a temporary directory with sample `keep`/`reject` decisions; verified exact row filtering across `master_posts`, `raw_items`, `post_query_hits`, and `curation_decisions`.

## 53. Shared swipe marks and one-post review screen (2026-11-05)

**Request (Kaveh):** start the one-by-one swipe review, make sure each decision is stored and marked in the database, and keep that record shareable and downloadable for the rest of the team. The review screen should show one post at a time on a desktop page and on a phone, with a clear keep-or-drop choice.

**Observation:** the 2026-10-19 page stored decisions only in the reviewer's browser. Neon had no `curation_decisions` rows, and `_saintiment_apify_curated_db` did not exist. The durable corpus is still `_saintiment_apify_three_layer_db` (1,858 `master_posts`, 2,158 `raw_items`). No relevance judgments were made by this change.

**Changes:**
1. On the three-layer Neon database: `curation_decisions` (current keep/reject mark, reviewer, note, time), `curation_decision_events` (append-only history), and view `master_posts_marked` (every post left-joined to its mark). The corpus tables are not rewritten.
2. [`src/ingest/swipe_store.py`](../src/ingest/swipe_store.py) upserts a mark only when the incoming time is at least as new as the stored one, and can export a decisions manifest plus a SQLite/CSV copy with the mark on every post.
3. [`src/ingest/swipe_review_server.py`](../src/ingest/swipe_review_server.py) serves the review page and writes each swipe to Neon. Downloads: decisions JSON/CSV and the marked SQLite/CSV.
4. [`docs/swipe-review.html`](../docs/swipe-review.html) shows one post, with باشد / نباشد, and sends that choice to the server when the page is opened from the review server. Filters and export stay behind closed disclosures. The layout uses a fixed choice bar and a 680px layout for a phone. A reviewer name is required so the mark is attributable. Browser storage remains a fallback when the server is not running.

**How the team continues:** from the repository root, with `DATABASE_URL` in the environment or `.env` (never committed):

```text
python src/ingest/swipe_review_server.py
```

Then open `http://127.0.0.1:8765/`. Another person running the same command against the same Neon database sees the same marks. `python src/ingest/swipe_store.py status` prints the counts. Exported files that contain post text stay under `data/local/` and out of git.

**Verification:** `src/ingest/tests/test_swipe_store.py` passed. Against the live corpus, one existing post was marked `reject` through the phone layout (`rejected` 1, `events` 1, next post shown alone) and that probe mark and its history were then deleted, leaving 1,858 unreviewed. Desktop 1280×800 and phone 390×844 both showed one post body, no horizontal overflow, and both choice buttons. No scientific relevance coding is claimed.

**Decision (Kaveh, 2026-11-05):** keep the review screen as the HTML file in this repository (`docs/swipe-review.html`). Do not publish it as a separate hosted app. The public HTML does not link to the Apify dataset, does not embed scraped posts, and does not load sql.js from a third-party CDN. Author, post, article, and image links accept only `http` and `https`.

**Unresolved:** the team has not started the relevance judgments. Shared marks exist only through `swipe_review_server.py` and `DATABASE_URL`. Downloaded post files must not be committed.

## 54. Kept-posts viewer on the team swipe app (2026-11-12)

**Request (Kaveh, 2026-11-12, Europe/Berlin):** on the same hosted team swipe page, add a link to a page that shows **kept** posts with full details, one-by-one paging, a filter for who selected/kept the post (Morteza, Iman, Kaveh), and a download of the selected (kept) posts database that does **not** include who selected the post. Keep the current login/session, Persian RTL, and existing swipe review.

**Surface:** the Vercel team app in [`web/swipe/`](../web/swipe/) (`https://saintiment.vercel.app/`), Neon `_saintiment_swipe_team_db` (`posts`, `decisions`, `reviewers`). This is distinct from the local `docs/swipe-review.html` + `swipe_review_server.py` corpus marks in §53.

**Changes:**
1. Sets header and review header link to `/kept`. That path still serves the same `public/index.html` shell and the same session cookie.
2. `GET /api/kept` returns kept posts plus reviewer names for the filter. Who kept a post is `COALESCE(decisions.decided_by, decisions.reviewer_id)`.
3. `GET /api/kept/export?by=1|2|3` (or all) downloads `saintiment_kept_posts.json` in the same JSON style as the existing decisions export. Post fields only; keeper/set/reviewer columns are stripped.
4. The kept screen reuses the existing full-detail card (text, media, queries, highlight/copy/font). Paging is previous/next; keep/reject swipe on the review screen is unchanged.

**Alternatives not taken:** a separate `kept.html` would duplicate CSS/JS; SQLite download would need a new runtime dependency on Vercel. JSON is the format `/api/export` already uses.

**Verification:** `cd web/swipe && npm test` (8/8: export-strip unit tests, session required on kept routes, `/kept` serves the app shell, UI still contains review keep/reject). Chrome (1280×800 and 390×844) logged in with a throwaway password, opened `/kept` from the sets link, saw the who-kept filter, download control, and prev/next pager, then returned to sets; keep/reject markup stayed in the DOM. Live Neon paging of real kept posts was not run here (`DATABASE_URL` is not present). Downloaded files that contain post text must not be committed.

**Unresolved:** the export is JSON, not CSV/SQLite. No claim that the keep/reject marks are completed relevance coding.

## 55. Kept-posts link moved to the bottom of the sets screen (2026-11-12)

**Request (Kaveh):** the `/kept` link on the team swipe app was easy to miss in the header. Move it to the **bottom** of the swipe (sets) page and make it more visible. Then click through production/preview: open `/kept`, filter, paging, anonymized JSON download.

**Change:** removed the small header text links (sets header and review header). The sets screen now has a full-width green **پست‌های نگه داشته‌شده** card under the reviewer sets and above the existing decisions-export / logout row. Review keep/reject UI is otherwise unchanged.

**Verification:** `cd web/swipe && npm test` (8/8). Chrome: production login at https://saintiment.vercel.app/ loads; `/kept` stays behind the team password (`/api/kept` 401 without session). Local dummy-password login showed the new green card **below** the sets list; clicking it opened `/kept` with the who-kept filter, JSON download, and prev/next. Vercel MCP does not decrypt `TEAM_PASSWORD` (sensitive, empty value), so authenticated production filter/paging/download was not completed here. Neon `_saintiment_swipe_team_db` currently has 471 keep / 1,387 reject of 1,858 posts (counts only; no post text pulled). Downloaded files with post text must not be committed.

## 56. Quiet kept-posts link that navigates in every browser (2026-11-12)

**Request (Kaveh):** the team swipe app must open completely on any desktop or phone browser. The large green **پست‌های نگه داشته‌شده** card is too conspicuous; make that control smaller. The copy that matters is the Vercel production site (`https://saintiment.vercel.app/`), not a Cursor or Grok host.

**Change:** the sets screen uses a small text link, `href="/kept"`, in the same row as export and logout. The page no longer cancels that click in JavaScript, so the browser follows the address itself. Inactive screens no longer leave a fixed button bar that can cover taps. The undo list is no longer named `history`, which had shadowed the browser history object. The Persian font stylesheet no longer blocks the first paint.

**Verification:** `cd web/swipe && npm test` (8/8). Chrome 1280×800 and 390×844: after a local dummy-password login the control is a 13px text link, about 34×145px, with no green fill and no horizontal overflow. Activating it loads `/kept`. Production deployment is checked in the same change on https://saintiment.vercel.app/. Downloaded files with post text must not be committed.

## 57. Team homepage and query downloads (2026-11-12)

**Request (Kaveh, 2026-11-12):** update the GitHub front page for the project team with the latest statistics, developments, and the Vercel links, and give the queries a complete place, including a precise reading of the files and their stats. Also make the query lists downloadable as JSON, Markdown, and YAML, and as Word if that did not need a new toolchain.

**Change:**
1. Rewrote [README.md](../README.md) as the team entry point: what Saintiment is, [https://saintiment.vercel.app/](https://saintiment.vercel.app/) and [/kept](https://saintiment.vercel.app/kept), the screening counts, and links to the query files. September pilot figures stay in the meeting documents rather than being copied again.
2. Added [research/keywords/README.md](keywords/README.md) as the query index: how to read each field, the prose-number to Q-ID distinction, download links, and per-query hit counts.
3. Generated Markdown, YAML, and Word from the two JSON files already in the repository. No query string was added.
   - Q01–Q48: existing [queries.json](keywords/linkedin-apify-2026-10-17/queries.json); new [queries.md](keywords/linkedin-apify-2026-10-17/queries.md), [queries.yaml](keywords/linkedin-apify-2026-10-17/queries.yaml), [queries.docx](keywords/linkedin-apify-2026-10-17/queries.docx). The family-grouped [keywords-and-queries.md](keywords/linkedin-apify-2026-10-17/keywords-and-queries.md) was already present and was not rewritten. Its numbers 1–48 are not Q IDs (prose 13 is Q33; Q13 is prose 17).
   - 105 sub-queries: existing [subqueries.json](keywords/linkedin-boolean-2026-10-07/subqueries.json); new [subqueries.md](keywords/linkedin-boolean-2026-10-07/subqueries.md), [subqueries.yaml](keywords/linkedin-boolean-2026-10-07/subqueries.yaml), [subqueries.docx](keywords/linkedin-boolean-2026-10-07/subqueries.docx).
4. Word files were written as Office Open XML with Python's `zipfile` module. No document package was added. A local YAML parser, not a project dependency, loaded each YAML file back to the source JSON.

**Not created:** Version A (19) and Version B (85). There is no JSON for either list. Section 49 already records that the 19 option-A file was absent. No log entry names an 85-query list. `docs/layer2-query-decision-2026-10-16.html` is linked from `docs/index.html` and is not in the repository.

**Verification (Neon project `cool-cake-91875024`, 12 November 2026, counts only):**
- `_saintiment_swipe_team_db`: 1,858 posts, 1,858 decisions, 471 keep, 1,387 reject, 0 unmarked. By assigned reviewer, who also made the decision: Morteza 620 / 130 keep / 490 reject; Iman 619 / 167 / 452; Kaveh 619 / 174 / 445. Latest `decided_at` 2026-11-12 16:48 UTC.
- `_saintiment_apify_three_layer_db`: 1,858 `master_posts`, 2,158 `raw_items`, 48 `queries`, `SUM(raw_hits_count)` 2,158, 0 `curation_decisions`. Family raw hits: direct 602, cognition 756, process 600, technical_and_pedagogy 200. Distinct posts by family: 544, 681, 538, 190. These distinct-post cells match `docs/index.html`; that page's family raw-hit cells (686, 732, 540, 200) do not match `SUM(raw_hits_count)`. 1,618 posts matched one query code and 240 matched more than one. Thirty-seven queries are at the cap of 50.
- `_saintiment_db`: 3,354 `master_posts` (Apify 2,954, Coresignal 200, Bright Data 200) and 4,044 `raw_items`.

**Unresolved:** Version A, Version B, the missing 16 October HTML note, what the 471 kept posts are for, query version 1, ethics and terms of use, and the article and thesis. The screening marks are not a relevance codebook.

## 58. Keyword-list downloads and pull-request review (2026-11-12)

**Request (Kaveh, 2026-11-12):** give the other list-like working copies the same JSON, Markdown, YAML, and Word downloads as the query lists, linked from the README section each list belongs to, and review open and closed pull requests. Do not invent strings. Do not treat a reconstruction as the missing 16 October file.

**Change:** [export_working_lists.py](keywords/export_working_lists.py) reads existing sources and writes the downloads with the standard library (Word is a `.docx` zip). No package was added. No term or query string was added.

| List | Source already in the repository | Downloads |
| --- | --- | --- |
| 55 executed keywords and 12 post-filters | `queries.json` | `linkedin-apify-2026-10-17/keywords.json`, `.md`, `.yaml`, `.docx` |
| 7 October term blocks (10, 5, and 13) | `decompose.py` | `linkedin-boolean-2026-10-07/term-blocks.json`, `.md`, `.yaml`, `.docx` |
| Literature paste strings and the tables in that file | `keyword-literature-strings.md` | `literature-strings.json`, `.md`, `.yaml`, `.docx` |
| Discourse tables, bullets, and the Layer B comma line | `keyword-discourse-catalog.md` | `discourse-terms.json`, `.md`, `.yaml`, `.docx` |
| Lexicon term tables, middle-dot lists, and the Counts table as written | `keyword-lexicon.md` | `lexicon.json`, `.md`, `.yaml`, `.docx` |
| Seven legacy scraper phrases | `src/linkedin-scraper/keywords.txt` | `keywords.json`, `.md`, `.yaml`, `.docx` beside that file |

YAML for each new file loads back to the same JSON object. The Q01–Q48 and 105-subquery downloads from section 57 were left in place. The annotation codebook remains local-only and was not exported. Keyword-systems, search-storage, and source-identification notes were not turned into a second list.

**Not created:** `subqueries_version_a.json`, `subqueries_version_b.json`, and `docs/layer2-query-decision-2026-10-16.html`. A search of branches and git objects still does not find those paths. Commit `4d14c48` is not on `main`. It is on `origin/cursor/apify-query-round-c795` (tip `ce2e6f0`), which still has `tier2_two_layer`. That branch's README says the 19 option-A strings are a reconstruction because the original 16 October file was missing. Q37–Q55 there are that reconstruction. They were not copied onto `main` and were not relabeled as the missing file.

**Pull requests:** #2–#5, #7, #8, #10, #11, #13–#15, #17, and #18 are merged. #1, #6, and #12 were already closed without merge (#6’s comment says it was superseded by #7; #12’s comment says it was replaced by the branch that became #13). #1 has no comment; its PDF never landed, and this change does not add one.

#9 and #16 were still open. Closing them from this session failed: GitHub returned 403 for issue comments, so no close comment could be posted. They were left open. The reasons, for someone who can close them:

- **#16.** Superseded by merged #17. Main already has the small `href="/kept"` link, `undoStack`, `window.history.pushState`, and `inert` on inactive screens. #16 still proposes the earlier green button and does not merge cleanly. Close as a duplicate of #17. Do not copy the green button back.
- **#9.** Abandoned draft. The executed 48 three-layer queries are already on `main`. This branch (`cursor/apify-query-round-c795`, tip `ce2e6f0`, including commit `4d14c48`) still has `tier2_two_layer`. Its README calls the 19 option-A strings a reconstruction. Close it without copying Q37–Q55 onto `main`, and without calling that reconstruction the missing 16 October file.

**Unresolved:** the original Version A and Version B files, the 16 October HTML note, query version 1, what the 471 kept posts are for, ethics and terms of use, and the article and thesis.

## 59. Pull request #16 merged with main without restoring the green button (2026-11-12)

**Request (Kaveh):** resolve merge conflicts on [#16](https://github.com/kvmmn/sentiment-analysis-ai/pull/16) against current `main`. Do not silently pick one side when intents conflict.

**Conflict of intent:** #16 still proposed a full-width green **پست‌های نگه داشته‌شده** `<button>` plus a document click handler that `preventDefault()`s `/kept`. Merged [#17](https://github.com/kvmmn/sentiment-analysis-ai/pull/17) (project-log §56) already replaced that card with a small native `href="/kept"` text link and told later work not to copy the green button back.

**Kept from `main` / #17:** the small `kept-link`, no JS click interceptor, `undoStack`, `inert` on inactive screens, and the font stylesheet that does not block first paint.

**Kept from #16 only where it does not fight #17:** `goKept` still falls back to `location.assign('/kept')` if `pushState` throws. The green button, its CSS, and the click interceptor were not restored.

**Verification:** `cd web/swipe && npm test`. This pull request was not merged. No force push. TEAM_PASSWORD was not printed.

## 60. Coding Studio: fixes to adding, editing and deleting codes (2026-11-25)

**Request (Kaveh):** the coding (کدگذاری) part of the Vercel app is buggy and should be easier to use; fix adding, removing and editing codes following UI/UX best practice. An earlier pass on the swipe screen was not what was meant and is not part of this change.

**Bugs fixed in `web/coding/public/index.html`:**
- Selecting a phrase that appears twice in a paragraph saved the first copy's position, so the highlight landed on the wrong words. Offsets now come from the actual selection, ignoring the code-label tags drawn inside the text.
- Pressing Enter twice (or ✓ then Enter) saved the same highlight twice. Saving is now guarded and the inline box is disabled while it saves.
- Every failed save (network, 500, expired session) failed silently, and colour, theme and "coded" changes stayed on screen as if saved. Failures now show a red message and those optimistic changes are rolled back.
- Renaming a code to another code's name created two codes with the same label. It now offers to merge them.
- Merging two codes happened with no confirmation, although it cannot be undone. It now asks first, with the number of segments that move.
- The bottom bar was not full width (`inset-x` is not valid CSS) and `flex-none` was invalid.
- Any login error, including a network failure, said "wrong password". Errors are now told apart, and a load failure after login no longer drops the user back to the login screen.
- Coder names were injected into an inline `onclick` string.

**Usability and accessibility:** while typing a code the tray says whether Enter will reuse an existing code or create a new one; toast after a code is applied or created; Esc closes the inline box, editor or confirm strip; ←/→ move between posts; the phone back button returns to the coder list (`#coder-N`); post position and coded count in the footer; selection works on phones (long-press); a hint on how to code; deleting a theme that still has codes asks first; Enter submits the theme and link-code fields; autocomplete for the link-code field; larger colour swatches; loading skeletons and retry buttons; visible save status text; focus outlines, ARIA labels and states; `prefers-reduced-motion`.

**Verification:** headless Chromium against a mocked in-memory API at desktop and phone sizes: second-occurrence selection saved at offset 39 (the original saved 0), double Enter created one highlight (the original created two), rename-to-duplicate showed the merge prompt, a failed colour change rolled back with an error message, the footer spans the full width, ←/→ and back navigation worked, no page errors. The live deployment sits behind the team password and was not used.

## 61. Coding Studio v2: React rebuild with multi-code passages (2026-11-26)

**Request (Kaveh, 2026-11-25/26):** build a new version of the coding screen as an artifact with the web-artifacts-builder skill, focused on the main functions; then let one passage carry several codes, open in light mode by default, refine the colour palette for elegance and legibility, and deploy it on the Vercel app.

**Change:** `web/coding/public/index.html` is now a single self-contained page built from `web/coding-studio-src/` (React + TypeScript + Tailwind, bundled with Parcel and inlined; `npm run build` there writes the page). The Express API in `web/coding/server.js` and the database are unchanged. Ids from Neon are normalised with `Number()` in one place (`src/lib/backend.ts`).

**What v2 adds over v1:** posts, reading pane and codebook side by side (drawers on phones); a searchable code picker with 1–9 shortcuts; several codes on one passage (one highlight row per code with the same range, toggled with checkboxes in the picker); codebook grouped by theme with rename, colour, theme, quotes, merge and delete (merge and delete ask first); a view that keeps only one code coloured; a per-post memo stored in the existing `coder_notes` column, which v1 never showed; an undo stack (Ctrl/⌘+Z) and rollback when a save fails; CSV export of the coder's segments; deep links `#coder-N/SAMPLE_ID`; light mode unless the user picks dark; palette checked for at least 4.5:1 text contrast on code tints.

**Demo mode:** when the API does not answer (for example inside a claude.ai artifact), the page runs on six placeholder posts labelled as demo text. They are not from the study sample. On `/code` a failed API call shows a retry screen instead of switching to demo data silently.

**Verification:** headless Chromium against the built page: demo mode at desktop and phone sizes; a mocked API returning string ids (wrong password message, apply, add a second code to the same passage, failed colour change rolled back, delete and undo); and the real `server.js` started locally without a database (page served at `/code/`, login accepted, coder list reports the database error). Not yet tested against the Neon database; the branch preview uses the real database.

## 62. Coding Studio v2: lighter tagging and calmer text (2026-11-26)

**Request (Kaveh, 2026-11-26):** the live page felt crowded. Rework font proportions, highlight styling and how each phrase's codes are shown. Tapping a word opened a large menu that covered the text; instead open only a small typing box so the text stays visible, and keep codes that were used before ready at the top of that box.

**Change (`web/coding-studio-src`, rebuilt into `web/coding/public/index.html`):**
- The code list popup is replaced by a compact bar (300 px): codes already on the phrase as removable chips, then up to six recent codes as one-tap chips (keys 1–6), then one input. Suggestions appear only while typing (at most six rows). The bar sits above the phrase when there is room, so the following lines stay readable; on phones it is a slim bar at the bottom. Enter on an empty input closes it; Backspace removes one of the phrase's codes.
- Code names in the text are small superscript labels in each code's colour instead of bordered boxes. The tag button in the header (or L) hides them; hovering a highlight still shows its codes.
- Reading text 17 px with line height 1.95 (was 18 px / 1.85); highlight tints slightly lighter; the active phrase gets a thin accent outline.

**Verification:** headless Chromium on the built page in demo mode at desktop and phone sizes (bar placement, recent-code keys, new code, suggestion pick, Backspace, label toggle) and against a mocked API with string ids (adding a second code to a phrase, failed save rolled back, delete and undo). Not tested against Neon from here.

## 63. Iman's initial coding imported into Coding Studio (2026-11-27)

**Request (Kaveh, 2026-11-27):** Iman finished the initial coding of the 50-post sample in the Google Sheet `saintiment_initial_coding_50_2026-11-25` (tab `Iman`); move it exactly into the Coding Studio so it can be reviewed there.

**Mapping:** each `"quote" [code]` line of `initial_codes` became one code and one highlight on the exact quote in the stored post text; `primary_theme` became the theme of the codes used in that post (no code was used under two themes); `primary_theme`, `stance_sentiment`, `stakeholder_role`, `relevance_flag` and `coder_notes` were copied verbatim into the post memo; a post counts as coded when Iman filled anything. Two quotes (S23, S48) cross a paragraph break and were stored as two highlights each with the same code, because a highlight lives inside one paragraph. The Sheet's text has `"\n \n"` where the database has `"\n\n"`; matching ignores that whitespace difference.

**Result:** coder 2 (Iman) has 5 themes, 126 codes, 130 highlights and 48 post statuses; S35 and S50 are empty in the Sheet. A verification pass found 0 wrong offsets and nothing missing or extra against the Sheet. The script refused to run if Iman already had data. Script and parsed Sheet are local only (`_local/work/2026-11-27-iman-coding-import/`).

## 64. Coding Studio: page comparing all coders (2026-11-27)

**Request (Kaveh, 2026-11-27, team meeting):** a page that merges everyone's coding per post so the team can see who coded which passage with which code; readable, eye-catching codes, live with the database.

**Change:** `web/coding/public/compare.html` (`/code/compare.html`), read-only, from the existing `/api/coding/export`. Per post: text with one coloured underline per coder, a tint where two or more coders overlap, code names inline at the end of each highlight; a table with one row per passage (overlapping highlights grouped) and one column per coder; pairwise Jaccard overlap; each coder's memo. Filters for coders and shared/single passages. Re-reads the database every 30 s while visible and on focus, redrawing only when something changed. Link added to the Coding Studio navigation.

**Verification:** headless Chromium against a mocked export (rendering, selection, filters, live change picked up by sync). Real-database check run locally against Neon; see the PR.

## 65. One self-hosted typeface set for every page (2026-11-27)

**Request (Kaveh, 2026-11-27):** fonts and typefaces looked mixed up across the app; make them consistent, clean and stable on every page.

**Cause:** the screening page loaded Vazirmatn from Google Fonts, the Coding Studio loaded Vazirmatn, Source Serif 4 and JetBrains Mono from Google Fonts at runtime, and the new compare page used system fonts and Georgia. Where Google Fonts is slow or blocked, pages fell back to different system fonts.

**Change:** the three families are self-hosted in `web/coding/public/fonts/` (woff2 variable fonts from `@fontsource-variable` 5.3, SIL OFL 1.1 licences included) with one `fonts.css` that defines `--font-ui` (Vazirmatn, Persian and Latin interface), `--font-read` (Source Serif 4, post text) and `--font-mono` (JetBrains Mono, ids and keys). Screening and kept posts (`/`, `/kept`), the Coding Studio (`/code/`) and the compare page all load `/code/fonts/fonts.css` and use those tokens, with system fallbacks. No page calls Google Fonts any more. Fonts are cached for 7 days.

**Verification:** headless Chromium on all three pages: body font resolves to Vazirmatn, the expected faces load from `/code/fonts/`, no failed requests or page errors; `web/swipe` tests 8/8 pass.

## 66. Estedad for all Persian text (2026-11-27)

**Request (Kaveh, 2026-11-27):** all Persian fonts must be Estedad, as agreed earlier (the docs pages already use it).

**Change:** the shared self-hosted set (section 65) now uses Estedad (`@fontsource-variable/estedad` 5.3, SIL OFL 1.1) instead of Vazirmatn for `--font-ui`, and as the Persian fallback in `--font-read` and `--font-mono`, so Persian code names in monospace or serif contexts also render in Estedad. Vazirmatn files removed. Applies to `/`, `/kept`, `/code/` and `/code/compare.html`.

**Verification:** headless Chromium on all three pages: body font Estedad, Estedad Arabic and Latin faces load from `/code/fonts/`, no failed requests or page errors; `web/swipe` tests 8/8.

## 67. Compare page: own address and a distinct entry from the coding screens

**Request (Kaveh, 2026-11-27):** the compare page should have a clear, distinct link and access from the coding pages.

**Change:** the compare page now has its own address, `/code/compare` (the old `/code/compare.html` redirects there; `#S06`-style deep links still work). It is reachable from:
- the coding home (`/code/`): a highlighted card above the coder list, plus a pill button in the top bar;
- inside a coder's studio: an always-visible "مقایسه" button in the top bar that opens the compare page on the same post (on phones it shows the icon only);
- the screening and kept-posts top menu ("مقایسه").
The compare entry has one distinct style everywhere (accent outline pill with a three-column icon), separate from the plain menu links.

**Verification:** local server with the real export shape mocked: `/code/compare` 200, `/code/compare.html` 301 to it; clicking the studio button opens the compare page on the current post; desktop and 390 px screenshots; no page errors; typecheck clean; `web/swipe` tests 8/8.

## 68. Broken Persian letters in the compare page menu

**Report (Kaveh, 2026-11-27, screenshot):** in the compare page's top menu the last «ی» of «غربالگری» and «کدگذاری» showed with two dots and detached, and «منتخب‌ها»/«مقایسه» started with a stray joining stroke.

**Cause:** not the font. The four menu links were written back to back with no space between them (`…غربالگری</a><a>منتخب‌ها…`). Browsers shape Arabic-script text across inline element boundaries, so the last letter of one link joined to the first letter of the next: «ی» took its initial (dotted) form and «م» got a joining stroke. Rendering the font on its own with WebKit (Safari's engine) and Chromium was correct.

**Fix:** the menu is now a flex container (each link is shaped on its own) and the links are separated by whitespace. A browser check that looks, on every page, for Persian letters in neighbouring elements with nothing between them now finds no cases on the coding home, the studio, the shortcut help or the compare page; the swipe pages' menu already had spaces.

## 69. Joined letters on the coding home, and pages surviving a deploy in the browser

**Report (Kaveh, 2026-11-27, screenshot of /code):** «مرتضی» showed as «مرتضیر» next to the «آخرین بار» tag, and the page had neither the compare card nor the compare button.

**Causes:**
- Same letter-joining problem as §68: the coder name and the «آخرین بار» tag were neighbouring elements with no space (React drops the line break), so «ی» joined to «آ».
- Production was already serving the new page (checked with a fresh request), so the browser was showing an older copy. HTML was sent with `max-age=0` plus an ETag and Last-Modified header, and on Vercel every file carries the same 2018 Last-Modified date, so a browser could keep a stale page.

**Fix:**
- Added a space between name and tag.
- All HTML from both services (screening, kept, coding, compare) is now sent with `Cache-Control: no-store`, so every load fetches the current page. Fonts keep their own rules (§65).
- The letter-joining check (§68) now runs on desktop and phone widths, with a last-used coder set, through the code book, the post list, the export menu, the shortcut help, several posts, the code picker and the compare page filters. It reports nothing after the fix and does catch the old «مرتضی | آخرین بار» case. A text scan of the swipe page templates found no adjacent Persian elements without a space.

## 70. Code map: every code of one coder on one page

**Request (Kaveh, 2026-11-27):** a feature where each coder can see their whole set of codes on one page, with each code's full text, separate from the post texts.

**What:** new page `/code/codes` (`web/coding/public/codes.html`, read-only, reads `/api/coding/export`). It has one tab per coder (`#c=1`, `#c=2`, `#c=3`). For the chosen coder it shows:
- totals: codes, themes, coded segments, posts, unused codes;
- an overview map: one row per theme, with each code as a pill sized by how often it is used; clicking a pill jumps to that code's card;
- a card per code, grouped under its theme ("بدون تم" last), with the full label (never truncated), its colour from the Studio palette, segment and post counts, the post ids (each opens the post in that coder's studio at `/code/#coder-N/SID`), and the quotes, which can be collapsed;
- search across labels and quotes, sorting by theme, frequency or A–Z, and an "open all quotes" toggle. When printed, cards are not split across pages.

It refreshes from the database every 30 s, on focus and with ⟳, like the compare page. HTML is no-store.

**Access:**
- a «نقشهٔ کدها» button in each coder's studio top bar, which opens that coder's map;
- a highlighted card and a top-bar button on the coding home;
- «نقشهٔ کدها» in the menus of the compare page and the screening/kept pages.
On phones the studio hides the inline-label toggle so the bar fits.

**Verification:** with the API mocked from a full export, at 1600 px and 390 px, through every coder tab, search, the three sort orders and the quotes toggle: the letter-joining check (§68–69) reports nothing; `/code/codes` returns 200 no-store; typecheck clean; `web/swipe` tests 8/8.

## 71. Unified 4-stage navigation tabs and Stage 4 shared 80-post coding (`/code-80/`, 2026-12-08)

**Request (Kaveh, 2026-12-07):** add clean, minimal numbered visual tabs across the project screens so each workflow stage stays clearly organized and accessible, and launch the next shared coding stage for **80 identical posts** across all three team members (Morteza, Iman, Kaveh) incorporating all prior UX/RTL fixes and workflow improvements.

**Confirmed decisions & sampling ([`experiments/2026-12-07-main-coding-sample-80.md`](../experiments/2026-12-07-main-coding-sample-80.md)):**
- **Sampling (`src/analysis/sample_main_coding_80.py`):** Excluded the 50 Stage-1 posts (`S01`–`S50`) from the `379` eligible `keep` posts (`395` keep minus `11` insufficient prose minus `5` exact duplicates), leaving **`329` fresh eligible posts**. Drew `n = 80` (`C01`–`C80`) via 2D proportional stratified random sampling (`reviewer_set × primary_family`, Hamilton Largest Remainder quotas, `SEED = 20261207`, blind shuffle `20261208`) with strict within-sample author uniqueness (`80` unique authors; `0` post overlap with `S01`–`S50`; `1` author overlap with Stage 1).
- **Isolated Neon database (`_saintiment_coding_80_db`, `src/ingest/build_coding_80_db.py`):** Created and seeded with `80` posts (`C01`–`C80`, `41` flagged `has_external_link`), `58` external source records (`13` extracted, `35` login_required, `5` metadata_only, `4` failed, `1` pdf_or_media), and all 4 PostgreSQL audit triggers (`coding_themes`, `coding_codes`, `coding_highlights`, `coding_post_status` → `coding_events`). Carried over each coder's existing themes and codes from `_saintiment_coding_db` (ordered by Stage-1 usage frequency descending): Morteza `52` codes, Iman `5` themes / `126` codes, Kaveh `0` codes, `0` highlights. `_saintiment_coding_db` and `_saintiment_swipe_team_db` remain untouched.

**Application & UI changes (`vercel.json`, `web/coding/server.js`, `web/coding-studio-src/`, `web/coding/public/`, `web/swipe/public/index.html`):**
- **Multi-stage Express backend & Vercel routing:** `web/coding/server.js` now factors endpoints into `createCodingRouter` mounted at `/api/coding` (`_saintiment_coding_db`) and `/api/coding-80` (`_saintiment_coding_80_db`), plus `POST /api/coding-80/sync-codebook` for non-destructive on-demand carry-over of any new themes/codes from Stage 3. Serves `/code-80/`, `/code-80/compare`, and `/code-80/codes` with `Cache-Control: no-store, max-age=0`.
- **Unified numbered stage tabs & sub-navigation:** Every screen (`/`, `/kept`, `/code/*`, `/code-80/*`) displays a minimal 4-stage header (`۱ غربالگری · ۱٬۸۵۸`, `۲ منتخب‌ها · ۳۹۵`, `۳ کدگذاری ۵۰`, `۴ کدگذاری ۸۰`) using flex spacing + separating whitespace to prevent Persian letter-joining, paired with a stage sub-navigation bar (`استودیو · مقایسه · نقشهٔ کدها`) inside Stages 3 and 4.
- **Coding workflow improvements:** Theme-aware search and theme pill labels inside `CodePicker.tsx`, a one-click **«تمام شد و بعدی ←»** (`Shift+M`) button in `Studio.tsx` that marks done and jumps to the next uncoded post, a codebook sync button (`↻ از ۵۰`) in Stage 4 (`Codebook.tsx`), and post ID/text search in `compare.html`. Rebuilt `web/coding/public/index.html` from `web/coding-studio-src`.

**Verification:**
- `cd web/coding-studio-src && npm run typecheck && npm run build`: TypeScript clean, Parcel bundle rebuilt into `web/coding/public/index.html`.
- `npm --prefix web/swipe test`: 8/8 passing.
- `npm --prefix web/coding test`: 4/4 passing (`server.test.js` covering shared auth on `/api/coding*` and `/api/coding-80*`, `sync-codebook` validation, `no-store` HTML routes, `301` redirects, and zero adjacent-link Persian letter-joining).
- Live Neon local verification of `web/coding/server.js` (with temporary local `TEAM_PASSWORD`/`SESSION_SECRET`): confirmed `/api/coding/coders` (`50` posts intact), `/api/coding-80/coders` (`80` posts, `52`/`126`/`0` carried-over codes), `/api/coding-80/workspace?coder=2` (`C01`–`C80`, blind projection with `0` leaked screening/query fields), and idempotent `POST /api/coding-80/sync-codebook` (`added_themes: 0`, `added_codes: 0`).


## 72. Fixed Global Header, Light-Only Palette, and Mobile UX Pass (2026-12-08)

- Applied a unified chic light-only palette (`color-scheme: light`) across all stage surfaces (`web/swipe/public/index.html`, `web/coding-studio-src`, `web/coding/public/compare.html`, `web/coding/public/codes.html`): warm alabaster canvas `#f7f6f2`, white cards `#ffffff`, soft sub-bar `#faf9f6`, stone recess `#f1efe9`, border `#e5e2da`, deep slate ink `#181b20`, and deep spruce teal accent `#0f766e`.
- Replaced dark-mode overrides and fixed global navigation alignment across desktop (`52px`) and mobile (`50px`) with `position: sticky; top: 0; z-index: 40; width: 100%`, frosted translucent white surface, and `overflow-x: clip` (fixing sticky positioning broken by `overflow-x: hidden`).
- Fixed Tailwind `@layer components` cascade and added responsive mobile improvements across Studio, Compare, and Code Map: `minmax(0, 1fr)` grid tracks to stop horizontal overflow, horizontally scrollable mobile post chip strip and comparison table in `compare.html`, contained pill rows in `codes.html`, wrapping `.work-bar` in `Studio.tsx`, and mobile drawer close buttons (`×`) in `PostList.tsx` and `Codebook.tsx`.
- Verified with `npm --prefix web/swipe test` (`8/8` passing), `npm --prefix web/coding test` (`4/4` passing), `npm --prefix web/coding-studio-src run typecheck` and `build`, and a Headless Chrome desktop (`1440×900`) + touch mobile (`390×844`) audit against live Neon databases.

## 73. Shared project status hub on GitHub Pages and Vercel (2026-12-08)

**Request (Kaveh, 2026-12-08):** complete the public GitHub Pages status hub so anyone can reach stages, files, history, reports, and verified stats; then mirror that same hub as a main tab on the Vercel app. Prefer one shared content source. Do not invent stats. Do not remove Pages yet; prepare so Vercel can become the center later. Anonymization and multi-segment coding are out of scope.

**Shared source:** [`docs/hub/status.json`](../docs/hub/status.json) (facts), [`docs/hub/render.js`](../docs/hub/render.js), [`docs/hub/hub.css`](../docs/hub/hub.css). GitHub Pages [`docs/index.html`](../docs/index.html) loads `./hub/*`. Vercel `/hub` loads a generated copy under `web/swipe/public/hub-assets/` refreshed by `node docs/hub/sync-public-copy.mjs`. The older Persian Apify summary moved to [`docs/archive/2026-10-18-three-layer-apify-summary.html`](../docs/archive/2026-10-18-three-layer-apify-summary.html) with a supersession note.

**Vercel nav:** primary **وضعیت** tab (and brand link) on screening/kept, Coding Studio, Compare, and Code map, pointing to `/hub`. Hub routes are public (no team password); post text is still not embedded.

**Neon re-read (2026-12-08, counts only, project `cool-cake-91875024`):**
- `_saintiment_apify_three_layer_db`: 1,858 `master_posts`, 2,158 `raw_items`, 48 `queries`, `SUM(raw_hits_count)` 2,158, family raw hits direct 602 / cognition 756 / process 600 / technical_and_pedagogy 200, distinct posts 544 / 681 / 538 / 190, 0 `curation_decisions`.
- `_saintiment_swipe_team_db`: 1,858 posts, 395 keep / 1,463 reject, latest `decided_at` 2026-11-12 16:48 UTC; by reviewer Morteza 103/517, Iman 169/450, Kaveh 123/496. Earlier public README snapshot (12 November) had listed 471/1,387.
- `_saintiment_coding_db`: 50 posts; Morteza 52 codes / 79 highlights / 50 coded; Iman 5 themes / 126 codes / 130 highlights / 48 coded; Kaveh 0/0/0.
- `_saintiment_coding_80_db`: 80 posts; codebooks carried over (52 / 126 / 0 codes); 0 highlights and 0 coded-status rows.

**Verification:** `npm --prefix web/swipe test` (9/9, including public `/hub` + `status.json`); `npm --prefix web/coding test` (4/4); `npm --prefix web/coding-studio-src run typecheck` and `build`. No secrets committed. Pages not unpublished.

**Unresolved:** Version A/B query files, missing 16 October HTML note, what the 395 kept posts are for, Stage 4 coding progress, ethics/ToS, article/thesis; Pages retirement deferred until Kaveh asks.

## 74. Multi-segment coding: one shared code on disjoint spans (2026-12-08)

**Request (Kaveh):** fix Multi-segment Coding so several separate, scattered spans in different paragraphs of one post can share one code as a single logical coding act (the inverse of several codes on one contiguous passage). Preserve single-range and multi-code-on-one-range behaviour. RTL Persian UX for adding/removing spans, applying a shared code, and undo. Automated tests. Do not anonymize or unpublish Pages in this change.

**Grouping design:** nullable `segment_group_id` (TEXT) on `coding_highlights`. Ordinary single-range rows keep `NULL`. A multi-segment apply writes one highlight row per span with the same non-null group id and the same `code_id`. The API adds the column with `ALTER TABLE … IF NOT EXISTS` on first workspace/highlight use for both Stage 3 and Stage 4 databases; seed schema in `src/ingest/build_coding_db.py` includes the column. No new table.

**UX (`web/coding-studio-src`, rebuilt into `web/coding/public/index.html`):** code picker «افزودن قطعه» collects further within-paragraph selections across paragraphs; chips list each pending/group span with remove; applying a code creates all rows in one undoable act; removing a span from a saved group deletes that span’s rows in the group; existing multi-code on one range is unchanged.

**Verification:** `npm --prefix web/coding-studio-src test` (11/11: segment planning, remove span, undo, duplicate guard, `offsetIn` with label tags via linkedom); `npm run typecheck` + `build`; `npm --prefix web/coding test` (including bundle strings for multi-segment UX). Merged with main after status hub (#34).

## 75. Persian RTL UI pass for hub and app chrome (2026-12-08)

**Request (Kaveh, 2026-12-08):** keep all team UI pages Persian with careful RTL; Status tab must not land on an English page; English only for technical data, numbers, queries, codes/identifiers, and implementation payload.

**Shared hub:** [`docs/hub/status.json`](../docs/hub/status.json) `language=fa`; Persian titles, summaries, stage labels/details, notes, open items, file-map chrome. Numbers, DB names, run IDs, family keys, sample IDs (`S01`–`S50`, `C01`–`C80`), and query filenames stay English/Latin. [`docs/hub/render.js`](../docs/hub/render.js) chrome strings Persianized; [`docs/hub/hub.css`](../docs/hub/hub.css) uses `text-align: start`, logical spacing, overflow containment for narrow viewports. Synced to `web/swipe/public/hub-assets/` via `node docs/hub/sync-public-copy.mjs`.

**Shells:** [`docs/index.html`](../docs/index.html) and [`web/swipe/public/hub.html`](../web/swipe/public/hub.html) set `lang="fa" dir="rtl"` with Persian titles/loading/error copy. Swipe title and coding studio title use Persian chrome; swipe `.open-post` uses `margin-inline-start`.

**Verification:** `npm --prefix web/swipe test` 9/9 (hub asserts `lang/dir`, Persian title, no English hub chrome strings, `text-align: start`). Node render check of `SaintimentHub.render` passes. Browser visual pass confirmed Persian RTL on desktop; phone overflow mitigation shipped in CSS — residual narrow-width overflow remains a known follow-up if still seen after deploy. Rebased onto main after multi-segment (#35).

**Out of scope / unchanged:** anonymization; unpublishing GitHub Pages; no invented stats.

## 76. Shared persistent app header shell (2026-12-08)

**Request (Kaveh):** each tab had its own header variant (hub second brand row; screening/kept/coding rebuilt nav independently). Need one persistent shared shell; only content changes. Coding tools sub-nav may sit under the shared header. Soft navigation preferred if cheap; full SPA out of scope. No ethics anonymization or experiments cards.

**Approach:** canonical [`web/shared/app-shell/`](../web/shared/app-shell/) (`app-shell.css` + `app-shell.js` + `sync.mjs`). Public copies under `web/swipe/public/app-shell/` and `web/coding/public/app-shell/`. Static pages (`hub.html`, swipe `index.html`, `compare.html`, `codes.html`) mount via `SaintimentShell.mount`. Coding Studio React (`AppNav.tsx` / `GlobalHeader` / `ToolsSubnav`) imports the same CSS and mirrors the markup. Hub renderer skips the duplicate brand row on Vercel (`suppressBrand` / `hub-top-shell`). Coding tools (استودیو / مقایسه / نقشهٔ کدها) live in `.tools-subnav` under the shared header, not inside a second brand/stepper.

**Verification:** `npm --prefix web/swipe test` (12/12, including shared shell unit tests); `npm --prefix web/coding test` (5/5); `npm --prefix web/coding-studio-src test` (11/11) + `typecheck` + `build`. No secrets. PR not merged.

**Out of scope / unchanged:** soft cross-service SPA navigation; ethics anonymization; experiments cards; unpublishing GitHub Pages.

## 77. Single hub-home icon in the shared app header (2026-12-08)

**Request (Kaveh):** the shared sticky header had two home-like controls — brand text «Saintiment» and the «وضعیت» stage tab — both going to `/hub`. Replace both with one polished icon that keeps brand identity via tooltip/aria-label without a second competing link. Update the React Coding Studio mirror. Tests + brief project-log. New PR; do not merge.

**Change:** canonical [`web/shared/app-shell/`](../web/shared/app-shell/) now mounts a single `.hub-home` control: SVG brand mark (two opposing corner brackets matching [`assets/sentiment-ai-logo.png`](../assets/sentiment-ai-logo.png)), `href="/hub"`, `title`/`aria-label` «هاب وضعیت», active state on the hub route. Stage stepper is stages ۱..۴ only. Synced public copies via `node web/shared/app-shell/sync.mjs`. React mirror in [`web/coding-studio-src/src/components/AppNav.tsx`](../web/coding-studio-src/src/components/AppNav.tsx) (`HubHomeIcon` + `GlobalHeader`).

**Verification:** `npm --prefix web/swipe test` (12/12); `npm --prefix web/coding test` (5/5); `npm --prefix web/coding-studio-src test` (11/11) + `typecheck` + `build`. No secrets. PR not merged.

## 78. Coding Studio picker sheet + stage-nav comfort on Safari/desktop (2026-12-08)

**Request (Kaveh):** on mobile Safari (`/code-80`) the bottom code-picker sheet was clipped by browser chrome so «افزودن قطعه» and other actions were hard to use; top stage labels (`کدگذاری ۵۰` / `۸۰`) were cramped on narrow widths; desktop code popup must stay fully visible. Prioritize ease of use without changing coding accuracy, selection precision, or multi-segment behaviour.

**UX changes (workflow unchanged):**
- Mobile sheet: portal to `document.body`, `visualViewport` bottom inset, safe-area padding, max-height + scrollable chips, sticky «افزودن قطعه» head and code input foot; no autofocus on sheet (avoids keyboard covering actions).
- Desktop popup: portal + `position:fixed` clamped to the viewport (no longer clipped by `#reader-scroll` overflow).
- Stage nav: dual labels; ≤420px shows short forms (`کد ۵۰`, `کد ۸۰`, …) via shared [`web/shared/app-shell/`](../web/shared/app-shell/) + React mirror; synced public copies.

**Verification:** `npm --prefix web/coding-studio-src test` (14/14) + `typecheck` + `build` into `web/coding/public/index.html`; `npm --prefix web/coding test` (6/6); `npm --prefix web/swipe test` (12/12); shared shell unit tests. No secrets.

## 79. Remove Coding Studio demo chrome; keep stage/tools tabs active (2026-12-08)

**Request (Kaveh):** remove demo/display mode («نمایشی») from Coding Studio team UI so the real API path is the default; clean `?demo` and related banners/toggles from normal use. Keep stage/tools tabs always visible with full access and a clear active state on swipe, kept, hub, coding 50/80, compare, and code map. Prefer `web/shared/app-shell/`. Do not break internal demo fixtures used by tests.

**Change:**
- Coding Studio: removed offline «ادامه در حالت نمایشی», demo badge, demo banner, `?demo` boot entry, and «بازنشانی دادهٔ نمایشی» menu. Offline `/code` retries the API only. `createDemoBackend()` remains for fixtures / non-http previews without team chrome.
- Stage stepper + tools subnav (`ShellChrome` / `ToolsSubnav`) mount on boot, offline, login, coder picker, and studio; compare/code-map entry cards are no longer gated on remote mode.
- Shared shell CSS strengthens active hub/stage/tools styles; swipe maps login/kept/review screens to the correct stage highlight; `setActive` keeps tools sub-tabs in sync when present.

**Verification:** `npm --prefix web/coding-studio-src test` (17/17) + `typecheck` + `build`; `npm --prefix web/coding test` (6/6); `npm --prefix web/swipe test` (12/12); shared shell unit tests (3/3). No secrets.

## 80. Site root opens Hub, not screening (2026-12-08)

**Request (Kaveh):** opening https://saintiment.vercel.app/ should land on Hub (`/hub`), not Swipe/screening. Keep `/kept`, `/code`, and other routes working; swipe remains reachable from its stage tab. Prefer brand/home and root → Hub.

**Change:**
- `web/swipe/server.js`: `GET /` and `/index.html` redirect `302` → `/hub`; screening served at `/swipe`; static middleware uses `index: false` so `public/index.html` cannot undo the redirect.
- Shared app shell + React `AppNav`: stage ۱ href is `/swipe`; logout returns to `/hub`; `detectActive` treats `/` and `/hub` as hub.
- Swipe UI `goSets()` pushes `/swipe` when leaving `/kept`.
- README + `docs/hub/status.json` (synced to `web/swipe/public/hub-assets/`) record the new paths.

**Verification:** `npm --prefix web/swipe test` (13/13, including root→hub redirect); `npm --prefix web/coding-studio-src test` (17/17) + `build`; `npm --prefix web/coding test` (6/6). No secrets.

## 81. Loads no longer fall through to screening (2026-12-08)

**Request (Kaveh):** wherever the app loads, it was opening screening (غربال) on its own.

**Cause:** after root moved to `/hub`, the swipe service still answered every other unmatched address with the screening page. The page also treated every path except `/kept` as screening, and the stage tab called `scrollIntoView()` on the link itself (href `/swipe`), which some mobile browsers follow.

**Change:**
- `GET /kept` is explicit. Any other extensionless path redirects `302` to `/hub`. A missing file with an extension is `404`, not the screening page.
- The screening page stays on `/swipe` and `/kept` only. Any other path replaces the location with `/hub` before showing a set. The غربال tab is highlighted only on `/swipe`. Login keeps the stage tabs visible and names the route (غربالگری on `/swipe`, منتخب‌ها on `/kept`).
- The shared shell and the Coding Studio header scroll the tab strip, not the anchor. An unrecognized path highlights the hub, not screening.

**Verification:** `npm --prefix web/swipe test` (14/14); shared shell unit tests (3/3); `npm --prefix web/coding-studio-src test` (17/17) + rebuild of `web/coding/public/index.html`; `npm --prefix web/coding test` (6/6). Local browser check: `/` and `/not-a-stage` open the hub with غربال unselected; `/swipe` stays on screening; `/kept` stays on منتخب‌ها. No secrets. No post text.

## 82. Stage-4 coding sample as 50+30 (held for team confirmation, 2026-12-08)

**Request (Kaveh via coordinator):** prepare Coding stage 80 as the same 50 already-coded posts (full continuity of codes/highlights/notes/status) plus 30 new posts; do not wipe the 50; open a ready PR and do **not** merge until the team confirms.

**Investigation:** production `_saintiment_coding_80_db` still held the 2026-12-07 fresh `C01`–`C80` design (0 overlap with `S01`–`S50`; codebook carry-over only; 0 highlights). Stage 3 `_saintiment_coding_db` remained intact (50 posts / 209 highlights / 99 status rows).

**Change (code + docs only on production path):**
- New sampler [`src/analysis/sample_coding_80_extend_50.py`](../src/analysis/sample_coding_80_extend_50.py): carry `S01`–`S50`; draw `E01`–`E30` from the 329 remaining eligible keeps (`SEED=20261208`, author uniqueness across all 80).
- Rewrote [`src/ingest/build_coding_80_db.py`](../src/ingest/build_coding_80_db.py) to copy Stage-3 posts/external sources/themes/codes/highlights/status, then insert the 30; `--verify-only` fingerprint check.
- Experiment + composition: [`experiments/2026-12-08-coding-sample-80-extend-50.md`](../experiments/2026-12-08-coding-sample-80-extend-50.md), [`experiments/2026-12-08-coding-80-extend-50-plus-30-composition.json`](../experiments/2026-12-08-coding-80-extend-50-plus-30-composition.json). Marked 2026-12-07 fresh-80 as historical Stage-4 sampling.

**Verification:** Neon preview branch `coding-80-50-plus-30-preview` reseeds `_saintiment_coding_80_db` as 50 `S` + 30 `E`; continuity check **passed** (highlight/status/notes totals match Stage 3). Production `coding_80` still `C01`–`C80` / 0 highlights; Stage 3 untouched. **Undecided:** whether to remumber `S##`/`E##` into a single `C##` blind series later. **Not done:** production apply / merge (held for team yes/no).

## 83. Team confirmed 50+30; merge PR #43 and apply production coding_80 (2026-12-08)

**Decision:** keep the same 50 with all completed coding + 30 new.

**Actions:**
- Merged [#43](https://github.com/kvmmn/sentiment-analysis-ai/pull/43) into `main` (`ed99cdd`).
- Ran production seed: `build_coding_80_db.py --force --skip-fetch` on Neon `production` `_saintiment_coding_80_db`, then `--verify-only`.

**Production verification:** posts 80 = 50 `S` + 30 `E` (0 `C`); highlights 209; status rows 99 (98 coded, 72 with notes); per-coder highlights/coded/notes match Stage 3 (Morteza 79/50/24, Iman 130/48/48, Kaveh 0/0/0). Stage 3 `_saintiment_coding_db` unchanged (50 / 209 / 99).

## 84. Coding Studio anonymization mode — Option C (2026-12-08)

**Request (Kaveh):** implement Coding Studio «نمای ناشناس» per the approved study (Option C): work-bar toggle; shared Neon entity/alias map; display-only transform (never mutate `post_text`); stable Latin codes `P#`/`ORG#`; moderate UKDS/Saunders approach; offset remapping so highlights stay on original text; Persian RTL chrome. Seed authors; `/code` and `/code-80`; tests; brief project-log. Do not over-redact.

**Study decisions followed:** Option C shared DB map + display transform; moderate replacement set (authors/orgs via seeded aliases; keep GenAI/architecture discourse); toggle UX «نمای ناشناس» in the work-bar; v1 seed-from-`author_name` only (no full alias editor yet). Mode is coder hygiene / pseudonymization, not legal anonymization or ethics clearance.

**Change:**
- Schema: `coding_anon_entities` + `coding_anon_aliases` in [`src/ingest/build_coding_db.py`](../src/ingest/build_coding_db.py) (also applied at runtime for existing Neon DBs).
- API: ensure + seed authors on first workspace/export use; `GET /workspace` returns `anon_entities` / `anon_aliases` for both `/api/coding` and `/api/coding-80`.
- Studio UI: work-bar toggle + `A` shortcut; list/reader/codebook/CSV quotes transform for display; LinkedIn/external URLs hidden while on; selections remap display→original offsets before persist.
- Tests for seed planner, transform/offset maps, and bundle hooks.

**Out of scope this PR:** mentions table, anonymized JSON export path, NER suggestions, cross-corpus unified IDs, mutating stored quotes.

## 85. Coding 80 Google Sheets + Neon sync helpers (2026-12-09)

**Request (Kaveh):** create **new** Google Sheets for Stage-4 Coding 80 matching Iman’s Coding 50 layout so teammates who prefer Sheets can code there; prefill completed work; keep Sheets and Neon `_saintiment_coding_80_db` syncable; never edit existing Coding 50 sheets.

**Actions:**
- Created new Google Spreadsheet `saintiment_coding_80_2026-12-09` (file id `1YSH-FuYmCH0nxnSEX2PKcg3lk7e7itezhUlaQqCWSTE`) with tabs `README_Protocol`, `Morteza`, `Iman`, `Kaveh`, `Master_Metadata` and 80 rows per coder/meta tab (`S01`–`S50` then `E01`–`E30`).
- Prefill: Morteza 50 S-rows from Neon Studio status/highlights (Coding 50 Morteza tab was empty); Iman 50 S-rows from Neon (preferred for highlights + structured notes) merged with Coding 50 sheet-only cells (S35/S50); Kaveh 0; all E-rows blank.
- Shared editor access with the same emails already on the Coding 50 sheet (`imansheikhansari@gmail.com`, `m.hazbei@gmail.com`). Owner remains Kaveh.
- Added [`src/ingest/sync_coding_80_sheets.py`](../src/ingest/sync_coding_80_sheets.py): `build-workbook` / `export` (Neon → sheet-shaped XLSX) and `import-status` (sheet coding columns → `coding_post_status` only; never touches `coding_highlights`). Unit tests in [`src/ingest/tests/test_sync_coding_80_sheets.py`](../src/ingest/tests/test_sync_coding_80_sheets.py).
- Verified Coding 50 source sheet id `1uYLCiaN3z9PvJbIjWYbcQ-kOeA9HlaqeY-sM_qcyMh0` unchanged (`modifiedTime` still `2026-12-03T16:43:00.265Z`).

**Conflicts documented:** 28 Iman `initial_codes` disagreements where the live Coding 50 sheet held quote-style cells and Neon had Studio highlight labels; Neon labels were written into the new sheet.

**Sync limitation:** bidirectional segment/highlight fidelity is not claimed. Sheets hold aggregate columns; Studio remains source of truth for segment geometry.

**Verification:** Drive re-export of the new sheet has 5 tabs and 80 data rows per coder tab; import dry-run planned 50 Morteza + 50 Iman status upserts and 0 unknown sample ids; `python3 -m unittest src.ingest.tests.test_sync_coding_80_sheets` passed.

## 86. Stage-4 consensus coder مثلث / Triangle (2026-12-15)

**Feedback received (team chat, forwarded by Kaveh, 2026-12-15):** after coding his 80 posts, Morteza asked for (1) one code label per selected passage instead of one per line or sentence, while still allowing a different code per line; (2) a separate tab with the 80 posts uncoded, under a non-personal name, for the next meeting where the team agrees how to code the 80 posts and builds the codebook; (3) Iman to share the article whose codebook the team liked, so the codebook can live in a shared space.

**Diagnosis of (1), from the code and Morteza's screenshot (not yet confirmed against the stored highlights):** a label is drawn once at the end of each highlight, so repeated labels mean one highlight per sentence. Likely causes: tapping a sentence codes only that sentence; on touch screens the selection is captured after a 650 ms pause, which can cut a multi-line selection short; selections across paragraphs are refused, and LinkedIn posts often separate every line by a blank line. Effect: one passage can be counted several times in code counts and comparisons. **Undecided:** display-only merging versus multi-line selection plus merging the existing contiguous same-code highlights. Kaveh will ask the team which option to use. No UX #1 highlight-label fix ships in this change.

**Decision (Kaveh, 2026-12-15) for (2):** add a fourth coder named **مثلث (Triangle)** in Stage 4 only. It is the joint view of all three coders and codes the 80 posts on its own; in practice any of the three may enter its coding.

**Changes:**
- `web/coding/server.js`: each router takes its own allowed coder ids; `/api/coding` keeps 1–3, `/api/coding-80` accepts 1–4. `sync-codebook` accepts only coders 1–3, so «مثلث» never receives a Stage-3 codebook. Origin/main anonymization and multi-segment helpers are preserved.
- `src/ingest/build_coding_80_db.py`: `CODERS_80` adds `(4, "مثلث", "Triangle")` for future reseeds; a new `--ensure-coders` flag only upserts the coder list. Neon `_saintiment_coding_80_db` was already seeded earlier with coder 4 (`1 Morteza, 2 Iman, 3 Kaveh, 4 Triangle`); no posts, codes or highlights were changed. `_saintiment_coding_db` (Stage 3) is untouched. The 50+30 composition / continuity path on origin/main is preserved.
- Studio (`web/coding-studio-src`): hides the «↻ از ۵۰» codebook import for «مثلث»; public `index.html` rebuilt from studio source. The coder list on the coding home comes from the database, so «مثلث» appears there automatically.
- Compare page: coder lists are read from the data instead of fixed to 1–3; «مثلث» has its own colour (`#7c3aed`) and is **off by default**, so «همه» and the pairwise overlap still mean the three individual coders; its chip turns it on. Code map: colour added.

**(3) Shared codebook:** no action for now, by Kaveh's decision; it waits for Iman's article. Noted gap: codes currently have only a label, colour and theme, with no definition, inclusion/exclusion rules or examples.

**Deploy:** no production deploy in this change; branch only.

**Verification:** `npm --prefix web/coding test` (coder 4 rejected on `/api/coding`, accepted on `/api/coding-80`, refused by `sync-codebook`; coder 5 rejected); studio typecheck/build as available on this machine.

## 87. Code-label display redesign: margin lanes in Studio, sentence ledger in compare (2026-12-19)

**Problem (Morteza's feedback, UX #1):** in the Studio and the compare page, a code label was drawn after every highlighted line or sentence. When many lines in a row carry codes, especially on mobile, the labels cover most of the post and the text is hard to read.

**Decision (Kaveh with Morteza, 2026-12-19):** change only how codes are displayed. Stored highlights, offsets, data and workflow stay the same. Sketches were reviewed in four rounds before implementation. Kaveh asked that coders be told apart by shape, line pattern and lightness instead of hue, and that on-page explanation be kept to a single help icon.

**Changes:**
- Studio (`web/coding-studio-src`):
  - New `src/lib/runs.ts` (with tests) merges adjacent highlights of the same code into display-only "runs" when only whitespace or punctuation separates them. It also assigns margin lanes from the measured line extents.
  - `Paragraph.tsx` draws one bar per run in the start-side margin (at most 3 lanes, extras shown as "+n"). It shows the code name once, where the run starts. Long names are truncated and expand on tap.
  - The per-sentence superscript labels and the coloured underline were removed. Text keeps a light tint. The L key and the tag button toggle the names; bars always show.
  - Bars and captions use `data-skip`, so `offsetIn` is unchanged.
  - `web/coding/public/index.html` was rebuilt.
- New `web/coding/public/coder-style.js` is shared by compare and the code map. Each coder has a shape and a line, with no hue:

  | Coder | Shape | Line | Colour |
  | --- | --- | --- | --- |
  | Morteza | filled circle | solid | `#181b20` |
  | Iman | square with centre dot | double | `#3f4653` |
  | Kaveh | hollow diamond | wavy | `#6b7280` |
  | مثلث | hatched triangle | diagonal hatch behind the text | — |
- Compare page (`compare.html`):
  - The sentence is the unit of comparison. A highlight belongs to a sentence when it covers at least half of the sentence, or when at least half of the highlight lies inside it.
  - Text shows each coder's line pattern under exactly the highlighted words, plus a small sentence number.
  - Under each paragraph, a collapsible ledger lists each coded sentence. Each row has every visible coder's codes (one per line) and an agreement badge, computed among coders 1–3 on normalized labels (trim, lowercase, Arabic ي/ك → Persian ی/ک):
    - ✓ هم‌نظر: same set
    - ◐ بخشی مشترک: some shared
    - ≠ متفاوت: none shared
    - ○ فقط یک نفر: only one coder
  - Tapping a sentence or ledger row opens its detail: in the side panel on desktop, or a bottom sheet at ≤1150px. On Stage 4 the detail links to the Studio for «مثلث» on that post.
  - Removed: the inline labels, their L toggle, the passage table and the colour legend. The legend now lives in a "?" popover.
  - Unchanged: the همه/مشترک/تک‌نفره modes, Jaccard overlap, memos and live sync.
- Code map (`codes.html`): coder tabs use the shapes instead of colours.

**Verification:**
- Studio `npm test` (31 pass, including 7 new run/lane tests), `npm run typecheck` and `npm run build` all pass.
- `web/coding` `node --test server.test.js anon-seed.test.js` (11 pass): asserts the shared script is linked and served, no coder hue colours remain, and compare has no inline labels.
- Visual check with Playwright at 390px and 1280px against demo data (Studio) and a mocked `/api/coding-80/export` (compare, code map).
- Not yet checked against the real database. Kaveh reviews the Vercel preview before merge.

**Design record (added 2026-12-19):** sketch rounds 1–4 are in the design canvas https://claude.ai/artifact/TDVUFWPvQJsnFPxs63qNUf, and the reasoning is in the method doc https://claude.ai/artifact/MuSrexgMPpofpKjcJBhQ3c (both private to Kaveh until shared).

## 88. Follow-up to 87: simpler coder marks, Triangle summarising on compare, picker width (2026-12-19)

**Feedback (Kaveh, after PR #48 went live):**
- The Studio code picker was narrower than its content, so codes and quotes were cut off and needed sideways scrolling.
- The compare marks were still busy (shape + line per coder).
- Kaveh wants to write «مثلث» (consensus) codes while looking at everyone's codes on the compare page, with «مثلث» shown in the app's standard green.
- The progress green on the Studio home should match that standard green.
- The coder cards on the Studio home should show each coder's mark so the eye learns it.

**Changes:**
- One mark per coder everywhere, with no shapes. The name itself carries the mark in chips, cards, tabs and the help popover.

  | Coder | Mark |
  | --- | --- |
  | Morteza | solid dark underline |
  | Iman | dashed underline |
  | Kaveh | wavy light underline |
  | «مثلث» | green tint (`#0f766e`, the app accent) behind the text |

  `coder-style.js` now injects its own CSS. The Studio repeats the four `.cs-n*` rules for the home cards.
- Compare (Stage 4 only): a «جمع‌بندی «مثلث»» toggle.
  - When on, every sentence can be tapped. The sentence detail lists the other coders' codes as one-tap "+ label" suggestions, plus an input with «مثلث»'s existing codes.
  - Adding a code uses the existing `POST /codes` and `POST /highlights` endpoints with coder 4. The highlight spans the whole sentence. Removing a code uses `DELETE /highlights/:id`.
  - The page re-reads the export after each change.
  - Active segment buttons and the toggle use the accent green.
- Studio:
  - The code picker is 360px wide. Its grid columns can shrink, so content no longer overflows. Multi-segment quotes wrap to two lines, and code chips and search results wrap instead of truncating.
  - `--ok` is now the accent `#0f766e`.

**Verification:**
- Studio tests (31), typecheck and build pass. `web/coding` tests (11) pass.
- Playwright at 390px and 1280px with a mocked `/api/coding-80` that accepts the Triangle writes: added a suggested code and a typed code, and both show green in text and ledger.
- Not checked against the real database. Kaveh reviews the preview before merge.

## 89. Compare ledger: one entry per run of back-to-back sentences (2026-12-19)

**Problem (Kaveh):** some coders, Morteza in particular, give the same code to each sentence of a passage separately, for example four sentences in a row. The compare ledger then repeated that code under every sentence.

**Change (display only; the database still stores each piece as its own highlight):**
- In `compare.html`, a coder's code on back-to-back sentences is one run.
- The ledger shows a run once, at the sentence where it starts. It adds "N تکه" when the run is made of several stored highlights, and "جمله a–b" when it spans several sentences.
- A later row does not repeat a run that started above it.
- Back-to-back sentences with exactly the same coders and codes merge into one ledger row, numbered "a–b".
- The sentence detail panel shows the same piece count and range.
- Agreement badges are still computed per sentence.

**Verification:** `web/coding` tests pass (11). Playwright at 390px and 1280px with mocked data. The mocked case was Morteza coding four sentences separately and Iman coding them as one highlight. It shows one row "۱–۴" with "۴ تکه · جمله ۱–۴" for Morteza and "جمله ۱–۴" for Iman.

**Same PR, toolbar polish (Kaveh: "cleaner, more graphic toolbar buttons"; then check everything once):**
- Compare and code map toolbars now use one style:
  - Coder toggles, mode filter and code-map tabs are segmented groups (a sunken track with a white active pill). Each coder pill shows its mark swatch and name; an off coder's swatch fades; «مثلث» active is green.
  - The «جمع‌بندی «مثلث»» toggle is a green button with an icon.
  - The sync status is a small text with a green dot.
  - Active filters use the accent green instead of black.
- Full check with Playwright at 1280px and 390px, with no page errors:
  - compare: modes, coder toggles, Triangle add and remove, help popover
  - code map: coder tabs
  - Studio: home cards and the code picker
- Tests: Studio (31) and `web/coding` (11) pass.

## 90. Iman's Coding 80 Google Sheet moved into Coding Studio (2026-12-19)

**Request (Kaveh, 2026-12-19):** Iman did his Stage-4 coding in the Google Sheet `saintiment_coding_80_2026-12-09` (tab `Iman`) instead of the Studio. Move it into his coder in `/code-80`, exactly as he wrote it, without changing his wording. Kaveh chose a full replace of Iman's Stage-4 data, with backups kept inside Neon. After Kaveh noticed 32 posts were empty, he asked to fix the sheet and document everything.

**What the sheet held (Iman edited it 2026-12-14):** Iman replaced the prefilled tab with his own layout. `highlighted_text_with_tags` holds one line per coded passage as `"exact quote" [code label]`. `initial_codes` lists that row's labels separated by `;`. The tab keeps `stance_sentiment`, `stakeholder_role` and `relevance_flag`, but has no `primary_theme` or `coder_notes`. The coding uses a new codebook of 18 labels (for example "Judgment as the Last Mile", "Beyond Software: Epistemic Shift"), not his Stage-3 codes. The tab coded 48 of 80 posts with 97 quotes and left 32 rows blank.

**Why 32 rows were blank:** 22 are S-posts that Iman had already judged in his Coding 50 tab (`saintiment_initial_coding_50_2026-11-25`, last edited by him 2026-12-03). There, 20 of them have `relevance_flag = No` with stance and role, and S35 and S50 carry the quote-tagged label `Excluded: Off-Topic / Promo`. His S-row coding in the two sheets is otherwise identical. These 22 rows did not come across when he rebuilt the Coding 80 tab. On 2026-12-19 they were copied into the Coding 80 `Iman` tab cell for cell (re-read and compared after the write; no other cell or tab changed). The remaining 10 blank rows (E02, E03, E05, E09, E11, E12, E21, E22, E25, E27) have no coding from Iman in either sheet. He still needs to code them.

**Import (Neon `_saintiment_coding_80_db`, coder 2):** the script and parsed sheet stay outside git (`_local/work/2026-12-19-iman-coding80-import/`, copy in the project's shared files) because they contain post text and the repository is public. Mapping: each quote is located in the stored post text (paragraphs split on blank lines, the Studio's rule) and becomes a highlight with its label as the code. A quote that crosses a blank line becomes one multi-segment highlight (same `segment_group_id`). `stance_sentiment`, `stakeholder_role` and `relevance_flag` go verbatim into the post memo (`coding_post_status.coder_notes`). A post is marked coded when Iman filled anything for it. Codes get no theme, because the sheet has none. Sheets stores a typed `+1` as the formula `=+1`; the import reads it as `+1`.

**Backups:** before each replace, the script copies coder 2's rows into Neon tables `backup_<UTC timestamp>_coder2_{coding_themes,coding_codes,coding_highlights,coding_post_status}` in the same database and writes a local JSON backup. The first run (10:35 UTC) backed up the Stage-3 carry-over (5 themes, 126 codes, 130 highlights, 48 statuses). Iman had made no Studio edits in Stage 4 since 2026-12-09. The `coding_events` audit triggers also log every row change.

**Results:** first run 10:35 UTC: 18 codes, 98 highlight rows from 97 quotes (93 exact matches, 3 matched after whitespace normalisation, 1 across a paragraph break in S48), 48 coded posts. The verify step found 0 wrong offsets, nothing missing or extra against the sheet, and codes, memos and coded posts all match. Second run 11:24 UTC, after the 22 rows were restored in the sheet: 19 codes (the 18 plus `Excluded: Off-Topic / Promo`), 100 highlight rows from 99 quotes, 70 coded posts. Verify was clean again. The 18-code state is kept in `backup_20261219_112410_coder2_*`.

**Out of scope / unchanged:** Stage-3 DB `_saintiment_coding_db`, the Coding 50 sheet, other coders, and the shared codebook. Iman's codes still have labels only, with no definitions.

## 91. Kaveh's Stage-4 coding (coder 3) completed in English from his Persian codes (2026-12-19)

**Request (Kaveh, 2026-12-19):** code all 80 Stage-4 posts as Kaveh (coder 3), starting from the codes he had already entered, and clean them up. His rules, as he gave them: codes only, no themes; English; short, plain and human-sounding labels; few codes but meaningful ones (0–3 per post); code only what says something about deskilling, skills, judgment or the architect's role; do not try to code everything. A post counts as irrelevant when it has no AEC link and no insight about skills (for example a software person's course or certificate post). Non-AEC posts with a real insight are kept.

**Authorship and language:** Kaveh wrote his original coder-3 codes himself, in Persian (a few mixed with English), on E01–E18. Claude translated them into English and cleaned and completed them. Claude also coded the remaining posts under Kaveh's rules, and Kaveh approved the result before it was written ("عالی. برو جلو"). The old-to-new mapping for every one of his original codes is in the review doc below. Of his 21 codes, 19 live on under codebook names (some split into two sharper quotes) and 2 were dropped as having no skill insight. His E11 memo was set aside because the post is unrelated market spam.

**Before:** coder 3 in `_saintiment_coding_80_db` had 21 Persian or mixed codes and 21 highlights on E01–E18, plus a memo only on E11. The Kaveh tabs in both Google Sheets are empty; his coding lives only in Neon.

**Result (applied 11:10 UTC):** a 19-code English codebook with one-line definitions and no themes. 48 of 80 posts have 1 to 4 codes: 79 highlights, stored as 81 rows because the E21 and S48 quotes cross a paragraph break and became multi-segment highlights. All 80 posts have a status row. The 32 uncoded posts carry a memo `No code: <reason>`. Every quote was checked against the stored post text, and the verify step was clean.

**Codebook (uses):** Human judgment stays essential (8); Shifting skill demands (7); AI executes, human directs (7); Value moves from production to thinking (6); Education must adapt (6); Deskilling risk (5); Questioning AI as a skill (5); AI as amplifier of thinking (5); Judgment is built through practice (4); Pressure to adopt AI (4); Loss of embodied design knowledge (4); Prompting as a design skill (3); Practitioners building own tools (3); Accountability can't be delegated (2); Over-reliance on AI output (2); Illusion of competence (2); Creative sameness (2); Shifting authorship and ownership (2); Automating routine production work (2).

**Review doc:** "Coding 80: Kaveh's codes, cleaned and completed" (Claude Doc, https://claude.ai/artifact/KssySUPxTafdUmckScSoyQ), with the codebook, the per-post coding and the mapping from his Persian codes.

**Backups and scripts:** the previous coder-3 rows are in Neon tables `backup_20261219_111052_coder3_*` and in `_local/work/2026-12-19-kaveh-coding80-import/backup_coder3_before.json` on Kaveh's machine. The import script (adapted from the Iman import in §90, coder 3) and the coding data are kept out of git because they contain post text.

**Out of scope / unchanged:** other coders, Stage 3, and the shared codebook. Kaveh's codebook is his own coder's view, not yet a team codebook.

## 92. Paused: experimental stage tab «۵», a map of everyone's codes (2026-12-19)

**Request (Kaveh, 2026-12-19):** add a fifth, experimental tab next to stages ۱–۴, marked as experimental by a hatched pattern on the tab. It should show a "latent space" style graph of the codes the coders have entered. The same day Kaveh paused it to finish Iman's import first, and asked that it be written down so the work can resume later. Nothing has been built yet.

**Agreed shape so far:**
- A hatched tab «۵» after the four stage tabs in the shared header, on its own page.
- Data from the existing Coding 80 export (`GET /api/coding-80/export`: every coder's codes and highlights). No new service, API or embedding model.
- Codes sit closer together when they mark the same sentences or have similar names.
- Each coder is shown with the same line pattern as on the compare page (`web/coding/public/coder-style.js`: Morteza solid, Iman dashed, Kaveh wavy, «مثلث» accent green).

**Implementation notes from reading the code (not yet reviewed by Kaveh):**
- Tab: add an entry to `STAGES` in `web/shared/app-shell/app-shell.js`, run `node web/shared/app-shell/sync.mjs`, and mirror it in `web/coding-studio-src/src/components/AppNav.tsx`. A route such as `/code-80/space` is already routed to the coding service by `vercel.json`. `detectActive` must test it before the `/code-80` prefix, and the page shows no coding sub-navigation.
- Page: a static `web/coding/public/space.html`, served by `web/coding/server.js` the same way as `codes.html`.
- Similarity, computed in the browser: overlap of highlights (same post and paragraph, overlapping offsets) combined with label similarity (character-trigram cosine). Layout: classical MDS to 2D plus a light force relaxation so labels do not collide. Edges are drawn for the strongest cross-coder pairs.
- Follow the app's rules: Estedad for Persian text, RTL chrome, minimal on-page explanation (at most a help icon), coders told apart by pattern rather than hue. Kaveh reviews a Vercel preview before anything merges.

**Open questions for when it resumes:** whether «مثلث» is shown by default (it is off by default on compare); whether Stage 3 codes are included; whether a code's size follows its number of uses.

## 93. Experimental stage tab «۵» live: Code Space (3D, Sankey, 2D) (2026-12-19)

**Decision (Kaveh, 2026-12-19):** after iterating on offline prototypes in `_local/work/2026-12-19-code-space-prototype/` (kept out of git), Kaveh approved shipping experimental stage tab «۵» (**فضای کدها**) directly to `main`.

**Changes:**
- **Shared app shell (`web/shared/app-shell/app-shell.js`, `app-shell.css`):** added experimental stage tab `5` (`key: 'space'`, `href: '/code-80/space'`, `stage-tab-exp`) styled with a minimal gray hairline diagonal hatch (non-green) to signal its experimental status. `detectActive` checks `/code-80/space` and `/code/space` before `/code-80`, so the page renders without coding sub-navigation. Synced via `node web/shared/app-shell/sync.mjs`.
- **Studio nav (`web/coding-studio-src/src/components/AppNav.tsx`):** mirrored the hatched stage `5` tab and rebuilt `web/coding/public/index.html`.
- **Server (`web/coding/server.js`):** added `${base}/space` (`space.html`) and 301 redirect from `${base}/space.html` for both `/code` and `/code-80`.
- **Page (`web/coding/public/space.html`):** live-connected to `${API}/export` (no hardcoded post text, quotes, or private data; auth prompt on 401; 30-second live sync). Features:
  - Three views: **سه‌بعدی** (rotatable 3D orbit canvas with cluster islands, floating pill labels, and blueprint polar rings), **جریان (Sankey)** (left-to-right silk gradient flow: clusters→coders or top codes→coders), and **گراف دوبعدی** (curved gradient-edge 2D network with pan/zoom).
  - Three display modes: **رنگ + طرح کدگذار** (default — cluster color + coder pattern ring from `coder-style.js`), **خوشهٔ موضوعی** (cluster colors), and **طرح کدگذار** (monochrome coder shade gradient + ring pattern).
  - Unified Milanese architectural / Pantone material-board palette (`#2D5D5A`, `#C07A5B`, `#415A77`, `#7C5C68`, `#6B7E62`, `#C4A265`, `#9E8E7E`, `#565A5E`) across all three views on warm travertine paper (`#FAF8F5`).
  - Dynamic coder toggles (including «مثلث» once coder 4 has codes), search, core/all filter, and a plain-Persian **خلاصه و بینش‌ها** sidebar with top direct span overlaps and discovered clusters.
- **Tests & Hub:** added route and asset assertions to `web/coding/server.test.js`; updated `docs/hub/status.json` and `web/swipe/public/hub-assets/status.json`.

**Verification:** `npm --prefix web/coding test` and `npm --prefix web/coding-studio-src run build` passed. Not yet manually clicked through against the live Vercel production DB.

**Same-day final polish (Kaveh, 2026-12-19):** upgraded `space.html` with sculpted internal coder textures unified across **all three views** (`سه‌بعدی` Canvas spheres, `شبکه` 2D SVG nodes, and `جریان` Sankey SVG ribbons and coder bars): Morteza pure solid, Iman 2 bold `0°` horizontal pill dashes, Kaveh 3 steep `-55°` Murano-glass diagonal waves, Triangle diamond lattice. Refined the Pantone/Milanese palette (`#1F5E5B`, `#C86D51`, `#3E5C8A`, `#8A5A7B`, `#5F7F52`, `#CFA14A`, `#4D7C8A`, `#6B6560`), added live miniature sphere swatches with a minimize toggle on the legend, English inferred cluster names, a slim single-line iconic toolbar (view order `سه‌بعدی` · `شبکه` · `جریان`, default scope `همه`, logout removed, sync icon moved beside `؟`), fixed LTR SVG text alignment on Sankey, distinct `جزئیات` empty state, and a mobile bottom-sheet drawer. Removed unused ring helper; verified all shared `app-shell` and `hub` `status.json` copies are identical.

## 94. Faster coding: smoother text selection and an all-codes list for «مثلث» (2026-12-19)

**Why:** Kawe reported the team was blocked: selecting text to code had become hard (especially on phones), editing an existing code was awkward, and the Triangle (coder 4, consensus) could not pick from the codes everyone had already written.

**Studio (`web/coding-studio-src`):**
- Selection is turned into one passage per paragraph it touches. A triple-click (or a drag to the line end) that grazes the next paragraph is clamped instead of showing «انتخاب را داخل یک پاراگراف نگه دارید»; a real multi-paragraph drag becomes a multi-segment draft. Edges snap to whole words.
- A single click on a sentence/passage now waits ~240 ms so a double/triple click (word/paragraph selection) is not hijacked by the sentence picker.
- Touch: the old 650 ms auto-capture (which grabbed the selection while people were still dragging the handles) is replaced by a floating «کد بزن» button under the selection.
- Clicking a code name in the text (the run caption) opens that passage's codes for editing.
- Coder 4 only: the picker shows one searchable list of every code label (own codes + every coder's, with who used it) and «+ کد تازه». Individual coders stay blind to each other.

**Compare (`web/coding/public/compare.html`), «جمع‌بندی مثلث» on:** besides tapping a sentence, any passage can be selected (mouse drag/double/triple click, or touch + «کد «مثلث» برای این تکه» button); it is highlighted and the Triangle box codes exactly that passage (multi-paragraph → one `segment_group_id`). The coder-4-only datalist is replaced by a filterable list of all codes from all coders plus «+ کد تازه».

**Verification:** Studio `npm test` (31), typecheck, build; `web/coding` tests (12). Playwright (desktop + iPhone 13 emulation) on demo data and a mocked compare API: triple-click, cross-paragraph drag, caption click, touch button, Triangle list filter/apply/new code. Not yet checked against the real database (preview uses it).

## 95. Review desk («جمع‌بندی») and passage tone («لحن») — started (2026-12-19)

**Ask (Kawe):** build sketch option B (passage-by-passage consensus desk for «مثلث») as a new tab with live DB access, keeping the post-list information of compare; and add a four-value sentiment to every coded passage (positive / negative / neutral / mixed) as a first-class DB field, set in Studio and in the desk.

**Plan and decisions:** `docs/coding/review-desk-and-sentiment.md` (written first so the work can resume if interrupted). Tone = nullable `coding_highlights.sentiment` with a named CHECK constraint, added idempotently by the server in both coding DBs; NULL = not set (no backfill). Desk = `/code-80/review`, reads `/export`, writes only coder 4 rows through existing endpoints.

**Built (same day):**
- `web/coding/server.js`: `ensureSentimentColumn` (ADD COLUMN IF NOT EXISTS + named CHECK `coding_highlights_sentiment_chk`, only if missing), `parseSentiment`; `POST /highlights` takes `sentiment` (and updates it on an identical existing row); `PATCH /highlights/:id` takes `code_id` and/or `sentiment`; invalid tone → 400 before any DB access. Route `/code(-80)/review`. Fresh-build scripts `src/ingest/build_coding*_db.py` declare the same column.
- Studio: `lib/sentiment.ts`, `ToneBar` in the code picker (one tone per passage, written to each of its rows, undoable), tone glyph after the code caption.
- `web/coding/public/review.html`: passages = overlapping coder 1–3 highlights per paragraph, adjacent same-code pieces merged; options per coder and code (keys 1–9), all-codes search/new code (N), tone (Q W E R), no code (0, browser-local note), later (S), Enter = save + next open passage, bulk «تأیید همهٔ هم‌نظرها»; post list with coder counts, overlap and Triangle progress. Shell tab «جمع‌بندی» on `/code-80` only (app-shell + `AppNav.tsx`).

**Verification:** `web/coding` tests 15 pass (new: tone parser, 400 on bad tone for POST/PATCH in both APIs, review route + tab); Studio `npm test` 34 pass, typecheck, build; app-shell tests 3 pass. Playwright with mocked API: desk keyboard flow (1 + W + Enter writes a coder-4 row with `negative`; N + new label; 0; auto-advance to next post), iPhone layout; Studio demo: tone saved on new row, changed afterwards, caption glyph. **Not yet run against Neon** (not reachable from the container): the column/constraint are created on the first request after deploy; the Vercel preview uses the real DBs.

**Follow-up (same PR):** Kawe asked to keep the whole post visible behind the passage. The desk now shows the full post masked (faded), the passage in focus centred and highlighted; other passages clickable; the separate «متن کامل پست» box is gone.

**Open:** tone not yet shown in compare / code map; «بی‌کد»/«بعداً» are per-browser notes, not DB data.

## 96. Post relevance («ربط») in the review desk (2026-12-19)

**Ask (Kawe):** add a way, during review, to mark whether a post is relevant at all; some posts are of no use to the study.

**Built:** nullable `coding_post_status.relevance` with named CHECK (`relevant`/`not_relevant`), created idempotently by the API and by the ingest builders; new `PUT /post-relevance` that only touches that column. Review desk: «مرتبط / نامرتبط» bar per post (key X), irrelevant posts struck through in the list, skipped when moving to the next open post, Triangle codes on them kept. Spec: `docs/coding/review-desk-and-sentiment.md` §3a.

**Verification:** `web/coding` tests 16 pass (new: relevance parser, schema guard, 400s on both APIs). Playwright with mocked API: X marks C03 and moves to C01; list shows ✕; restore sets `relevant`; earlier desk flow unchanged. Not yet run against Neon.

**Open:** relevance not yet shown in Studio / compare.

## 97. Review desk: code each part of a passage on its own (2026-12-19)

**Ask (Kawe):** the desk groups a passage and codes it in one go, but parts of it may need different codes; let each part be coded independently, easily, from the codes on show or a new one, plus tone and irrelevance.

**Built (`web/coding/public/review.html` only, no schema change):** parts = passage split at sentence ends and coders' highlight edges; parts card + clickable parts in the text, keys `[`/`]`; save goes on the selected range(s); desk stays and moves to the next uncoded part; «بی‌کد» renamed «بی‌ربط» and works per part. Spec §3b.

**Verification:** Playwright with mocked API: C01 passage 2 splits into 2 parts; `]` selects part 2, new code + tone `neutral` saved on exactly 150–197; earlier desk flow unchanged; server tests 13 pass.


## 98. Stage tab «۵» Codebook («دفترچهٔ کد»), live from the Triangle's codes (2026-12-19)

**Ask (Kawe):** a new top-level tab 5 for a tidy codebook in the paper's Appendix 1 format (Code | Description | Inclusion or/and Exclusion Criteria | Example*), after gathering all codes with an index and references; per-code page to add inclusion etc. The codes are exactly the «مثلث» (Triangle, coder 4) codes made or picked in the review desk, kept in sync, with editing and management. The code-space graph moves from tab 5 to 6. Sketch: design canvas page «دور ۶ · دفترچهٔ کد».

**Built:**
- `web/coding/server.js`: table `codebook_entries` (created on first request, Stage 4 only): one row per Triangle code (`code_id` = `coding_codes.id`), stable `ref_no` (shown C01, C02 …, given in order of first appearance, never reused), text fields `description`, `inclusion`, `exclusion`, `example`, `notes`. `GET /api/coding-80/codebook` adds rows for new Triangle codes and returns live + archived entries; `PATCH /api/coding-80/codebook/:codeId` saves only the fields sent. Merging a Triangle code fills the target's empty fields from the source and archives the source entry (`merged_into`); deleting archives it. Renaming to a label that exists returns 409 `label_taken`.
- `web/coding/public/codebook.html` (`/code-80/codebook`): index list (C-number, code, what coders 1–3 coded on the same passages, uses/posts, tone bar from per-passage «لحن», status complete/partial/undefined), paper view (the Appendix 1 table with dashed empty cells), entry drawer (`#C07`) with autosaving fields, coders' overlapping labels, references with tone filter and links to the desk/compare, team notes, rename / merge / delete (only unused codes) / new code. Export: Word (.doc table), CSV, print. Live sync every 20 s without overwriting text being typed.
- Shell (`web/shared/app-shell/app-shell.js` + sync) and Studio `AppNav.tsx`: tab ۵ «دفترچهٔ کد», «فضای کدها» now ۶.

**Verification:** `web/coding` tests 19 pass, shell/swipe tests pass, Studio rebuilt. Playwright with a mocked API: list, entry, autosave (PATCH body), merge flow, paper view, phone width. Not yet run against Neon.

**Open:** inclusion/exclusion are separate fields, joined as "Include: … / Exclude: …" in the paper table and Word export (to confirm with the team). Codebook text is not yet shown inside the review desk picker.

## 99. One public address: saintiment.vercel.app (2026-12-19)

**Request (Kaveh):** the project should be reachable from one link only, `https://saintiment.vercel.app/`. Remove the other addresses so nothing else stays public by accident.

**Decision (Kaveh, 2026-12-19):** remove the old Vercel domain entirely (no redirect) and turn off GitHub Pages.

**Changes:**
- Vercel project `sentiment-analysis-ai` (team `kercel274`): domain `sentiment-analysis-ai.vercel.app` removed; `saintiment.vercel.app` is the only project domain. The generated `*-kercel274.vercel.app` URLs cannot be removed; they stay behind Vercel Authentication. The 15 other projects in the team are unrelated and untouched.
- GitHub: Pages to be turned off (see the check below); repository "About" website set to `https://saintiment.vercel.app/`.
- Hub (`docs/hub/status.json`, `render.js`): GitHub Pages surface and its button removed. The two Pages-only pages the hub linked (team meeting guide 2026-09-25, Apify summary 2026-10-18) are now served from `/archive/` on the same host, with self-hosted Estedad instead of Google Fonts.
- README, `docs/hub/README.md`, `docs/project-map.md`: describe saintiment.vercel.app as the only public address.

**Check before merge (2026-12-22):** `saintiment.vercel.app` answers and `sentiment-analysis-ai.vercel.app` returns 404. GitHub Pages is **not** off yet: the Pages API reports it as built from `main` `/docs`, and the site still returns 200. Turn it off after this change is deployed, so the archive links do not break in between.

**Fixed while merging `main`:** this entry renumbered from 93 to 99; two links in the served Apify summary that opened HTML source on GitHub now open `/swipe`; a link to a file that is not in the repository was removed; leftover GitHub Pages wording removed from the hub sources.

## 100. Review desk: why a post is irrelevant, and a quieter desk (2026-12-24)

**Ask (Morteza, via Kawe):** posts are flagged irrelevant without saying why. An agent that later codes in the team's place needs the reason. Kawe also asked for a cleaner, faster coding interface in the same place.

**Built:** «نامرتبط» now asks for one or more reasons from a fixed list plus an optional note, stored in `coding_post_status.relevance_reasons` / `relevance_note`; the list with definitions is part of `/export`. Desk tidied so the post, the coders' codes and the decision fit on one screen. Spec: `docs/coding/review-desk-and-sentiment.md` §3c and §3d.

**Decision:** the eight reasons are a first proposal based on the notes on coder 3's uncoded posts, not yet agreed by the team. Existing irrelevant marks are left as they are and shown as «بی‌دلیل»; no reason was filled in for the team.

**Verification:** `web/coding` tests pass (20). The real server ran against a local Postgres 16 with the previous schema and six invented posts: columns added, reasons, undo, cancel, note, failed save and phone width checked in Chromium. Not run against Neon, because the team was coding live.

**Open:** team review of the reason list; reasons are not shown in Studio or compare.

## 101. Codebook tab: drafts, in-place paper table, valence (2026-12-24)

**Ask (Kaveh, during the team meeting):** make tab ۵ cleaner and easier to use; make the paper table look good; fill the Example column from a real usage; write default description and inclusion/exclusion texts that the team will edit; turn «لحن» into valence as Morteza described (19 Dec recap: a column showing where each code is used positively or negatively); delete the test code; the codebook must contain only the Triangle's codes.

**Built:**
- `codebook_entries.suggestions` (JSONB, additive): draft texts, stored apart from the team's fields. A draft is shown with a yellow line and becomes entry text only when someone edits or confirms it. Status is «نهایی» only when description, a criterion and a rephrased example come from the team.
- Example: a rephrased draft where one exists; otherwise the page picks a passage coded with the code and flags it as verbatim, to be rephrased before publication. Exports tag it the same way.
- `codebook.html`: list with the entry editor beside it on wide screens; other coders' labels removed from the list (only a folded writing aid inside an entry); codes on no passage listed separately and left out of the paper table; paper table editable in place, with a Valence column (count and post ids per value), also in the Word/CSV exports.
- UI word «لحن» → «والانس» in the Studio, review desk and codebook; neutral glyph ○ → 0, as in the paper draft. Column `sentiment` unchanged.
- Fixed: moving quickly to another entry could show the previous entry's unsaved text.

**Data changes (Stage 4 DB, backed up in `backup_20261224_*` tables):** test code 600 (C01) and its two highlights on E01 deleted; Claude-written drafts stored for the 22 remaining Triangle codes. They are proposals, not team decisions. No draft text is in this repository.

**Verification:** `web/coding` tests, Studio tests and typecheck pass; Playwright with a mocked API (autosave, confirm, in-place editing, failed save, exports, phone width). Live deployment not yet checked.

**Follow-up (Kaveh, same day):** the review desk tab shows a green triangle instead of the name «جمع‌بندی» (name kept as tooltip and accessible label). Approved for release.

**Open:** C05 («How can we integrate AI into BIM?») is on no passage; merge into C06 or delete. New codes get an automatic example but no drafted definition. Whether the Valence column stays in the published table is for the team to decide.

## 102a. Review desk: code any selected text of the post (hotfix, 2026-12-24)

**Ask (Kawe, team coding live):** on E10 passage 3/3 the whole line could not be selected to add a new Triangle code; the faded text around the passage was not usable.

**Fix (`review.html` only):** a mouse/touch selection anywhere in the post text (faded or not) becomes the target «کد روی متن انتخابی» (snapped to whole words, one paragraph, shown with a CSS highlight, Esc/× cancels). Coder options, existing codes or a new code are saved on exactly that span; the desk stays on the passage. A drag no longer counts as a click on a faded passage. Playwright (mocked API): selecting "now spend less time" in faded text saves paragraph 0, 48–67 with the exact quote; plain clicks still navigate.

## 103. Valence per code application, everywhere (2026-12-24)

**Ask (Kawe):** every code has its own valence («والانس»), not every post or passage; make it consistent, stable, clean and complete across the service.

**Found:** DB already per highlight row. But Studio picker and review desk set one value for the whole passage and wrote it to every row (the desk could overwrite saved Triangle codes' valence); Studio runs showed the first piece's value; compare and the code map showed none; bulk-agree saved none.

**Built (no schema/API change):** Studio per-code mini control in the picker, runs split on valence, glyphs in the post's coded list and codebook quotes; review desk per chosen/saved code controls, QWER on the highlighted code, single-row PATCH, prefill from the proposing coder, bulk-agree keeps agreed valence; compare glyphs + per-code control on Triangle chips; code map counts + per-quote glyph. Spec §2 rewritten.

**Verification:** Studio `npm test` 35 pass (new runs test), typecheck, build; `web/coding` 21 pass. Playwright with mocked API: desk saves two codes on one passage with different valence (null / mixed) and PATCHes one saved row only; compare ledger glyph + Triangle chip PATCH; code map counts; Studio demo: two codes on one passage stored negative / positive, captions show each.

**Open:** space graph (tab ۶) does not show valence.


## 104. Review desk: selections that end outside the text, and Triangle codes shown at their real range (2026-12-24)

Kawe (E10, passage 3/3): selecting a whole two-line phrase and saving a code left the code on the old passage range. Cause: the desk only read a selection when the mouse button was released *inside* the post text. A drag that ends past the end of a line, below the text box or on the cards underneath was never read, so the code was saved on the passage (coders 1–3 frame) instead of the selection. Reproduced with Playwright on mock data.

Fix in `web/coding/public/review.html`:
- Selection is read on mouseup/touchend/shift+arrow keyup anywhere on the page, whenever it touches the post text; a range that starts or ends outside the text is clamped to it. `postOffsets` now handles element boundaries too.
- Enter («ثبت») reads a still-visible selection first, so what is selected is what gets coded.
- Every saved Triangle code is painted at its real range in the post (CSS Custom Highlight `tri`; the active chip stronger, `triact`), also in the faded text. Before, only the passage frame was drawn, so a Triangle code on other words was invisible. Hovering a saved chip shows its quote.

No DB or API change. Rows already saved at the wrong range must be removed (×) and coded again.

## 105. Review desk: the Triangle's final code shapes the passage (2026-12-24)

After PR #64 the wider Triangle code was saved at the right range (Kawe's E10 screenshot shows the tint on the whole line), but the passage itself (focus box, passage list, parts) still followed the coders' narrower range, on every post. Root cause: `passages()` built passages from coders 1–3 only; the Triangle's own rows were only attached to them by overlap, so a final code could never change what the desk showed as the passage.

Fix in `web/coding/public/review.html`: Triangle rows take part in grouping, so a final code on a wider range widens the passage (or joins it with a neighbour under the existing run rule). Options and agreement still come from coders 1–3. After a reload the desk finds the same passage by key, else by the most overlap on the same paragraph (`findZ`), so it does not jump when a passage grows. After coding a free selection the desk stays on the passage that now holds it. Spec updated (`docs/coding/review-desk-and-sentiment.md`). No DB/API change.

## 106. Review of the day's PRs (#59–#65) and fixes (2026-12-24)

**Request (Kaveh):** check all of today's PRs and fix what is wrong. Read #59–#64 on `main` and the open #65 together; this change sits on top of #65.

**Checked, no problem:** the codebook lists only Triangle (coder 4) codes: entries, new-entry numbering, edits and exports all filter on coder 4. Other coders' labels appear only as the folded writing aid.

**Fixed:**
- Review desk: a teammate's new code arriving during the 30 s sync could shift the choices already picked, so another label would have been saved. Choices are now matched by coder and label, and dropped if the passage is gone.
- Review desk: the same code picked from two coders was saved as two overlapping Triangle rows (double count in the codebook). Now one row over both spans, as the spec says.
- Review desk: after a free selection, clicking a part or «کل تکه» still saved on the free selection. Selections further down no longer scroll out of view; whole-word snapping works for letters such as «ü»; Shift+arrow selection can be extended; coding a free selection elsewhere no longer clears the passage's «کد نمی‌خواهد» note.
- Valence: on a multi-part passage with several codes, compare changed every code; the desk changed one piece only. Both now change all pieces of that one code.
- API: adding a code that already exists on the same span with no valence (Studio always sends `null`) erased the valence already there.
- Codebook: an emptied draft came back on the next sync, and merging lost the source's drafts. Emptying a field now discards its draft; drafts merge like text.
- Desk, compare, codebook: a refresh after a save was skipped while the periodic sync was running, so the new state could be missing for up to 30 s; the codebook could briefly show the text from before a save. Compare no longer redraws over a code being typed, and a passage picked on one post is dropped when the address changes to another.

**Verification:** `web/coding` tests; 16 browser checks in Chromium against the real server on a local Postgres 16 with invented posts. No schema change. Not run against Neon.

**Not changed:** in the Studio, two applications of one code that start at the same letter with different valence share a React key (rare, display only).

## 107. Review desk: one Triangle code over several lines (2026-12-31)

**Ask (Kaveh, S23, team coding live):** selecting "Because the future…" and "It will belong…" together coded only the first line; the second (coded by Morteza) could not share the code.

**Cause:** the lines are separate paragraphs, and the desk (`captureFree` in `web/coding/public/review.html`) cut every selection at the end of its first paragraph. The database already supports shared codes (`segment_group_id`), which Studio and compare use; the desk did not.

**Fix:** a selection keeps one part per line and is saved as one group. A Triangle code already on one of the lines can be stretched over the rest: its row is kept and joined through a new optional `segment_group_id` on `PATCH /highlights/:id`. Valence and × act on all pieces. No schema change, no change to existing data. Spec §3e.

**Verification:** `web/coding` tests; Playwright with a real mouse drag against the real server on a local Postgres 16 with an invented post: old page reproduced the bug; new page checked for stretch, new code, valence, removal, one-line selection, retry after a failed write, other coders' rows unchanged, result readable in Studio, compare and codebook. Not run against Neon.

**Open:** the codebook counts a code shared by two lines as two uses; whether it should be one is for the team.

**Follow-up (Kaveh, same day):** after coding S23 the passage list showed «⛓ با ۷» instead of «✓ مثلث», which read as if the Triangle's code was missing. Display only; the rows were saved as Triangle. The list now always says «✓ مثلث»; the link is in the tooltip and the chip says «(۲ خط)».
