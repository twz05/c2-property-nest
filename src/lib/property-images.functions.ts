import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { signPublishedImagePaths } from "./property-images.server";

/** Public: returns short lived links for photos of published listings only. */
export const signPublishedImages = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ paths: z.array(z.string().min(1).max(400)).max(300) }).parse(d))
  .handler(async ({ data }) => signPublishedImagePaths(data.paths));
