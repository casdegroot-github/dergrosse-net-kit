"""Mail for dergrosse-net Apps: an App keeps its mails as template pairs (`<name>.html` and
`<name>.txt`) in its own Jinja environment; `send` renders a pair and sends it from the App's
mailbox, set by EMAIL_SMTP_HOST, _PORT, _SECURITY (ssl | starttls | none), _USERNAME, _PASSWORD
and EMAIL_FROM.

    mailer = Mailer(templates)
    await mailer.send("letter", to=address, subject="Your books",
                      images={"logo": logo_png}, files={"book.epub": data}, name="Oma")

In the HTML an image is `<img src="cid:logo">`: mail programs block images from the web.
"""

import asyncio
import mimetypes
import os
import smtplib
import ssl
from collections.abc import Mapping
from email.message import EmailMessage
from email.utils import formatdate, make_msgid, parseaddr
from typing import Any

import jinja2

# Python before 3.14 doesn't know these, and a reader's e-reader goes by the type.
mimetypes.add_type("application/epub+zip", ".epub")
mimetypes.add_type("application/x-mobipocket-ebook", ".mobi")
mimetypes.add_type("application/vnd.amazon.ebook", ".azw3")

_IMAGE_TYPES = {b"\x89PNG": "png", b"\xff\xd8\xff": "jpeg", b"GIF8": "gif", b"RIFF": "webp"}


class Mailer:
    def __init__(self, templates: jinja2.Environment) -> None:
        self.templates = templates
        env = os.environ.get
        self.host = env("EMAIL_SMTP_HOST", "")
        self.port = int(env("EMAIL_SMTP_PORT", "465"))
        self.security = env("EMAIL_SMTP_SECURITY", "ssl")
        if self.security not in ("ssl", "starttls", "none"):
            raise ValueError(f"EMAIL_SMTP_SECURITY must be ssl, starttls or none, not {self.security!r}")
        self.username = env("EMAIL_SMTP_USERNAME", "")
        self.password = env("EMAIL_SMTP_PASSWORD", "")
        self.sender = env("EMAIL_FROM", "") or self.username

    @property
    def enabled(self) -> bool:
        """False without EMAIL_SMTP_HOST: the App has no mailbox, so offers no mail."""
        return bool(self.host)

    async def send(
        self,
        template: str,
        *,
        to: str,
        subject: str,
        images: Mapping[str, bytes] = {},
        files: Mapping[str, bytes] = {},
        **context: Any,
    ) -> None:
        """Renders `<template>.txt` and `<template>.html` with `context` and sends them as one
        mail. `images` are PNG, JPEG, GIF or WebP, shown by name as `cid:<name>`; `files` are
        attachments by filename. Raises OSError or smtplib.SMTPException when sending fails."""
        mail = EmailMessage()
        mail["From"] = self.sender
        mail["To"] = to
        mail["Subject"] = subject
        # Spam filters distrust a mail without these, and the SMTP server does not always add them.
        mail["Date"] = formatdate(localtime=True)
        mail["Message-ID"] = make_msgid(domain=parseaddr(self.sender)[1].partition("@")[2] or None)
        mail.set_content(self.templates.get_template(f"{template}.txt").render(**context))
        mail.add_alternative(self.templates.get_template(f"{template}.html").render(**context), subtype="html")
        html = mail.get_payload()[1]
        for name, data in images.items():
            html.add_related(data, maintype="image", subtype=_image_type(data), cid=f"<{name}>")
        for name, data in files.items():
            main, _, sub = (mimetypes.guess_type(name)[0] or "application/octet-stream").partition("/")
            mail.add_attachment(data, maintype=main, subtype=sub, filename=name)
        await asyncio.to_thread(self._send, mail)

    def _send(self, mail: EmailMessage) -> None:
        if self.security == "ssl":
            server: smtplib.SMTP = smtplib.SMTP_SSL(self.host, self.port, context=ssl.create_default_context(), timeout=60)
        else:
            server = smtplib.SMTP(self.host, self.port, timeout=60)
        with server:
            if self.security == "starttls":
                server.starttls(context=ssl.create_default_context())
            if self.username and self.password:
                server.login(self.username, self.password)
            server.send_message(mail)


def _image_type(data: bytes) -> str:
    for magic, subtype in _IMAGE_TYPES.items():
        if data.startswith(magic) and (subtype != "webp" or data[8:12] == b"WEBP"):
            return subtype
    raise ValueError("images must be PNG, JPEG, GIF or WebP; mail programs show no other kind")
