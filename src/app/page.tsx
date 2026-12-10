import { Suspense } from "react";
import { MASONRY_COLUMNS } from "@/components/recipes/grid-layout";
import { Masthead } from "@/components/recipes/Masthead";
import { RecipeBrowser } from "@/components/recipes/RecipeBrowser";
import { Skeleton } from "@/components/ui/skeleton";
import { recipeDataset as data } from "@/lib/recipes/dataset";
import { officialNp3Files } from "@/lib/recipes/np3";
import { thirdPartyRecipes } from "@/lib/third-party/dataset";

const SKELETON_HEIGHTS = ["h-72", "h-96", "h-64", "h-80", "h-96", "h-72", "h-64", "h-80"];

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-[1800px] px-4 pb-24 sm:px-8">
      <Masthead data={data} />
      {/* useSearchParams in the browser needs a Suspense boundary for static rendering. */}
      <Suspense fallback={<GridSkeleton />}>
        <RecipeBrowser data={data} np3Files={officialNp3Files} thirdParty={thirdPartyRecipes} />
      </Suspense>
      <footer className="mt-16 border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
        非官方项目。方案、样片与参数版权归尼康及各位创作者所有；样片实时取自尼康云创公开接口；官方配方的 NP3 文件来自 GitHub 上的 shouryan01/Nikon-Recipes。第三方滤镜的照片与 NP3 文件版权归各自作者所有，仅供个人使用。
      </footer>
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="pt-24">
      <div className={MASONRY_COLUMNS}>
        {SKELETON_HEIGHTS.map((height, index) => (
          <Skeleton key={index} className={`mb-3 w-full break-inside-avoid rounded-md ${height}`} />
        ))}
      </div>
    </div>
  );
}
