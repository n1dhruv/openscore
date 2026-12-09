import "server-only";
import { cache } from "react";
import { getGitHubUser } from "./github";

/** Deduplicate GitHub user fetches across layout and page components within one server request. */
export const getCachedGitHubUser = cache(getGitHubUser);
