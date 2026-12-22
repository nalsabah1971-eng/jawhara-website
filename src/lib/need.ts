import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { Need } from "../components/BriefLine";
import { properties } from "../data/properties";
import { districts, spaceTypeLabels } from "../data/site";
import type { District, SpaceType } from "../data/types";

/** What the visitor is looking for, taken from the address (?space=&district=&area=), and the towers that offer it. */
export function useNeed() {
  const [params] = useSearchParams();
  const [need, setNeed] = useState<Need>({ space: "", district: "", area: "" });
  const read = useCallback(() => {
    const s = params.get("space") ?? "", d = params.get("district") ?? "", a = params.get("area") ?? "";
    setNeed({ space: s in spaceTypeLabels ? (s as SpaceType) : "", district: d in districts ? (d as District) : "", area: /^[0-9٠-٩]{1,5}$/.test(a) ? a : "" });
  }, [params]);
  useEffect(read, [read]); // after mount: pages are rendered at build time, without a query
  const matches = useMemo(() => properties.filter((p) => (!need.space || p.spaceTypes.includes(need.space)) && (!need.district || p.district === need.district)), [need.space, need.district]);
  return { need, setNeed, matches, params };
}
