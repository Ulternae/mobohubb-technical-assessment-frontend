import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;
  const locale = hasLocale(routing.locales, requestedLocale) ? requestedLocale : routing.defaultLocale;
  const [common, tasks] = await Promise.all([
    import(`../messages/${locale}/common.json`),
    import(`../messages/${locale}/tasks.json`),
  ]);
  return { locale, messages: { common: common.default, tasks: tasks.default } };
});
