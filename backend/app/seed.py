"""
Fills the database with the demo content.

    python -m app.seed

WARNING: deletes all existing content (admin users are kept).
Texts come from app/seed_data/*.json, images from seed-assets/.
"""

import json
import shutil
from datetime import date, datetime, timedelta

from sqlalchemy import select

from . import models as m
from .config import ADMIN_EMAIL, ADMIN_PASSWORD, BASE_DIR, MEDIA_DIR, TZ_HOURS
from .database import Base, SessionLocal, engine
from .richtext import markdown_to_html as md
from .security import hash_password
from .utils import slugify

DATA = BASE_DIR / "app" / "seed_data"
ASSETS = BASE_DIR / "seed-assets"


def load(name: str):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def image(name: str) -> str | None:
    """Copy a demo image into media/ and return the name stored in the database."""
    src = ASSETS / f"{name}.webp"
    if not src.exists():
        print(f"  ! missing demo image {src.name}")
        return None
    dest = MEDIA_DIR / "demo" / src.name
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dest)
    return f"demo/{src.name}"


def local_time(iso_utc: str) -> datetime:
    """'2026-11-20T18:59:00.000Z' (UTC) -> Tashkent local time without timezone."""
    utc = datetime.fromisoformat(iso_utc.replace("Z", "+00:00")).replace(tzinfo=None)
    return utc + timedelta(hours=TZ_HOURS)


UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]


def uz_day_month(dt: datetime) -> str:
    return f"{dt.day}-{UZ_MONTHS[dt.month - 1]}"


def lines(values) -> str:
    return "\n".join(values)


def reset_database() -> None:
    keep = {m.User.__table__}
    Base.metadata.drop_all(engine, tables=[t for t in Base.metadata.sorted_tables if t not in keep])
    Base.metadata.create_all(engine)
    if MEDIA_DIR.exists():
        shutil.rmtree(MEDIA_DIR)
    MEDIA_DIR.mkdir(parents=True)


