"""Mail for dergrosse-net Apps: an App keeps its mails as template pairs (`<name>.html` and
`<name>.txt`) in its own Jinja environment; this renders a pair into one message, with inline
images and attachments, and sends it from the App's own mailbox.

    mailer = Mailer(Settings.from_env(), templates)
    letter = mailer.compose("letter", to="reader@example.org", subject="Hi", name="Reader")
    mailer.send([letter])  # blocking: from async code, `await asyncio.to_thread(mailer.send, ...)`
"""

import os
import smtplib
import ssl
from collections.abc import Sequence
from dataclasses import dataclass, field
from email.message import EmailMessage
from email.utils import formataddr, make_msgid
from typing import Any, Literal

import jinja2

Security = Literal["ssl", "starttls", "none"]


@dataclass(frozen=True)
class Settings:
    """The App's mailbox. Without a host, mail is off (`enabled` is false)."""

    host: str = ""
    port: int = 465
    security: Security = "ssl"
    username: str = ""
    password: str = ""
    # The From header, e.g. "Leesvoer <leesvoer@dergrosse.ch>"; the username when empty.
    sender: str = ""

    @property
    def enabled(self) -> bool:
        return bool(self.host)

    @classmethod
    def from_env(cls) -> "Settings":
        """The same names in every App: EMAIL_SMTP_HOST, _PORT, _SECURITY, _USERNAME, _PASSWORD
        and EMAIL_FROM."""
        env = os.environ.get
        security = env("EMAIL_SMTP_SECURITY", "ssl")
        if security not in ("ssl", "starttls", "none"):
            raise ValueError(f"EMAIL_SMTP_SECURITY must be ssl, starttls or none, not {security!r}")
        return cls(
            host=env("EMAIL_SMTP_HOST", ""),
            port=int(env("EMAIL_SMTP_PORT", "465")),
            security=security,
            username=env("EMAIL_SMTP_USERNAME", ""),
            password=env("EMAIL_SMTP_PASSWORD", ""),
            sender=env("EMAIL_FROM", ""),
        )


@dataclass(frozen=True)
class File:
    """An attachment."""

    name: str
    content_type: str
    data: bytes


@dataclass(frozen=True)
class Image:
    """An image the HTML shows as `<img src="cid:{{ image.cid }}">`, carried in the mail itself:
    mail programs block images from the web, and the box isn't reachable from it anyway."""

    content_type: str
    data: bytes
    cid: str = field(default_factory=lambda: make_msgid(domain="dergrosse.ch")[1:-1])


class Mailer:
    def __init__(self, settings: Settings, templates: jinja2.Environment) -> None:
        self.settings = settings
        self.templates = templates

    def compose(
        self,
        template: str,
        *,
        to: str,
        subject: str,
        images: Sequence[Image] = (),
        files: Sequence[File] = (),
        **context: Any,
    ) -> EmailMessage:
        """`<template>.txt` and `<template>.html` rendered with `context` into one mail; the
        images are in the context as `images` too."""
        context["images"] = images
        mail = EmailMessage()
        mail["From"] = self.settings.sender or formataddr(("", self.settings.username))
        mail["To"] = to
        mail["Subject"] = subject
        mail.set_content(self.templates.get_template(f"{template}.txt").render(**context))
        mail.add_alternative(self.templates.get_template(f"{template}.html").render(**context), subtype="html")
        html = mail.get_payload()[1]
        for image in images:
            main, sub = image.content_type.split("/", 1)
            html.add_related(image.data, maintype=main, subtype=sub, cid=f"<{image.cid}>")
        for file in files:
            main, _, sub = file.content_type.partition("/")
            mail.add_attachment(file.data, maintype=main or "application", subtype=sub or "octet-stream", filename=file.name)
        return mail

    def send(self, mails: Sequence[EmailMessage]) -> None:
        """Sends the mails over one connection."""
        s = self.settings
        if s.security == "ssl":
            server: smtplib.SMTP = smtplib.SMTP_SSL(s.host, s.port, context=ssl.create_default_context(), timeout=60)
        else:
            server = smtplib.SMTP(s.host, s.port, timeout=60)
        with server:
            if s.security == "starttls":
                server.starttls(context=ssl.create_default_context())
            if s.username and s.password:
                server.login(s.username, s.password)
            for mail in mails:
                server.send_message(mail)
