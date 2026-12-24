import PackagesPage from "@/components/packages/packages-page";

export const instant = false;

type PackagesSearchParams = {
  category?: string | string[];
};

export default async function Page({ searchParams }: { searchParams: Promise<PackagesSearchParams> }) {
  const params = await searchParams;
  const category = Array.isArray(params.category) ? params.category[0] : params.category;

  return <PackagesPage initialCategory={category} />;
}
