import { getTranslations } from "next-intl/server";

const RootPage = async () => {
  const t = await getTranslations("tasks");

  return <div>RootPage</div>;
};

export default RootPage;
