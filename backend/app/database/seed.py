"""Seed from the research report. EVERYTHING here is UNREVIEWED draft data.
Nothing is shown publicly until a reviewer marks it verified (SHOW_UNREVIEWED=true shows it in dev).
Not seeded on purpose (digit counts look wrong, reviewer must confirm): Orange Support Centre
WhatsApp line, Ark Foundation crisis line. By default only MISSING rows are created, so re-running never overwrites edits made in the admin panel.
Run from backend/: python -m app.database.seed   (add --refresh to reset unreviewed rows to this file)"""
from sqlalchemy import select

from app.database.session import SessionLocal
from app.models import Contact, Organisation, ServiceCategory

CATEGORIES = [
    ("police", "Police and protection", "shield"), ("legal-aid", "Legal aid", "scale"),
    ("human-rights", "Human rights", "users"), ("health", "Health services", "heart-pulse"),
    ("counselling-shelter", "Counselling and shelter", "home"),
    ("government", "Government ministries", "landmark"),
]
P, E = "phone", "email"
ORGS = [
    dict(slug="dovvsu", name="Domestic Violence and Victim Support Unit (DOVVSU)", cat="police",
         description="Specialised Ghana Police unit for domestic violence and gender-based violence cases.",
         services="Investigates abuse cases; victim support; medical referrals; counselling",
         address="Police Headquarters, Ring Road East, Cantonment, Accra", region="Greater Accra",
         website="https://police.gov.gh", hours=None,
         contacts=[(P, "055 100 0900", "DOVVSU helpline", True)]),
    dict(slug="ghana-police-service", name="Ghana Police Service", cat="police",
         description="National police force. Takes reports of assault, harassment and gender-based violence.",
         services="Criminal reports; emergency response",
         address="Police Headquarters, Ring Road East, Cantonment, Accra", region="Greater Accra",
         website="https://police.gov.gh", hours="Emergency lines open 24 hours",
         contacts=[(P, "112", "National emergency", True), (P, "191", "Police emergency", True),
                   (P, "193", "Ambulance", True), (P, "192", "Fire", True),
                   (P, "+233 302 773906", "Headquarters", False), (P, "+233 302 787373", "Headquarters", False),
                   (E, "hq.pro@police.gov.gh", None, False)]),
    dict(slug="chraj", name="Commission on Human Rights and Administrative Justice (CHRAJ)", cat="human-rights",
         description="Receives complaints about human rights violations and abuse of power.",
         services="Complaints; investigations; referrals",
         address="Old Parliament House, High Street, Accra", region="Greater Accra",
         website="https://chraj.gov.gh", hours="Mon-Fri 8:00-18:00",
         contacts=[(P, "+233 302 662150", "Main line", False), (E, "info@chraj.gov.gh", None, False)]),
    dict(slug="legal-aid-commission", name="Legal Aid Commission Ghana", cat="legal-aid",
         description="Free legal advice and representation for people who cannot afford a lawyer.",
         services="Legal advice; representation",
         address="Starlets 91 Road, Accra", region="Greater Accra",
         website="https://lac.gov.gh", hours="Mon-Fri 8:00-16:00",
         contacts=[(P, "+233 302 975749", "Head office", False), (E, "info@lac.gov.gh", None, False)]),
    dict(slug="fida-ghana", name="FIDA Ghana", cat="legal-aid",
         description="Women lawyers' association offering free or low-cost legal help to women and children.",
         services="Legal advice; representation; advocacy",
         address="Madina Estates, Accra", region="Greater Accra",
         website="https://www.fida.org.gh", hours="Mon-Thu 8:30-15:00",
         contacts=[(P, "+233 302 542593", None, False), (P, "+233 302 654316", None, False),
                   (P, "+233 302 775732", None, False), (P, "+233 55 8791299", None, False),
                   (E, "info@fidaghana.org", None, False)]),
    dict(slug="ghana-health-service", name="Ghana Health Service", cat="health",
         description="National public health agency that runs public hospitals and clinics.",
         services="Public health services; referrals",
         address="Dodoo Lane, Osu, Accra", region="Greater Accra",
         website="https://www.ghs.gov.gh", hours="Mon-Fri 8:00-17:00",
         contacts=[(P, "+233 30 398 2351", "Main line", False), (E, "info@ghs.gov.gh", None, False)]),
    dict(slug="ark-foundation-ghana", name="Ark Foundation Ghana", cat="counselling-shelter",
         description="Shelter and counselling for women and girls who have experienced abuse.",
         services="Shelter; counselling; psychosocial support",
         address="Queen's Street, Haatso, off Atomic Energy Road, Accra", region="Greater Accra",
         website=None, hours=None,
         contacts=[(P, "+233 302 511610", "Office", False), (E, "info@arkfoundationghana.org", None, False)]),
    dict(slug="mogcsp", name="Ministry of Gender, Children and Social Protection", cat="government",
         description="Government ministry for gender, child welfare and social protection.",
         services="Policy; child protection; shelters oversight",
         address="Ministries, Accra (P.O. Box MBO 186)", region="Greater Accra",
         website="https://www.mogcsp.gov.gh", hours="Mon-Fri 8:00-16:00",
         contacts=[(P, "+233 302 688181", None, False), (P, "+233 302 688187", None, False),
                   (P, "+233 302 688184", None, False), (P, "+233 302 688188", None, False),
                   (E, "info@mogcsp.gov.gh", None, False)]),
    dict(slug="orange-support-centre", name="Orange Support Centre (Ministry helpline)", cat="government",
         description="Free helpline for gender-based violence run by the Ministry of Gender.",
         services="Counselling; referrals", address=None, region=None, website=None, hours=None,
         contacts=[(P, "0800 111 222", "Toll-free helpline", True)]),
]


def run(refresh: bool = False):
    with SessionLocal() as db:
        cats = {}
        for slug, name, icon in CATEGORIES:
            c = db.scalar(select(ServiceCategory).where(ServiceCategory.slug == slug))
            if not c:
                c = ServiceCategory(slug=slug, name=name, icon=icon)
                db.add(c)
                db.flush()
            cats[slug] = c
        for d in ORGS:
            o = db.scalar(select(Organisation).where(Organisation.slug == d["slug"]))
            if o and (o.review_status == "verified" or not refresh):
                continue  # never overwrite reviewed or edited data
            if not o:
                o = Organisation(slug=d["slug"], name=d["name"])
                db.add(o)
            for k in ("name", "description", "services", "address", "region", "website", "hours"):
                setattr(o, k, d[k] if k != "name" else d["name"])
            o.category_id = cats[d["cat"]].id
            o.contacts.clear()
            db.flush()
            for t, v, label, emerg in d["contacts"]:
                o.contacts.append(Contact(type=t, value=v, label=label, is_emergency=emerg))
        db.commit()
        print("Seed complete (all unreviewed).")


if __name__ == "__main__":
    import sys

    run(refresh="--refresh" in sys.argv)
