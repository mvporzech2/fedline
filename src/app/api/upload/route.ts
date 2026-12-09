import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSessionUserId } from "@/lib/session";
import { UPLOAD_RULES, type UploadKind } from "@/lib/uploads";
import { explainBlobError } from "@/lib/blob-diagnose";

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const userId = await getSessionUserId();
        if (!userId) throw new Error("Not logged in");
        const kind = (JSON.parse(clientPayload ?? "{}") as { kind?: UploadKind }).kind;
        const rule = kind ? UPLOAD_RULES[kind] : undefined;
        if (!rule) throw new Error("Unknown upload kind");
        return {
          allowedContentTypes: rule.types,
          maximumSizeInBytes: rule.maxBytes,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId, kind }),
        };
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    const x = explainBlobError(error);
    console.error("[upload] token failed", x.code, x.message);
    return NextResponse.json({ error: x.message, code: x.code }, { status: 400 });
  }
}
