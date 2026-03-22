import { getConstants } from "@/constants";

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem(getConstants().LOCAL_STORAGE_TOKEN)}`,
  "Content-Type": "application/json",
});

export const getFoldersService = async (parentId?: number | null) => {
  const { url } = getConstants();
  const query =
    parentId !== undefined && parentId !== null ? `?parentId=${parentId}` : "";
  const response = await fetch(`${url}/folder${query}`, {
    headers: getHeaders(),
  });
  const data = await response.json();
  if (data.message) throw new Error(data.message);
  return data.folders;
};

export const createFolderService = async (
  folderName: string,
  parentId?: number | null,
) => {
  const { url } = getConstants();
  const response = await fetch(`${url}/folder`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ folderName, parentId }),
  });
  const data = await response.json();
  if (data.message) throw new Error(data.message);
  return data;
};

export const deleteFolderService = async (id: number) => {
  const { url } = getConstants();
  const response = await fetch(`${url}/folder/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error("Erro ao deletar pasta");
};

export const moveFileService = async (
  fileId: number,
  folderId: number | null,
) => {
  const { url } = getConstants();
  const response = await fetch(`${url}/file/${fileId}/move`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ folderId }),
  });
  if (!response.ok) throw new Error("Erro ao mover arquivo");
};
