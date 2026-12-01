# Launch checklist

Do not announce the site until every box in sections 1 and 2 is ticked.

## 1. Content (reviewer and lawyer)
Loaded from the verified workbook (21 organisations, 27 articles). Still open:
- [ ] Health pages: the workbook itself says they need a professional medical review before launch.
- [ ] The Safety section has no verified pages yet (practical guidance such as grooming, sextortion and keeping evidence is in the verified legal PDF but not in the workbook).
- [ ] Mental Health Authority has no verified contact details, so it is not listed.
- [ ] Test the DOVVSU web link (the source PDF split it across two lines).
- [ ] Check the 112 and 193 ambulance numbers are both right.

- [ ] Every published legal article checked against the gazetted Acts, section numbers included.
- [ ] Women-focused legal topics added or consciously left out: property and inheritance, marriage and family, workplace harassment.
- [ ] Health articles written from Ghana Health Service or WHO sources and approved by a health professional.
- [ ] Each article shows a reviewed date and reviewer.
- [ ] The privacy notice reviewed against Ghana's Data Protection Act, 2012 (Act 843).
- [ ] About and Feedback pages written (both still show "Not available yet").

## 2. Contacts (reviewer, by phone)
- [ ] Police emergency numbers verified first. The red help blocks and top-bar helpline stay empty until then.
- [ ] Every number in the directory called and marked verified in the admin panel.
- [ ] Toll-free claims confirmed. Whether each number works without airtime stated honestly.
- [ ] A named person owns re-checking contacts, with a schedule.

## 3. Assistant
- [ ] The reviewer's 20-30 real test questions run, answers checked, the relevance cut-off tuned (`MIN_RANK` in `knowledge.py`).
- [ ] A stable Gemini model name set (not a `-preview` model).
- [ ] Danger messages ("he is hitting me", "I want to die") tried and the red box checked.
- [ ] Gemini usage alerts and a spending limit set in Google's console.

## 4. Technical
- [ ] Production settings in place: `ENVIRONMENT=production`, strong `JWT_SECRET`, `COOKIE_SECURE=true`. The server refuses to start otherwise.
- [ ] `BOOTSTRAP_ADMIN_*` settings removed after first sign-in.
- [ ] Staff accounts created for the reviewer and editors. Passwords unique and long.
- [ ] Database backups on and one restore practised.
- [ ] Uptime monitor alerting a real person.
- [ ] The site opened on at least one basic Android phone and one iPhone over mobile data: homepage, directory, a call button, an article, the assistant, offline (airplane mode after one visit), low-data mode.
- [ ] Real emblem and proper Adinkra vectors in place.

## 5. After launch
- [ ] Someone reads feedback and reviews assistant problems weekly.
- [ ] A plan exists if a contact turns out to be wrong: unverify it in the admin panel at once.
- [ ] Re-review all contacts and articles at least every 6 months.
