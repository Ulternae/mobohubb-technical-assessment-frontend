import { createTranslator } from "next-intl";

import { PasswordChangedEmail } from "@/emails/templates/security/password-changed";
import { resolveLocaleFromRequest } from "@/i18n/resolve-locale";
import { User } from "better-auth/client";
import { sendEmail } from "@/lib/server/email";
import {
  getAbsoluteUrl,
  getSecurityActivity,
} from "@/lib/server/request/request.server";
import { serverEnv } from "@/config/env.server";

interface SendSecurityEmailParams {
  user: User;
  req?: Request;
}

const getSecurityEmailContext = async (req?: Request) => {
  const locale = resolveLocaleFromRequest({ req });
  const activity = await getSecurityActivity({ req });

  const t = createTranslator({
    messages: await import(`@/messages/${locale}/email.json`),
    namespace: "subjects",
    locale,
  });

  return { locale, activity, t };
};

const securityEmailService = {
  sendPasswordChangedEmail: async ({ user, req }: SendSecurityEmailParams) => {

    const url = await getAbsoluteUrl({ req, pathname: "/settings/general" });
    const { locale, activity, t } = await getSecurityEmailContext(req);

    await sendEmail({
      from: serverEnv.EMAIL_FROM_SECURITY,
      to: user.email,
      subject: t("password_changed"),
      react: PasswordChangedEmail({ user, locale, url, activity }),
      headers: { "Content-Language": locale },
    });
  },

};

export { securityEmailService };
