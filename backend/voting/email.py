from djoser.email import PasswordResetEmail, PasswordChangedConfirmationEmail
from django.template.loader import render_to_string
from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from django.utils.timezone import now



class CustomPasswordResetEmail(PasswordResetEmail):
    template_name_html = "emails/password_reset_email.html"
    template_name_txt = "emails/password_reset_email.txt"

    def get_context_data(self):
        context = super().get_context_data()
        context["now"] = now()
        return context

    def send(self, to, *args, **kwargs):
        context = self.get_context_data()

        try:
            subject = render_to_string("emails/password_reset_email_subject.txt", context).strip()
        except Exception:
            subject = "Reset your password"

        html_content = render_to_string(self.template_name_html, context)
        text_content = render_to_string(self.template_name_txt, context)

        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=to,
        )
        msg.attach_alternative(html_content, "text/html")
        msg.send()


class CustomPasswordChangedConfirmationEmail(PasswordChangedConfirmationEmail):
    def get_context_data(self):
        context = super().get_context_data()
        context["now"] = now()
        return context

    def send(self, to, *args, **kwargs):
        context = self.get_context_data()
        try:
            subject = render_to_string("emails/password_changed_subject.txt", context).strip()
        except Exception:
            subject = "Your password has been changed"

        html_content = render_to_string("emails/password_changed_confirmation.html", context)
        text_content = render_to_string("emails/password_changed_confirmation.txt", context)

        msg = EmailMultiAlternatives(
            subject=subject,
            body=text_content,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=to,
        )
        msg.attach_alternative(html_content, "text/html")
        msg.send()
