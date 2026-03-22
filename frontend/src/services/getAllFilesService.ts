import { getConstants } from "@/constants";
import { IFile } from "@/models/IFile";

export const getAllFilesService = async (
  folderId?: number | null,
): Promise<IFile[]> => {
  const { url } = getConstants();
  const token = localStorage.getItem(getConstants().LOCAL_STORAGE_TOKEN);
  const query =
    folderId !== undefined && folderId !== null ? `?folderId=${folderId}` : "";
  const response = await fetch(`${url}/files${query}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data: { files: IFile[] } | { message: string } = await response.json();
  if ("message" in data) throw new Error(data.message);
  return data.files;
};
