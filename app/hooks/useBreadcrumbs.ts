import invariant from "invariant";
import { useParams } from "react-router";

import { type Breadcrumb } from "@toolpad/core/PageContainer";
import { useActivePage } from "@toolpad/core/useActivePage";

export default function useBreadCrumbs(
  paramName: string,
  toTitle: (value: string) => string
): { title: string; breadcrumbs: Breadcrumb[] } {
  const params = useParams();
  const activePage = useActivePage();

  invariant(activePage, "No navigation match");
  invariant(
    params[paramName] !== undefined,
    `Param "${paramName}" not available`
  );

  const title = toTitle(params[paramName]);
  const path = `${activePage.path}/${params[paramName]}`;

  return {
    title,
    breadcrumbs: [...activePage.breadcrumbs, { title, path }],
  } as const;
}
