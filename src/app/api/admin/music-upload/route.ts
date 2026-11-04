import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { isAdmin } from "@/lib/adminSession";
import { MAX_TRACK_BYTES, MUSIC_PREFIX, MUSIC_TYPES } from "@/lib/music";

// Autoriza la subida directa de una canción al Blob desde /admin: el archivo no
// pasa por aquí, porque Vercel limita el cuerpo de las funciones a 4,5 MB.
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAdmin())) throw new Error("Tu sesión terminó. Vuelve a entrar.");
        if (!pathname.startsWith(MUSIC_PREFIX)) throw new Error("Ruta no permitida.");
        return { allowedContentTypes: MUSIC_TYPES, maximumSizeInBytes: MAX_TRACK_BYTES, addRandomSuffix: true };
      },
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "No se pudo autorizar la subida." }, { status: 400 });
  }
}
