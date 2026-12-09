import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSessionUserId } from "@/lib/session";
import { UPLOAD_RULES, type UploadKind } from "@/lib/uploads";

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
      onUploadCompleted: async () => {
        // The client saves the URL through PATCH /api/profile, so nothing to do here.
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