def run() -> None:
    print("resetting database…")
    reset_database()
    db = SessionLocal()

    # admin user ---------------------------------------------------------------
    if not db.scalar(select(m.User).where(m.User.email == ADMIN_EMAIL)):
        db.add(m.User(email=ADMIN_EMAIL, name="Administrator", password=hash_password(ADMIN_PASSWORD), role="admin"))
        print(f"admin user created: {ADMIN_EMAIL}")

    # topics & authors -----------------------------------------------------------
    people = load("people")
    extra = load("extras")
    topics = {}
    for i, t in enumerate(people["topics"]):
        topics[t["slug"]] = m.Topic(
            slug=t["slug"], title=t["uz"], title_en=t["en"], title_ru=extra["topics_ru"].get(t["slug"]), description=t["desc"], color=t["color"], icon=t["icon"], order=i + 1
        )
    db.add_all(topics.values())

    authors = {}
    for i, a in enumerate(people["authors"]):
        plain = a["name"].replace("Dr. ", "").replace("Prof. ", "")
        authors[a["key"]] = m.Author(
            slug=slugify(plain), name=a["name"], kind=a["kind"], position=a["position"], bio=a["bio"],
            region=a["region"], photo=image(f"author-{a['key']}"), order=i + 1,
        )
    db.add_all(authors.values())

    def T(slugs):
        return [topics[s] for s in slugs]

    def A(keys):
        return [authors[k] for k in keys or []]

    # library ----------------------------------------------------------------------
    library = load("library")
    books = {}
    for b in library["books"]:
        slug = slugify(b["title"])
        books[slug] = m.Book(
            slug=slug, title=b["title"], title_translated=b["titleUz"], authors_text=b["authors"], year=b["year"],
            category=b["category"], summary=b["summary"], why_read=b["whyRead"], badge=b.get("badge"),
            featured=b.get("featured", False), topics=T(b["topics"]), language="en", cover=image(f"book-{slug}"),
            external_url=f"https://www.google.com/search?tbm=bks&q={b['title']} {b['authors']}".replace(" ", "+"),
        )
    db.add_all(books.values())

    classics = {}
    for i, c in enumerate(library["classics"]):
        classics[c["slug"]] = m.ClassicalText(
            slug=c["slug"], title=c["title"], original_title=c["originalTitle"], thinker=c["thinker"], era=c["era"],
            original_language=c["originalLanguage"], intro=c["intro"], context=md(c["context"]),
            key_ideas=lines(f"{k['title']} | {k['text']}" for k in c["keyIdeas"]), commentary=md(c["commentary"]),
            questions=lines(c["questions"]), full_text_url=c.get("fullTextUrl"), featured=c.get("featured", False),
            topics=T(c["topics"]), order=i + 1, cover=image(f"classic-{c['slug']}"),
        )
    db.add_all(classics.values())

    # publications -------------------------------------------------------------------
    pubs = {}
    for p in load("publications"):
        pubs[p["slug"]] = m.Publication(
            slug=p["slug"], kind=p["kind"], series=p.get("series"), title=p["title"], subtitle=p.get("subtitle"),
            excerpt=p["excerpt"], content=md(p["content"]), summary=p["summary"], key_points=lines(p["keyPoints"]),
            references=lines(p.get("references", [])), authors=A(p.get("authors")),
            external_authors=p.get("externalAuthors"), journal=p.get("journal"), external_url=p.get("externalUrl"),
            published_date=date.fromisoformat(p["date"]), read_time=p["readTime"], topics=T(p["topics"]),
            language=p.get("language", "uz"), featured=p.get("featured", False), cover=image(f"pub-{p['slug']}"),
        )
    db.add_all(pubs.values())

    # courses ------------------------------------------------------------------------
    for i, c in enumerate(load("courses")):
        course = m.Course(
            slug=c["slug"], title=c["title"], title_en=c["titleEn"], code=c["code"], tagline=c["tagline"],
            summary=c["summary"], description=md(c["description"]), outcomes=lines(c["outcomes"]),
            level=c["level"], duration=c["duration"], instructors=A(c["instructors"]), topics=T(c["topics"]),
            featured=True, order=i + 1, cover=image(f"course-{c['slug']}"),
            reading_books=[books[s] for s in c["readings"] if s in books],
            reading_classics=[classics[s] for s in c["readings"] if s in classics],
            reading_publications=[pubs[s] for s in c["readings"] if s in pubs],
        )
        for n, ls in enumerate(c["lessons"]):
            bullets = "\n".join(f"- {pt}" for pt in ls["points"])
            course.lessons.append(
                m.Lesson(order=n + 1, title=ls["title"], duration=ls["duration"], summary=ls["summary"],
                         content=md(f"{ls['summary']}\n\n### Asosiy tushunchalar\n\n{bullets}"))
            )
        for n, q in enumerate(c["quiz"]):
            course.quiz.append(
                m.QuizQuestion(order=n + 1, question=q["q"], options=lines(q["options"]), correct=q["correct"], explanation=q["explanation"])
            )
        db.add(course)

    # hub ------------------------------------------------------------------------------
    hub = load("hub")

    # Keep the demo "live": move competition dates (and upcoming roundtables) forward so that the
    # open competition always ends about a week after the day the seed is run.
    written_on = datetime(2026, 11, 13)  # the date the demo texts were written for
    open_deadline = local_time(next(c["deadline"] for c in hub["competitions"] if c["acceptSubmissions"]))
    target = datetime.combine(date.today() + timedelta(days=8), open_deadline.time())
    shift = max(timedelta(0), target - open_deadline)

    def shifted(dt: datetime, upcoming_only: bool = False) -> datetime:
        return dt + shift if not upcoming_only or dt > written_on else dt
    for s in hub["sessions"]:
        db.add(
            m.Session(
                slug=s["slug"], title=s["title"], question=s["question"], summary=s["summary"],
                takeaways=lines(s["takeaways"]), notes=md(s["notes"]) if s.get("notes") else None,
                date=shifted(local_time(s["date"]), upcoming_only=True), format=s["format"], location=s.get("location"),
                speakers=A(s["speakers"]), participants=s.get("participants"), topics=T(s["topics"]),
                featured=s.get("featured", False), cover=image(f"session-{s['slug']}"),
            )
        )

    current = None
    for c in hub["competitions"]:
        comp = m.Competition(
            slug=c["slug"], number=c["number"], title=c["title"], prompt=c["prompt"], description=md(c["description"]),
            rules=lines(hub["competitionRules"]),
            criteria=lines(f"{k['title']} | {k['weight']}" for k in hub["competitionCriteria"]),
            prizes=lines(hub["competitionPrizes"]), start_date=date.fromisoformat(c["startDate"]) + shift,
            deadline=shifted(local_time(c["deadline"])), min_words=c["minWords"], max_words=c["maxWords"],
            audience=c["audience"], judges=A(c["judges"]), accept_submissions=c["acceptSubmissions"],
            topics=T(c["topics"]), featured=c.get("featured", False), cover=image(f"competition-{c['number']}"),
        )
        for n, w in enumerate(c["winners"]):
            comp.winners.append(
                m.Winner(
                    order=n + 1, place=w["place"], name=w["name"], age=w["age"], school=w["school"], region=w["region"],
                    essay_title=w["essayTitle"], essay_excerpt=w["essayExcerpt"],
                    essay=md(w["essay"]) if w.get("essay") else None, photo=image(f"winner-{slugify(w['name'])}"),
                )
            )
        db.add(comp)
        if c["acceptSubmissions"] and current is None:
            current = comp

    # example inbox items (so editors see what they look like) --------------------------
    db.flush()
    if current:
        db.add(m.Submission(
            competition_id=current.id, full_name="Namuna Ishtirokchi", age=17, email="namuna@example.com",
            region="Toshkent shahri", school="Akademik litsey", essay_title="Namuna insho: ovoz va masʼuliyat",
            essay="Bu admin panelda topshirilgan insholar qanday koʻrinishini koʻrsatish uchun namuna yozuv.", word_count=14,
        ))
    db.add(m.Proposal(topic="Iqlim oʻzgarishi va Orol muammosi: yoshlar nima qila oladi?", description="Namuna taklif.", name="Namuna", contact="@namuna", region="Nukus"))

    # settings pages ------------------------------------------------------------------------
    st, sx = hub["settings"], extra["settings"]
    ru_months = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"]
    db.add(m.SiteSettings(
        site_name="AL-FOROB AVLODIDAN", tagline=st["tagline"], tagline_en="A home for knowledge, critical thinking and heritage",
        tagline_ru=sx["tagline_ru"], description=st["description"], description_ru=sx["description_ru"], announcement_enabled=True,
        announcement_text=f"12-haftalik insho tanlovi davom etmoqda — topshirish muddati {uz_day_month(current.deadline)}",
        announcement_text_en=f"Weekly essay competition #12 is open — deadline {current.deadline.day} {current.deadline:%B}",
        announcement_text_ru=f"Открыт еженедельный конкурс эссе №12 — приём до {current.deadline.day} {ru_months[current.deadline.month - 1]}",
        announcement_link="/uz/musobaqalar",
        email="info@alforob.uz", phone="+998 00 000 00 00", address="Toshkent, Oʻzbekiston", address_ru=sx["address_ru"],
        telegram_channel=sx["telegram_channel"], telegram_group=sx["telegram_group"],
        instagram=sx["instagram"], youtube=sx["youtube"],
        hub_question=st["hubQuestion"], hub_question_ru=sx["hub_question_ru"],
        hub_question_context=st["hubQuestionContext"], hub_question_context_ru=sx["hub_question_context_ru"],
        hub_rules=lines(st["hubRules"]), hub_rules_ru=lines(sx["hub_rules_ru"]),
    ))
    hr = extra["home_ru"]
    db.add(m.HomePage(
        hero_eyebrow="Forobiy merosidan — zamonaviy tafakkurga",
        hero_eyebrow_en="From the heritage of al-Farabi to modern thought", hero_eyebrow_ru=hr["eyebrow"],
        hero_title="Yoshlar uchun siyosat, iqtisod va falsafa boʻyicha ishonchli bilim maydoni",
        hero_title_en="A trusted place for young people to learn politics, economics and philosophy", hero_title_ru=hr["title"],
        hero_highlight="ishonchli bilim", hero_highlight_en="trusted place", hero_highlight_ru=hr["highlight"],
        hero_subtitle="Akademik kurslar, ochiq tadqiqotlar, raqamli kutubxona, kitob klubi, davra suhbatlari va haftalik insho tanlovlari — barchasi bitta platformada, oʻzbek tilida va bepul.",
        hero_subtitle_en="Courses, open research, a digital library, a reading club, roundtables and weekly essay competitions — in one free platform.",
        hero_subtitle_ru=hr["subtitle"],
        spotlight=pubs.get("forobiy-fozil-shahar-tahlili"),
    ))
    for i, sl in enumerate(extra["slides"]):
        db.add(m.HeroSlide(order=i + 1, image=image(sl["image"]), fit=sl.get("fit", "cover"), title=None, active=True))
    for i, q in enumerate(extra["quotes"]):
        db.add(m.Quote(order=i + 1, **{k: v for k, v in q.items()}))

    ab, mission, ax = hub["about"], extra["mission"], extra["about"]
    db.add(m.AboutPage(
        intro=ab["intro"], intro_en=ax["intro_en"], intro_ru=ax["intro_ru"], manifesto=md(ab["manifesto"]),
        mission=mission["uz"], mission_en=mission["en"], mission_ru=mission["ru"],
        vision=ab["vision"], vision_en=ax["vision_en"], vision_ru=ax["vision_ru"],
        values=lines(f"{v['title']} | {v['text']}" for v in ab["values"]),
        faq=lines(f"{f['q']} | {f['a']}" for f in ab["faq"]),
        team=A(["jasur", "malika", "behruz", "nodira", "rustam", "dilshod"]),
    ))

    # reading club --------------------------------------------------------------------------
    today = date.today()
    for r in extra["reading_club"]:
        when = datetime.combine(today + timedelta(days=r["days"]), datetime.min.time()).replace(hour=r["hour"])
        db.add(m.ReadingClubMeeting(
            slug=r["slug"], title=r["title"], title_en=r.get("title_en"), book=books.get(r.get("book")),
            reading=r.get("reading"), reading_en=r.get("reading_en"), description=r["description"],
            questions=lines(r["questions"]), date=when, format=r["format"], location=r.get("location"),
            featured=r.get("featured", False),
        ))

    # virtual tour ---------------------------------------------------------------------------
    for i, t in enumerate(extra["tour"]):
        fields = {k: v for k, v in t.items() if k != "content"}
        db.add(m.TourStop(order=i + 1, content=md(t["content"]), cover=image(f"tour-{t['slug']}"), **fields))

    db.commit()
    db.close()
    print("done.")
    print(f"admin panel: http://localhost:8000/admin  —  {ADMIN_EMAIL} / {ADMIN_PASSWORD}  (change the password!)")


if __name__ == "__main__":
    run()
