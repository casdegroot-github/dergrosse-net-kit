# dergrosse-mail

How a dergrosse-net App sends mail (infra repo ADR-0019). The App keeps its mails; this package
renders and sends them.

- **Mailbox**: one per App, set in its stack: `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT` (465),
  `EMAIL_SMTP_SECURITY` (`ssl` | `starttls` | `none`), `EMAIL_SMTP_USERNAME`, `EMAIL_SMTP_PASSWORD`
  (sops), `EMAIL_FROM` (`Leesvoer <leesvoer@dergrosse.ch>`). No host means mail is off.
- **A mail** is a template pair in the App's own Jinja environment: `<name>.html` and `<name>.txt`.
  Mail programs ignore stylesheets: write the HTML as tables with inline styles, and show images
  as `cid:` (pass them as `Image`s, they are in the context as `images`).

```python
from dergrosse_mail import File, Image, Mailer, Settings

mailer = Mailer(Settings.from_env(), templates)  # the App's jinja2.Environment
logo = Image("image/png", logo_png)
letter = mailer.compose("letter", to=address, subject="Your books", images=[logo],
                        files=[File("book.epub", "application/epub+zip", data)], logo=logo.cid)
await asyncio.to_thread(mailer.send, [letter])
```

Install from an App's `pyproject.toml`:

```toml
dependencies = ["dergrosse-mail @ git+https://github.com/casdegroot-github/dergrosse-net-kit@main#subdirectory=packages/dergrosse-mail"]
```

Migadu's Micro plan sends 20 mails a day for the whole domain, every App's together.
